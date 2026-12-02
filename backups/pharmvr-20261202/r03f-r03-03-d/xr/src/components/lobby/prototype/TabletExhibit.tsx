import {usePresentationFrame as useFrame} from '../../../features/player-resume-r01/usePresentationFrame';
import {useEffect,useLayoutEffect,useMemo,useRef,useState} from 'react';
import {} from '@react-three/fiber';
import {useLobbyExhibitMotion,visualDelta} from '../../../features/learning-gallery-r01/LobbyExhibitMotion';
import {useGLTF} from '@react-three/drei';
import * as THREE from 'three';
import {CanvasSign} from '../AtriumPrimitives';
import {AtriumPlant} from './AtriumPlant';

const HERO='/assets/tabletting-hero/';
export const tabletStations=['Transfer granul','Kompresi tablet','Dedusting','Deteksi logam'] as const;

function exhibitSection(source:THREE.Object3D,name:string){
  let original:THREE.Object3D|undefined;
  source.traverse(node=>{
    if(node.userData.semanticName===name)original=node;
  });
  if(!original)throw new Error('Missing tablet exhibit section: '+name);
  original.updateWorldMatrix(true,false);
  const copy=original.clone(true);
  original.matrixWorld.decompose(copy.position,copy.quaternion,copy.scale);
  const section=new THREE.Group();
  section.name=name+' · museum display';
  section.add(copy);
  return section;
}

function mountSection(section:THREE.Group,x:number,y:number,z:number,scale:number){
  const bounds=new THREE.Box3().setFromObject(section);
  const center=bounds.getCenter(new THREE.Vector3());
  section.scale.setScalar(scale);
  section.position.set(x-center.x*scale,y-bounds.min.y*scale,z-center.z*scale);
  return section;
}

function TabletAnatomy(){
  const motion=useLobbyExhibitMotion();
  const [helpers,setHelpers]=useState<typeof import('../../tabletting/hero/heroModels')|null>(null);
  useEffect(()=>{
    if(!motion.enabled)return;
    let live=true;
    void import('../../tabletting/hero/heroModels').then(module=>{if(live)setHelpers(module);});
    return()=>{live=false;};
  },[motion.enabled]);
  const press=useGLTF(HERO+'press-body.glb','/assets/draco/').scene;
  const train=useGLTF(HERO+'process-train.glb','/assets/draco/').scene;
  const turret=useGLTF(HERO+'turret.glb','/assets/draco/').scene;
  const exhibit=useMemo(()=>{
    // Present original machine sections in a conceptual cutaway, with no controls or live operation.
    const anatomy=new THREE.Group();anatomy.name="Lobby tablet anatomy";
    const tooling=motion.enabled&&helpers?helpers.createHeroTurret(turret):null;
    const finishing=new THREE.Group();
    finishing.add(exhibitSection(train,'Transparent Tablet Deduster'),exhibitSection(train,'Pharma Tablet Metal Detector'));
    anatomy.add(
      mountSection(exhibitSection(press,'Feed assembly'),-1.33,1.72,-.26,1.25),
      mountSection(tooling?.root??exhibitSection(turret,'Turret static'),-1.33,.78,-.26,.88),
      mountSection(finishing,.48,.53,-.73,.46),
    );
    return {root:anatomy,tooling};
  },[press,train,turret,motion.enabled,helpers]);
  useEffect(()=>()=>exhibit.tooling?.dispose(),[exhibit]);
  useFrame((_,delta)=>{
    const dt=visualDelta(delta,motion.enabled&&motion.playing,!document.hidden);
    if(exhibit.tooling&&dt&&helpers)helpers.advanceHeroTurret(exhibit.tooling,dt,{status:'RUNNING',params:{turretSpeed:4}});
    exhibit.root.userData.turretAngle=exhibit.tooling?.root.rotation.y??0;
    exhibit.root.userData.punchUpperY=Number(exhibit.tooling?.root.userData.visualUpperY??0);
    exhibit.root.userData.punchHeights=exhibit.tooling?.uppers.map(p=>p.position.y)??[];
    exhibit.root.userData.visualOnly=true;
  });
  return <primitive object={exhibit.root} dispose={null}/>;
}

