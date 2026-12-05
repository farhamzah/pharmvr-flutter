import {Suspense,useCallback,useEffect,useLayoutEffect,useMemo,useRef,useState} from 'react';
import {Html} from '@react-three/drei';
import {Scene,type Object3D} from 'three';
import {MixerReference} from './blenders';
import {createPortal,useThree} from '@react-three/fiber';
import {SceneSpatialPanel,type SpatialAction} from '../../components/scene-ui/SceneSpatialPanel';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import {useSceneInputScope} from '../../components/scene-ui/sceneInputScope';
import {useRd,rdCanInput} from '../rd-complex-r01/store';
import {pendingMode,readLedger} from '../analytical-c/ledger';
import {readLog} from '../tablet-b03/trial';
import {entryPanel} from '../rd-universal-entry/route';
import {catalogue} from './catalog';
import {inspectAssembly} from './assembly';
import Studio from './Studio';
import {ParticleDemo} from '../particle-b02/ParticleDemo';
import {hasParticleLesson} from '../particle-b02/particleDemoLessons';
import {usePilotMode} from '../particle-b02/pilotStations';
import {hasProcessLesson} from '../mechanism-05c/types';
import {ProcessDemo} from '../mechanism-05c/ProcessDemo';
import {MeasurementDemo} from '../measurement-05d/MeasurementDemo';
import {DevelopmentDemo} from '../development-05e/DevelopmentDemo';
import {developmentUnit} from '../development-05e/lessons';
import {isMeasurementId} from '../measurement-05d/lessons';
import {MechanismDemo} from './mechanisms/MechanismDemo';
import {demonstrations,isWorkflow} from './mechanisms/lessons';
import './parts.css';

