import {Group} from 'three';
import type {Kit,V} from '../rd-complex-r01/DGeometry';
import {developmentBodies,developmentTerminal,lid,anvil,fridgeDoor} from '../rd-complex-r01/DevelopmentInstruments';
import {chamberShell,chamberDoor,monitorBench,pullBench,retainFrame,sending,receiving,archiveTerminal} from '../rd-complex-r01/StabilityArchive';
import {devInstruments,devZone} from '../rd-complex-r01/developmentPlan';
import {developmentMachineNames,stabilityMachine} from '../rd-machine-branding/labels';
import {kitPart} from './kitModel';
import {classifyKit} from './semanticKit';
import {lessonsE} from './lessonsE';
import type {EquipmentLesson} from './types';

type Builder=(kit:Kit)=>void;
const archive:Record<string,{name:string;build:Builder;area:string}>={
 chamber:{name:stabilityMachine,area:'stability',build:chamberShell},
 monitor:{name:'Terminal pemantauan stabilitas',area:'stability',build:k=>monitorBench(k,false)},
 retain:{name:'Lemari sampel simpan',area:'stability',build:retainFrame},
 pull:{name:'Meja penarikan sampel',area:'stability',build:pullBench},
 sender:{name:'Stasiun unit pengirim',area:'review',build:k=>sending(k,false)},
 receiver:{name:'Stasiun unit penerima',area:'review',build:k=>receiving(k,false)},
};
const attachments:Record<string,[Builder,string,V]>={
 dsc:[lid,'lid',[0,0,0]],ftir:[anvil,'anvil',[0,0,0]],chiller:[fridgeDoor,'fridgeDoor',[-.194,.295,.248]],
 chamber:[chamberDoor,'chamberDoor',[-.39,.78,.421]],monitor:[archiveTerminal,'terminal',[-.20,.91,0]],
 sender:[archiveTerminal,'terminal',[0,.76,0]],receiver:[archiveTerminal,'terminal',[0,.76,0]],
};
function instrumentStudy(key:string,build:Builder){
 const section=(builder:Builder,context:string)=>kitPart(builder,(material,[x,y,z])=>classifyKit(key,material,x,y,z,context));
 const root=new Group();root.add(section(build,'body'));
 const attachment=attachments[key];
 if(attachment){const [builder,context,position]=attachment,part=section(builder,context);part.position.set(...position);root.add(part);}
 return root;
}
export const supportLessons:EquipmentLesson[]=Object.entries(lessonsE).map(([key,parts])=>{
 if(key==='receiving')return {key,parts,name:'Baki penerimaan bahan',area:'receiving',node:'Receiving · incoming and matched trays',includeInstances:true};
 if(key==='precision')return {key,parts,name:'Neraca presisi preparasi',area:'pilot',node:'E.precision'};
 const station=archive[key];if(station)return {key,parts,name:station.name,area:station.area,node:'E.station.'+key,prepare:()=>instrumentStudy(key,station.build)};
 const item=devInstruments.find(i=>i.id===key);
 if(!item)throw Error('Stasiun pengembangan tidak terdaftar: '+key);
 return {key,parts,name:developmentMachineNames[key]??item.name,area:devZone(item.room)!.area,node:'D.instrument.'+key,prepare:()=>instrumentStudy(key,developmentBodies[key]??developmentTerminal)};
});
