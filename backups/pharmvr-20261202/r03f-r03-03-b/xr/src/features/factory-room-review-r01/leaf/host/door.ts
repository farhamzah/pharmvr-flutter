import type {RoomPoint} from './types.js';
export const EXIT_Z=6.85;
export function finitePoint(p:RoomPoint|null):p is RoomPoint {return !!p&&Number.isFinite(p.x)&&Number.isFinite(p.z);}
/** Request only on a real outward crossing; mounting outside never exits. */
export function crossedExit(previous:RoomPoint|null,next:RoomPoint,door:number,frozen:boolean):boolean {
 return finitePoint(previous)&&finitePoint(next)&&!frozen&&Number.isFinite(door)&&door>=.96
  &&previous.z<=EXIT_Z&&next.z>EXIT_Z&&next.z<=7.01&&Math.abs(next.x)<=.92;
}
export function advanceDoor(door:number,p:RoomPoint,dt:number,frozen:boolean){
 if(!finitePoint(p)||!Number.isFinite(door)||!Number.isFinite(dt)||dt<0)return door;
 if(frozen)return door;
 const target=Math.abs(p.x)<1.7&&p.z>3.5?1:0;
 return Math.max(0,Math.min(1,door+(target-door)*(1-Math.exp(-5*Math.min(dt,.045)))));
}
