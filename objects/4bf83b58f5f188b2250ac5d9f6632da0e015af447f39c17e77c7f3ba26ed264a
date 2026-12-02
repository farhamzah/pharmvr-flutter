import * as PPIC from './ppic/roomMovement.js';
import * as Purchasing from './purchasing-vendor/roomMovement.js';
import {canStandEngineering,moveEngineering,ENGINEERING_OBSTACLES} from './engineering/index.js';
import type {RoomFrame,RoomPoint} from './host/types.js';
export type OfficeKind='ppic'|'purchasing'|'engineering';
const modules={ppic:PPIC,purchasing:Purchasing};
export function getRoomContract(kind:OfficeKind){const m=kind==='engineering'?{PPIC_FRAME:{x:0,z:0,yaw:0},PPIC_OBSTACLES:ENGINEERING_OBSTACLES,canStandPPIC:canStandEngineering,movePPIC:moveEngineering}:modules[kind];return {
 status:'DATA_DEMO_NOT_AUTHORIZATION' as const,units:'metres' as const,coordinates:'room-local' as const,
 proposedFrame:{...m.PPIC_FRAME},frameAccepted:false,bodyRadius:.24,radiusIncluded:false,
 floorRegions:[{minX:-5.32,maxX:5.32,minZ:-5.22,maxZ:5.5},{minX:-1.16,maxX:1.16,minZ:5.49,maxZ:7.25}],
 obstacles:m.PPIC_OBSTACLES.map(o=>({minX:o.x-o.width/2,maxX:o.x+o.width/2,minZ:o.z-o.depth/2,maxZ:o.z+o.depth/2})),
 door:{center:[0,0,5.5] as const,inward:[0,0,-1] as const,leafTravel:1.17,leafWidth:1.1,clearHalfWidth:1.16,gateHalfDepth:.30,returnZ:6.85,landingMaxZ:7.25},
 /** Already applies .24 clearance exactly once. Do not inflate its output again. */
 canStand:(p:RoomPoint,door:number)=>Number.isFinite(p.x)&&Number.isFinite(p.z)&&Number.isFinite(door)&&door>=0&&door<=1&&m.canStandPPIC(p,door),
 constrainMove:(from:RoomPoint,to:RoomPoint,door:number)=>{
  if(![from.x,from.z,to.x,to.z,door].every(Number.isFinite)||door<0||door>1||!m.canStandPPIC(from,door))return {...from};
  return m.movePPIC(from,to.x-from.x,to.z-from.z,door);
 }
};}
export function toHostWorld(p:RoomPoint,frame:RoomFrame):RoomPoint{return{x:frame.x+p.x*Math.cos(frame.yaw)+p.z*Math.sin(frame.yaw),z:frame.z-p.x*Math.sin(frame.yaw)+p.z*Math.cos(frame.yaw)};}
export function toRoomLocal(p:RoomPoint,frame:RoomFrame):RoomPoint{const x=p.x-frame.x,z=p.z-frame.z;return{x:x*Math.cos(frame.yaw)-z*Math.sin(frame.yaw),z:x*Math.sin(frame.yaw)+z*Math.cos(frame.yaw)};}
