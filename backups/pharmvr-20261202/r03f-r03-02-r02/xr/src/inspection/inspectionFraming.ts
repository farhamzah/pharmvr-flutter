import * as THREE from 'three';

export interface LocalComponentBounds {
  readonly center: Readonly<{x:number;y:number;z:number}>;
  readonly size: Readonly<{x:number;y:number;z:number}>;
  /** Conservative union of transformed mesh bounding spheres, safe for rotation. */
  readonly radius: number;
}
export interface InspectionFraming {
  readonly bounds: LocalComponentBounds;
  readonly defaultScale: number;
  readonly minScale: number;
  readonly maxScale: number;
  readonly visibleStageDiameter: number;
}

/** Includes each child mesh's relative transform; ignores the stage/camera/world transform. */
export function measureLocalComponentBounds(root: THREE.Object3D): LocalComponentBounds {
  root.updateWorldMatrix(true,true);
  const inverse = root.matrixWorld.clone().invert();
  const union = new THREE.Box3();
  let count = 0;
  root.traverse(child => {
    if (!(child instanceof THREE.Mesh) || !child.geometry) return;
    if(child instanceof THREE.InstancedMesh)child.computeBoundingBox();else child.geometry.computeBoundingBox();
    const box = child instanceof THREE.InstancedMesh ? child.boundingBox : child.geometry.boundingBox;
    if (!box || box.isEmpty()) return;
    const relative = new THREE.Matrix4().multiplyMatrices(inverse,child.matrixWorld);
    union.union(box.clone().applyMatrix4(relative));
    count++;
  });
  if (!count || union.isEmpty()) throw new Error('Inspection component has no measurable mesh');
  const center = union.getCenter(new THREE.Vector3());
  const size = union.getSize(new THREE.Vector3());
  // An AABB diagonal greatly overstates a round Turret at arbitrary captured yaw.
  // Enclose every mesh sphere around the same measured center; include scale and child transforms.
  let radius = 0;
  root.traverse(child => {
    if (!(child instanceof THREE.Mesh) || !child.geometry) return;
    child.geometry.computeBoundingSphere();
    const sphere = child.geometry.boundingSphere;
    if (!sphere) return;
    const relative = new THREE.Matrix4().multiplyMatrices(inverse,child.matrixWorld);
    const include = (matrix:THREE.Matrix4) => {
      const transformed = sphere.clone().applyMatrix4(matrix);
      radius = Math.max(radius, transformed.center.distanceTo(center) + transformed.radius);
    };
    if(child instanceof THREE.InstancedMesh){
      // Progressive union spheres overestimate a circular batch. Enclose each actual
      // instance around the same measured center, exactly as for non-instanced meshes.
      const instance=new THREE.Matrix4(),combined=new THREE.Matrix4();
      for(let i=0;i<child.count;i++){child.getMatrixAt(i,instance);include(combined.multiplyMatrices(relative,instance));}
    }else include(relative);
  });
  if (!Number.isFinite(radius) || radius <= 0) throw new Error('Invalid inspection component bounds');
  return Object.freeze({center:Object.freeze({x:center.x,y:center.y,z:center.z}),
    size:Object.freeze({x:size.x,y:size.y,z:size.z}),radius});
}

/** Physical stage and visible camera frustum determine a conservative rotation-safe fit. */
export function computeInspectionFraming(bounds: LocalComponentBounds, options: {
  stageWidth:number; stageHeight:number; distance:number; verticalFovDegrees:number;
  viewportAspect:number; preference:number;
}): InspectionFraming {
  const {stageWidth,stageHeight,distance,verticalFovDegrees,viewportAspect,preference} = options;
  if (![stageWidth,stageHeight,distance,verticalFovDegrees,viewportAspect,preference,bounds.radius]
    .every(Number.isFinite) || Math.min(stageWidth,stageHeight,distance,viewportAspect,preference,bounds.radius)<=0
    || verticalFovDegrees<=0 || verticalFovDegrees>=170) throw new Error('Invalid inspection framing input');
  const visibleHeight = 2*distance*Math.tan(verticalFovDegrees*Math.PI/360);
  const visibleWidth = visibleHeight*viewportAspect;
  const diameter = Math.min(stageWidth,stageHeight,visibleWidth*0.9,visibleHeight*0.9);
  if (!Number.isFinite(diameter) || diameter<=0) throw new Error('Inspection stage is not visible');
  const fill = Math.min(0.72,Math.max(0.45,0.66*preference));
  // Perspective projection expands the near side of a rotated object.
  // This factor keeps the projected bounding sphere inside the physical stage plane.
  const half = diameter/2;
  const perspectiveSafety = distance/Math.sqrt(distance*distance + half*half);
  const perUnit = diameter/(2*bounds.radius)*perspectiveSafety;
  const framing = {bounds,defaultScale:perUnit*fill,minScale:perUnit*0.30,
    maxScale:perUnit*0.82,visibleStageDiameter:diameter};
  if (![framing.defaultScale,framing.minScale,framing.maxScale].every(value => Number.isFinite(value) && value>0))
    throw new Error('Inspection component cannot be framed safely');
  return Object.freeze(framing);
}
