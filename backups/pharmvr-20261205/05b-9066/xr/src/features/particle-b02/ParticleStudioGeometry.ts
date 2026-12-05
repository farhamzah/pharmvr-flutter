import * as T from 'three';
import type {Station} from './experiment';

export type ParticleStation=Exclude<Station,'press'>;
export type ParticleStep='overview'|'input'|'mechanism'|'transform'|'discharge'|'result';
export type ParticleSample='default'|'initial'|'partial'|'endpoint'|'excess';
export type ParticleMotion={root:T.Group; focus:[number,number,number]; update:(t:number)=>void};
export type DotKind='powder'|'wet'|'sized'|'dry'|'coarse'|'fine'|'excess';
export const TAU=Math.PI*2;
export const clamp=(v:number)=>Math.min(1,Math.max(0,v));
export const ramp=(t:number,start:number,end:number)=>clamp((t-start)/(end-start));
export const lerp=(a:number,b:number,k:number)=>a+(b-a)*k;
export const wrap=(t:number)=>t-Math.floor(t);
export const wave=(t:number)=>Math.sin(t*TAU);
export const phases:Record<Exclude<ParticleStep,'result'>,[number,number]>={
  overview:[0,1],input:[0,.25],mechanism:[.22,.49],transform:[.45,.78],discharge:[.77,1],
};
export const palette={steel:'#829ca0',bright:'#d1e0df',dark:'#344e58',accent:'#25665f',
  powder:'#e9d5a4',wet:'#a76d34',sized:'#bb8748',partial:'#c99a58',dry:'#dfbb77',liquid:'#3c97ab',air:'#418797'};