function roundedFootprint(width:number,length:number,radius:number){
  const x=width/2,z=length/2;
  const shape=new THREE.Shape();
  shape.moveTo(-x+radius,-z);shape.lineTo(x-radius,-z);
  shape.quadraticCurveTo(x,-z,x,-z+radius);
  shape.lineTo(x,z-radius);shape.quadraticCurveTo(x,z,x-radius,z);
  shape.lineTo(-x+radius,z);shape.quadraticCurveTo(-x,z,-x,z-radius);
  shape.lineTo(-x,-z+radius);shape.quadraticCurveTo(-x,-z,-x+radius,-z);
  shape.closePath();
  return shape;
}
const lowerShape=roundedFootprint(5.12,2.20,.54);
const lightShape=roundedFootprint(5.226,2.284,.54);
const deckShape=roundedFootprint(5.10,2.20,.54);
const plinthWall={depth:.346,bevelEnabled:true,bevelSegments:2,bevelSize:.027,bevelThickness:.025,curveSegments:12};
const deckEdge={depth:.069,bevelEnabled:true,bevelSegments:2,bevelSize:.018,bevelThickness:.015,curveSegments:12};

const profile=(pairs:[number,number][])=>pairs.map(([radius,height])=>new THREE.Vector2(radius,height));
const housing=profile([
  [0,0],[.65,0],[.72,.027],[.735,.057],[.735,.19],[.72,.215],[.61,.243],
  [.61,.272],[.67,.286],[.675,.321],[.65,.349],[.19,.349],[.19,.42],[0,.42],
]);
const feedRim=profile([
  [.438,0],[.453,.027],[.461,.063],[.46,.36],[.467,.38],[.467,.425],
  [.458,.447],[.414,.447],[.399,.424],[.399,.406],[.428,.406],[.431,.057],[.438,0],
]);
const driveCoupling=profile([
  [.118,0],[.166,.026],[.178,.057],[.178,.102],[.156,.126],[.156,.233],
  [.177,.254],[.177,.302],[.155,.321],[.118,.343],[.118,0],
]);
const tablet=profile([[0,0],[.138,0],[.159,.011],[.168,.028],[.167,.047],[.152,.063],[.122,.069],[0,.071]]);
const ribbonHalfWidth=.285;
const ribbon=new THREE.CatmullRomCurve3([
  [-.45,1.74,-.46],[.30,1.65,-.55],[1.12,1.48,-.50],[1.82,1.23,-.25],[1.89,1.03,.20],
  [1.39,.84,.60],[.63,.68,.737],[-.23,.57,.71],
].map(([x,y,z])=>new THREE.Vector3(x,y,z)));

function ribbonFrame(t:number){
  const center=ribbon.getPointAt(t);
  const tangent=ribbon.getTangentAt(t);
  const lateral=new THREE.Vector3(-tangent.z,0,tangent.x).normalize();
  const up=new THREE.Vector3().crossVectors(lateral,tangent).normalize();
  return {center,tangent,lateral,up};
}

type Edge=readonly [offset:number,height:number];
const edgePoint=({center,lateral}:ReturnType<typeof ribbonFrame>,[offset,height]:Edge)=>
  center.clone().addScaledVector(lateral,offset).add(new THREE.Vector3(0,height,0));
const ribbonSegments=52;
const frames=Array.from({length:ribbonSegments+1},(_,index)=>ribbonFrame(index/ribbonSegments));

function ribbonSurface(a:Edge,b:Edge,side=false){
  const positions:number[]=[],normals:number[]=[],indices:number[]=[];
  frames.forEach((frame,index)=>{
    const normal=side?frame.lateral:frame.up;
    positions.push(...edgePoint(frame,a).toArray(),...edgePoint(frame,b).toArray());
    normals.push(...normal.toArray(),...normal.toArray());
    const v=index*2;
    if(index<ribbonSegments)indices.push(v,v+1,v+2,v+1,v+3,v+2);
  });
  return {positions:new Float32Array(positions),normals:new Float32Array(normals),indices:new Uint16Array(indices)};
}
const deck=ribbonSurface([-ribbonHalfWidth,0],[ribbonHalfWidth,0]);
const guideRails=[-1,1].map(side=>{
  const offset=side*ribbonHalfWidth;
  return {
    glass:ribbonSurface([offset,.012],[offset,.165],true),
    rim:new THREE.CatmullRomCurve3(frames.map(frame=>edgePoint(frame,[offset,.168]))),
    lower:new THREE.CatmullRomCurve3(frames.map(frame=>edgePoint(frame,[offset,-.016]))),
  };
});
const specimens=Array.from({length:9},(_,i)=>ribbonFrame(.073+i*.107));
const columnPositions=[.025,.42,.60,.85].map(t=>ribbon.getPointAt(t));

