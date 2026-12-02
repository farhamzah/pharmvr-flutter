import {supportLessons} from './supportModels';
import {makeStation,type site} from '../particle-b02/models';
import {lessonsD} from './lessonsD';
import {analyticalMachineNames} from '../rd-machine-branding/labels';
import {lessonsC} from './lessonsC';
import {benchMixer} from './blenders';
import {equipment} from '../tablet-b03/equipment';
import {makeCapsuleMachine} from '../capsule-b04/models';
import {buildMachine} from '../coating-b05/machines';
import {machine} from '../particle-b06/models';
import {pilotMachineNames,wetDryMachines} from '../rd-machine-branding/labels';
import {lessonsB} from './lessonsB';
import type {EquipmentLesson} from './types';

const keys=Object.keys(lessonsB) as (keyof typeof site)[];
const granulation:EquipmentLesson[]=keys.map(key=>({
  key,name:wetDryMachines[key],area:'pilot',node:'B02-station-'+key,parts:lessonsB[key],
  prepare:()=>makeStation(key,true).root,
}));
const mixingGroups={'LGTC.Mixing.Guard':'guard','LGTC.Mixing.ClampHandle':'clamp','LGTC.Mixing.DrumShell':'container'};
const purposes:Record<string,Partial<EquipmentLesson>>={
  lm:{node:'B03-lm',prepare:()=>equipment('lm').root},
  ibc:{name:'Mesin Pencampur IBC',node:'LGTC.Mixing.Focus.ibc',variant:'ibc',group:mixingGroups},
  drum:{name:'Mesin Pencampur Drum',node:'LGTC.Mixing.Focus.drum',variant:'drum',group:mixingGroups},
  mixer:{name:'Mesin Pencampur V',area:'formulation',node:'D.instrument.mixer',prepare:benchMixer},
  sa:{node:'B04-sa',prepare:()=>makeCapsuleMachine('sa').root},aft:{node:'B04-aft',prepare:()=>makeCapsuleMachine('aft').root},
  film:{node:'Bohle BFC 5',prepare:()=>buildMachine('film').root},sugar:{node:'Shakti SLC 8″',prepare:()=>buildMachine('sugar').root},
  wurster:{node:'Glatt GPCG.Lab',prepare:()=>machine('wurster').root},spray:{node:'GEA MOBILE MINOR',prepare:()=>machine('spray').root},
};
const development:EquipmentLesson[]=Object.entries(lessonsC).map(([key,parts])=>({
 key,parts,name:pilotMachineNames[key as keyof typeof pilotMachineNames],area:'pilot',node:key,
 group:Object.fromEntries(parts.map(p=>[p.id,p.id])),...purposes[key],
}));
const terminals:Record<string,string>={intake:'Penerimaan sampel',lims:'LIMS · Telaah data'};
const testing:EquipmentLesson[]=Object.entries(lessonsD).map(([key,parts])=>({
 key,parts,area:'testing',name:analyticalMachineNames[key as keyof typeof analyticalMachineNames]??terminals[key],
 node:terminals[key]?'C.terminal.'+terminals[key]:'C.instrument.'+key,
 group:Object.fromEntries(parts.map((p,index)=>['C.'+key+'.'+index,p.id])),
}));
export const catalogue=[...granulation,...development,...testing,...supportLessons];
