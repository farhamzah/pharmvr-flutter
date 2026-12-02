import {useLayoutEffect} from 'react';

export type SceneInputScope={owner:string;modal:boolean;panel:string;dwellMs:number;revision:number};
let scope:SceneInputScope|null=null;
let revision=0;
const listeners=new Set<()=>void>();
export const readSceneInputScope=()=>scope;
export const subscribeSceneInputScope=(fn:()=>void)=>{listeners.add(fn);return()=>{listeners.delete(fn);};};
function notify(){for(const fn of listeners)fn();}
export function resetSceneUIDwell(){if(scope){scope={...scope,revision:++revision};notify();}}
export function setSceneInputScope(next:Omit<SceneInputScope,'revision'>|null){
 if(scope?.owner===next?.owner&&scope?.modal===next?.modal&&scope?.panel===next?.panel&&scope?.dwellMs===next?.dwellMs)return;
 scope=next?{...next,revision:++revision}:null;notify();
}
export const sceneSelectionAllowed=(ui=false)=>!scope?.modal||ui;
/** Only an installed scene adapter opts into these shared input rules. */
export function useSceneInputScope(active:boolean,owner:string,modal:boolean,panel:string,dwellMs:number){
 useLayoutEffect(()=>{if(active)setSceneInputScope({owner,modal,panel,dwellMs});},[active,owner,modal,panel,dwellMs]);
 useLayoutEffect(()=>()=>{if(readSceneInputScope()?.owner===owner)setSceneInputScope(null);},[owner,active]);
}
