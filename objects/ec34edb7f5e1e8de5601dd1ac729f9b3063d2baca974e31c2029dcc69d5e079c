import {EXHIBITS,type ExhibitId} from './content';
import type {GalleryRun,MachineCommand} from './galleryEquipment';

export const equipmentPartTurns=[
 {id:'part-turn-left',label:'Putar ke kiri',symbol:'←'},
 {id:'part-turn-right',label:'Putar ke kanan',symbol:'→'},
 {id:'part-turn-up',label:'Lihat dari atas',symbol:'↑'},
 {id:'part-turn-down',label:'Lihat dari bawah',symbol:'↓'},
] as const;
export type EquipmentPartTurn=typeof equipmentPartTurns[number]['id'];
export type EquipmentPartCommand='part-focus-toggle'|EquipmentPartTurn;
export type EquipmentPartOrientation={yaw:number;pitch:number};
export const neutralPartOrientation:EquipmentPartOrientation={yaw:0,pitch:0};
const turn=(id:MachineCommand)=>equipmentPartTurns.find(item=>item.id===id);
export const isEquipmentPartCommand=(id:MachineCommand):id is EquipmentPartCommand=>id==='part-focus-toggle'||Boolean(turn(id));

export function isPackingSampleView(run:GalleryRun){
 const practice=run.practice;
 return !!practice&&practice.kind!=='coating'&&practice.view==='run'&&(practice.phase==='done'||practice.phase==='collected');
}

export function allowsEquipmentPart(run:GalleryRun,id:EquipmentPartCommand){
 if(run.running||run.filterShaking||!(run.granulation?.view==='parts'||run.practice?.view==='parts'||isPackingSampleView(run)))return false;
 return id==='part-focus-toggle'||run.partFocused===true;
}

export function updateEquipmentPart(run:GalleryRun,id:EquipmentPartCommand):GalleryRun{
 if(!allowsEquipmentPart(run,id))return run;
 if(id==='part-focus-toggle')return {...run,partFocused:!run.partFocused,partOrientation:neutralPartOrientation};
 const previous=run.partOrientation??neutralPartOrientation;
 const yaw=previous.yaw+(id==='part-turn-left'?-.46:id==='part-turn-right' ? .46:0);
 const pitch=Math.min(.88,Math.max(-.90,previous.pitch+(id==='part-turn-up' ? .33:id==='part-turn-down'?-.33:0)));
 return {...run,partOrientation:{yaw,pitch}};
}

export function equipmentPartPose(id:ExhibitId,portrait:boolean,landscape:boolean){
 const exhibit=EXHIBITS.find(item=>item.id===id);
 if(!exhibit)return;
 const [x,y,z]=exhibit.position,yaw=exhibit.yaw;
 const distance=portrait?3.75:landscape?3.45:3.65;
 const offset=portrait?0:landscape?1.28:1.02;
 return {
  position:[x+Math.sin(yaw)*distance,y+2.02,z+Math.cos(yaw)*distance] as [number,number,number],
  yaw:yaw-Math.atan2(offset,distance),
  pitch:Math.atan2(portrait?-1.70:-.41,Math.hypot(distance,offset)),
 };
}
