import {entryPanel,requestLearningEntry,useEntryActivity} from '../rd-universal-entry/route';
import {brandedMachine, particleRouteLabels, rdMachineBrand, wetDryMachines} from '../rd-machine-branding/labels';
import {getPilotMode,pilotStations,usePilotStation,setPilotMode,usePilotMode} from './pilotStations';
import {SpatialNotebook} from './SpatialNotebook';
import {canRunTrial,requireTrialMode,enterNote} from './spatialNotes';
import EngineeringBay from '../particle-b06/EngineeringBay';
import type {Action as EngineeringAction} from '../particle-b06/study';
import {additionalCoreTrial} from '../coating-b05/coreTrial';
import CoatingBay from '../coating-b05/CoatingBay';
import CapsuleBay from '../capsule-b04/CapsuleBay';
import Development from '../tablet-b03/Development';
import {withLearningMode,readLog,replay,saveLog,journalKey,type Mode,type Log,type Event} from '../tablet-b03/trial';
import {useCallback,useEffect,useLayoutEffect,useMemo,useRef,useState} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import {Html} from '@react-three/drei';
import {useXR} from '@react-three/xr';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import Target from '../../components/navigation/PremiumTouchTarget';
import {rdCanInput,useRd} from '../rd-complex-r01/store';
import {useAppStore} from '../../stores/useAppStore';
import {makeStation,site} from './models';
import {createParticleMaterial} from './particleMaterial';
import {hasParticleLesson} from './particleDemoLessons';
import {perform,PROFILE,startStudy,stations,type Request,type Route,type Station,type Material,type Transfer} from './experiment';
import {useMachineSound,machineSoundClick} from '../polish-r02/useMachineSound';
import {PilotReadout,usePanelEvents,statusText,type SpectatorStatus} from './PilotReadout';
import ParticleOperationHmi,{ParticleContextChoice} from './ParticleOperationHmi';
import {eligibleParticleSources,particleDefaultRequest,type ParticleGuideStep,type ParticleCommand} from './particleOperation';
import {commitStandaloneParticle,openStandaloneParticle,replayStandaloneParticle} from './standaloneParticle';
import type {Group} from 'three';
import './particle.css';
const details:Record<Station,string>={
 hw:'Rotor palu dan screen',cw:'Rotor dan screen kerucut',as:'Ayakan analitik',bt:'Rol kompaksi',hsg:'Bowl dan impeller',fbd:'Bowl dan distributor udara',press:'Wadah premiks'};

const notes:Record<Station,string>={hw:'Palu berputar memecah bahan kering. Partikel keluar melalui screen ke penerima.',cw:'Rotor menyapu massa basah melintasi screen kerucut. Periksa head setelah mesin berhenti bila aliran tersumbat.',as:'Kunci kolom dan tutup. Partikel dipisahkan menurut ukuran. Timbang fraksi tertahan dan pan.',bt:'Screw mengumpan dua rol berlawanan arah. Kumpulkan pita di penerima, lalu bawa alikuot ke penggiling palu.',hsg:'Premiks 2–3 kg. Volume awal dan volume setelah penambahan binder diperiksa terhadap 3–8 L.',fbd:'Udara melewati distributor ke bed. STOP membatalkan operasi sebelum penampungan. Endpoint lokal memerlukan neraca air dan metode.',press:'Kumpulkan premiks untuk studi kempa langsung. Sisihkan alikuot analitik bila diperlukan.'};
const studentParticleMessage=(value:string)=>value.replaceAll('BT 120',wetDryMachines.bt).replaceAll('AS 200',wetDryMachines.as);
const quantities:Record<Station,number>={hsg:2500,cw:800,fbd:790,bt:750,hw:700,as:50,press:500};
const request=(station:Station,source:string):Request=>({station,source,grams:quantities[station],loss:station==='as'?2:1,binder:station==='hsg'?200:0,evaporation:station==='fbd'?35:0,endpoint:false,density:station==='hsg'?1:.5,rate:3,minutes:15,fractions:[16,22,10],method:'SIM-B02 Â· trial lokal',solventPercent:90,moistureTarget:2});
const num=(v:number)=>Number.isFinite(v)?v:'';
type OperationStation=typeof pilotStations.particle[number];
type LearnMode='Training'|'Practice';
type Attempt=Awaited<ReturnType<typeof openStandaloneParticle>>;
type Operation={station:OperationStation;mode:LearnMode}&(
 {phase:'context'}|{phase:'integrated'}|{phase:'standalone';attempt:Attempt});
type Ticket={id:string;request:Request}&(
 {context:'integrated';previous:Log;mode:Mode}|{context:'standalone';previous:Attempt});
