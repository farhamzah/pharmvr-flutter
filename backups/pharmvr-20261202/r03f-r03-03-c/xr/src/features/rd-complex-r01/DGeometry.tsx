import {useEffect,useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
export type V=[number,number,number];
export const swatches={
 shell:['#e1e5dc',.17,.45],steel:['#a4aeaa',.63,.30],dark:['#273937',.26,.50],trim:['#456768',.47,.41],graphite:['#42504e',.30,.39],sage:['#859a90',.22,.53],timber:['#b09471',.06,.65],paper:['#eae4ce',.02,.76],amber:['#98623c',.22,.37],task:['#fff1cb',.02,.30],teal:['#377c77',.30,.36],red:['#9c6153',.10,.58],glass:['#a7d1d0',.02,.20],wood:['#c1ac8d',.05,.68],wall:['#d0d8cd',.10,.70],blue:['#627e91',.22,.41],
} as const;
type Finish=keyof typeof swatches;
export class Kit{
 private groups=new Map<Finish,THREE.BufferGeometry[]>();
 add(mat:Finish,g:THREE.BufferGeometry,p:V,rotation:V=[0,0,0]){
   const part=g.index?g.toNonIndexed():g;
   if(part!==g)g.dispose();
   const m=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...rotation));m.setPosition(...p);part.applyMatrix4(m);
   const list=this.groups.get(mat);if(list)list.push(part);else this.groups.set(mat,[part]);
 }
 box(mat:Finish,p:V,s:V,r?:V){this.add(mat,new THREE.BoxGeometry(...s),p,r);}
 housing(mat:Finish,p:V,s:V,r=.034){this.add(mat,new RoundedBoxGeometry(s[0],s[1],s[2],2,Math.min(r,...s.map(v=>v*.46))),p);}
 pipe(mat:Finish,a:V,b:V,r:number){const p=new THREE.Vector3(...a),q=new THREE.Vector3(...b),v=q.clone().sub(p),g=new THREE.CylinderGeometry(r,r,v.length(),10);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize()));const mid=p.lerp(q,.5);this.add(mat,g,[mid.x,mid.y,mid.z]);}
 cylinder(mat:Finish,p:V,top:number,bottom:number,height:number,r?:V,sides=20){this.add(mat,new THREE.CylinderGeometry(top,bottom,height,sides),p,r);}
 oval(mat:Finish,p:V,s:V){const g=new THREE.SphereGeometry(1,14,9);g.scale(...s);this.add(mat,g,p);}
 ring(mat:Finish,p:V,r:number,t:number,rotation:V=[Math.PI/2,0,0]){this.add(mat,new THREE.TorusGeometry(r,t,8,32),p,rotation);}
 done(){return [...this.groups.entries()].map(([mat,parts])=>{const geom=mergeGeometries(parts)!;parts.forEach(v=>v.dispose());return {mat,geom};});}
}
export function Geometry({build}:{build:(kit:Kit)=>void}){
 const merged=useMemo(()=>{const k=new Kit();build(k);return k.done();},[build]);
 useEffect(()=>()=>merged.forEach(p=>p.geom.dispose()),[merged]);
 return <>{merged.map(({mat,geom})=>{const [color,metalness,roughness]=swatches[mat];return <mesh key={mat} geometry={geom} castShadow={mat!=='glass'} receiveShadow><meshStandardMaterial color={color} metalness={metalness} roughness={roughness} transparent={mat==='glass'} opacity={mat==='glass'?.19:1} depthWrite={mat!=='glass'}/></mesh>;})}</>;
}
export function vial(k:Kit,x:number,y:number,z:number,amber=true,size=1){
 const p=(h:number):V=>[x,y+h*size,z];
 k.cylinder(amber?'amber':'shell',p(.063),.041*size,.041*size,.124*size);k.cylinder(amber?'amber':'shell',p(.135),.023*size,.040*size,.021*size);k.cylinder('dark',p(.157),.028*size,.028*size,.031*size);k.cylinder('paper',p(.06),.0419*size,.0419*size,.04*size);
}
export function notebook(k:Kit,x:number,y:number,z:number){
 k.box('timber',[x,y+.013,z],[.29,.025,.211]);k.box('paper',[x,y+.030,z],[.28,.010,.204]);k.box('trim',[x-.10,y+.037,z],[.006,.004,.19]);
 for(let i=0;i<6;i++)k.box('sage',[x+.016,y+.037,z-.072+i*.024],[.162,.003,.003]);
}

