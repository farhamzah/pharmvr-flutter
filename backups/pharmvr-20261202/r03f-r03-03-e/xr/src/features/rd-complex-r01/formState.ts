import {create} from 'zustand';
import type {Mode} from './model';
import {rdCanInput,useRd} from './store';
const canEdit=()=>rdCanInput()&&!useRd.getState().hudOpen&&Boolean(useRd.getState().panel);
export type RdTextField='text'|'obs';
type FormState={text:string;obs:string;stability:string;confirm:boolean;mode:Mode;keyboard:RdTextField|null;keyboardTitle:string;keyboardOriginal:string;setText:(value:string)=>void;setObs:(value:string)=>void;setStability:(value:string)=>void;setConfirm:(value:boolean)=>void;setMode:(mode:Mode)=>void;edit:(field:RdTextField,title:string)=>void;closeKeyboard:()=>void;cancelKeyboard:()=>void;resetStep:()=>void;reset:()=>void};
export const useRdForm=create<FormState>((set,get)=>({text:'',obs:'',stability:'',confirm:false,mode:'Training',keyboard:null,keyboardTitle:'',keyboardOriginal:'',
 setText:value=>{if(canEdit())set({text:value.slice(0,1800)});},setObs:value=>{if(canEdit())set({obs:value.slice(0,1800)});},
 setStability:stability=>{if(canEdit())set({stability});},setConfirm:confirm=>{if(canEdit())set({confirm});},setMode:mode=>{if(canEdit())set({mode});},
 edit:(keyboard,keyboardTitle)=>{if(canEdit())set({keyboard,keyboardTitle,keyboardOriginal:get()[keyboard]});},closeKeyboard:()=>{if(canEdit())set({keyboard:null,keyboardOriginal:''});},
 cancelKeyboard:()=>{const f=get();if(canEdit()&&f.keyboard)set({[f.keyboard]:f.keyboardOriginal,keyboard:null,keyboardOriginal:''});},
 resetStep:()=>set({text:'',obs:'',confirm:false,keyboard:null,keyboardTitle:'',keyboardOriginal:''}),reset:()=>set({text:'',obs:'',stability:'',confirm:false,mode:'Training',keyboard:null,keyboardTitle:'',keyboardOriginal:''})}));
