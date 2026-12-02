import React, { useMemo, useEffect } from 'react';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { H1, H1_ITEMS } from './facilityLayout';
import { HygieneStationAsset } from './HygieneStationAsset';

type V3=[number,number,number];
type Sign={name:string;position:V3;rotation:V3;text:string;width:number;font:number};
const palette={
  wall:{color:'#cbd5cf',roughness:.74}, floor:{color:'#849a91',roughness:.7},
  dirty:{color:'#b4ac9c',roughness:.73}, cabinet:{color:'#bac9c4',roughness:.52,metalness:.12},
  steel:{color:'#92a7aa',roughness:.43,metalness:.65}, trim:{color:'#4c6667',roughness:.66},
  sign:{color:'#254f4c',roughness:.65}, mirror:{color:'#a1b5b2',roughness:.25,metalness:.55},
  light:{color:'#eef3e9',emissive:'#edf4ea',emissiveIntensity:.6,roughness:.5},
  boundary:{color:'#ac925e',roughness:.7}, ceiling:{color:'#dce3dd',roughness:.8},
};
type Finish=keyof typeof palette;
/** Batched by finish: manufactured detail without one material/draw call per cabinet part. */
function buildArchitecture(){
  const solids=new Map<string,THREE.BufferGeometry[]>(),signs:Sign[]=[];
  const add=(name:string,c:V3,size:V3,finish:Finish,r=0,rot:V3=[0,0,0])=>{
    const g=r ? new RoundedBoxGeometry(...size,1,Math.min(r,Math.min(...size)/3)) : new THREE.BoxGeometry(...size);
    const matrix=new THREE.Matrix4().compose(new THREE.Vector3(...c),new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)),new THREE.Vector3(1,1,1));g.applyMatrix4(matrix);
    const key=(name.startsWith('Ceiling')?'ceiling.':'room.')+finish;
    const list=solids.get(key)||[];list.push(g.index?g.toNonIndexed():g);solids.set(key,list);if(g.index)g.dispose();
  };
  const sign=(name:string,c:V3,text:string,width:number,rotation:V3=[0,-Math.PI/2,0],font=.045)=>{
    add(name,c,[width,.18,.025],'sign',.005,rotation);
    const offset=new THREE.Vector3(0,0,.015).applyEuler(new THREE.Euler(...rotation));
    signs.push({name,position:[c[0]+offset.x,c[1],c[2]+offset.z],rotation,text,width:width-.04,font});
  };
  add('Floor',[0,-.04,0],[6.4,.08,7.2],'floor');
  add('Entry floor',[0,.001,-2.3],[6.3,.002,2.5],'dirty');
  add('Boundary',[0,.003,-1],[6.3,.003,.045],'boundary');
  for(const x of [-3.2,3.2]){
    add('Wall',[x,1.5,0],[.10,3,7.2],'wall');
    for(const z of [-2.7,-1.8,-.9,0,.9,1.8,2.7])add('Sealed joint',[x+(x<0?.051:-.051),1.5,z],[.002,2.99,.004],'trim');
  }
  for(const z of [-3.6,3.6]){
    for(const x of [-1.94,1.94])add('Door flank',[x,1.5,z],[2.52,3,.10],'wall');
    add('Door head',[0,2.61,z],[1.36,.78,.10],'wall');
  }
  // True curved cove profile, swept inside the four wall faces, interrupted at door thresholds.
  const cove=(length:number,c:V3,rot:number)=>{
    const shape=new THREE.Shape();shape.moveTo(0,0);shape.lineTo(0,.085);shape.quadraticCurveTo(.01,.01,.085,0);shape.closePath();
    const g=new THREE.ExtrudeGeometry(shape,{depth:length,bevelEnabled:false,curveSegments:6});g.translate(0,0,-length/2);g.rotateY(rot);g.translate(...c);
    const list=solids.get('room.wall')!;list.push(g.index?g.toNonIndexed():g);
  };
  cove(7.1,[-3.15,0,0],0);cove(7.1,[3.15,0,0],Math.PI);
  for(const x of [-1.94,1.94]){cove(2.42,[x,0,-3.55],-Math.PI/2);cove(2.42,[x,0,3.55],Math.PI/2);}
  add('Ceiling plane',[0,3.025,0],[6.4,.05,7.2],'ceiling');
  for(const x of [-2.4,-1.2,0,1.2,2.4])add('Ceiling joint',[x,2.998,0],[.007,.004,7.1],'trim');
  for(const z of [-3,-1.8,-.6,.6,1.8,3])add('Ceiling joint',[0,2.998,z],[6.3,.004,.007],'trim');
  for(const l of H1.lighting){const [x,y,z]=l.center;add('Ceiling frame',[x,y,z],[.70,.025,1.25],'steel',.003);add('Ceiling diffuser',[x,y-.014,z],[.65,.006,1.2],'light',.002);}
  for(const h of H1.hvac){const c=h.center as V3;add(h.type==='supply'?'Ceiling supply':'Return',c,h.size as V3,'cabinet',.004);
    for(const o of [-.20,-.10,0,.10,.20])if(h.type==='supply')add('Ceiling supply slot',[c[0]+o,c[1]-.016,c[2]],[.014,.005,.46],'trim');
    else add('Return slot',[3.083,c[1]+o*.65,c[2]],[.008,.009,.35],'trim');
  }
  for(const d of H1.doors){const z=d.center[2],inward=z<0?1:-1;
    for(const x of [-.615,.615])add('Door jamb',[x,1.1,z],[.13,2.2,.13],'steel',.006);
    add('Door lintel',[0,2.18,z],[1.36,.08,.13],'steel',.006);
    add('Door leaf',[0,1.07,z],[1.1,2.1,.055],'cabinet',.008);
    add('Door vision bezel',[0,1.42,z+.037*inward],[.5,.76,.018],'steel',.004);
    add('Door vision',[0,1.42,z+.049*inward],[.45,.71,.008],'trim',.003);
    add('Door handle',[z<0?.42:-.42,1.01,z+.075*inward],[.11,.025,.065],'steel',.007);
    for(const y of [.35,1.75])add('Door hinge',[z<0?-.54:.54,y,z+.035*inward],[.025,.12,.028],'steel',.005);
    sign('Door '+d.id,[0,2.38,z+.072*inward],z<0?'AREA PERSONEL':'MENUJU GOWNING',1.22,[0,z<0?0:Math.PI,0],.063);
  }
  for(const id of ['L','O','P']){
    const i=H1_ITEMS[id],[x,y,z]=i.center,[w,h,d]=i.size;
    add(id+' body',[x,(h+.11)/2,z],[w,h-.11,d],'cabinet',.013);
    add(id+' sealed plinth',[x,.055,z],[w,.11,d],'steel',.003);
    add(id+' door recess',[x-w/2-.001,.16+(h-.21)/2,z],[.002,h-.21,d-.008],'trim');
    const cols=id==='L'?3:1,rows=id==='L'?2:3;
    for(let col=0;col<cols;col++)for(let row=0;row<rows;row++){
      const zz=z-d/2+(col+.5)*d/cols,yy=.16+(row+.5)*(h-.21)/rows;
      add(id+' door',[x-w/2-.004,yy,zz],[.012,(h-.21)/rows-.012,d/cols-.014],'cabinet',.004);
      add(id+' pull',[x-w/2-.013,yy,zz+d/cols*.30],[.007,.085,.014],'trim',.003);
      if(id!=='L')add(id+' label',[x-w/2-.013,yy,zz],[.006,.075,.14],id==='O'?'trim':'sign',.003);
    }
    // Enclosed tapered top; slope is geometric rather than an open angled lid.
    const vertices=[x-w/2,h,z-d/2,x-w/2,h,z+d/2,x+w/2,h+.04,z+d/2,x+w/2,h+.04,z-d/2,x-w/2,h-.015,z-d/2,x-w/2,h-.015,z+d/2,x+w/2,h-.015,z+d/2,x+w/2,h-.015,z-d/2];
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));g.setIndex([0,1,2,0,2,3,4,7,6,4,6,5,0,4,5,0,5,1,1,5,6,1,6,2,2,6,7,2,7,3,3,7,4,3,4,0]);g.computeVertexNormals();g.setAttribute('uv',new THREE.Float32BufferAttribute(new Array(16).fill(0),2));solids.get('room.cabinet')!.push(g.toNonIndexed());g.dispose();
    sign(id+' sign',[3.115,h+.13,z],id==='L'?'BARANG PRIBADI':id==='O'?'SEPATU LUAR':'SEPATU PRODUKSI',id==='L'?1.14:.64,[0,-Math.PI/2,0],id==='L'?.048:.036);
  }
  const b=H1_ITEMS.B;add('Bench seat',b.center as V3,b.size as V3,'steel',.018);
  for(const x of [1.69,2.99])add('Bench support',[x,.215,-1],[.11,.43,.36],'cabinet',.017);
  add('Bench boundary',[2.35,.477,-1],[1.58,.003,.016],'boundary');
  sign('Transition',[3.115,1.65,-1],'TRANSISI ALAS KAKI',1.05,[0,-Math.PI/2,0],.045);
  // D1 / D2 / G deliberately withheld; never show a closed but walk-through gate.
  const m=H1_ITEMS.M;add('Mirror frame',m.center as V3,m.size as V3,'steel',.012);
  add('Mirror face',[3.06,1.25,1.55],[.010,1.74,.84],'mirror',.005);
  sign('Readiness',[3.115,2.3,1.55],'PEMERIKSAAN AKHIR',.90,[0,-Math.PI/2,0],.043);
  // Flush visual inset: no raised collider or footstep requirement.
  const t=H1_ITEMS.T;add('Mat inset',[t.center[0],.002,t.center[2]],[t.size[0],.002,t.size[2]],'trim',0);
  sign('Station',[-3.135,2.12,0],'HIGIENE TANGAN',1.25,[0,Math.PI/2,0],.060);
  const batches=[...solids].map(([name,parts])=>{const geometry=mergeGeometries(parts,false)!;parts.forEach(g=>g.dispose());return {name,geometry,finish:name.split('.')[1] as Finish};});
  return {batches,signs};
}
export function H1Architecture(){
  const model=useMemo(buildArchitecture,[]);
  const materials=useMemo(()=>Object.fromEntries(Object.entries(palette).map(([key,value])=>[key,new THREE.MeshStandardMaterial(value)])),[]);
  useEffect(()=>()=>{model.batches.forEach(b=>b.geometry.dispose());Object.values(materials).forEach(m=>m.dispose());},[model,materials]);
  return <group name="HygieneRoom.H1">
    <ambientLight intensity={.38} color="#f5faf8"/><directionalLight position={[2,5,2]} intensity={1.1} castShadow shadow-bias={-.0003} shadow-normalBias={.02}/>
    <pointLight position={[-1.1,2.65,0]} intensity={.44} distance={7} color="#f2faf7"/>
    <pointLight position={[1.1,2.65,1.5]} intensity={.32} distance={6} color="#f2faf7"/>
    {model.batches.map(b=><mesh key={b.name} name={'H1.'+b.name} geometry={b.geometry} material={materials[b.finish]} castShadow receiveShadow dispose={null}/>)}
    {model.signs.map(s=><Text key={s.name} name={s.name} position={s.position} rotation={s.rotation} fontSize={s.font} maxWidth={s.width} color="#eff4e9" anchorX="center" textAlign="center">{s.text}</Text>)}
    <HygieneStationAsset/>
  </group>;
}
