import type {PlayerNavigationPolicy,PlayerNavigationXZ as Point} from '../../components/navigation/PlayerController';
export {tickDoor} from '../qa-complex-r01/layout';
import {rdEntryCanStand,rdEntryLeafBlocks,rdEntryZ,rdDoorWidth} from './rdConnection';
import {facilityFixtures,reception,receiving,receivingDoor,supportLocation} from './facilityPlan';
import {particleLayout,bayFixtures,bowlApproach,bowlPosition,inPilotWing,pilotEquipment,pilotPartitions,pilotWing} from './wetBayPlan';
import {analyticalBounds,analyticalLayout,labFixtures} from './analyticalPlan';
import {devFixtures} from './developmentPlan';
import {eFootprints} from './eFacilityPlan';
export type Area='design'|'pre'|'formulation'|'pilot'|'testing'|'stability'|'review';
export const rooms:{id:Area;n:string;name:string;x:number;z:number;station:[number,number];step:number[];admin?:boolean}[]=[
 {id:'design',n:'01',name:'Formulation Design & QbD',x:-6.5,z:1,station:[-6.5,0],step:[1,3],admin:true},
 {id:'pre',n:'02',name:'Preformulation & Characterization',x:6.5,z:1,station:[6.5,0],step:[2]},
 {id:'formulation',n:'03',name:'Formulation Laboratory',x:-6.5,z:-9,station:[-6.5,-10],step:[4]},
 {id:'pilot',n:'04',name:'Pilot Plant & Scale-Up',x:-6.5,z:-19,station:[-6.5,-20.8],step:[5]},
 {id:'testing',n:'05',name:'Prototype Testing & Dissolution',x:6.5,z:-9,station:[6.5,-10],step:[6]},
 {id:'stability',n:'06',name:'Stability & R&D Sample Archive',x:6.5,z:-19,station:[6.5,-20],step:[7]},
 {id:'review',n:'07',name:'Development Review & Tech Transfer',x:0,z:-29.5,station:[0,-31],step:[8,9],admin:true},
];
export type Door={id:string;x:number;z:number;width:number;vertical:boolean};
export const doors:Door[]=[...rooms.filter(r=>r.id!=='review').map(r=>({id:r.id,x:r.x<0?-2:2,z:r.z+1.8,width:2.2,vertical:true})),{id:'review',x:0,z:-25,width:2.4,vertical:false},receivingDoor];
export const doorName=(id:string)=>id===receivingDoor.id?'00B · Penerimaan Sampel':rooms.find(room=>room.id===id)?.name??'R&D';
export const frames=Object.fromEntries(doors.map(d=>[d.id,{progress:0,target:false,clear:0}]));
export const segments:{x:number;z:number;w:number;d:number;glass?:boolean}[]=[];
function wall(x0:number,z0:number,x1:number,z1:number,door?:Door,glass=false){const vert=x0===x1;if(door){const c=vert?door.z:door.x,h=door.width/2;if(vert){wall(x0,z0,x1,c-h,undefined,glass);wall(x0,c+h,x1,z1,undefined,glass);}else{wall(x0,z0,c-h,z1,undefined,glass);wall(c+h,z0,x1,z1,undefined,glass);}return;}segments.push({x:(x0+x1)/2,z:(z0+z1)/2,w:vert?.16:x1-x0,d:vert?z1-z0:.16,glass});}
wall(-11,-34,11,-34);wall(-11,-34,-11,-25);wall(-11,-14,-11,6);wall(11,-34,11,-14);wall(11,-4,11,6);wall(-11,6,-2,6);wall(2,6,11,6);
const oldLabWall={x:11,z:-9,w:.16,d:10};
const extendedLabWalls=[
 {x:18.5,z:-14,w:15,d:.16},{x:18.5,z:-4,w:15,d:.16},{x:26,z:-9,w:.16,d:10},
];
wall(pilotWing.minX,pilotWing.minZ,pilotWing.maxX,pilotWing.minZ);
wall(pilotWing.minX,pilotWing.minZ,pilotWing.minX,pilotWing.maxZ);
wall(pilotWing.minX,pilotWing.maxZ,pilotWing.maxX,pilotWing.maxZ);
wall(reception.minX,reception.minZ,reception.minX,rdEntryZ);
wall(receiving.maxX,receiving.minZ,receiving.maxX,rdEntryZ);
wall(reception.minX,rdEntryZ,receiving.maxX,rdEntryZ,{id:'rd-entry',x:0,z:rdEntryZ,width:rdDoorWidth,vertical:false});
wall(receiving.minX,receiving.minZ,receiving.minX,rdEntryZ,receivingDoor,true);
for(const r of rooms.filter(r=>r.id!=='review')){const side=r.x<0?-2:2,outer=r.x<0?-11:11;wall(side,r.z-5,side,r.z+5,doors.find(d=>d.id===r.id),true);if(r.z!==1)wall(Math.min(side,outer),r.z+5,Math.max(side,outer),r.z+5);}
wall(-2,-25,-2,-24,undefined,true);
wall(-11,-25,11,-25,doors.find(d=>d.id==='review'),true);
export const furniture=[...rooms.filter(r=>!r.admin).map(r=>({x:r.x,z:r.z-1,w:r.id==='pilot'?2.2:4.7,d:1.2})),{x:-6.5,z:.5,w:3.6,d:1.6},{x:0,z:-30,w:5,d:1.5},...Object.values(bayFixtures),...pilotPartitions,{x:8.9,z:-21.6,w:2.5,d:2},{x:8.9,z:-16.7,w:2.5,d:1.5},...Object.values(facilityFixtures)];
const legacyEquipment=Object.values(pilotEquipment);
export const roomWalls=(expanded:boolean)=>expanded?extendedLabWalls:[oldLabWall];
const originalLabBench=furniture.find(f=>f.x===6.5&&f.z===-10);
const originalDevelopmentTables=new Set(furniture.filter(f=>(f.x===-6.5&&(f.z===.5||f.z===-10))||(f.x===6.5&&f.z===0)||(f.x===0&&f.z===-30)));
const oldStabilityArea=new Set(furniture.filter(f=>(f.x===6.5&&f.z===-20)||(f.x===8.9&&(f.z===-21.6||f.z===-16.7))));
const cFurniture=furniture.filter(f=>f!==originalLabBench&&!originalDevelopmentTables.has(f)&&!oldStabilityArea.has(f)).concat(labFixtures,devFixtures,...eFootprints);
export function areaAt(p:Point){
 if(inPilotWing(p)||(p.x>=-11&&p.x<-2&&p.z>=-25&&p.z<-14))return 'pilot';
 return rooms.find(r=>r.id==='review'?p.z<-25:r.x<0?p.x<-2&&p.z>r.z-5&&p.z<r.z+5:p.x>2&&p.z>r.z-5&&p.z<r.z+5)?.id??supportLocation(p);
}
export function occupied(d:Door,p:Point){return d.vertical?Math.abs(p.x-d.x)<.8&&Math.abs(p.z-d.z)<d.width/2+.4:Math.abs(p.z-d.z)<.8&&Math.abs(p.x-d.x)<d.width/2+.4;}
export function blocked(p:Point,r=.25,active={analytical:analyticalLayout.active,particle:particleLayout.active}){
 if(!Number.isFinite(p.x)||!Number.isFinite(p.z))return true;
 if(p.z>rdEntryZ-r&&!rdEntryCanStand(p,r))return true;
 const inSupport=p.z>reception.minZ;
 const inWingBand=p.z>pilotWing.minZ&&p.z<pilotWing.maxZ;
 const labBand=active.analytical&&p.z>analyticalBounds.minZ&&p.z<analyticalBounds.maxZ;
 if(p.z<-34+r||p.x<(inSupport?reception.minX:inWingBand?pilotWing.minX:-11)+r||p.x>(inSupport?receiving.maxX:labBand?analyticalBounds.maxX:11)-r)return true;
 if(segments.some(s=>Math.abs(p.x-s.x)<s.w/2+r&&Math.abs(p.z-s.z)<s.d/2+r))return true;
 if(roomWalls(active.analytical).some(s=>Math.abs(p.x-s.x)<s.w/2+r&&Math.abs(p.z-s.z)<s.d/2+r))return true;
 const deployed=active.particle?particleLayout.fixtures:legacyEquipment;
 if(deployed.some(s=>Math.abs(p.x-s.x)<s.w/2+r&&Math.abs(p.z-s.z)<s.d/2+r))return true;
 if((active.analytical?cFurniture:furniture).some(s=>Math.abs(p.x-s.x)<s.w/2+r&&Math.abs(p.z-s.z)<s.d/2+r))return true;
 if(!active.particle&&bowlPosition.withdrawn&&Math.abs(p.x-bowlApproach.x)<bowlApproach.w/2+r&&Math.abs(p.z-bowlApproach.z)<bowlApproach.d/2+r)return true;
 return rdEntryLeafBlocks(p,r)||doors.some(d=>frames[d.id].progress<.9&&
  (d.vertical?Math.abs(p.x-d.x)<.12+r&&Math.abs(p.z-d.z)<d.width/2+r:Math.abs(p.z-d.z)<.12+r&&Math.abs(p.x-d.x)<d.width/2+r));
}
/** Tab previews restore floor poses only. Never restore inside a doorway that remounts closed. */
export function rdCheckpointWalkable(p:Point,active?:Parameters<typeof blocked>[2]){
 return p.z<rdEntryZ-.50&&!blocked(p,.28,active)&&!doors.some(d=>
  d.vertical?Math.abs(p.x-d.x)<.42&&Math.abs(p.z-d.z)<d.width/2+.27:
   Math.abs(p.z-d.z)<.42&&Math.abs(p.x-d.x)<d.width/2+.27);
}
export function clearPath(from:Point,to:Point){const n=Math.max(1,Math.ceil(Math.hypot(to.x-from.x,to.z-from.z)/.06));if(n>800)return false;for(let i=0;i<=n;i++)if(blocked({x:from.x+(to.x-from.x)*i/n,z:from.z+(to.z-from.z)*i/n}))return false;return true;}
export function constrain(from:Point,to:Point){let p={...from};const n=Math.max(1,Math.ceil(Math.hypot(to.x-from.x,to.z-from.z)/.06));if(n>800)return p;for(let i=0;i<n;i++){const x=p.x+(to.x-from.x)/n,z=p.z+(to.z-from.z)/n;if(!blocked({x,z:p.z}))p.x=x;if(!blocked({x:p.x,z}))p.z=z;}return p;}
export const navigationPolicy=(frozen:()=>boolean):PlayerNavigationPolicy=>({initializeBeforePaint:true,constrainMove:(a,b)=>frozen()?a:constrain(a,b),canRelocate:(a,b)=>!frozen()&&Math.hypot(a.x-b.x,a.z-b.z)<12&&clearPath(a,b)});
export const stops:[number,number][]=[[0,rdEntryZ+.5],[0,8],[3.82,8.65],[5.62,8.65],[7.7,8.1],[0,4],[0,-3],[0,-9],[0,-14],[0,-19],[0,-24],[0,-27],[-3.5,2.8],[-6.5,2.8],[3.5,2.8],[6.5,2.8],[-3.5,-7.2],[-6.5,-7.2],[3.5,-7.2],[6.5,-7.2],[-3.5,-17.2],[-6.5,-17.2],[3.5,-17.2],[6.5,-17.2],[0,-28],[0,rdEntryZ-.66]];
stops.push([-10.7,-17.5],[-13.3,-16.1],[-17.6,-19.4],[-23.8,-19.4],[-26,-23],[-14.5,-24.1]);
