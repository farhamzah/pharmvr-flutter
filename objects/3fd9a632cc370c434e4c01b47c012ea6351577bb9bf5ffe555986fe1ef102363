import * as THREE from 'three';
import {createPressMaterials} from './pressMaterials';
import {turretVisualRadiansPerSecond} from './pressMotion';

/** Visual fixture coordinates, not tooling specifications or process acceptance limits. */
export const PRESS_VISUAL = Object.freeze({ punchCount: 36, punchRadius: 0.68,
  preAngle: Math.PI * 0.62, mainAngle: Math.PI * 0.38, ejectAngle: Math.PI * 1.88 });
export function punchPose(stationAngle: number, rotation: number) {
  const angle = stationAngle - rotation;
  const zone = (center: number, width: number) => Math.pow(Math.max(0, Math.cos(angle - center)), width);
  const pre = zone(PRESS_VISUAL.preAngle, 12), main = zone(PRESS_VISUAL.mainAngle, 14);
  return { upper: 0.30 - pre * 0.04 - main * 0.14,
    lower: -0.28 + pre * 0.04 + main * 0.08 + zone(PRESS_VISUAL.ejectAngle, 8) * 0.145 };
}
export function advanceTablet(position: number, delta: number, start: number, end: number) {
  if (![position, delta, start, end].every(Number.isFinite) || end <= start) return start;
  const next = position + Math.max(0, Math.min(delta, 0.1)) * 0.28;
  return next > end ? start : next;
}

/** The live machine and inspection share this exact subtree; no evidence or store transport. */
export function createGoldenTurret() {
  const root = new THREE.Group(); root.name = 'Turret';
  const finishes=createPressMaterials(['steel','punch','head','lower','dark']);
  const {steel,punch:bright,head,lower:lowerSteel,dark}=finishes;
  const geometries: THREE.BufferGeometry[] = [];
  const cylinder = (r: number, h: number, segments=40) => {
    const geometry = new THREE.CylinderGeometry(r,r,h,segments); geometries.push(geometry); return geometry;
  };
  const mesh = (name: string, geometry: THREE.BufferGeometry, material: THREE.Material, y: number, parent: THREE.Object3D=root) => {
    const node = new THREE.Mesh(geometry,material); node.name=name; node.position.y=y;
    node.castShadow=parent===root; node.receiveShadow=true; parent.add(node); return node;
  };
  mesh('Upper punch guide',cylinder(.73,.055),steel,.39);
  mesh('Die table',cylinder(.84,.12,48),steel,0);
  mesh('Lower punch guide',cylinder(.73,.055),steel,-.39);
  mesh('Turret shaft',cylinder(.115,1.12,24),head,.02);
  [-.39,0,.39].forEach((y,i)=>mesh(`Shaft collar ${i}`,cylinder(.18,.025,24),bright,y));
  // Stepped tooling is one shared buffer per stem/head, rather than extra meshes per station.
  // Profile points describe visual shoulders/tips only; these are not certified tooling dimensions.
  const lathe=(profile: [number,number][])=>{
    const geometry=new THREE.LatheGeometry(profile.map(([r,y])=>new THREE.Vector2(r,y)),12);
    geometries.push(geometry);return geometry;
  };
  const rod=lathe([[0,-.22],[.014,-.22],[.014,-.15],[.024,-.137],[.024,.17],[0,.17]]);
  const upperHead=lathe([[0,-.047],[.027,-.047],[.033,-.03],[.048,-.012],[.048,.014],[.041,.023],[0,.023]]);
  const lowerHead=lathe([[0,-.047],[.027,-.047],[.033,-.03],[.043,-.012],[.043,.014],[.037,.023],[0,.023]]);
  const die=cylinder(.037,.008,12), hole=cylinder(.022,.009,12);
  const uppers: THREE.Group[] = [], lowers: THREE.Group[] = [];
  for(let i=0;i<PRESS_VISUAL.punchCount;i++) {
    const angle=i*Math.PI*2/PRESS_VISUAL.punchCount;
    const station=new THREE.Group(); station.name=`Tooling station ${i+1}`;
    station.position.set(Math.cos(angle)*PRESS_VISUAL.punchRadius,0,Math.sin(angle)*PRESS_VISUAL.punchRadius);
    const upper=new THREE.Group(); upper.name='Upper punch'; upper.position.y=.30;
    const lower=new THREE.Group(); lower.name='Lower punch'; lower.position.y=-.28;
    mesh('Upper punch stem',rod,bright,0,upper); mesh('Upper punch head',upperHead,head,.19,upper);
    mesh('Lower punch stem',rod,lowerSteel,0,lower).rotation.z=Math.PI;
    mesh('Lower punch foot',lowerHead,head,-.19,lower).rotation.z=Math.PI;
    mesh('Die rim',die,bright,.064,station); mesh('Die opening',hole,dark,.069,station);
    station.add(upper,lower); root.add(station); uppers.push(upper); lowers.push(lower);
  }
  root.userData = {visualFixture:true, contentValidation:'CONTENT_VALIDATION_REQUIRED'};
  return {root, uppers, lowers, dispose:()=>{geometries.forEach(g=>g.dispose());
    [steel,bright,head,lowerSteel,dark].forEach(m=>m.dispose());}};
}

/** Read-only frame adapter: Suspense/UI commits must not delay OFF or reset the live machine. */
export function advanceTurretVisual(model: ReturnType<typeof createGoldenTurret>, delta: number,
  state: Readonly<{status:string;params:Readonly<{turretSpeed:number}>}>) {
  if(state.status!=='RUNNING')return false;
  const safeDelta=Number.isFinite(delta)?Math.max(0,Math.min(delta,.1)):0;
  model.root.rotation.y+=safeDelta*turretVisualRadiansPerSecond(state.params.turretSpeed);
  model.uppers.forEach((punch,i)=>{
    const pose=punchPose(i*Math.PI*2/PRESS_VISUAL.punchCount,model.root.rotation.y);
    punch.position.y=pose.upper;model.lowers[i].position.y=pose.lower;
  });
  return true;
}
