import {useCallback,useLayoutEffect,useMemo} from 'react';
import {Group,type Object3D} from 'three';
import GalleryFinalMixingMachine from '../learning-gallery-r01/GalleryFinalMixingMachine';
import {galleryRun} from '../learning-gallery-r01/galleryEquipment';
import {benchMixerBuilders} from '../rd-complex-r01/DevelopmentInstruments';
import {kitPart} from './kitModel';
export function benchMixer(){
 const frame=kitPart(benchMixerBuilders.body,(mat,[x,y])=>y===.316&&mat==='steel'?'drive':'');
 const vessel=kitPart(benchMixerBuilders.drum,(_,[,y])=>y<-.095?'out':y>.18?'lids':'vessel');
 vessel.position.set(.19,.316,-.012);frame.add(vessel);return frame;
}
const noop=()=>{};
export function MixerReference({kind,ready}:{kind:'ibc'|'drum';ready:(source:Object3D|null)=>void}){
 const root=useMemo(()=>new Group(),[kind]);
 const state=useMemo(()=>({...galleryRun('mixing',kind),sample:false,running:false,guardClosed:true,soundEnabled:false,clamped:true}),[kind]);
 const loaded=useCallback((ok:boolean)=>{
   if(!ok){ready(null);return;}
   const rotor=root.getObjectByName('LGTC.Mixing.Rotor');
   if(kind==='ibc'&&rotor){
     rotor.traverse(n=>{
       if(Math.abs(n.position.y+1.25)<.00001&&n.children.length)n.name='Part.out';
       if(n.children.some(c=>Math.abs(c.position.y+1.25)<.00001))n.name='Part.container';
     });
   }else if(kind==='drum'){const drum=root.getObjectByName('LGTC.Mixing.DrumShell');drum?.children.forEach(n=>{if(n.position.y>.57)n.name='Part.out';});}
   ready(root);
 },[root,kind,ready]);
 useLayoutEffect(()=>()=>ready(null),[ready]);
 return <primitive object={root}><GalleryFinalMixingMachine kind={kind} state={state} active={false} onOperate={noop} onReadings={noop} onReady={loaded}/></primitive>;
}
