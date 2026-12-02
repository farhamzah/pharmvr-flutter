import type {MutableRefObject,ComponentType} from 'react';
export type RoomPoint={x:number;z:number};
export type RoomFrame={x:number;z:number;yaw:number};
export interface RoomProbe {x:number;z:number;yaw:number|null;door:number;calls:number;triangles:number;frame_ms:number}
export interface HostMotionPort {
 /** Room-local head position, supplied by the sole host movement owner. */
 getLocalPosition:()=>RoomPoint|null;
 getLocalYaw?:()=>number;
 onMovementLockChange?:(locked:boolean)=>void;
}
export interface MotionProps {
 motion?:HostMotionPort; onExit:()=>void; onProbe?:(p:RoomProbe)=>void;
 door:MutableRefObject<number>; frozen:boolean; audio?:(kind:'step'|'door')=>void;
}
export interface RoomProps {
 /** Explicit accepted host frame. Upstream proposed room anchors are NOT defaults. */
 frame:RoomFrame; doorNumber:string; onExit:()=>void; motion?:HostMotionPort;
 motionAdapter?:ComponentType<MotionProps>; doorRef?:MutableRefObject<number>;
 onProbe?:(p:RoomProbe)=>void; audio?:(kind:'step'|'door')=>void;
 assetsBase?:string; dracoBase:string;
 /** Off by default: the host owns scene environment and renderer settings. */
 ownsEnvironment?:boolean; onGestureLock?:(locked:boolean)=>void;
}
