import {rawMaterialWarehousePlayableBounds} from './retained/rawMaterialWarehouseLayout';
import {warehousePlayableBounds} from './retained/warehouseLayout';
import {updateDoor,leafCenter,leafWidth,localPoint,type Portal,type DoorFrame} from '../../components/lobby/factory/factoryLayout';
export {updateDoor};
export type Room = 'hub'|'rm'|'fg';
export type Point = {x:number;z:number};
export type Pose = Point & {yaw:number;pitch:number};
export type Door = {id:string;room:Room;target:Room|'factory';portal:Portal};
const portal=(id:string,x:number,z:number,yaw:number):Portal=>({id:'warehouse',title:id,short:'WH',number:'',description:'Personel',wing:'north',x,z,yaw,width:3.2,depth:2});
export const doors:Door[]=[
 {id:'hub-rm',room:'hub',target:'rm',portal:portal('RM & PM',-5.5,-6.4,0)},
 {id:'hub-fg',room:'hub',target:'fg',portal:portal('FINISHED GOODS',5.5,-6.4,0)},
 {id:'hub-factory',room:'hub',target:'factory',portal:portal('FACTORY LOBBY',0,6.4,Math.PI)},
 {id:'rm-hub',room:'rm',target:'hub',portal:portal('WAREHOUSE HUB',-18.5,15.2,Math.PI)},
 {id:'fg-hub',room:'fg',target:'hub',portal:portal('WAREHOUSE HUB',-10,8.1,Math.PI)},
];
export const spawn:Record<Room,Pose>={hub:{x:0,z:4.6,yaw:0,pitch:0},rm:{x:-18.5,z:11.8,yaw:-.7,pitch:0},fg:{x:-10,z:5.8,yaw:0,pitch:0}};
export const shellBounds={hub:{minX:-8.6,maxX:8.6,minZ:-7.3,maxZ:7.3},rm:rawMaterialWarehousePlayableBounds,fg:warehousePlayableBounds};
export const rackRows:Record<'rm'|'fg',{x:number;z:number;bays:number;id:string}[]>={
 rm:[{x:3.4,z:-8.8,bays:5,id:'RM-A'},{x:3.4,z:-2.5,bays:5,id:'PM-P'},{x:3.4,z:3.8,bays:5,id:'PM-S'}],
 fg:[{x:-4,z:-6.4,bays:3,id:'FG-Q'},{x:-4,z:-1.2,bays:3,id:'FG-R'}],
};
export type Obstacle=Point&{width:number;depth:number};
export const obstacles:Record<Room,Obstacle[]>={
 hub:[{x:0,z:.3,width:3.4,depth:1.5},{x:0,z:-4.6,width:5.1,depth:1.25},{x:-7.6,z:-3,width:.8,depth:.8},{x:7.6,z:-3,width:.8,depth:.8}],
 rm:[{x:19,z:-6,width:2.2,depth:1.3},{x:19,z:5.8,width:2.2,depth:1.3},{x:21,z:-.5,width:1.4,depth:1.2},...rackRows.rm.map(r=>({x:r.x+(r.bays-1)*2.9/2,z:r.z,width:r.bays*2.9,depth:1.75})),{x:-15.4,z:-11.5,width:2.2,depth:1.3},{x:-15.4,z:-3.5,width:2.2,depth:1.3},{x:-15.4,z:4.5,width:2.2,depth:1.3}],
 fg:[{x:10,z:-6,width:1.4,depth:1.2},...rackRows.fg.map(r=>({x:r.x+(r.bays-1)*2.9/2,z:r.z,width:r.bays*2.9,depth:1.75})),{x:-8.2,z:-3.9,width:2.2,depth:1.3},{x:9.3,z:4,width:2.2,depth:1.3},{x:-4.10,z:9.02,width:2.32,depth:.72}],
};
export function canStand(room:Room,p:Point,frames:Record<string,DoorFrame>,extra:Obstacle[]=[]){
 if(!Number.isFinite(p.x)||!Number.isFinite(p.z))return false;
 const b=shellBounds[room],radius=.26;
 if(p.x<b.minX+radius||p.x>b.maxX-radius||p.z<b.minZ+radius||p.z>b.maxZ-radius)return false;
 if(room==='hub'){
  if(p.z<-6.4+radius&&![-5.5,5.5].some(x=>Math.abs(p.x-x)<1.6-radius))return false;
  if(p.z>6.4-radius&&Math.abs(p.x)>1.6-radius)return false;
 }
 if([...obstacles[room],...extra].some(o=>Math.abs(p.x-o.x)<o.width/2+radius&&Math.abs(p.z-o.z)<o.depth/2+radius))return false;
 for(const d of doors.filter(d=>d.room===room)){
  const {u,v}=localPoint(d.portal,p);if(Math.abs(u)>2)continue;
  const phase=frames[d.id]?.phase||0;
  if(Math.abs(v)<.11+radius&&Math.abs(Math.abs(u)-leafCenter(d.portal,phase))<leafWidth(d.portal)/2+radius)return false;
 }
 return true;
}
export function move(room:Room,p:Point,dx:number,dz:number,frames:Record<string,DoorFrame>,extra:Obstacle[]=[]){
 if(!Number.isFinite(dx)||!Number.isFinite(dz))return p;
 let next=p;const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.08));
 for(let i=0;i<steps;i++){
  const px={x:next.x+dx/steps,z:next.z};if(canStand(room,px,frames,extra))next=px;
  const pz={x:next.x,z:next.z+dz/steps};if(canStand(room,pz,frames,extra))next=pz;
 }
 return next;
}
export function canTeleport(room:Room,from:Point,to:Point,frames:Record<string,DoorFrame>,extra:Obstacle[]=[]){
 const distance=Math.hypot(to.x-from.x,to.z-from.z);if(!Number.isFinite(distance)||distance>6.8)return false;
 for(let i=0;i<=Math.ceil(distance/.08);i++){const t=i/Math.max(1,Math.ceil(distance/.08));if(!canStand(room,{x:from.x+(to.x-from.x)*t,z:from.z+(to.z-from.z)*t},frames,extra))return false;}
 return true;
}
export interface Station {id:string;room:Room;x:number;z:number;title:string;detail:string;color:string;lot:string;}
export const stations:Station[]=[
 {id:'receiving',room:'rm',x:-15.4,z:-11.5,title:'01  RECEIVING',detail:'PO · barcode · pemeriksaan',color:'#d69e38',lot:'RM-IN-01'},
 {id:'quarantine',room:'rm',x:-15.4,z:-3.5,title:'02  KARANTINA',detail:'Segregasi status · sampling QC',color:'#d69e38',lot:'RM-Q-01'},
 {id:'rm-pick',room:'rm',x:-15.4,z:4.5,title:'03  PICKING RM',detail:'Permintaan SIM-TAB-001',color:'#168b80',lot:'RM-A-01'},
 {id:'pm-primary',room:'rm',x:19,z:-6,title:'04  PM PRIMER',detail:'Transfer ujung Koridor Produksi',color:'#298dac',lot:'PM-P-01'},
 {id:'pm-secondary',room:'rm',x:19,z:5.8,title:'05  PM SEKUNDER',detail:'Jalur terpisah → Secondary',color:'#6175aa',lot:'PM-S-01'},
 {id:'fg-in',room:'fg',x:-8.2,z:-3.9,title:'06  FG RECEIVING',detail:'Dari Secondary → karantina QA',color:'#d69e38',lot:'FG-IN-01'},
 {id:'dispatch',room:'fg',x:9.3,z:4,title:'07  DISPATCH',detail:'Batch Released · dokumen kirim',color:'#168b80',lot:'FG-R-01'},
];

// Physical scanner pedestals must not be walked through.
for(const station of stations)obstacles[station.room].push({x:station.x+1.45,z:station.z+.2,width:.38,depth:.38});
