export interface RoomPoint {x:number;z:number}
export const PPIC_FRAME={x:19.28,z:-6.28,yaw:-Math.PI/2};
export const PPIC_SPAWN={x:0,z:4.65,yaw:0,pitch:0};
export const PPIC_DESK={x:3.65,z:.10,yaw:-.12};
export const PPIC_OBSTACLES=[
  {x:0,z:-.8,width:4.35,depth:1.95},
  {x:-4.90,z:-1.30,width:1.00,depth:3.30},
  {x:5.12,z:-1.30,width:.75,depth:3.30},
  {x:PPIC_DESK.x,z:PPIC_DESK.z,width:2.90,depth:1.85},
  {x:-4.55,z:3.55,width:1.28,depth:1.28},
];
export function roomToWorld(p:RoomPoint):RoomPoint{return {x:PPIC_FRAME.x+p.x*Math.cos(PPIC_FRAME.yaw)+p.z*Math.sin(PPIC_FRAME.yaw),z:PPIC_FRAME.z-p.x*Math.sin(PPIC_FRAME.yaw)+p.z*Math.cos(PPIC_FRAME.yaw)};}
export function worldToRoom(p:RoomPoint):RoomPoint{const x=p.x-PPIC_FRAME.x,z=p.z-PPIC_FRAME.z;return {x:x*Math.cos(PPIC_FRAME.yaw)-z*Math.sin(PPIC_FRAME.yaw),z:x*Math.sin(PPIC_FRAME.yaw)+z*Math.cos(PPIC_FRAME.yaw)};}
function floor(p:RoomPoint){return(Math.abs(p.x)<=5.32&&p.z>=-5.22&&p.z<=5.5)||(Math.abs(p.x)<=1.16&&p.z>=5.49&&p.z<=7.25);}
export function canStandPPIC(p:RoomPoint,doorPhase:number){
  const radius=.24;
  for(const dx of [-radius,radius])for(const dz of [-radius,radius])if(!floor({x:p.x+dx,z:p.z+dz}))return false;
  if(PPIC_OBSTACLES.some(o=>Math.abs(p.x-o.x)<o.width/2+radius&&Math.abs(p.z-o.z)<o.depth/2+radius))return false;
  if(Math.abs(p.z-5.5)<.30&&Math.abs(p.x)+radius>doorPhase*1.17)return false;
  return true;
}
export function movePPIC(p:RoomPoint,dx:number,dz:number,doorPhase:number):RoomPoint{
  let next=p;const count=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.08));
  for(let i=0;i<count;i++){
    const x={x:next.x+dx/count,z:next.z};if(canStandPPIC(x,doorPhase))next=x;
    const z={x:next.x,z:next.z+dz/count};if(canStandPPIC(z,doorPhase))next=z;
  }
  return next;
}