export const panelId='rd-equipment-parts';
export const hasParts=(area:string)=>catalogue.some(item=>item.area===area);
export function partModeAllowed(area:string){try{if(area==='testing')return pendingMode(readLedger())===null;return area!=='pilot'||!readLog()?.origin.development?.mode;}catch{return false;}}
function Picker({area,spatial,initialKey}:{area:string;spatial:boolean;initialKey?:string}){
 const {scene}=useThree();
 const [demo,setDemo]=useState<'instrument'|'catalogue'|null>(null);
 const pilotMode=usePilotMode(false);
 const [view,set]=useState({equipment:initialKey??'',part:'',close:false,list:false,more:false});
 const entries=catalogue.filter(item=>item.area===area),entry=entries.find(item=>item.key===view.equipment);
 const part=entry?.parts.find(item=>item.id===view.part),index=entry?.parts.findIndex(p=>p.id===view.part)??-1;
 const heading=useRef<HTMLHeadingElement>(null);
 const sourceScene=useMemo(()=>new Scene(),[]);
 const [capture,setCapture]=useState<{key:string;root:Object3D}|null>(null);
 const onReady=useCallback((root:Object3D|null)=>{if(root&&entry)setCapture({key:entry.key,root});},[entry]);
 const [model,error]=useMemo(()=>{
   if(!entry)return [null,''] as const;
   const source=entry.variant?(capture?.key===entry.key?capture.root:null):entry.prepare?.()??scene.getObjectByName(entry.node);
   if(!source&&entry.variant)return [null,''] as const;
   if(!source)return [null,'Model belum tersedia di ruang ini.'] as const;
   try{return [inspectAssembly(entry,source),''] as const;}catch(e){return [null,String(e)] as const;}
 },[entry,scene,capture]);
 useEffect(()=>()=>model?.dispose(),[model]);
 useLayoutEffect(()=>{
   if(!entry||!spatial)return;
   const physical=scene.getObjectByName(entry.node);if(!physical)return;
   const was=physical.visible;physical.visible=false;return()=>{physical.visible=was;};
 },[entry,scene,spatial]);
 useLayoutEffect(()=>{heading.current?.focus({preventScroll:true});},[view.equipment,view.list]);
 useSceneInputScope(!spatial&&!demo,'rd-part-reader',true,panelId,1200);
 const allowed=()=>rdCanInput()&&!useRd.getState().hudOpen&&useRd.getState().panel===(initialKey?entryPanel(initialKey,'parts'):panelId);
 const select=(key:string)=>{if(allowed())set(v=>({...v,part:key,close:!!key&&v.close,list:false,more:false}));};
 const open=(key:string)=>set({equipment:key,part:'',close:false,list:false,more:false});
 const backToTools=()=>{if(initialKey)useRd.getState().open(entryPanel(initialKey));else open('');};
 const room=()=>useRd.getState().open(null);
 const action=(id:string,label:string,run:()=>void,disabled=false):SpatialAction=>({id,label,run:()=>{if(allowed()&&!disabled)run();},disabled});
 const exit=action('room','Kembali ke ruangan',room);
 const actions:SpatialAction[]=!entry?entries.map(e=>action(e.key,e.name,()=>open(e.key))).concat(exit):view.list?
  [...entry.parts.map(p=>action(p.id,p.name,()=>select(p.id))),action('back','Tutup daftar',()=>set(v=>({...v,list:false})))]:
  [action('list','Daftar Bagian',()=>set(v=>({...v,list:true}))),action('next-part','Berikutnya',()=>select(entry.parts[index+1].id),index>=entry.parts.length-1),
  action('previous-part','Sebelumnya',()=>select(entry.parts[index-1].id),index<1),action('close',view.close?'Lihat posisi di mesin':'Tampilan dekat',()=>set(v=>({...v,close:!v.close})),!part),
  action('whole','Lihat seluruh mesin',()=>select('')),action('equipment',initialKey?'Kembali ke alat':'Daftar alat',backToTools),exit];
 if(spatial&&part&&!view.list)actions.splice(4,0,action('more',view.more?'Lokasi dan fungsi':'Hubungan dan mutu',()=>set(v=>({...v,more:!v.more}))));
 if(entry&&!view.list&&!part&&pilotMode!=='Assessment'&&partModeAllowed(area)){
   const key=entry.key,back=()=>setDemo(null),props={spatial,allowed,back,room};
   const particle=area==='pilot'&&hasParticleLesson(key);
   const process=hasProcessLesson(area,key),measurement=area==='testing'&&isMeasurementId(key);
   const original=demonstrations[area+'/'+key];
   const development=developmentUnit(area,key);
   const hasInstrument=particle||process||measurement||!!development;
   if(demo==='instrument'){
     if(particle)return <ParticleDemo station={key} {...props}/>;
     if(process)return <ProcessDemo station={key} {...props}/>;
     if(measurement)return <MeasurementDemo station={key} {...props}/>;
     if(development)return <DevelopmentDemo area={area} entry={key} {...props}/>;
   }
   if(original&&demo==='catalogue')return <MechanismDemo entry={entry} lesson={original} {...props}
     showPart={id=>{back();set(v=>({...v,part:id,close:true,list:false,more:false}));}}/>;
   if(hasInstrument||original){
     const workflow=development?.workflow??(measurement?(key==='intake'||key==='lims'):original&&isWorkflow(original.visual));
     actions.unshift(action('mechanism',workflow?'Demonstrasi alur kerja':'Demonstrasi mekanisme',()=>setDemo(hasInstrument?'instrument':'catalogue')));
     if(hasInstrument&&original)actions.splice(2,0,action('catalogue','Lihat bagian pada tiap tahap',()=>setDemo('catalogue')));
   }
 }
 const title=!entry?'Kenali bagian alat':view.list?'Daftar Bagian':part?.name??entry.name;
 return <>{entry?.variant&&createPortal(<Suspense fallback={null}><MixerReference key={entry.key} kind={entry.variant} ready={onReady}/></Suspense>,sourceScene)}
 {model&&entry&&<Studio entry={entry} model={model} part={view.part} close={view.close} spatial={spatial} pick={select}/>}
 {spatial?<SceneSpatialPanel id="rd-part-reader" modal beside holdAnchor title={title} pageResetKey={view.equipment+'|'+view.list+'|'+view.part}
   text={!part||view.list?error||(entry?'Pilih bagian.':'Pilih alat di ruang ini.') :''} actions={actions}>
   {part&&!view.list&&<><CanvasSign text={part.alias} width={1.63} height={.1} position={[0,.423,.002]} bg="#f4f8ef" fg="#244943"/>
    <CanvasSign text={view.more?part.link:part.where+' '+part.use} wrap width={1.62} height={.26} position={[0,.22,.002]} bg="#f4f8ef" fg="#244943"/></>}
 </SceneSpatialPanel>:<Html wrapperClass="rd-host-overlay rd-parts-layer" onOcclude={()=>{}} style={{inset:0,pointerEvents:'none'}}>
  <section className="eq-reader" data-equipment-reader={view.equipment} data-part={view.part} data-close={view.close} role="dialog" aria-modal="true" aria-labelledby="eq-heading"
    onPointerDown={e=>e.stopPropagation()} onClick={e=>e.stopPropagation()} onKeyDown={e=>{if(e.key==='Escape'){e.stopPropagation();if(view.list)set(v=>({...v,list:false}));else if(view.close)set(v=>({...v,close:false}));else if(entry)backToTools();else room();}}}>
   <small>PharmVR{entry?' · '+entry.name:''}</small><h2 id="eq-heading" ref={heading} tabIndex={-1}>{title}</h2>
   {part&&!view.list&&<div aria-live="polite"><div className="eq-alias">{part.alias}</div><p>{part.where} {part.use}</p>
     <details key={entry?.key+'.'+part.id}><summary>Hubungan dan mutu</summary><p>{part.link}</p></details></div>}
   {entry&&!part&&!view.list&&!error&&<p>Pilih bagian pada model atau buka Daftar Bagian.</p>}
   {error&&<p role="alert">{error}</p>}
   <div className={!entry||view.list?'eq-options':'eq-actions'}>{actions.map(a=><button type="button" key={a.id} data-equipment-action={a.id} onClick={a.run} disabled={a.disabled}>
    {a.label}{view.list&&entry?.parts.find(p=>p.id===a.id)&&<small>{entry.parts.find(p=>p.id===a.id)?.alias}</small>}</button>)}</div>
  </section></Html>}</>;
}
export default function EquipmentExplorer({area,spatial,initialKey}:{area:string;spatial:boolean;initialKey?:string}){
 const panel=useRd(s=>s.panel),blocked=useRd(s=>s.paused||s.hudOpen);
 if(blocked||!hasParts(area))return null;
 if(initialKey&&panel===entryPanel(initialKey,'parts')&&partModeAllowed(area))return <Picker key={area+':'+initialKey} area={area} spatial={spatial} initialKey={initialKey}/>;
 if(panel===panelId)return <Picker key={area} area={area} spatial={spatial}/>;
 if(panel||spatial)return null;
 return <Html wrapperClass="rd-host-overlay rd-parts-layer" onOcclude={()=>{}} style={{pointerEvents:'none'}}>
  <button type="button" className="eq-open" onClick={()=>{if(rdCanInput()&&partModeAllowed(area))useRd.getState().open(panelId);}}>Kenali bagian alat</button>
 </Html>;
}
