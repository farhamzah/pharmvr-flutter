import type {ComponentType} from 'react';
import type {Vec3} from './visual/Labels.js';
export type EngineeringZone='alarm'|'diagnosis'|'workorder'|'safety'|'maintenance'|'verify'|'ppic'|'learning'|'utilities';
export type EngineeringComponent='filter'|'fan'|'duct'|'sensor';
export interface TargetProps {id:string;label:string;at:Vec3;width?:number;height?:number;onActivate:()=>void;disabled?:boolean;accent?:boolean}
export type TargetAdapter=ComponentType<TargetProps>;
export interface TwinView {rotation:number;zoom:number;exploded:boolean;cutaway:boolean;focus:EngineeringComponent|null}
export const DEFAULT_TWIN_VIEW:TwinView={rotation:0,zoom:1,exploded:false,cutaway:true,focus:null};
export const ENGINEERING_TARGETS=[
 {id:'engineering.alarm',zone:'alarm',local:[0,1.57,-5.0]},
 {id:'engineering.wo',zone:'workorder',local:[-4.0,1.1,-2.1]},
 {id:'engineering.twin',zone:'diagnosis',local:[-.3,1.02,.04]},
 {id:'engineering.utilities',zone:'utilities',local:[2.88,1.45,-2.3]},
 {id:'engineering.safety',zone:'safety',local:[3.65,1.1,3.15]},
 {id:'engineering.ppic',zone:'ppic',local:[-1.6,1.52,-5.0]},
 {id:'engineering.vira',zone:'learning',local:[-4.55,.6,4.3]},
 {id:'engineering.return',zone:null,local:[0,1.5,5.32]},
] as const;