function RibbonGeometry({surface}:{surface:ReturnType<typeof ribbonSurface>}){
  return <bufferGeometry>
    <bufferAttribute attach="attributes-position" args={[surface.positions,3]}/>
    <bufferAttribute attach="attributes-normal" args={[surface.normals,3]}/>
    <bufferAttribute attach="index" args={[surface.indices,1]}/>
  </bufferGeometry>;
}

function setSpecimens(mesh:THREE.InstancedMesh|null,mark:boolean,offset=0){
  if(!mesh)return;
  specimens.forEach((specimen,i)=>{
    const t=(.073+i*.107+offset)%1;
    const {center,tangent,lateral,up}=offset===0?specimen:ribbonFrame(t);
    const matrix=new THREE.Matrix4().makeBasis(tangent,up,lateral);
    const angle=i*.23;
    matrix.multiply(new THREE.Matrix4().makeRotationY(angle));
    if(offset!==0)matrix.scale(new THREE.Vector3().setScalar(Math.max(.001,Math.min(1,t/.04,(1-t)/.04))));
    matrix.setPosition(center.clone().addScaledVector(up,mark?.071:.006));
    mesh.setMatrixAt(i,matrix);
  });
  mesh.instanceMatrix.needsUpdate=true;
  mesh.computeBoundingSphere();
}

function TabletRibbon(){
  const motion=useLobbyExhibitMotion(),phase=useRef(0),tablets=useRef<THREE.InstancedMesh>(null),marks=useRef<THREE.InstancedMesh>(null),root=useRef<THREE.Group>(null);
  useLayoutEffect(()=>{setSpecimens(tablets.current,false);setSpecimens(marks.current,true);},[]);
  useFrame((_,delta)=>{
    const dt=visualDelta(delta,motion.enabled&&motion.playing,!document.hidden);
    if(dt){phase.current=(phase.current+dt*.075)%1;setSpecimens(tablets.current,false,phase.current);setSpecimens(marks.current,true,phase.current);}
    if(root.current){root.current.userData.ribbonPhase=phase.current;root.current.userData.playing=motion.playing;root.current.userData.firstTablet=tablets.current?Array.from(tablets.current.instanceMatrix.array).slice(12,15):[];}
  });
  return <group ref={root} name="Tablet specimen ribbon">
    {columnPositions.map(({x,y,z},i)=><mesh key={i} position={[x,(y+.5)/2,z]}>
      <cylinderGeometry args={[.039,.055,y-.50,16]}/>
      <meshStandardMaterial color="#aebdc6" metalness={.74} roughness={.30}/>
    </mesh>)}
    <mesh>
      <RibbonGeometry surface={deck}/>
      <meshPhysicalMaterial color="#84b4d1" metalness={.31} roughness={.22} clearcoat={.72}
        side={THREE.DoubleSide} transparent opacity={.76} depthWrite={false}/>
    </mesh>
    {guideRails.map(({glass,rim,lower},i)=><group key={i}>
      <mesh>
        <RibbonGeometry surface={glass}/>
        <meshPhysicalMaterial color="#bcdeef" metalness={.19} roughness={.18} clearcoat={.70}
          side={THREE.DoubleSide} transparent opacity={.30} depthWrite={false}/>
      </mesh>
      <mesh><tubeGeometry args={[rim,ribbonSegments,.012,6,false]}/>
        <meshStandardMaterial color="#d0e5ed" metalness={.63} roughness={.20}/>
      </mesh>
      <mesh><tubeGeometry args={[lower,ribbonSegments,.012,6,false]}/>
        <meshBasicMaterial color="#b1e6ff" toneMapped={false}/>
      </mesh>
    </group>)}
    <instancedMesh args={[undefined,undefined,specimens.length]} ref={tablets}>
      <latheGeometry args={[tablet,40]}/>
      <meshPhysicalMaterial color="#f2ede1" roughness={.37} clearcoat={.13}/>
    </instancedMesh>
    <instancedMesh args={[undefined,undefined,specimens.length]} ref={marks}>
      <boxGeometry args={[.213,.003,.009]}/>
      <meshStandardMaterial color="#acaea8" roughness={.62}/>
    </instancedMesh>
  </group>;
}