const operationStation=(key:string):key is OperationStation=>pilotStations.particle.some(station=>station===key);
function DriveSound({id,running,fault,emitter}:{id:string;running:boolean;fault:boolean;emitter:React.RefObject<Group|null>}){useMachineSound(id,{running,fault,speed:running?.55:0},emitter);return null;}
type MachineProps={
 id:Station;selected:boolean;open:boolean;section:boolean;running:boolean;filled:boolean;volume:number;dose:number;
 status:SpectatorStatus;fault:boolean;take:()=>void;suspended:boolean;clock:{readonly current:number};source:Material|null;result:Transfer|null;
};
function Machine({id,selected,open,section,running,filled,volume,dose,status,fault,take,suspended,clock,source,result}:MachineProps){
 const model=useMemo(()=>makeStation(id),[id]);const [x,z]=site[id];const emitter=useRef<Group>(null);
 const flow=useMemo(()=>hasParticleLesson(id)?createParticleMaterial(id,model):null,[id,model]);
 useEffect(()=>()=>flow?.dispose(),[flow]);

 useEffect(()=>()=>{model.root.traverse(obj=>{if('geometry' in obj)(obj.geometry as {dispose:()=>void}).dispose();});},[model]);
 useFrame(()=>{model.inspectionWall.visible=!(selected&&(section||id==='fbd'&&open));if(model.coverHinge)model.coverHinge.rotation.y=selected&&open?1.91:0;
  else model.cover.visible=!(selected&&(open||section));
  const paused=suspended||!rdCanInput()||useRd.getState().hudOpen;
  model.material.visible=!flow&&selected&&filled;
  if(model.grains)model.grains.visible=false;
  flow?.update({loaded:selected&&filled,running,paused,time:clock.current,source:selected?source:null,
    result:selected?result:null,litres:volume,binderGrams:dose,cutaway:selected&&section});
  if(!running||paused)return;
  const a=clock.current*6;
  if(id==='as')model.moving.position.y=1.03+.003*Math.sin(a*6);
  if(id==='bt'||id==='hw'){model.moving.rotation.z=a;model.second.rotation.z=-a;}
  if(id==='hsg'||id==='cw'){model.moving.rotation.y=a;model.second.rotation.x=a*2;}
 });
 return <group ref={emitter} position={[x,0,z]} name={'B02-station-'+id}>{(id==='hsg'||id==='fbd')&&<DriveSound id={id} running={running&&!suspended} fault={selected&&fault} emitter={emitter}/>}
 {flow&&<primitive object={flow.root}/>}
 <Target id={'b02-'+id} label={brandedMachine(wetDryMachines[id])} canActivate={()=>rdCanInput()&&!useRd.getState().paused&&!useRd.getState().hudOpen} onSelect={take}><primitive object={model.root}/></Target>
 {selected&&(id==='hsg'||id==='fbd')&&<CanvasSign text={statusText[status]} sub={open?'Pelindung terbuka':'Pelindung terkunci'} position={id==='hsg'?[-.283,1.143,.21]:[.22,1.276,.19]} width={id==='hsg'?.14:.19} height={.066} bg="#103745"/>}
 <CanvasSign text={wetDryMachines[id]} sub={rdMachineBrand+' · '+details[id]} position={[0,id==='bt'?.37:.62,.38]} width={.59} height={.102} bg="#245354"/></group>;
}
// Limit only the mono drawing buffer. Labels and input forms keep their native resolution.
function BayRenderBudget({active}:{active:boolean}){
 const {gl,setDpr,get}=useThree(),{isPresenting}=useXR();
 const configured=useRef(1),windowFrames=useRef({count:0,total:0}),scale=useRef(1);
 const platform=useAppStore(s=>s.platform);
 const eligible=active&&!isPresenting&&platform!=='cardboard';
 useEffect(()=>{
  if(!eligible)return;
  configured.current=gl.getPixelRatio();scale.current=Math.min(1,configured.current);setDpr(scale.current);
  windowFrames.current={count:0,total:0};
  return ()=>{setDpr(configured.current);};
 },[eligible,gl,setDpr]);
 useFrame((_,dt)=>{
  if(!eligible||document.hidden||gl.xr.isPresenting)return;
  const frames=windowFrames.current;frames.count++;frames.total+=Math.min(.18,dt);
  if(frames.count<40)return;
  const ms=1000*frames.total/frames.count;frames.count=0;frames.total=0;
  const target=ms>37?Math.max(.75,scale.current-.125):ms<15?Math.min(1,configured.current,scale.current+.125):scale.current;
  if(target!==scale.current&&get().size.width>0){scale.current=target;setDpr(target);}
 });
 return null;
}
export default function ParticleLab({inBay,assessmentOnly=false}:{inBay:boolean;assessmentOnly?:boolean}){
 const {camera,get,setEvents}=useThree(),{isPresenting}=useXR(),mode=useAppStore(s=>s.platform);
 const activePanel=useRd(s=>s.panel),paused=useRd(s=>s.paused||s.hudOpen);
 const [boot]=useState(()=>{try{return {log:readLog(),error:''};}catch(e){return {log:null,error:(e as Error).message};}});
 const [log,setLog]=useState(boot.log),current=useRef(log),writing=useRef(false);
 const [busy,setBusy]=useState(false),selectedMode=usePilotMode(assessmentOnly),learning=assessmentOnly?'Assessment':log?.origin.development?.mode??selectedMode;
 const setLearning=(value:Mode)=>{if(!assessmentOnly&&!log?.origin.development)setPilotMode(value);};
 const developed=useMemo(()=>log?replay(log):null,[log]),integratedStudy=developed?.study;
 const [operation,setOperation]=useState<Operation|null>(null),contextOpening=useRef(false);
 const readyOperation=operation?.phase==='integrated'||operation?.phase==='standalone'?operation:null;
 const attempt=operation?.phase==='standalone'?operation.attempt:null;
 const standaloneStudy=useMemo(()=>attempt?replayStandaloneParticle(attempt):null,[attempt]);
 const study=standaloneStudy??integratedStudy;
 const ticket=useRef<Ticket|null>(null);
 async function save(next:Log|null,mode:Mode=learning){
   requireTrialMode(mode);
   if(writing.current||boot.error)throw Error(boot.error||'Transaksi masih diproses.');
   writing.current=true;setBusy(true);
   try{await saveLog(current.current,next);current.current=next;setLog(next);}finally{writing.current=false;setBusy(false);}
 }
 async function commit(event:Event,mode:Mode=learning){if(!current.current)throw Error('Buka lot terlebih dahulu.');await save({...current.current,events:[...current.current.events,withLearningMode(event,mode)]},mode);}
 async function dispatchEngineering(request:EngineeringAction,selectedMode?:LearnMode){
  const event:Event={kind:'engineering',id:crypto.randomUUID(),request};
  if(current.current){await commit(event,selectedMode??learning);return;}
  if(selectedMode)throw Error('Buka lot pengembangan sebelum menjalankan proses terintegrasi.');
  await save({version:1,origin:{independent:true,route:'langsung',grams:0,density:1,lot:'S11-'+crypto.randomUUID().slice(0,8)},
    events:[withLearningMode(event,learning)]});
 }
 useEffect(()=>{const other=(e:StorageEvent)=>{if(e.key===journalKey){run(false);ticket.current=null;setMessage('Trial berubah di tab lain. Muat ulang untuk melanjutkan.');}};window.addEventListener('storage',other);return()=>window.removeEventListener('storage',other);},[]);
 const [route,setRoute]=useState<Route>('basah'),[mass,setMass]=useState(2500),[density,setDensity]=useState(.5);
 const [id,setId]=useState<Station>('hw'),[cover,setCover]=useState(true),[running,run]=useState(false);
 const [q,setQ]=useState<Request>(()=>request('hw',study?.materials.at(-1)?.id??'')),[message,setMessage]=useState(boot.error),[guide,setGuide]=useState(true);
 const [section,setSection]=useState(false);
 const [identity,setIdentity]=useState(false),[loaded,setLoaded]=useState(false),[alarm,setAlarm]=useState<string|null>(null);
 const [applied,setApplied]=useState(false),[resultSelected,setResultSelected]=useState<string|null>(null);
 const [configured,setConfigured]=useState(true),[elapsed,setElapsed]=useState(0);
 const progress=useRef(0);
 const [contextBusy,setContextBusy]=useState(false),[contextError,setContextError]=useState<string|null>(null);
 const hmi=usePanelEvents(id+'@'+(study?.lot??''),running,paused,Boolean(study)&&!cover&&(!readyOperation||loaded&&configured&&identity&&applied));
 const lastTransfer=study?.transfers.filter(t=>t.destination===id).at(-1);
 const wetMachine=id==='hsg'||id==='fbd';
 const spatial=isPresenting||mode==='cardboard',show=activePanel==='particle';
 const can=()=>inBay&&rdCanInput()&&!useRd.getState().paused&&!useRd.getState().hudOpen;
 const canOperate=()=>can()&&!assessmentOnly&&getPilotMode()!=='Assessment'&&useRd.getState().panel==='particle';
 const edit=(field:keyof Request,value:Request[keyof Request])=>setQ(s=>({...s,[field]:value}));
 const choose=(next:Station,move=false)=>{
  if(!can())return;
  if((running||ticket.current)&&next!==id){setMessage('Hentikan atau tampung keluaran sebelum berpindah.');return;}
  if(operation&&useRd.getState().panel==='particle')return;
  if(operation)setOperation(null);
  if(move&&!spatial){const [x,z]=site[next];camera.position.set(x+.32,1.60,z+1.73);camera.rotation.set(-.29,.16,0,'YXZ');camera.updateMatrixWorld();}
  if(next!==id){setSection(false);setConfigured(true);setId(next);setCover(true);setMessage('');setQ(request(next,integratedStudy?.materials.slice().reverse().find(m=>m.remaining>0)?.id??''));}
  useRd.getState().open('particle');
 };
 usePilotStation('particle',inBay&&!paused&&!running,next=>choose(next,true));
 useEntryActivity('pilot',(key,requested)=>{
  const target=stations.find(station=>station===key);
  const locked=log?.origin.development?.mode;
  if(!target||!can()||busy||running||contextOpening.current||assessmentOnly||getPilotMode()==='Assessment')return false;
  if(operationStation(target)&&(requested==='Training'||requested==='Practice')){
   setId(target);setContextError(null);setOperation({station:target,mode:requested,phase:'context'});
   useRd.getState().open('particle');return useRd.getState().panel==='particle';
  }
  if(locked&&locked!==requested)return false;
  choose(target,false);
  return useRd.getState().panel==='particle';
 },stations);
 async function begin(selectedRoute:Route=route){try{
  const lot='B02-'+crypto.randomUUID().slice(0,8);
  const s=startStudy(selectedRoute,mass,density,lot);await save({version:1,origin:{route:selectedRoute,grams:mass,density,lot},events:[]});const first=selectedRoute==='basah'?'hsg':selectedRoute==='kering'?'bt':'press';choose(first,true);setId(first);setQ(request(first,s.materials[0].id));setCover(true);setMessage('Lot '+lot+' dibuka. Identitas tersebut mengikuti seluruh alikuot.');
 }catch(e){setMessage((e as Error).message);}}
 const toggleCover=()=>{if(!can())return;if(wetMachine)machineSoundClick(id);if(running){setMessage('Hentikan gerakan sebelum membuka pelindung.');return;}setCover(v=>!v);setMessage('');};
 const guardedMode=readyOperation?.mode??learning;
 const availableSources=study&&readyOperation?eligibleParticleSources(study,readyOperation.station):[];
 const chosen=availableSources.find(source=>source.id===q.source);
 const loadIssue=chosen&&Number.isSafeInteger(q.grams)&&q.grams>0&&q.grams<=chosen.remaining?null:'Periksa massa muatan dan sisa alikuot.';
 let settingsIssue:string|null=null;
 if(study&&readyOperation&&chosen&&identity&&configured&&loaded&&!cover){
  try{perform(study,q);}catch(e){settingsIssue=studentParticleMessage((e as Error).message);}
 }
 const blocker=!chosen?'Pilih alikuot yang sesuai untuk alat ini.':!identity?'Periksa identitas bahan pada panel ini.':
  !configured?'Periksa dan pasang konfigurasi alat.':loadIssue??(!loaded?'Muat bahan ke posisi kerja.':cover?'Tutup dan kunci pelindung atau penahan alat.':settingsIssue??(!applied?'Periksa dan terapkan setelan pada panel.':null));
 const reviewingResult=Boolean(lastTransfer&&(lastTransfer.child===resultSelected||attempt&&availableSources.length===0));
 const step:ParticleGuideStep=running?'run':reviewingResult?'result':!chosen?'source':!identity?'identity':
  !configured?'configure':loadIssue?'settings':!loaded?'load':cover?'lock':!applied||settingsIssue?'settings':'start';
 function start(){
  if(!canRunTrial(guardedMode)||!can()||!study||running||ticket.current||busy||contextOpening.current)return;
  try{
   if(readyOperation){if(!canOperate())return;if(blocker)throw Error(blocker);}
   if(cover)throw Error('Tutup pelindung dan pasang penerima.');
   if(!configured&&settings[id])throw Error('HOLD · '+settings[id]![2]+'. Periksa konfigurasi alat setelah berhenti.');
   perform(study,q);
   const action={id:crypto.randomUUID(),request:{...q,fractions:[...q.fractions]}};
   if(attempt)ticket.current={...action,context:'standalone',previous:attempt};
   else if(current.current)ticket.current={...action,context:'integrated',previous:current.current,mode:guardedMode};
   else return;
   setResultSelected(null);progress.current=0;setElapsed(0);run(true);hmi.record('start','START · '+q.grams+' g');setMessage('Operasi simulasi berjalan.');
  }catch(e){const why=studentParticleMessage((e as Error).message);if(readyOperation)setAlarm(why);hmi.record('fault',why);setMessage(why);}
 }
 async function collect(){
  const t=ticket.current;
  if(!can()||readyOperation&&!canOperate()||!running||!t||!study||writing.current)return;
  ticket.current=null;run(false);
  try{
   let result;
   if(t.context==='standalone'){
    if(operation?.phase!=='standalone'||operation.attempt!==t.previous)throw Error('Latihan berubah. Periksa bahan kembali.');
    writing.current=true;setBusy(true);
    try{
     const saved=await commitStandaloneParticle(t.previous,t.id,t.request);
     result=replayStandaloneParticle(saved);setOperation({...operation,attempt:saved});
    }finally{writing.current=false;setBusy(false);}
   }else{
    if(t.previous!==current.current)throw Error('Sumber berubah. Periksa muatan kembali.');
    await commit({kind:'particle',id:t.id,request:t.request},t.mode);result=replay(current.current!).study;
   }
   const last=result.transfers.at(-1)!;
   setResultSelected(last.child);
   if(readyOperation){setLoaded(false);setCover(true);setApplied(false);}
   hmi.record('complete','Timbang hasil · '+last.output+' g');setMessage(last.child+' · '+last.condition+' · '+last.output+' g ditampung.');
  }catch(e){const why=studentParticleMessage((e as Error).message);if(readyOperation)setAlarm(why);hmi.record('fault',why);setMessage(why);}
 }
 async function transferPremix(){
  if(id!=='press'||!can()||!integratedStudy||!current.current||!canRunTrial(learning)||busy||writing.current||running||cover)return;
  try{
   perform(integratedStudy,q);
   await commit({kind:'particle',id:crypto.randomUUID(),request:q});
   const last=replay(current.current!).study.transfers.at(-1)!;
   hmi.record('complete','Timbang hasil · '+last.output+' g');setMessage(last.child+' · '+last.condition+' · '+last.output+' g dipindahkan.');
  }catch(e){const why=studentParticleMessage((e as Error).message);hmi.record('fault',why);setMessage(why);}
 }
 const settings:Partial<Record<Station,[string,string,string]>>={hw:['Screen untuk bahan kering','Screen terpasang','Screen dilepas'],cw:['Head sizing basah','Head terpasang','Head tersumbat'],bt:['Umpan ke rol','Umpan kontinu','Umpan terputus'],as:['Susunan ayakan','Bukaan menurun ke pan','Pan di atas']};
 const close=useCallback(()=>useRd.getState().open(null),[]);
 function field(label:string,key:'grams'|'binder'|'evaporation'|'density'|'loss'|'minutes'|'rate'|'solventPercent'|'moistureTarget',step=1){return <label>{label}<input type="number" step={step} value={num(q[key])} onChange={e=>edit(key,e.currentTarget.valueAsNumber)}/></label>;}
 const [sx,sz]=site[id];
 const stopRun=()=>{ticket.current=null;run(false);hmi.record('stop','STOP · alikuot tetap di wadah sumber');setMessage('STOP. Bahan belum dipindahkan.');};
 useFrame((_,delta)=>{
  if(!ticket.current||!running||paused||!show||!rdCanInput())return;
  const second=Math.floor(progress.current);
  progress.current+=Math.min(.1,delta);
  if(readyOperation&&Math.floor(progress.current)!==second)setElapsed(Math.floor(progress.current));
 });
 useEffect(()=>{
  if(operation&&activePanel!=='particle'&&!paused){
   ticket.current=null;run(false);setOperation(null);
  }
 },[activePanel,operation,paused]);
 const resetSetUp=(station:Station,source:string,mass?:number)=>{
  setQ(particleDefaultRequest(station,source,mass));setSection(false);setCover(true);
  setIdentity(false);setConfigured(false);setLoaded(false);setApplied(false);setResultSelected(null);setAlarm(null);setMessage('');setElapsed(0);
 };
 const pinned=integratedStudy?log?.origin.development?.mode:null;
 const lockedLearningMode=pinned==='Training'||pinned==='Practice'?pinned:null;
 const operationAssessment=assessmentOnly||learning==='Assessment';
 const integratedUnavailable=boot.error||(!operation?null:pinned&&pinned!==operation.mode?'Mode lot pengembangan mengikuti percobaan asal.':null);
 const integratedSources=integratedStudy&&operation&&!integratedUnavailable?eligibleParticleSources(integratedStudy,operation.station):[];
 async function openStandalone(restart=false){
  if(!operation||operation.phase==='integrated'||!canOperate()||busy||running||contextOpening.current)return;
  contextOpening.current=true;setContextBusy(true);setContextError(null);
  try{
   const next=await openStandaloneParticle(operation.station,operation.mode,{restart});
   if(!canOperate())return;
   const data=replayStandaloneParticle(next),source=eligibleParticleSources(data,operation.station)[0];
   resetSetUp(operation.station,source?.id??'',source?.remaining);
   setOperation({...operation,phase:'standalone',attempt:next});
  }catch(e){const why=(e as Error).message;setContextError(why);setMessage(why);}
  finally{contextOpening.current=false;setContextBusy(false);}
 }
 function openIntegrated(sourceId:string){
  if(operation?.phase!=='context'||!canOperate()||contextOpening.current||busy||integratedUnavailable)return;
  const source=integratedSources.find(candidate=>candidate.id===sourceId);
  if(!source)return;
  resetSetUp(operation.station,source.id,source.remaining);setLearning(operation.mode);setOperation({...operation,phase:'integrated'});
 }
 function prepareIntegrated(){
  if(operation?.phase!=='context'||!canOperate()||contextOpening.current||busy||integratedUnavailable)return;
  setLearning(operation.mode);setConfigured(true);setSection(false);setOperation(null);
  const source=integratedSources[0];setQ(request(operation.station,source?.id??''));
  if(!integratedStudy)setRoute(operation.station==='bt'||operation.station==='hw'?'kering':'basah');
  setMessage(integratedStudy?'Pilih stasiun sebelumnya untuk menyiapkan alikuot sesuai jalur lot ini.':'Buka lot dan jalankan proses asal; lalu pilih lagi alat ini di ruangan.');
 }
 const leaveOperation=(room:boolean)=>{
  if(!operation||!canOperate()||busy||contextOpening.current)return;
  if(running||ticket.current){setMessage('Tekan STOP atau tampung hasil sebelum meninggalkan alat.');return;}
  setOperation(null);setCover(true);setSection(false);setConfigured(true);setMessage('');
  useRd.getState().open(room?null:entryPanel(operation.station));
 };
 function editOperation(patch:Partial<Request>){
  if(!readyOperation||!canOperate()||busy||running||ticket.current)return;
  const {station:ignoredStation,source:ignoredSource,...inputs}=patch;
  if(inputs.grams!==undefined&&inputs.grams!==q.grams){setLoaded(false);setCover(true);}
  setApplied(false);setQ(current=>({...current,...inputs}));
 }
 function selectOperationSource(sourceId:string){
  if(!readyOperation||!canOperate()||running||busy||ticket.current||sourceId===q.source)return;
  const source=availableSources.find(candidate=>candidate.id===sourceId);
  if(source){resetSetUp(id,source.id,source.remaining);return;}
  if(!sourceId)resetSetUp(id,'');
 }
 function command(action:ParticleCommand){
  if(!readyOperation||!canOperate()||busy)return;
  if(action==='stop'){if(running&&ticket.current)stopRun();return;}
  if(action==='collect'){void collect();return;}
  if(action==='cutaway'){if(wetMachine)machineSoundClick(id);setSection(value=>!value);return;}
  if(running||ticket.current)return;
  switch(action){
   case 'verify':if(chosen){setIdentity(true);setMessage('Identitas cocok · '+chosen.id);}return;
   case 'configure':if(identity){setConfigured(true);setMessage('Pemeriksaan konfigurasi dicatat.');}return;
   case 'unconfigure':setConfigured(false);setLoaded(false);setCover(true);setApplied(false);setMessage('Konfigurasi perlu diperiksa sebelum START.');return;
   case 'load':if(identity&&configured&&!loadIssue&&cover){setResultSelected(null);setLoaded(true);setMessage('Muatan siap · '+q.grams+' g.');}return;
   case 'lock':if(loaded&&configured){if(wetMachine)machineSoundClick(id);setCover(false);setMessage('Penutup atau penahan terkunci.');}return;
   case 'unlock':setCover(true);setApplied(false);setMessage('Penutup atau penahan dibuka.');return;
   case 'apply-settings':{
    if(!study||!chosen||!identity||!configured||loadIssue)return;
    try{perform(study,q);setApplied(true);setMessage('Setelan lolos pemeriksaan model.');}
    catch(e){const why=studentParticleMessage((e as Error).message);setApplied(false);setAlarm(why);hmi.record('fault',why);setMessage(why);}
    return;
   }
   case 'start':start();return;
   case 'ack':setAlarm(null);hmi.record('reset','Alarm diakui');setMessage('Alarm diakui. Periksa penyebab yang masih aktif.');return;
  }
 }
 const operating=show&&Boolean(operation);
 const visualRequest=running&&ticket.current?ticket.current.request:q;
 const visualResult=!operationAssessment&&!running&&reviewingResult&&lastTransfer?.lot===study?.lot?lastTransfer??null:null;
 const sourceMaterial=study?.materials.find(material=>material.id===visualRequest.source)??null;
 const volume=id==='hsg'&&study?visualRequest.grams/1000/study.density+(running?visualRequest.binder/1000/visualRequest.density:0):
   (visualResult?.output??visualRequest.grams)/1000/visualRequest.density;
 const physicalCommands:Partial<Record<ParticleGuideStep,readonly [ParticleCommand,string]>>={
  identity:['verify','Periksa identitas'],configure:['configure','Periksa konfigurasi'],load:['load','Muat bahan'],lock:['lock','Kunci penahan'],start:['start','START'],run:['stop','STOP'],
 };
 const physical=physicalCommands[step];
 const usePicturePointer=operating&&Boolean(readyOperation)&&!spatial&&!paused;
 useLayoutEffect(()=>{
  if(!usePicturePointer)return;
  const original=get().events.compute;
  const compute:NonNullable<typeof original>=(event,state,previous)=>{
   const canvas=state.gl.domElement;
   if(event.target!==canvas||!canvas.hasAttribute('data-entry-picture')){original?.(event,state,previous);return;}
   const {left,top,width,height}=canvas.getBoundingClientRect();
   if(width<=0||height<=0){original?.(event,state,previous);return;}
   state.pointer.set(2*(event.clientX-left)/width-1,1-2*(event.clientY-top)/height);
   state.raycaster.setFromCamera(state.pointer,state.camera);
  };
  setEvents({compute});
  return()=>{if(get().events.compute===compute)setEvents({compute:original});};
 },[get,setEvents,usePicturePointer]);
 const commands=[...(wetMachine?[{label:section?'Model utuh':'Potongan virtual',action:()=>setSection(v=>!v)}]:[]),
  {label:id==='press'?(cover?'Amankan wadah':'Buka wadah'):cover?'Tutup pelindung':'Inspeksi',action:toggleCover},
  id==='press'?{label:'Pindahkan premiks',action:transferPremix}:{label:running?'Tampung':'Jalankan',action:running?collect:start},
  ...(running?[{label:'STOP',action:stopRun}]:[])];
 if(!inBay)return null;
 const modeSwitch={label:'Mode '+learning,action:()=>{if(running)return;const all:Mode[]=['Explorer','Training','Practice','Assessment'];setLearning(all[(all.indexOf(learning)+1)%all.length]);}};
 const spatialKeys=!canRunTrial(learning)?[modeSwitch,{label:'Inspeksi',action:toggleCover}]:!study?(['basah','kering','langsung'] as const).map(r=>({label:'Trial '+r,action:()=>{void begin(r);}})).concat(modeSwitch):[...commands,modeSwitch,{label:'Catatan',action:()=>enterNote('Metode atau pengamatan',q.method,text=>edit('method',text))},...(settings[id]&&!running?[{label:configured?'Uji gangguan':'Pulihkan',action:()=>setConfigured(v=>!v)}]:[])];
 return <>
 <SpatialNotebook/>
 <BayRenderBudget active={inBay}/>
 <EngineeringBay state={developed} mode={learning} busy={busy||running} dispatch={dispatchEngineering}
  assessmentOnly={operationAssessment} lockedLearningMode={lockedLearningMode}
  onMode={m=>{setLearning(m);useRd.getState().open('engineering');}}/>
 <CoatingBay state={developed} mode={learning} busy={busy||running} commit={commit}
  assessmentOnly={operationAssessment} lockedLearningMode={lockedLearningMode}
  extendLot={async()=>{if(!current.current)throw Error('Pilih lot dahulu.');await save(additionalCoreTrial(current.current));}}
  onMode={m=>{setLearning(m);if(m!=='Explorer')useRd.getState().open('coating');}}
  importLog={async data=>{if(current.current)throw Error('Lot sudah aktif.');replay(data);await save(data);}}/>
 <CapsuleBay inBay={inBay} state={developed} mode={learning} busy={busy||running} commit={commit}
  assessmentOnly={operationAssessment} lockedLearningMode={lockedLearningMode} onSource={()=>choose(id)}
  onMode={m=>{setLearning(m);if(m!=='Explorer')useRd.getState().open('capsule');}}
  importLog={async data=>{if(current.current)throw Error('Lot sudah aktif.');replay(data);await save(data);}}/>
 <Development assessmentOnly={assessmentOnly} modeLocked={assessmentOnly||Boolean(log?.origin.development)}
  state={developed} busy={busy||running} commit={commit} mode={learning}
  switchMode={m=>{setLearning(m);if(m!=='Explorer')useRd.getState().open('tablet-dev');}} openParticle={()=>choose(id)}/>{stations.map(k=><Machine key={k} id={k} selected={id===k} open={cover} section={section} status={hmi.state} fault={hmi.state==='fault'} dose={visualRequest.binder} clock={progress} source={sourceMaterial}
  result={visualResult} running={running&&id===k} suspended={!show||paused} filled={running||Boolean(readyOperation)&&loaded} volume={volume} take={()=>{if(!busy&&!running&&requestLearningEntry('pilot',k))return;choose(k);}}/>)}
 {operating&&!paused&&operation?.phase==='context'&&<ParticleContextChoice station={operation.station} mode={operation.mode} spatial={spatial} busy={contextBusy||busy} error={contextError}
  integratedLots={integratedSources} integratedUnavailable={integratedUnavailable} onStandalone={()=>void openStandalone()} onIntegrated={openIntegrated} onPrepareIntegrated={integratedUnavailable?undefined:prepareIntegrated} onBack={()=>leaveOperation(false)} onRoom={()=>leaveOperation(true)}/>}
 {operating&&!paused&&readyOperation&&study&&<ParticleOperationHmi station={readyOperation.station} mode={readyOperation.mode} context={readyOperation.phase}
  spatial={spatial} study={study} request={q} sources={availableSources} identity={identity} configured={configured} loaded={loaded} locked={!cover}
  status={hmi.state} blocker={blocker} alarm={alarm} running={running} busy={busy||contextBusy} canCollect={running&&Boolean(ticket.current)} elapsedSeconds={elapsed}
  result={lastTransfer} history={hmi.history} step={step} message={message} cutaway={section} onCommand={command} onEdit={editOperation} onSource={selectOperationSource}
  onRestart={attempt?()=>void openStandalone(true):undefined} onBack={()=>leaveOperation(false)} onRoom={()=>leaveOperation(true)}/>}
 {operating&&!paused&&readyOperation&&physical&&<Target id={'particle-object-'+id+'-'+physical[0]} label={physical[1]} ui canActivate={canOperate} onSelect={()=>command(physical[0])}>
  <group position={[sx,1.06,sz+.48]}><mesh><boxGeometry args={[.19,.053,.012]}/><meshStandardMaterial color={running?'#974336':'#136b56'}/></mesh><CanvasSign text={physical[1]} width={.18} height={.049} position={[0,0,.009]}/></group></Target>}
 {show&&!operating&&wetMachine&&study&&canRunTrial(learning)&&<Target id={'panel-'+id} label={running?'STOP': 'START'} onSelect={running?stopRun:start}><group position={id==='hsg'?[sx-.27,1.092,sz+.224]:[sx+.23,1.22,sz+.203]}><mesh><boxGeometry args={[.11,.038,.012]}/><meshStandardMaterial color={running?'#974336':'#136b56'}/></mesh><CanvasSign text={running?'STOP':'START'} width={.103} height={.032} position={[0,0,.009]}/></group></Target>}
 {show&&!operating&&(spatial||Boolean(study))&&spatialKeys.map((b,i)=><Target key={i} id={'b02-action-'+i} label={b.label} onSelect={b.action}><group position={[sx-.22+i*.15,spatial?1.50:.865,sz+.43]}><mesh><boxGeometry args={[.142,.052,.016]}/><meshStandardMaterial color="#245354"/></mesh><CanvasSign text={b.label} position={[0,0,.012]} width={.14} height={.05}/></group></Target>)}
 {spatial&&show&&!operating&&<CanvasSign text={studentParticleMessage(message).slice(0,66)||brandedMachine(wetDryMachines[id])} sub={study?.lot??'Pilih jalur percobaan'} position={[sx,1.69,sz+.40]} width={1.06} height={.105}/>}
 <Html onOcclude={()=>{}} wrapperClass="rd-host-overlay" style={{position:'absolute',inset:0,width:'100%',height:'100%',pointerEvents:'none'}}>
 {!spatial&&!paused&&(!activePanel||show&&!operating)&&<div className="b02-tools" data-b02="local">
 {!show?<button onClick={()=>choose(id)}>Meja trial partikel</button>:<section role="dialog" aria-label="Meja trial partikel"><header><div><small>R&amp;D 04 Â· {PROFILE}</small><h2>{study?brandedMachine(wetDryMachines[id]):'Trial pengembangan partikel'}</h2></div><button onClick={close} aria-label="Tutup meja">Ã—</button></header>
 {wetMachine&&study&&<><PilotReadout id={id} history={hmi.history.map(event=>({...event,text:studentParticleMessage(event.text)}))} status={hmi.state} locked={!cover} resettable={!running} reset={()=>{hmi.record('reset','Alarm diakui');setMessage('Alarm diakui.');}} rows={[{label:'Muatan (g)',set:String(q.grams),actual:running?String(q.grams):lastTransfer?String(lastTransfer.input):'—'},{label:id==='hsg'?'Binder (g)':'Air teruapkan (g)',set:String(id==='hsg'?q.binder:q.evaporation),actual:lastTransfer&&!running?String(id==='hsg'?lastTransfer.added:lastTransfer.evaporation):'—'},{label:'Hasil tertimbang (g)',set:'—',actual:lastTransfer&&!running?String(lastTransfer.output):'—'}]}/><small>{lastTransfer&&('Hasil sebelumnya · '+lastTransfer.child+' · '+lastTransfer.output+' g. ')}Saat berjalan, muatan menunjukkan alikuot terpilih. {id==='fbd'&&'Massa air teruapkan berasal dari masukan operator.'}</small><button type="button" onClick={()=>{machineSoundClick(id);setSection(v=>!v);}}>{section?'Model utuh':'Potongan virtual'}</button></>}
 <label>Mode percobaan<select value={learning} disabled={running||assessmentOnly||!!log?.origin.development} onChange={e=>setLearning(e.target.value as Mode)}>{(['Explorer','Training','Practice','Assessment'] as const).map(v=><option key={v}>{v}</option>)}</select></label>
 {log?.origin.development&&<p>Asal formulasi {log.origin.development.formulaId} · studi {log.origin.development.studyId} · sisa pulvis {log.origin.development.reservedMassMg/1000} g · lot Pilot {log.origin.lot}.</p>}
 {learning==='Explorer'?<><label>Peralatan<select value={id} onChange={e=>choose(e.target.value as Station,true)}>{stations.map(s=><option key={s} value={s}>{brandedMachine(wetDryMachines[s])}</option>)}</select></label><p>{notes[id]}</p><button onClick={toggleCover}>{cover?'Tutup pelindung':'Lihat bagian dalam'}</button></>:!study?<><label>Jalur eksperimen<select value={route} onChange={e=>setRoute(e.target.value as Route)}>{Object.entries(particleRouteLabels).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>
 <div className="b02-grid"><label>Premiks (g)<input type="number" value={num(mass)} onChange={e=>setMass(e.currentTarget.valueAsNumber)}/></label><label>Densitas curah (kg/L)<input type="number" step=".01" value={num(density)} onChange={e=>setDensity(e.currentTarget.valueAsNumber)}/></label></div><button onClick={()=>begin()}>Buka lot percobaan</button></>:<>
 <label>Stasiun<select value={id} disabled={running} onChange={e=>choose(e.target.value as Station,true)}>{stations.map(s=><option value={s} key={s}>{brandedMachine(wetDryMachines[s])}</option>)}</select></label>
 <label><input type="checkbox" checked={guide} onChange={e=>setGuide(e.target.checked)}/> Panduan mekanisme</label>{learning==='Training'&&guide&&<p>{notes[id]}</p>}
 <fieldset disabled={running}>{settings[id]&&<label>{settings[id]![0]}<select aria-label="Konfigurasi alat" value={configured?'ok':'gangguan'} onChange={e=>setConfigured(e.target.value==='ok') }><option value="ok">{settings[id]![1]}</option><option value="gangguan">{settings[id]![2]}</option></select></label>}<label>Wadah sumber<select value={q.source} onChange={e=>edit('source',e.target.value)}>{study.materials.map(m=><option key={m.id} value={m.id}>{m.id} Â· {m.condition} Â· {m.remaining} g</option>)}</select></label>
 <div className="b02-grid">{field('Umpan (g)','grams')}{field('Kehilangan tertimbang (g)','loss')}
 {id==='hsg'&&<>{field('Larutan binder (g)','binder')}{field('Densitas binder (kg/L)','density',.01)}{field('Pelarut dalam binder (% massa)','solventPercent',.1)}</>}
 {id==='bt'&&<>{field('Laju analog laktosa (kg/jam)','rate',.1)}{field('Durasi simulasi (menit)','minutes',.1)}</>}
 {id==='fbd'&&<>{field('Densitas acuan umpan (kg/L)','density',.01)}{field('Air teruapkan (g)','evaporation')}{field('Target trial (% basis basah)','moistureTarget',.1)}</>}
 {id==='as'&&q.fractions.map((v,i)=><label key={i}>{['Ayakan atas (g)','Ayakan bawah (g)','Pan (g)'][i]}<input type="number" value={num(v)} onChange={e=>edit('fractions',q.fractions.map((n,j)=>j===i?e.currentTarget.valueAsNumber:n))}/></label>)}</div>
 {id==='fbd'&&<label><input type="checkbox" checked={q.endpoint} onChange={e=>edit('endpoint',e.target.checked)}/> Evaluasi endpoint metode lokal</label>}
 <label>Metode / catatan trial<input value={q.method} onChange={e=>edit('method',e.target.value)}/></label></fieldset>
 <div className="b02-actions"><button onClick={toggleCover}>{id==='press'?(cover?'Amankan wadah':'Buka wadah'):cover?'Tutup pelindung':'Lihat bagian dalam'}</button>
 {id==='press'?<button onClick={transferPremix} disabled={cover||busy}>Pindahkan dan timbang premiks</button>:running?<><button onClick={stopRun}>STOP</button><button onClick={collect}>Tampung &amp; timbang</button></>:<button onClick={start}>Jalankan</button>}</div>
 {!running&&<details><summary>Trial berikutnya</summary><p>Simpan salinan jurnal aktif dahulu jika diperlukan. Memulai lot baru mengarsipkan jurnal sebelumnya di perangkat ini.</p><button onClick={()=>{if(developed?.capsules.runs.some(r=>r.phase!=='collected')||developed?.capsules.indexRuns?.some(r=>r.phase!=='complete')||developed?.coating.runs.some(r=>r.phase!=='unloaded')||developed?.engineering.runs.some(r=>r.phase!=='closed')){setMessage('Selesaikan trial aktif sebelum membuka lot baru.');return;}void save(null).then(()=>{setCover(true);setMessage('');},e=>setMessage(e.message));}}>Pilih jalur baru</button></details>}
 {study.transfers.length>0&&<details><summary>Riwayat alikuot ({study.transfers.length})</summary>{study.transfers.map(t=><p key={t.id}>{t.source} â†’ {wetDryMachines[t.destination]} â†’ {t.child}<br/>{t.condition} Â· {t.input} + {t.added} âˆ’ {t.loss} âˆ’ {t.evaporation} = {t.output} g<br/>{t.basis}</p>)}</details>}
 </>}<output aria-live="polite">{studentParticleMessage(message)}</output><small>Data trial lokal Â· S04â€“S06 Â· nilai akademik resmi OFF</small></section>}</div>}</Html></>;
}
