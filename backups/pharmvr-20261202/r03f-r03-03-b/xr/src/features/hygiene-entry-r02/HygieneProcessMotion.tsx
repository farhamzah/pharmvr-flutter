
import {useCallback,useMemo,useRef,type MutableRefObject}from'react';
import {useGLTF}from'@react-three/drei';
import {useFrame}from'@react-three/fiber';
import * as THREE from'three';
import{clone as cloneSkeleton}from'three/examples/jsm/utils/SkeletonUtils.js';
import{washPresentation,phase,ease,mix,type HandPose,type MotionCue,type MotionTiming}from'./processMotion';
import type{EntryState}from'./entryModel';

export const PROCESS_ASSET=import.meta.env.BASE_URL+'assets/hygiene-r03/process-and-door-r03-final.glb';
const emptyHit=()=>{};
function sourceNode(scene:THREE.Group,name:string){const item=scene.getObjectByName(name);if(!item)throw Error('Missing R03 asset '+name);return item;}
export function DetailModel({name,position=[0,0,0],rotation=[0,0,0]}:{name:string;position?:[number,number,number];rotation?:[number,number,number]}) {
  const{scene}=useGLTF(PROCESS_ASSET,false);
  const model=useMemo(()=>sourceNode(scene,name).clone(true),[scene,name]);
  return<group position={position} rotation={rotation}><primitive object={model} dispose={null}/></group>;
}

function makeArmConnector(){
  const rings=9,sides=12,positions=new Float32Array(rings*sides*3),normals=new Float32Array(positions.length),indices=[];
  for(let r=1;r<rings;r++)for(let i=0;i<sides;i++){const a=(r-1)*sides+i,b=(r-1)*sides+(i+1)%sides,c=r*sides+i,d=r*sides+(i+1)%sides;indices.push(a,b,c,b,d,c);}
  return{rings,sides,positions,normals,indices:new Uint16Array(indices),p0:new THREE.Vector3(),p1:new THREE.Vector3(),p2:new THREE.Vector3(),p3:new THREE.Vector3(),
    q:new THREE.Quaternion(),x:new THREE.Vector3(),y:new THREE.Vector3(),z:new THREE.Vector3(),tangent:new THREE.Vector3(),point:new THREE.Vector3(),normal:new THREE.Vector3(),right:new THREE.Vector3(),forward:new THREE.Vector3(),up:new THREE.Vector3(0,1,0),bounds:new THREE.Sphere()};
}
function updateArmConnector(c:ReturnType<typeof makeArmConnector>,hand:THREE.Group,owner:THREE.Object3D,camera:THREE.Camera,mirror:boolean,fixedAnchor:boolean){
  hand.updateMatrix();
  c.p0.set(0,-.001,.235).applyMatrix4(hand.matrix);
  c.z.set(0,0,1).applyQuaternion(hand.quaternion).normalize();
  if(fixedAnchor){
    const side=mirror?-1:1;
    c.p1.set(c.p0.x+side*.016,c.p0.y-.048,c.p0.z+.17);
    c.p2.set(side*.197,1.04,.82);
    c.p3.set(side*.224,1.21,1.15);
  }else{
    c.p1.copy(c.p0).addScaledVector(c.z,.16);
    camera.getWorldPosition(c.p3);
    c.right.setFromMatrixColumn(camera.matrixWorld,0);
    c.forward.setFromMatrixColumn(camera.matrixWorld,2).multiplyScalar(-1);
    c.p3.addScaledVector(c.right,mirror?-.17:.17).addScaledVector(c.forward,.08);c.p3.y-=.51;
    owner.worldToLocal(c.p3);
    c.p2.copy(c.p3);c.p2.y-=.13;
  }
  for(let r=0;r<c.rings;r++){
    const t=r/(c.rings-1),u=1-t;
    c.point.set(0,0,0).addScaledVector(c.p0,u*u*u).addScaledVector(c.p1,3*u*u*t).addScaledVector(c.p2,3*u*t*t).addScaledVector(c.p3,t*t*t);
    c.tangent.copy(c.p1).sub(c.p0).multiplyScalar(3*u*u).addScaledVector(c.normal.copy(c.p2).sub(c.p1),6*u*t).addScaledVector(c.normal.copy(c.p3).sub(c.p2),3*t*t).normalize();
    if(fixedAnchor){
      c.x.crossVectors(c.up,c.tangent).normalize();
      c.y.crossVectors(c.tangent,c.x).normalize();
    }else{
      c.q.setFromUnitVectors(c.z,c.tangent);
      c.x.set(1,0,0).applyQuaternion(hand.quaternion).applyQuaternion(c.q);
      c.y.set(0,1,0).applyQuaternion(hand.quaternion).applyQuaternion(c.q);
    }
    const rx=fixedAnchor?mix(.038,.054,t):mix(.043,.069,t);
    const ry=fixedAnchor?mix(.026,.044,t):mix(.029,.052,t);
    for(let i=0;i<c.sides;i++){
      const a=i/c.sides*Math.PI*2,idx=(r*c.sides+i)*3;
      c.normal.copy(c.x).multiplyScalar(Math.cos(a)).addScaledVector(c.y,Math.sin(a)).normalize();
      c.normals[idx]=c.normal.x;c.normals[idx+1]=c.normal.y;c.normals[idx+2]=c.normal.z;
      c.normal.copy(c.point).addScaledVector(c.x,rx*Math.cos(a)).addScaledVector(c.y,ry*Math.sin(a));
      c.positions[idx]=c.normal.x;c.positions[idx+1]=c.normal.y;c.positions[idx+2]=c.normal.z;
    }
  }
  c.bounds.center.copy(c.p0).lerp(c.p3,.5);c.bounds.radius=c.p0.distanceTo(c.p3)*.6+.25;
}