type V=[number,number,number];
export const colors:Record<DotKind,string>={powder:palette.powder,wet:palette.wet,sized:palette.sized,dry:palette.dry,coarse:'#c7995e',fine:'#e0c18d',excess:'#965b30'};
export const steel=(c:string,m=.35,r=.43)=>new T.MeshStandardMaterial({color:c,metalness:m,roughness:r,side:T.DoubleSide});
export function add(parent:T.Object3D,g:T.BufferGeometry,mat:T.Material,x=0,y=0,z=0){
  const mesh=new T.Mesh(g,mat);mesh.position.set(x,y,z);parent.add(mesh);return mesh;
}
export function disposeStudio(group:T.Group){
  const gs=new Set<T.BufferGeometry>(),ms=new Set<T.Material>();
  group.traverse(o=>{if(o instanceof T.Mesh){gs.add(o.geometry);(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>ms.add(m));if(o instanceof T.InstancedMesh)o.dispose();}});
  gs.forEach(g=>g.dispose());ms.forEach(m=>m.dispose());
}
export function tools3D(){
  const root=new T.Group(),boxGeo=new T.BoxGeometry(),tubeGeo=new T.CylinderGeometry(1,1,1,32);
  const surface={steel:steel(palette.steel),bright:steel(palette.bright,.48,.32),dark:steel(palette.dark,.4),
    accent:steel(palette.accent,.28),air:steel(palette.air,.1),liquid:steel(palette.liquid,.08,.25)};
  const pi=Math.PI;
  const box=(p:T.Object3D,m:T.Material,x:number,y:number,z:number,w:number,h:number,d:number)=>{
    const o=add(p,boxGeo,m,x,y,z);o.scale.set(w,h,d);return o;
  };
  const cyl=(p:T.Object3D,m:T.Material,x:number,y:number,z:number,r:number,h:number)=>{
    const o=add(p,tubeGeo,m,x,y,z);o.scale.set(r,h,r);return o;
  };
  const ring=(p:T.Object3D,x:number,y:number,z:number,r:number,tube=.024,m:T.Material=surface.bright)=>{
    const o=add(p,new T.TorusGeometry(r,tube,8,64),m,x,y,z);o.rotation.x=pi/2;return o;
  };
  const v=(a:V)=>new T.Vector3(...a);
  const rod=(p:T.Object3D,m:T.Material,a:V,b:V,r:number)=>{
    const start=v(a),end=v(b),mid=start.clone().lerp(end,.5);
    const o=cyl(p,m,mid.x,mid.y,mid.z,r,start.distanceTo(end));
    o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),end.sub(start).normalize());return o;
  };
  const line=(p:T.Object3D,m:T.Material,points:V[],r:number)=>{
    const curve=new T.CatmullRomCurve3(points.map(v));return add(p,new T.TubeGeometry(curve,points.length*5,r,8,false),m);
  };
  function wall(p:T.Object3D,x:number,y:number,z:number,top:number,bottom:number,h:number,cut:boolean,m:T.Material=surface.steel){
    const gap=cut?1.11:0;
    return add(p,new T.CylinderGeometry(top,bottom,h,48,1,true,gap,TAU-2*gap),m,x,y,z);
  }
  function receiver(x:number,y:number,z:number,r:number,h:number,cut=true){
    wall(root,x,y+h/2,z,r,r*.86,h,cut);cyl(root,surface.steel,x,y,z,r*.86,.055);
    ring(root,x,y+h,z,r,.022);for(const dx of [-1,1])rod(root,surface.dark,[x+dx*r,y+h*.55,z],[x+dx*(r+.09),y+h*.72,z],.031);
  }
  return {root,surface,box,cyl,rod,line,ring,wall,receiver};
}
export type StudioTools=ReturnType<typeof tools3D>;
const rand=(i:number,k:number)=>wrap(Math.sin(i*128.23+k*219.81)*13837.231);
export type Seed={a:number;b:number;c:number;d:number;r:number};
export function seeds(n:number){return Array.from({length:n},(_,i)=>({a:rand(i,1),b:rand(i,2),c:rand(i,3),d:rand(i,4),r:rand(i,5)}));}
function grainGeometry(rough:boolean){
  const g=new T.IcosahedronGeometry(1,rough?1:0),v=g.attributes.position;
  for(let j=0;j<v.count;j++){const x=v.getX(j),y=v.getY(j),z=v.getZ(j),k=1+(rough?.18:.07)*Math.sin(5*x+2*y)*Math.cos(6*z-3*y);
    v.setXYZ(j,x*k,y*k,z*k);}
  g.computeVertexNormals();return g;
}
export function dots(root:T.Group,name:string,n:number,color:string,rough=true){
  const m=new T.InstancedMesh(grainGeometry(rough),steel(color,.025,.80),n),pose=new T.Object3D();
  m.name=name;
  // The grain paths move every frame. A conservative local bound also remains valid after a pause and step change.
  m.boundingBox=new T.Box3(new T.Vector3(-2.15,-1.72,-1.40),new T.Vector3(2.15,1.72,1.40));
  m.boundingSphere=m.boundingBox.getBoundingSphere(new T.Sphere());m.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(m);
  return {mesh:m,seeds:seeds(n),put(i:number,x:number,y:number,z:number,r:number,sy=1,sz=1,turn=0){
    pose.position.set(x,y,z);pose.rotation.set(turn*.37,turn,turn*.13);pose.scale.set(r,r*sy,r*sz);pose.updateMatrix();m.setMatrixAt(i,pose.matrix);
  },finish(){m.instanceMatrix.needsUpdate=true;}};
}
export function deposit(pool:ReturnType<typeof dots>,active:number,x:number,y:number,z:number,rad:number,depth:number,grain:number){
  pool.mesh.count=Math.floor(pool.seeds.length*clamp(active));
  for(let i=0;i<pool.mesh.count;i++){
    const s=pool.seeds[i],r=rad*Math.sqrt(s.a),a=s.b*TAU;
    pool.put(i,x+Math.cos(a)*r,y+grain*.6+(1-r/rad)*depth*s.c,z+Math.sin(a)*r,grain*(.70+.62*s.d),.79,1.08,s.b*9);
  }
  pool.finish();
}
export function flowDots(pool:ReturnType<typeof dots>,t:number,strength:number,path:V[],r:number,spread:number){
  pool.mesh.count=Math.floor(pool.seeds.length*clamp(strength));
  for(let i=0;i<pool.mesh.count;i++){
    const s=pool.seeds[i],p=wrap(t*2.7+s.a)*(path.length-1),j=Math.min(path.length-2,Math.floor(p)),f=p-j,a=path[j],b=path[j+1];
    pool.put(i,lerp(a[0],b[0],f)+(s.b-.5)*spread,lerp(a[1],b[1],f),lerp(a[2],b[2],f)+(s.c-.5)*spread,r*(.74+.55*s.d),.84,1,s.b*8+t*3);
  }
  pool.finish();
}
export function sweptBlade(x:number,y:number,z:number,length:number,width:number,height:number){
  const outline=new T.Shape();outline.moveTo(0,-width*.39);outline.quadraticCurveTo(length*.50,-width*.40,length,width*.14);outline.lineTo(length,width*.86);outline.quadraticCurveTo(length*.47,width*.36,0,width*.39);outline.closePath();
  return new T.ExtrudeGeometry(outline,{depth:height,bevelEnabled:false,curveSegments:8}).rotateX(-Math.PI/2).translate(x,y,z);
}
export function direction(p:T.Group,from:V,to:V,tint:string){
  const a=new T.Vector3(...from),b=new T.Vector3(...to),d=b.clone().sub(a),len=d.length();
  const parent=new T.Group();parent.position.copy(a);parent.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());p.add(parent);
  const mat=steel(tint,.02,.57);
  add(parent,new T.CylinderGeometry(.012,.012,len-.09,8),mat,0,(len-.09)/2,0);
  add(parent,new T.ConeGeometry(.049,.10,10),mat,0,len-.045,0);return parent;
}
