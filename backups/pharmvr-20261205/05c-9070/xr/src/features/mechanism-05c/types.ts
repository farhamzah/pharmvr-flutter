import type {Group} from 'three';
import type {OperationMachine} from '../rd-operation-c/operationStorage';

export type StationId=OperationMachine;
export type Stage={id:string;title:string;observe:string;why:string};
export type Lesson={name:string;stages:Stage[];normal:string;deviation:string;modelNote:string};
export type Example='normal'|'deviation';
export type Motion={
  root:Group;
  focus:(stage:string)=>[number,number,number];
  update:(stage:string,phase:number,cutaway:boolean,example:Example)=>void;
};
export type Reading={label:string;value:number|string};
export type RecordedMaterial={
  id:string;
  source:string;
  label:string;
  rows:readonly Reading[];
  /** Representative specimens are drawn only for groups with an explicitly positive committed quantity. */
  groups:readonly {label:string;quantity:number;unit:string;kind:'powder'|'capsule'|'tablet'|'core'|'layer'|'sample'}[];
};
const ids=new Set<string>(['lm','mixer','ibc','drum','sa','aft','film','sugar','wurster','spray']);
export function isProcessStation(key:string):key is StationId{return ids.has(key);}
export function hasProcessLesson(area:string,key:string):key is StationId{
  return isProcessStation(key)&&(key==='mixer'?area==='formulation':area==='pilot');
}