export function TabletExhibit(){
  return <group>
    <mesh position={[0,.039,0]} rotation={[-Math.PI/2,0,0]}>
      <extrudeGeometry args={[lowerShape,plinthWall]}/>
      <meshPhysicalMaterial color="#9caab1" metalness={.78} roughness={.24} clearcoat={.49}/>
    </mesh>
    <mesh position={[0,.102,0]} rotation={[-Math.PI/2,0,0]}>
      <extrudeGeometry args={[lightShape,{depth:.027,bevelEnabled:false,curveSegments:12}]}/>
      <meshBasicMaterial color="#a5dfff" toneMapped={false}/>
    </mesh>
    <mesh position={[0,.44,0]} rotation={[-Math.PI/2,0,0]}>
      <extrudeGeometry args={[deckShape,deckEdge]}/>
      <meshPhysicalMaterial color="#748992" metalness={.53} roughness={.29} clearcoat={.52}/>
    </mesh>
    <CanvasSign text="DARI GRANUL KE TABLET" sub="Pameran 01   /   Anatomi dan alur konseptual" width={3.83} height={.28} position={[0,.272,1.141]} bg="#173a51"/>
    <CanvasSign text="PAMERAN PRODUKSI TABLET" sub="Rotary press · transfer · dedusting · deteksi" width={3.54} height={.27}
      position={[0,.27,-1.142]} rotation={[0,Math.PI,0]} bg="#173a51"/>
    {[-1,1].map(side=><CanvasSign key={side} text={side<0?'ALUR PRODUKSI':'ROTARY TABLET PRESS'} sub="Pameran 01 · amati dari dekat"
      width={1.23} height={.21} position={[side*2.594,.269,0]} rotation={[0,side*Math.PI/2,0]} bg="#1b3e54"/>)}
    <mesh position={[-1.33,.517,-.26]}>
      <latheGeometry args={[housing,72]}/>
      <meshPhysicalMaterial color="#c3cbd0" metalness={.80} roughness={.24} clearcoat={.38}/>
    </mesh>
    <TabletAnatomy/>
    <mesh position={[-1.33,2.91,-.26]}>
      <latheGeometry args={[feedRim,64]}/>
      <meshPhysicalMaterial color="#c9d2d6" metalness={.90} roughness={.23} clearcoat={.33}/>
    </mesh>
    <mesh position={[-1.33,1.85,-.26]}>
      <latheGeometry args={[driveCoupling,40]}/>
      <meshPhysicalMaterial color="#aebcc4" metalness={.86} roughness={.24} clearcoat={.30}/>
    </mesh>
    <mesh position={[-1.33,1.216,-.26]}>
      <cylinderGeometry args={[.77,.77,.73,64,1,true]}/>
      <meshPhysicalMaterial color="#b9dcea" metalness={.25} roughness={.17} clearcoat={.58}
        transparent opacity={.16} depthWrite={false} side={THREE.DoubleSide}/>
    </mesh>
    <TabletRibbon/>
    <AtriumPlant at={[-2.24,.524,.50]} scale={.57} turn={.42}/>
    <AtriumPlant at={[2.24,.524,.52]} scale={.54} turn={1.4}/>
    <AtriumPlant at={[2.23,.524,-.68]} scale={.50} turn={.93}/>
    {tabletStations.map((name,i)=><CanvasSign key={name} text={name} sub={String(i+1).padStart(2,'0')} width={1.12} height={.23}
      position={[-1.78+1.19*i,.548,1.018]} rotation={[-.44,0,0]} bg="#24475a"/>)}
  </group>;
}
