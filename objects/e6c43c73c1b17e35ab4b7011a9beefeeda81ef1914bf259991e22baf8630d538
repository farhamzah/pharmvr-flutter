import {useEffect,useLayoutEffect,useMemo,useRef,type MutableRefObject} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import {useXR} from '@react-three/xr';
import * as THREE from 'three';
import {useAppStore} from '../../stores/useAppStore';
import {premiumFrame,type PremiumInput} from '../../components/navigation/premiumControlProfile';
import {useLobbyInputMode} from '../../components/navigation/useLobbyInputMode';
import {gazeTarget} from '../../components/xr/gazeTarget';
import {XRTravelStop,useXRSnapTurn} from '../../components/xr/XRComfort';
import {toHostWorld,toRoomLocal} from './leaf/contracts';
import type {RoomFrame} from './leaf/host/types';
import {constrainOfficeMove,mayTravelOffice,officeTravelStops,type RoomPoint} from './roomMovement';
import type {OfficeReviewRoom as FactoryReviewRoom} from './reviewAccess';

export function OfficeReviewMotion({room,frame,input,position,door,frozen,live,select,probe}:{
  room:FactoryReviewRoom;frame:RoomFrame;input:MutableRefObject<PremiumInput>;position:MutableRefObject<RoomPoint>;
  door:MutableRefObject<number>;frozen:boolean;live:()=>boolean;select:MutableRefObject<boolean>;
  probe?:(pose:{x:number;z:number;yaw:number;door:number;calls:number;triangles:number})=>void;
}){
  const {camera,scene}=useThree(),{isPresenting,player}=useXR(),platform=useAppStore(s=>s.platform);
  const mode=useLobbyInputMode();
  const head=useRef(new THREE.Vector3()),forward=useRef(new THREE.Vector3()),lastXR=useRef(false),tick=useRef(0);
  const ray=useMemo(()=>new THREE.Raycaster(),[]);
  useXRSnapTurn(frozen||!live());
  useLayoutEffect(()=>{
    if(!(camera instanceof THREE.PerspectiveCamera))return;
    const old={fov:camera.fov,near:camera.near,far:camera.far};
    Object.assign(camera,{fov:62,near:.08,far:65});camera.updateProjectionMatrix();
    return()=>{Object.assign(camera,old);camera.updateProjectionMatrix();};
  },[camera]);
  useEffect(()=>()=>{input.current.keys.clear();input.current.stick={x:0,y:0};select.current=false;},[input,select]);
  useFrame(({gl},dt)=>{
    const blocked=frozen||!live(),before=position.current,controls=input.current;
    let next=before;
    if(isPresenting){
      camera.getWorldPosition(head.current);
      if(!lastXR.current){
        const target=toHostWorld(before,frame);player.position.x+=target.x-head.current.x;player.position.z+=target.z-head.current.z;
      }else{
        const candidate=toRoomLocal(head.current,frame);
        if(!blocked)next=constrainOfficeMove(room,before,candidate,door.current);
        const target=toHostWorld(next,frame);player.position.x+=target.x-head.current.x;player.position.z+=target.z-head.current.z;
      }
      lastXR.current=true;
      camera.getWorldDirection(forward.current);controls.yaw=Math.atan2(-forward.current.x,-forward.current.z);
      controls.pitch=Math.asin(THREE.MathUtils.clamp(forward.current.y,-1,1));
    }else{
      if(lastXR.current){player.position.set(0,0,0);player.quaternion.identity();}lastXR.current=false;
      if(platform==='cardboard'){
        camera.getWorldDirection(forward.current);controls.yaw=Math.atan2(-forward.current.x,-forward.current.z);
        controls.pitch=Math.asin(THREE.MathUtils.clamp(forward.current.y,-1,1));
      }else{
        const move=premiumFrame(controls,dt);controls.yaw=move.yaw;controls.pitch=move.pitch;
        const world=toHostWorld(before,frame);
        if(!blocked)next=constrainOfficeMove(room,before,toRoomLocal({x:world.x+move.dx,z:world.z+move.dz},frame),door.current);
        camera.rotation.set(controls.pitch,controls.yaw,0,'YXZ');
      }
      const world=toHostWorld(next,frame);camera.position.set(world.x,1.65,world.z);
    }
    position.current=next;
    if(select.current){
      select.current=false;
      if(!blocked&&!isPresenting&&platform!=='cardboard'){
        camera.getWorldPosition(ray.ray.origin);camera.getWorldDirection(ray.ray.direction);ray.far=3.7;
        const target=gazeTarget(ray.intersectObjects(scene.children,true),scene,mode);
        target?.userData.onClick?.();
      }
    }
    tick.current+=dt;
    if(probe&&tick.current>.2){tick.current=0;const world=toHostWorld(next,frame);probe({...world,yaw:controls.yaw,door:door.current,calls:gl.info.render.calls,triangles:gl.info.render.triangles});}
  },-2);
  const allowed=(point:RoomPoint)=>!frozen&&live()&&(isPresenting||platform==='cardboard')&&mayTravelOffice(room,position.current,point,door.current);
  const teleport=(point:RoomPoint)=>{
    if(!allowed(point))return;
    const world=toHostWorld(point,frame);
    if(isPresenting){camera.getWorldPosition(head.current);player.position.x+=world.x-head.current.x;player.position.z+=world.z-head.current.z;}
    else camera.position.set(world.x,camera.position.y,world.z);
    position.current={...point};
  };
  return <>{officeTravelStops.map(([x,z])=>{
    const local={x,z},world=toHostWorld(local,frame);
    return <XRTravelStop key={x+':'+z} id={'office-'+room+'-travel-'+x+':'+z} at={[world.x,world.z]}
      canActivate={()=>allowed(local)} activate={()=>teleport(local)}/>;
  })}</>;
}
