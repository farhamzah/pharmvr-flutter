import {portalPoint,portals,type LobbyPose} from '../../components/lobby/factory/factoryLayout';
import {getRoomContract,toHostWorld,toRoomLocal} from './leaf/contracts';
import type {RoomFrame} from './leaf/host/types';
import type {OfficeReviewRoom as FactoryReviewRoom} from './reviewAccess';
import {crossedExit,EXIT_Z} from './leaf/host/door';
export type RoomPoint={x:number;z:number};
// The only outer landing crosses the return threshold. No overlapping entry marker.
export const officeTravelStops:readonly (readonly [number,number])[]=[[0,4.45],[0,2.2],[-2.5,2.1],[2.5,2.1],[-3.1,-2.7],[3.1,-2.7],[0,-3.8],[0,6.96]];
export function reviewFrame(room:FactoryReviewRoom):RoomFrame {
  const portal=portals.find(p=>p.id===room)!;
  const door=portalPoint(portal,0,-portal.depth+.12);
  const frame={x:0,z:0,yaw:portal.yaw};
  const offset=toHostWorld({x:0,z:getRoomContract(room).door.center[2]},frame);
  return {x:door.x-offset.x,z:door.z-offset.z,yaw:frame.yaw};
}
export function reviewInitialPoint(room:FactoryReviewRoom,pose?:LobbyPose):RoomPoint {
  const local=pose&&toRoomLocal(pose,reviewFrame(room));
  // Only the existing inner-door approach can supply an initial host pose.
  if(local&&Number.isFinite(local.x)&&Number.isFinite(local.z)&&Math.abs(local.x)<=.8&&local.z>=6.1&&local.z<=6.8)
    return local;
  return {x:0,z:6.65};
}
/** Straight, sampled relocation; furniture/door sliding is never a teleport shortcut. */
export function mayTravelOffice(room:FactoryReviewRoom,from:RoomPoint,to:RoomPoint,door:number):boolean {
  const contract=getRoomContract(room);
  if(!contract.canStand(from,door)||!contract.canStand(to,door))return false;
  if(from.z<=EXIT_Z&&to.z>EXIT_Z&&!crossedExit(from,to,door,false))return false;
  const n=Math.max(1,Math.ceil(Math.hypot(to.x-from.x,to.z-from.z)/.08));
  for(let i=1;i<=n;i++){
    const p={x:from.x+(to.x-from.x)*i/n,z:from.z+(to.z-from.z)*i/n};
    if(!contract.canStand(p,door))return false;
  }
  return true;
}
/** Apply the same exit eligibility as the original observer before a body crossing. */
export function constrainOfficeMove(room:FactoryReviewRoom,from:RoomPoint,to:RoomPoint,door:number):RoomPoint {
  const contract=getRoomContract(room),next=contract.constrainMove(from,to,door);
  if(from.z<=EXIT_Z&&next.z>EXIT_Z&&!crossedExit(from,next,door,false))
    return contract.constrainMove(from,{x:next.x,z:EXIT_Z-.02},door);
  return next;
}
