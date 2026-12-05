import {lessonsE} from '../rd-equipment-parts/lessonsE';
import type {DevelopmentUnit} from './types';
import {preformUnits} from './preform';
import {materialUnits} from './materials';
import {workflowUnits} from './workflows';

const units:Record<string,DevelopmentUnit>={...workflowUnits,...preformUnits,...materialUnits};
const entries:Record<string,[string,string]>={
  receiving:['receiving','receiving'],identity:['pre','receiving'],
  brief:['design','qbd'],risk:['design','qbd'],doe:['design','qbd'],
  dsc:['pre','dsc'],ftir:['pre','ftir'],compatibility:['pre','compatibility'],
  precision:['pilot','powder'],balance:['formulation','powder'],dose:['formulation','powder'],
  bath:['formulation','melt'],mould:['formulation','mould'],ovula:['formulation','mould'],chiller:['formulation','mould'],
  chamber:['stability','stability'],monitor:['stability','stability'],retain:['stability','stability'],pull:['stability','stability'],
  review:['review','transfer'],sender:['review','transfer'],receiver:['review','transfer'],
};
export function developmentUnit(area:string,entry:string):DevelopmentUnit|undefined {
  const match=entries[entry];
  return Object.hasOwn(lessonsE,entry)&&match?.[0]===area?units[match[1]]:undefined;
}
