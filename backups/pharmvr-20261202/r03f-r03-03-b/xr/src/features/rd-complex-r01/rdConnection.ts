import {bodyRadius,localPoint,portalPoint,portals,type LobbyPose,type Point} from '../../components/lobby/factory/factoryLayout';

export const rdPortal=portals.find(p=>p.id==='rnd')!;
export const rdDoorWidth=2.12,rdDoorHeight=2.34;
// Leave a full capsule on each side of the inner door within the existing vestibule.
export const rdInnerV=-rdPortal.depth+1;
export const rdCrossClearance=.44;
export const rdEntryZ=11;
export const rdEntryPosition:[number,number,number]=[0,1.65,rdEntryZ-rdCrossClearance];
export const rdFactoryReturnPose:LobbyPose={...portalPoint(rdPortal,0,rdInnerV+rdCrossClearance),yaw:rdPortal.yaw+Math.PI,pitch:0};
export const rdFactoryBefore=portalPoint(rdPortal,0,rdInnerV+.58);
export const rdFactoryInside=portalPoint(rdPortal,0,rdInnerV-rdCrossClearance-.04);
const clamp=(v:number,min:number,max:number)=>Math.max(min,Math.min(max,v));
const angle=(v:number)=>Math.atan2(Math.sin(v),Math.cos(v));
export function rdArrivalFromFactory(pose?:LobbyPose){
 const p=pose&&[pose.x,pose.z,pose.yaw,pose.pitch].every(Number.isFinite)?pose:undefined;
 const local=p?localPoint(rdPortal,p):{u:0,v:rdInnerV-rdCrossClearance};
 return {position:[clamp(local.u,-.76,.76),1.65,rdEntryZ+clamp(local.v-rdInnerV,-.75,-rdCrossClearance)] as [number,number,number],yaw:p?angle(p.yaw-rdPortal.yaw):0,pitch:p?clamp(p.pitch,-1.25,1.25):0};
}
export function rdReturnFromRoom(pose?:LobbyPose):LobbyPose{
 if(!pose||![pose.x,pose.z,pose.yaw,pose.pitch].every(Number.isFinite)||Math.abs(pose.x)>1||pose.z<rdEntryZ+.35||pose.z>rdEntryZ+1)return rdFactoryReturnPose;
 return {...portalPoint(rdPortal,clamp(pose.x,-.76,.76),rdInnerV+clamp(pose.z-rdEntryZ,.4,.85)),yaw:angle(pose.yaw+rdPortal.yaw),pitch:clamp(pose.pitch,-1.25,1.25)};
}
export function rdSafeFactoryReturnPose(value:unknown):LobbyPose{
 if(!value||typeof value!=='object')return rdFactoryReturnPose;const p=value as Partial<LobbyPose>;
 if(![p.x,p.z,p.yaw,p.pitch].every(v=>typeof v==='number'&&Number.isFinite(v)))return rdFactoryReturnPose;
 const pose=p as LobbyPose,local=localPoint(rdPortal,pose);
 if(Math.abs(local.u)>.77||local.v<rdInnerV+.39||local.v>rdInnerV+.86)return rdFactoryReturnPose;
 return {x:pose.x,z:pose.z,yaw:angle(pose.yaw),pitch:clamp(pose.pitch,-1.25,1.25)};
}
export type RdDoorFrame={phase:number;target:boolean;hold:number;driving:-1|0|1};
export type RdFactoryConnector={phase:()=>number;tick:(dt:number,point:Point)=>void;canStep:(from:Point,to:Point)=>boolean;cross:(from:Point,to:Point,pose:LobbyPose)=>void};
export const closedRdDoor=():RdDoorFrame=>({phase:0,target:false,hold:0,driving:0});
export const rdEntryFrame=closedRdDoor();
export function resetRdEntry(open=false){Object.assign(rdEntryFrame,closedRdDoor(),open?{phase:1,hold:.9}:{});}
export function tickRdDoor(frame:RdDoorFrame,occupied:boolean,dt:number){
 const prior=frame.phase;
 if(occupied&&frame.phase>0)frame.hold=.65;else frame.hold=Math.max(0,frame.hold-Math.min(dt,.045));
 const opening=frame.target||frame.hold>0;
 frame.phase=Math.max(0,Math.min(1,frame.phase+(opening?1.38:-1.18)*Math.min(dt,.045)));
 frame.driving=frame.phase===prior?0:frame.phase>prior?1:-1;
}
export const rdEntryOccupied=(p:Point)=>Math.abs(p.x)<rdDoorWidth/2+bodyRadius&&Math.abs(p.z-rdEntryZ)<.38;
/** Additional restriction only: callers first run the unchanged Factory collision algorithm. */
export function rdFactoryPathAllowed(from:Point,to:Point,phase:number,armed:boolean){
 if(![from.x,from.z,to.x,to.z,phase].every(Number.isFinite))return false;
 const a=localPoint(rdPortal,from),b=localPoint(rdPortal,to),n=Math.max(1,Math.ceil(Math.hypot(to.x-from.x,to.z-from.z)/.05));
 if(n>800)return false;
 for(let i=0;i<=n;i++){
  const u=a.u+(b.u-a.u)*i/n,v=a.v+(b.v-a.v)*i/n;
  if(Math.abs(u)>rdPortal.width/2+bodyRadius||Math.abs(v-rdInnerV)>.30)continue;
  if(Math.abs(u)>rdDoorWidth/2-bodyRadius-.04||phase<.94)return false;
  // An open visual leaf on egress never grants a fresh inward admission.
  if(!armed&&b.v<a.v-.0001)return false;
 }
 return true;
}
export function rdFactoryCrossed(from:Point,to:Point){const a=localPoint(rdPortal,from),b=localPoint(rdPortal,to),line=rdInnerV-rdCrossClearance;return a.v>line&&b.v<=line&&b.v<a.v-.0001&&Math.abs(b.u)<rdDoorWidth/2-bodyRadius-.04;}
export function rdEntryCrossed(from:Point,to:Point){const line=rdEntryZ+rdCrossClearance;return from.z<=line&&to.z>line&&to.z>from.z+.0001&&Math.abs(to.x)<rdDoorWidth/2-.29;}
export const rdEntryCanStand=(p:Point,r:number)=>Math.abs(p.x)<=rdPortal.width/2-r&&p.z<=rdEntryZ+rdInnerV*-1+.2-r;
export const rdEntryLeafBlocks=(p:Point,r:number)=>Math.abs(p.z-rdEntryZ)<.06+r&&(Math.abs(p.x)>rdDoorWidth/2-r-.04||rdEntryFrame.phase<.94);
export const isRdReceptionSegment=(s:{x:number;z:number})=>s.z>6;
