export interface RoomPoint {x:number;z:number}
/** Frozen R06 QA alignment only. The shared Factory host supplies its current east remap. */
export const ENGINEERING_FRAME={x:19.28,z:2.13,yaw:-Math.PI/2};
export const ENGINEERING_SPAWN={x:0,z:4.4,yaw:0,pitch:0};
export const ENGINEERING_OBSTACLES=[
 {id:'command-wall',x:0,z:-5.12,width:8.6,depth:.35},
 {id:'digital-twin-table',x:-.3,z:-1.05,width:4.25,depth:1.9},
 {id:'work-order-desk',x:-4.05,z:-2.5,width:2.0,depth:2.0},
 {id:'work-order-chair',x:-3.6,z:-.98,width:.85,depth:.9},
 {id:'glass-utility-bay',x:4.25,z:-1.3,width:2.6,depth:6.7},
 {id:'safety-station',x:4.62,z:3.25,width:1.5,depth:1.8},
 {id:'vira-station',x:-4.55,z:3.7,width:1.2,depth:1.2},
];
export const NAVIGATION_POLICY={radius:.24,walkable:{x:[-5.32,5.32],z:[-5.22,5.5]},egress:{x:[-1.16,1.16],z:[5.49,7.25]},teleportLanding:'host must use canStandEngineering and reject the enclosed utility bay',factoryReturn:{x:9.55,z:2.13,yaw:Math.PI/2,pitch:.045},quality:'office and demonstration bay; no production shortcut'} as const;
export function roomToWorld(p:RoomPoint):RoomPoint{return{x:ENGINEERING_FRAME.x+p.x*Math.cos(ENGINEERING_FRAME.yaw)+p.z*Math.sin(ENGINEERING_FRAME.yaw),z:ENGINEERING_FRAME.z-p.x*Math.sin(ENGINEERING_FRAME.yaw)+p.z*Math.cos(ENGINEERING_FRAME.yaw)};}
export function worldToRoom(p:RoomPoint):RoomPoint{const x=p.x-ENGINEERING_FRAME.x,z=p.z-ENGINEERING_FRAME.z;return{x:x*Math.cos(ENGINEERING_FRAME.yaw)-z*Math.sin(ENGINEERING_FRAME.yaw),z:x*Math.sin(ENGINEERING_FRAME.yaw)+z*Math.cos(ENGINEERING_FRAME.yaw)};}
function floor(p:RoomPoint){return(Math.abs(p.x)<=5.32&&p.z>=-5.22&&p.z<=5.5)||(Math.abs(p.x)<=1.16&&p.z>=5.49&&p.z<=7.25);}
export function canStandEngineering(p:RoomPoint,doorPhase:number){const r=.24;if(!Number.isFinite(p.x)||!Number.isFinite(p.z)||!Number.isFinite(doorPhase))return false;for(const dx of[-r,r])for(const dz of[-r,r])if(!floor({x:p.x+dx,z:p.z+dz}))return false;if(ENGINEERING_OBSTACLES.some(o=>Math.abs(p.x-o.x)<o.width/2+r&&Math.abs(p.z-o.z)<o.depth/2+r))return false;if(Math.abs(p.z-5.5)<.30&&Math.abs(p.x)+r>Math.min(1,Math.max(0,doorPhase))*1.17)return false;return true;}
export function moveEngineering(p:RoomPoint,dx:number,dz:number,doorPhase:number):RoomPoint{if(![p.x,p.z,dx,dz,doorPhase].every(Number.isFinite))return p;let next=p;const count=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.08));for(let i=0;i<count;i++){const x={x:next.x+dx/count,z:next.z};if(canStandEngineering(x,doorPhase))next=x;const z={x:next.x,z:next.z+dz/count};if(canStandEngineering(z,doorPhase))next=z;}return next;}
