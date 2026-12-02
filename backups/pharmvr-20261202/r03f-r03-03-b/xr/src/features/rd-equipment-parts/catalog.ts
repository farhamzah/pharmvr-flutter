import {makeStation,type site} from '../particle-b02/models';
import {wetDryMachines} from '../rd-machine-branding/labels';
import {lessonsB} from './lessonsB';
import type {EquipmentLesson} from './types';

const keys=Object.keys(lessonsB) as (keyof typeof site)[];
export const catalogue:EquipmentLesson[]=keys.map(key=>({
  key,name:wetDryMachines[key],area:'pilot',node:'B02-station-'+key,parts:lessonsB[key],
  prepare:()=>makeStation(key,true).root,
}));
