import {useEffect,useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import {advanceDoor,crossedExit,finitePoint} from './door.js';
import type {MotionProps,RoomPoint} from './types.js';
export type {RoomProps,RoomProbe,HostMotionPort,MotionProps} from './types.js';
/** Read-only observer of host pose. It never creates input or writes a pose. */
export function HostedMotion({motion,onExit,onProbe,door,frozen,audio}:MotionProps){
 const previous=useRef<RoomPoint|null>(null),exited=useRef(false),tick=useRef(0),stride=useRef(0);
 useEffect(()=>{motion?.onMovementLockChange?.(frozen);return()=>motion?.onMovementLockChange?.(false);},[motion,frozen]);
 useFrame((state,dt)=>{
  if(!motion)return;
  const p=motion.getLocalPosition();if(!finitePoint(p)){previous.current=null;return;}
  const old=door.current;door.current=advanceDoor(old,p,dt,frozen);
  if(old<.03&&door.current>=.03)audio?.('door');
  const before=previous.current;
  if(before&&!frozen){stride.current+=Math.hypot(p.x-before.x,p.z-before.z);if(stride.current>.65){stride.current=0;audio?.('step');}}
  previous.current={...p};
  if(!exited.current&&crossedExit(before,p,door.current,frozen)){exited.current=true;onExit();}
  tick.current+=dt;if(tick.current>.3){tick.current=0;onProbe?.({x:p.x,z:p.z,yaw:motion.getLocalYaw?motion.getLocalYaw():null,door:door.current,calls:state.gl.info.render.calls,triangles:state.gl.info.render.triangles,frame_ms:dt*1000});}
 });return null;
}