/** One instance owns its own bones/Skeleton. Geometry/material stay in the unchanged GLTF cache.
 * An intrinsic sibling Skeleton is disposed by Fiber on actual removal, never by effect replay.
 */
export function ArticulatedHand({mirror=false,pose,visible=true,name='Hand',washSleeves=false}:{mirror?:boolean;pose:()=>HandPose;visible?:boolean;name?:string;washSleeves?:boolean}) {
  const{scene}=useGLTF(PROCESS_ASSET,false),parent=useRef<THREE.Group>(null),arm=useRef<THREE.Mesh>(null),armGeometry=useRef<THREE.BufferGeometry>(null);
  const connector=useMemo(()=>makeArmConnector(),[]);
  const resource=useMemo(()=>{
    const model=cloneSkeleton(sourceNode(scene,'HandRight'))as THREE.Group;
    const skins:THREE.SkinnedMesh[]=[];
    model.traverse(o=>{if(o instanceof THREE.Mesh){o.raycast=emptyHit;if(o instanceof THREE.SkinnedMesh){
      skins.push(o);if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();
      o.boundingSphere=o.geometry.boundingSphere!.clone();o.boundingSphere.radius+=.16;
    }}});
    if(!skins.length)throw Error('R03 hand has no skinned surface');
    const bones=skins[0].skeleton.bones,inverses=skins[0].skeleton.boneInverses;
    return{model,skins,bones,inverses,rest:bones.map(b=>b.quaternion.clone()),temp:new THREE.Quaternion(),turn:new THREE.Quaternion(),posed:false,
      target:new THREE.Quaternion(),euler:new THREE.Euler(),axisX:new THREE.Vector3(1,0,0),axisZ:new THREE.Vector3(0,0,1)};
  },[scene]);
  const attach=useCallback((_owner:unknown,skeleton:unknown)=>{
    if(!(skeleton instanceof THREE.Skeleton))throw Error('Expected an instance-owned Skeleton');
    const previous=resource.skins.map(mesh=>mesh.skeleton);
    resource.skins.forEach(mesh=>mesh.bind(skeleton,mesh.bindMatrix));
    return()=>{resource.skins.forEach((mesh,i)=>{mesh.skeleton=previous[i];});};
  },[resource]);
  useFrame((_,dt)=>{
    const root=parent.current;if(!root)return;if(root.parent?.visible===false){if(arm.current)arm.current.visible=false;return;}if(arm.current)arm.current.visible=true;
    const p=pose(),alpha=resource.posed?1-Math.exp(-18*Math.min(.07,dt)):1;resource.posed=true;
    root.position.x=mix(root.position.x,p.p[0],alpha);root.position.y=mix(root.position.y,p.p[1],alpha);root.position.z=mix(root.position.z,p.p[2],alpha);
    resource.euler.set(...p.r,'XYZ');resource.target.setFromEuler(resource.euler);root.quaternion.slerp(resource.target,alpha);
    if(armGeometry.current&&root.parent){updateArmConnector(connector,root,root.parent,_.camera,mirror,washSleeves);armGeometry.current.attributes.position.needsUpdate=true;armGeometry.current.attributes.normal.needsUpdate=true;armGeometry.current.boundingSphere=connector.bounds;}
    resource.bones.forEach((bone,i)=>{
      if(bone.name==='wrist')return;
      const finger=bone.name.split('_')[0],joint=Number(bone.name.slice(-1));
      const curl=finger==='thumb'?p.thumb:p.curl;
      resource.temp.copy(resource.rest[i]).multiply(resource.turn.setFromAxisAngle(resource.axisX,-curl*(joint===1?.8:1)));
      if(joint===1&&finger!=='thumb'){
        const offset={index:-1.3,middle:-.3,ring:.5,little:1.3}[finger as'index'|'middle'|'ring'|'little']??0;
        resource.temp.multiply(resource.turn.setFromAxisAngle(resource.axisZ,p.spread*offset));
      }
      bone.quaternion.slerp(resource.temp,alpha);
    });
  });
  return<><group ref={parent} name={'HygieneR03.'+name} visible={visible} scale={[mirror?-1:1,1,1]}>
    <primitive object={resource.model} dispose={null}/>
    <skeleton args={[resource.bones,resource.inverses]} attach={attach}/>
  </group>
  <mesh ref={arm} visible={visible} raycast={emptyHit} name={"HygieneR03."+name+".Arm"}>
    <bufferGeometry ref={armGeometry} onUpdate={geometry=>{
      if(!washSleeves||geometry.groups.length)return;
      const wrist=connector.sides*6;
      geometry.addGroup(0,wrist,0);geometry.addGroup(wrist,connector.indices.length-wrist,1);
    }}>
      <bufferAttribute attach="attributes-position" args={[connector.positions,3]}/>
      <bufferAttribute attach="attributes-normal" args={[connector.normals,3]}/>
      <bufferAttribute attach="index" args={[connector.indices,1]}/>
    </bufferGeometry>
    {washSleeves?<><meshStandardMaterial attach="material-0" color="#c59a7f" roughness={.61}/>
      <meshStandardMaterial attach="material-1" color="#7997aa" roughness={.88}/></>:<meshStandardMaterial color="#c59a7f" roughness={.54}/>}
  </mesh></>;
}
export function WashMotion({state,motion,canAnimate}:{state:EntryState;motion:MutableRefObject<MotionTiming|null>;canAnimate?:()=>boolean}) {
  const root=useRef<THREE.Group>(null),foam=useRef<THREE.InstancedMesh>(null),air=useRef<THREE.InstancedMesh>(null),drop=useRef<THREE.Mesh>(null);
  const foamMat=useRef<THREE.MeshStandardMaterial>(null),airMat=useRef<THREE.MeshBasicMaterial>(null);
  const sample=useRef(washPresentation(state.index,motion.current,performance.now()));
  const foamPoint=useMemo(()=>new THREE.Vector3(),[]),foamRotation=useMemo(()=>new THREE.Euler(),[]);
  const dummy=useMemo(()=>new THREE.Object3D(),[]);
  useFrame(()=>{
    if(canAnimate&&!canAnimate())return;
    if(state.index<10||state.index>15){if(root.current)root.current.visible=false;return;}
    const p=washPresentation(state.index,motion.current,performance.now());sample.current=p;
    if(root.current)root.current.visible=p.visible;
    if(foam.current&&foamMat.current){
      foam.current.visible=p.visible&&p.foam>.015;foamMat.current.opacity=.88*p.foam;
      const center=[(p.left.p[0]+p.right.p[0])/2,(p.left.p[1]+p.right.p[1])/2+.015,(p.left.p[2]+p.right.p[2])/2-.085];
      for(let i=0;i<26;i++){
        const h=i<13?p.left:p.right,j=i%13,mirror=i<13?-1:1;
        foamRotation.set(...h.r);
        foamPoint.set(mirror*((j%3-1)*.023),.017+(j%2)*.001,-.025-(Math.floor(j/3)%3)*.018).applyEuler(foamRotation);
        dummy.position.set(foamPoint.x+h.p[0],foamPoint.y+h.p[1],foamPoint.z+h.p[2]);
        dummy.rotation.copy(foamRotation);
        if(j%6===0)dummy.scale.set(3.8,.30,4.0);else dummy.scale.set(.72+(j%3)*.15,.65,.85);
        dummy.updateMatrix();foam.current.setMatrixAt(i,dummy.matrix);
      }
      foam.current.instanceMatrix.needsUpdate=true;
      if(!foam.current.boundingSphere)foam.current.boundingSphere=new THREE.Sphere();
      foam.current.boundingSphere.center.set(...center as[number,number,number]);foam.current.boundingSphere.radius=.22;
    }
    if(drop.current){drop.current.visible=p.soap>.02;drop.current.position.set(-.57,1.306-.032*p.soap,-.196);drop.current.scale.set(.8,1+p.soap*2,.8);}
    if(air.current&&airMat.current){
      air.current.visible=p.air>.05;airMat.current.opacity=.13*p.air;dummy.rotation.set(0,0,0);
      for(let i=0;i<8;i++){
        dummy.position.set(.51+(i%4)*.033,1.055-.06*((p.t*9+i/8)%1),-.165+(i>3?.016:0));
        dummy.scale.set(.7,1.4,.7);dummy.updateMatrix();air.current.setMatrixAt(i,dummy.matrix);
      }
      air.current.instanceMatrix.needsUpdate=true;if(!air.current.boundingSphere)air.current.boundingSphere=new THREE.Sphere(new THREE.Vector3(.56,1.02,-.15),.23);
    }
  },-1);
  return<group ref={root} visible={false} name="HygieneR03.HandwashDemonstration">
    <ArticulatedHand washSleeves mirror name="WashLeft" pose={()=>sample.current.left}/>
    <ArticulatedHand washSleeves name="WashRight" pose={()=>sample.current.right}/>
    <instancedMesh ref={foam} args={[undefined,undefined,26]} visible={false} raycast={emptyHit}>
      <sphereGeometry args={[.0042,8,6]}/><meshStandardMaterial ref={foamMat} color="#f4fbfc" roughness={.30} transparent depthWrite={false}/>
    </instancedMesh>
    <mesh ref={drop} visible={false} raycast={emptyHit}><sphereGeometry args={[.0045,10,8]}/><meshStandardMaterial color="#fff6d7" roughness={.28}/></mesh>
    <instancedMesh ref={air} args={[undefined,undefined,8]} visible={false} raycast={emptyHit}>
      <cylinderGeometry args={[.001,.0006,.036,6]}/><meshBasicMaterial ref={airMat} color="#d7f0fc" transparent depthWrite={false}/>
    </instancedMesh>
  </group>;
}
export function FlowingWater({running,onHands=false,canAnimate}:{running:boolean;onHands?:boolean;canAnimate?:()=>boolean}) {
  const flow=useRef<THREE.InstancedMesh>(null),splash=useRef<THREE.InstancedMesh>(null),ring=useRef<THREE.Mesh>(null);
  const dummy=useMemo(()=>new THREE.Object3D(),[]);
  useFrame(({clock})=>{
    if(!running||(canAnimate&&!canAnimate()))return;
    const drop=onHands?.108:.315;
    const time=clock.elapsedTime;
    for(const[ref,count]of[[flow,13],[splash,16]]as const){
      if(!ref.current)continue;
      for(let i=0;i<count;i++){
        const t=(time*(ref===flow?1.8:2.5)+i/count)%1,a=i*2.399963;
        if(ref===flow){dummy.position.set(.003*Math.sin(a+time*2),-.010-t*(drop-.010),.003*Math.cos(a+time*2));dummy.scale.set(.7,1.2+.6*Math.sin(i+time*8),.7);}
        else{const r=.012+t*.061;dummy.position.set(Math.cos(a)*r,-drop+.03*Math.sin(Math.PI*t),Math.sin(a)*r);dummy.scale.setScalar(1-t*.7);}
        dummy.updateMatrix();ref.current.setMatrixAt(i,dummy.matrix);
      }
      ref.current.instanceMatrix.needsUpdate=true;if(!ref.current.boundingSphere)ref.current.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,-.15,0),.26);
    }
    if(ring.current)ring.current.scale.setScalar(1+.15*Math.sin(time*11));
  });
  return<group position={[0,1.074,.064]} visible={running} name="HygieneR03.RunningWater">
    <mesh position={[0,onHands?-.054:-.157,0]} raycast={emptyHit}><cylinderGeometry args={[.006,.009,onHands?.108:.314,12]}/><meshStandardMaterial color="#d2f1f9" roughness={.13} transparent opacity={.45} depthWrite={false}/></mesh>
    <instancedMesh ref={flow} args={[undefined,undefined,13]} raycast={emptyHit}><sphereGeometry args={[.0035,7,5]}/><meshStandardMaterial color="#d1f1ff" roughness={.16} transparent opacity={.68} depthWrite={false}/></instancedMesh>
    <instancedMesh ref={splash} args={[undefined,undefined,16]} raycast={emptyHit}><sphereGeometry args={[.0028,6,5]}/><meshStandardMaterial color="#dcf9ff" roughness={.18} transparent opacity={.62} depthWrite={false}/></instancedMesh>
    <mesh ref={ring} visible={!onHands} position={[0,-.315,0]} rotation={[-Math.PI/2,0,0]} raycast={emptyHit}><ringGeometry args={[.026,.0275,36]}/><meshBasicMaterial color="#b9e9f1" transparent opacity={.42} depthWrite={false}/></mesh>
  </group>;
}
/** Only the held prop moves. Placement at the existing locker shelf never creates learning evidence. */
export function PersonalItemsMotion({state,motion}:{state:EntryState;motion:MutableRefObject<MotionCue|null>}) {
  const root=useRef<THREE.Group>(null),phone=useRef<THREE.Group>(null);
  const pose=useRef<HandPose>({p:[-2.15,1.12,-1.45],r:[.05,Math.PI/2,.0],curl:.6,thumb:.5,spread:0});
  useFrame(()=>{
    const m=motion.current,t=phase(m,performance.now()),item=state.index===8&&m?.action==='storeItems',shoe=state.index===3&&m?.action==='storeShoes',active=(item||shoe)&&t<1;
    if(root.current)root.current.visible=active;
    const reach=ease(Math.min(1,t/.68)),returning=t>.73?ease((t-.73)/.27):0;
    const x=mix(-2.10,-2.85,reach)+.52*returning,y=mix(1.16,1.042,reach)-.12*returning;
    if(shoe){const u=ease(t);pose.current={p:[mix(-2.02,-2.83,u)+.13,mix(.06,.16,u)+.22*Math.sin(Math.PI*u)+.11,mix(1.40,1.65,u)+.06],r:[.15,Math.PI/2,-.20],curl:.66,thumb:.5,spread:0};}
    else pose.current={p:[x+.14,y+.028,-1.45],r:[.10,Math.PI/2,-.10],curl:.66*(1-returning),thumb:.48,spread:0};
    if(phone.current){phone.current.visible=item&&active&&t<.68;phone.current.position.set(x,y,-1.45);}
  });
  return<group ref={root} visible={false} name="HygieneR03.StoringItems">
    <ArticulatedHand name="TransferRight" pose={()=>pose.current}/>
    <group ref={phone}><DetailModel name="PersonalPhone"/></group>
  </group>;
}

