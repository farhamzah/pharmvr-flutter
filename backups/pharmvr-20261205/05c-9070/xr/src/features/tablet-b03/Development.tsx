import {entryPanel,requestLearningEntry,useEntryActivity} from '../rd-universal-entry/route';
import {laboratoryMaterial} from '../mechanism-05c/operationMaterials';
import {useEffect,useLayoutEffect,useMemo,useRef,useState} from 'react';
import {Box3,type Group} from 'three';
import {useMachineSound,machineSoundClick} from '../polish-r02/useMachineSound';
import {usePanelEvents,statusText,type SpectatorStatus} from '../particle-b02/PilotReadout';
import {Html} from '@react-three/drei';
import {useFrame,useThree} from '@react-three/fiber';
import {useXR} from '@react-three/xr';
import {useAppStore} from '../../stores/useAppStore';
import Target from '../../components/navigation/PremiumTouchTarget';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import {useRd,rdCanInput} from '../rd-complex-r01/store';
import {equipment,animate,updatePressMaterial,fitout,parts,positions,type Machine} from './equipment';
import {develop,formulas,sources,target,type State,type Recipe,type Result,type Stage,type Mode,type Event} from './trial';
import PressEntry, {type EntryStep} from '../rd-tablet-entry/PressEntry';
import {PartMarker} from '../rd-tablet-entry/PartMarker';
import {PressInspection,TabletPressFocus,wholePress,type InspectionView} from '../rd-machine-part-explorer/PressInspection';
import {internalPart,lessonFor,type PressPartId} from '../rd-machine-part-explorer/pressLessons';
import {inPressReach, pressName} from '../rd-tablet-entry/press';
import TabletPressHmi,{pressGuidance,type PressGuideStep,type PressHmiCommand} from './TabletPressHmi';
import {commitStandalonePress,openStandalonePress,replayStandalonePress,type StandalonePressAttempt,type StandalonePressMode} from './standalonePress';
import {OperationContext,OperationHmi,type OperationField,type OperationMode} from '../rd-operation-c/OperationHmi';
import {commitOperationPractice,openOperationPractice,readOperationHistory,replayOperationPractice} from '../rd-operation-c/operationStorage';
import {blendPrerequisite,blendReadings,blendSources,blendStep,reading,type BlendAction,type BlendStep} from './blendingOperation';
import {PressProcess} from './PressProcess';
import './tablet.css';

export const modes:Mode[]=['Explorer','Training','Practice','Assessment'];
const names={blend:'Pencampuran fase luar',lubricate:'Pelumasan',tablet:'Kompresi tablet'};
const txt=(g:number)=>(g/1000).toLocaleString('id-ID',{maximumFractionDigits:3})+' g';
const defaults:Recipe={profile:'placebo-b07',stage:'blend',source:'',formula:'F-A',grams:500,weighed:0,excipientLot:'',density:.5,bin:5,rpm:20,minutes:5,sample:3,loss:1,
 locked:false,identity:false,clean:false,loaded:false,tooling:'B',diameter:9,depth:7,pre:4,force:20,turns:8,ipcs:3,note:''};
const robot:Record<Machine,string>={lm:'Mesin Pencampur',xl:pressName};
const editPressKeys=['tooling','diameter','grams','density','loss','rpm','depth','pre','force','turns','ipcs','ipcMassMg','trappedMg','note'] as const;
const pressObjects={
 'verify-identity':{part:'hmi',label:'Periksa identitas lot',offset:[-.43,1.57,.48]},
 'verify-clean':{part:'guard',label:'Periksa kebersihan alat',offset:[.24,1.48,.57]},
 'prepare-tooling':{part:'punch',label:'Siapkan tooling',offset:[.06,1.26,.57]},
 load:{part:'hopper',label:'Muat hopper',offset:[.10,1.89,.07]},
 lock:{part:'guard',label:'Kunci pelindung',offset:[.36,1.39,.57]},
 unlock:{part:'guard',label:'Buka pengunci pelindung',offset:[.36,1.39,.57]},
 collect:{part:'chute',label:'Tampung hasil',offset:[.49,1.07,.54]},
 sample:{part:'sample',label:'Ambil sampel IPC',offset:[.47,.91,.54]},
} as const;
function PressSound({running,fault,rpm,emitter}:{running:boolean;fault:boolean;rpm:number;emitter:React.RefObject<Group|null>}){
 useMachineSound('press',()=>({running,fault,paused:!rdCanInput()||useRd.getState().hudOpen,speed:running?Math.min(1,rpm/120):0}),emitter);
 return null;
}
type InspectProps={view:InspectionView;spatial:boolean;pick:(key:PressPartId)=>void};
type Flow={loaded:boolean;goodCount:number;cycle?:string;elapsed:{current:number}};
function Unit({id,tooling='B',running,rpm,cut,onSelect,status,locked,flow,hidden=false,explorer}:{explorer?:InspectProps;status:SpectatorStatus;locked:boolean;flow?:Flow;hidden?:boolean;id:Machine;tooling?:'B'|'D';running:boolean;rpm:number;cut:boolean;onSelect:(id:Machine,part?:string)=>void}){
 const model=useMemo(()=>equipment(id,tooling,true),[id,tooling]),angle=useRef(0),emitter=useRef<Group>(null);
 const startAngle=useRef(0),cycle=useRef<string>(),last=useRef<{angle:number;loaded:boolean;moving:boolean;count:number;cut:boolean;cycle?:string}>();
 useEffect(()=>()=>{model.root.traverse(o=>{if('geometry' in o)(o.geometry as {dispose:()=>void}).dispose();});},[model]);
 useLayoutEffect(()=>{last.current=undefined;},[model]);
 useFrame((_,dt)=>{
   model.guard.visible=!cut;
   const moving=running&&rdCanInput()&&!useRd.getState().hudOpen;
   if(id==='lm'){
     model.product.visible=running||cut;model.rotor.getObjectByName('bin')!.visible=!cut;
     if(moving){angle.current+=Math.min(.1,dt)*rpm*Math.PI/30;animate(model,id,angle.current);}
     return;
   }
   const runAngle=flow?.cycle?flow.elapsed.current*rpm*Math.PI/30:0;
   if(cycle.current!==flow?.cycle){cycle.current=flow?.cycle;startAngle.current=angle.current;}
   if(flow?.cycle)angle.current=startAngle.current+runAngle;
   const loaded=Boolean(flow?.loaded),count=flow?.goodCount??0,prev=last.current;
   if(prev&&prev.angle===angle.current&&prev.loaded===loaded&&prev.count===count&&prev.moving===moving&&prev.cut===cut&&prev.cycle===cycle.current)return;
   animate(model,'xl',angle.current);
   updatePressMaterial(model,angle.current,{loaded,moving,goodCount:count,runAngle,cutaway:cut});
   last.current={angle:angle.current,loaded,count,moving,cut,cycle:cycle.current};
 });
 const [x,z]=positions[id];
 return <group ref={emitter} visible={!hidden} position={[x,0,z]} name={'B03-'+id}>{id==='xl'&&<PressSound running={running} rpm={rpm} fault={status==='fault'} emitter={emitter}/>}
 {explorer?<PressInspection source={model.root} view={explorer.view} spatial={explorer.spatial} onPick={explorer.pick}/>:<Target id={'tablet-'+id} label={'PharmVR — '+robot[id]} canActivate={rdCanInput} onSelect={()=>onSelect(id)}>
 <primitive object={model.root} onClick={(e:{stopPropagation:()=>void;nativeEvent:MouseEvent;object:import('three').Object3D})=>{e.stopPropagation();const target=e.nativeEvent.target;if(target instanceof Element&&target.closest('.b03-ui'))return;let o:import('three').Object3D|null=e.object;
  while(o&&!(o.name in parts[id]))o=o.parent;onSelect(id,o?.name);}}/></Target>}
 <group visible={!explorer?.view.close}>{id==='xl'&&<CanvasSign text={statusText[status]} sub={(running?rpm:0)+' rpm · '+(locked?'Guard terkunci':'Guard terbuka')} position={[-.37,1.465,.292]} width={.33} height={.146} bg="#153941"/>}
 <CanvasSign text={robot[id]} sub="PharmVR" width={id==='xl'?1.04:.68} height={.105} position={[0,.61,.40]} bg="#235357"/></group></group>;
}
function Evidence({r}:{r:Result}){return <article className="b03-evidence"><b>{r.id} · {names[r.stage]}</b><p>{r.parent} → {r.id} · {r.formula}</p><p>Umpan {txt(r.input)} + tambahan {txt(r.addition)} = sampel {txt(r.sample)} + kehilangan {txt(r.loss)} + sisa/hasil curah {txt(r.rest)} + tablet baik {txt(r.saleable)} + reject {txt(r.rejected)}.</p>
 {r.stage==='tablet'?<><p>Baik {r.goodCount} · reject {r.rejectCount} · IPC {r.sampleCount} tablet</p><p>{r.readings.map((a,i)=>'IPC '+(i+1)+' · '+a.massMg+' mg / '+a.thicknessMm+' mm / '+a.breakingN+' N').join(' ｜ ')}</p></>:<p>Respons penanda model atas / tengah / bawah {r.assays.join(' / ')} % acuan. RSD {r.rsd}%. {r.assays.map((assay,i)=><span key={i}> {['Atas','Tengah','Bawah'][i]} · {r.id}/P{i+1} · {assay}%. </span>)} Massa sampel tercatat gabungan. Lot tambahan {r.settings.excipientLot}.</p>}{r.trappedMg!==undefined&&<p>Tertahan teramati {txt(r.trappedMg)} · sisa umpan {txt(r.unusedMg!)}. Keduanya merupakan bagian saldo, terpisah dari kehilangan.</p>}{r.mechanisms&&<p>Indikator kecenderungan dalam model: {r.mechanisms.join(', ')||'tidak terpicu'}. Pemeriksaan fisik diperlukan untuk diagnosis.</p>}<p>{r.outcome}</p><p>{r.evidence}</p><p>Catatan formulator · {r.note}</p></article>;}
type Props={assessmentOnly:boolean;modeLocked:boolean;state:State|null; busy:boolean; commit:(e:Event)=>Promise<void>; mode:Mode;switchMode:(m:Mode)=>void;openParticle:()=>void};
type ActivePress = {kind:'standalone';mode:StandalonePressMode;attempt:StandalonePressAttempt} |
 {kind:'integrated';mode:StandalonePressMode;lot:string};
type BlendAttempt=Awaited<ReturnType<typeof openOperationPractice>>;
type ActiveBlend={kind:'standalone';mode:OperationMode;attempt:BlendAttempt}|{kind:'integrated';mode:OperationMode;lot:string};
type Operation={id:string;q:Recipe;resultId?:string;context:ActivePress|null;base:State;blend?:ActiveBlend};
export default function Development({assessmentOnly,modeLocked,state:developmentState,busy,commit:commitDevelopment,mode:developmentMode,switchMode,openParticle}:Props){
 const {camera,gl,scene}=useThree(),{isPresenting}=useXR(),platform=useAppStore(s=>s.platform);
 const paused=useRd(s=>s.paused||s.hudOpen),panel=useRd(s=>s.panel);
 const spatial=isPresenting||platform==='cardboard';
 const [id,setId]=useState<Machine>('lm'),[cut,cutaway]=useState(false),[part,inspect]=useState('bin'),[q,setQ]=useState<Recipe>({...defaults});
 const [message,say]=useState(''),[running,run]=useState(false),op=useRef<Operation|null>(null),working=useRef(false);
 const [entryStep, setEntryStep] = useState<EntryStep>('entry');
 const [process,setProcess]=useState<'demo'|'result'|null>(null),[returnToResults,setReturnToResults]=useState(false);
 const [activePress,setActivePress]=useState<ActivePress|null>(null);
 const [blendMode,chooseBlendMode]=useState<OperationMode|null>(null),[activeBlend,setActiveBlend]=useState<ActiveBlend|null>(null);
 const [blendResult,setBlendResult]=useState<string|null>(null),[blendSampled,sampleBlend]=useState(false);
 const [blendApplied,applyBlend]=useState(false),[blendPending,setBlendPending]=useState(false);
 const [blendError,setBlendError]=useState<string|null>(null);
 const blendChanging=useRef(false);
 const [contextBusy,setContextBusy]=useState(false),[contextError,setContextError]=useState<string|null>(null);
 const contextChanging=useRef(false);
 const standaloneAttempt=activePress?.kind==='standalone'?activePress.attempt:null;
 const standaloneState=useMemo(()=>standaloneAttempt?replayStandalonePress(standaloneAttempt):null,[standaloneAttempt]);
 const blendAttempt=activeBlend?.kind==='standalone'?activeBlend.attempt:null;
 const blendState=useMemo(()=>blendAttempt?replayOperationPractice(blendAttempt):null,[blendAttempt]);
 const integratedLots=useMemo(()=>developmentState?sources(developmentState,'tablet'):[],[developmentState]);
 const state=id==='lm'?activeBlend?.kind==='standalone'?blendState:
   !activeBlend||developmentState?.study.lot===activeBlend.lot?developmentState:null:activePress?.kind==='standalone'?standaloneState:
   activePress?.kind==='integrated'&&developmentState?.study.lot===activePress.lot?developmentState:null;
 const mode=id==='lm'?activeBlend?.mode??developmentMode:assessmentOnly||developmentMode==='Assessment'?'Assessment':activePress?.mode??(modeLocked?developmentMode:'Explorer');
 const [marker, mark] = useState('');
 const [inspection,setInspection]=useState<InspectionView>(wholePress);
 const [toolReady,prepareTool]=useState<Recipe['tooling']|null>(null);
 const [seconds,showSeconds]=useState(0),[cycleReady,finishCycle]=useState(false);
 const elapsed=useRef(0),cycleReached=useRef(false);
 const [reviewResult,openResult]=useState<string|null>(null),[sampled,setSampled]=useState(false),[reviewed,setReviewed]=useState(false);
 const nearby = useRd(s => s.area==='pilot' && inPressReach(s.pose,positions.xl));
 const modeAtSelection = useRef(mode);
 const tick=useRef(0);useFrame((_,dt)=>{tick.current+=dt;if(tick.current<1)return;tick.current=0;
 if(!new URLSearchParams(location.search).has('profil'))return;const materials=new Set(),lights=new Set();scene.traverseVisible(o=>{if('material' in o){for(const m of Array.isArray(o.material)?o.material:[o.material])materials.add(m);}if('isLight' in o)lights.add(o);});
 gl.domElement.dataset.profile=JSON.stringify({calls:gl.info.render.calls,triangles:gl.info.render.triangles,geometries:gl.info.memory.geometries,materials:materials.size,lights:lights.size,operation:running});});
 const bay=useMemo(fitout,[]),show=panel==='tablet-dev',guidance=mode==='Training',assessment=mode==='Assessment';
 useEffect(()=>()=>{bay.traverse(o=>{if('geometry' in o)(o.geometry as {dispose:()=>void}).dispose();});},[bay]);
 const pressOpen = show && id==='xl';
 const blendingOpen=show&&id==='lm'&&blendMode!==null&&!assessmentOnly&&developmentMode!=='Assessment';
 const controlsOpen = show && (!pressOpen || entryStep==='controls' && mode!=='Assessment' && mode!=='Explorer');
 const pressControls=controlsOpen&&pressOpen&&!assessmentOnly&&activePress!==null;
 const moving=running&&(id!=='xl'||!cycleReady);
 useFrame((_,dt)=>{
   if(id!=='xl'||!op.current||!moving||paused||!rdCanInput())return;
   const request=op.current.q, targetSeconds=request.turns*60/request.rpm;
   const prior=Math.floor(elapsed.current);
   elapsed.current=Math.min(targetSeconds,elapsed.current+Math.min(dt,.1));
   if(elapsed.current>=targetSeconds){cycleReached.current=true;finishCycle(true);showSeconds(elapsed.current);}
   else if(Math.floor(elapsed.current)!==prior)showSeconds(Math.floor(elapsed.current));
 },-1);
 useEffect(() => {
   if (modeAtSelection.current !== mode) {
     modeAtSelection.current = mode;
     mark(''); setInspection(wholePress); cutaway(false); say('');
     if (mode==='Assessment') setEntryStep('assessment');
   }
 }, [mode]);
 function pressPage(next:EntryStep) {
   setProcess(null);setReturnToResults(false);setEntryStep(next); setContextError(null); mark(''); setInspection(wholePress); cutaway(false); say('');
 }
 function focusPress(key:string) {
   if(entryStep==='explore'){
     if(assessmentOnly||mode==='Assessment'||paused||useRd.getState().hudOpen)return;
     if(!key){setInspection(wholePress);return;}
     if(lessonFor(key))setInspection(v=>({...v,part:key,cut:internalPart(key),motion:0}));
     return;
   }
   mark(key); inspect(key||'frame'); cutaway(['feeder','turret','punch','cam','pre','main','eject'].includes(key));
 }
 function closePress() {
   if (running||contextChanging.current) return;
   pressPage('entry'); useRd.getState().open(null);
   requestAnimationFrame(() => document.querySelector<HTMLButtonElement>('.press-shortcut')?.focus({preventScroll:true}));
 }
 const station=id==='xl'&&activePress?id+'@'+activePress.kind+'@'+(state?.study.lot??''):
   activeBlend&&id==='lm'?id+'@'+activeBlend.kind+'@'+(state?.study.lot??''):id+'@'+(state?.study.lot??'');
 const hmi=usePanelEvents(station,running,paused,Boolean(state)&&q.locked&&q.loaded&&q.clean&&q.identity);
 const set=(patch:Partial<Recipe>)=>setQ(s=>({...s,...patch}));
 function setup(stage:Stage,source?:string,nextState:State|null=state,recover=source===undefined){
   const ss=nextState?sources(nextState,stage):[], selected=ss.find(x=>x.id===source)??ss.at(-1);
   const p=nextState?.lots.find(l=>l.id===selected?.id);
   setQ({...defaults,stage,source:selected?.id??'',formula:p?.formula??'F-A',sample:stage==='tablet'?0:3,
    rpm:stage==='tablet'?40:20,minutes:stage==='lubricate'?2:5,grams:Math.min(500,selected?.grams??500)});
   if(stage==='tablet'){
     prepareTool(null);setSampled(false);setReviewed(false);showSeconds(0);finishCycle(false);cycleReached.current=false;
     openResult(recover?nextState?.results.filter(row=>row.stage==='tablet'&&(!source||row.parent===source)).at(-1)?.id??null:null);
   }
 }
 function mayPickContext(){
   const now=useRd.getState();
   return pressOpen&&!assessmentOnly&&developmentMode!=='Assessment'&&rdCanInput()&&now.panel==='tablet-dev'&&!now.hudOpen
     &&!busy&&!running&&!working.current&&!op.current&&!contextChanging.current;
 }
 function integratedUnavailable(requested:StandalonePressMode){
   if(assessmentOnly||developmentMode==='Assessment')return 'Bahan Uji Kompetensi mengikuti penugasan dosen.';
   if(modeLocked&&developmentMode!==requested)return 'Lot aktif mengikuti mode '+(developmentMode==='Training'?'Belajar Terpandu':'Latihan Mandiri')+'.';
   if(!developmentState)return 'Belum ada lot pengembangan aktif. Anda bisa mulai dengan Latihan Satu Mesin.';
   if(!integratedLots.length)return 'Lot pengembangan aktif belum memiliki alikuot siap kempa atau bahannya telah habis.';
   return null;
 }
 function openIntegrated(requested:StandalonePressMode,source:string){
   if(!mayPickContext())return;
   const blocker=integratedUnavailable(requested);
   if(blocker||!developmentState||!integratedLots.some(lot=>lot.id===source)){
     setContextError(blocker??'Pilih alikuot siap kempa yang masih tersedia.');return;
   }
   setContextError(null);
   if(!modeLocked&&developmentMode!==requested)switchMode(requested);
   setActivePress({kind:'integrated',mode:requested,lot:developmentState.study.lot});
   setup('tablet',source,developmentState,true);pressPage('controls');
 }
 async function openStandalone(requested:StandalonePressMode,restart=false){
   if(!mayPickContext())return;
   contextChanging.current=true;setContextBusy(true);setContextError(null);
   try{
     const attempt=await openStandalonePress(requested,{restart});
     const nextState=replayStandalonePress(attempt);
     if(useRd.getState().panel!=='tablet-dev'||useRd.getState().hudOpen||!rdCanInput())return;
     setActivePress({kind:'standalone',mode:requested,attempt});
     setup('tablet',undefined,nextState);pressPage('controls');
   }catch(err){
     const text=err instanceof Error?err.message:'Penyimpanan latihan belum dapat dibuka.';
     setContextError(text);say(text);
   }finally{contextChanging.current=false;setContextBusy(false);}
 }
 function select(k:Machine,p?:string,move=false){
   if(paused||!rdCanInput()||(running||op.current)&&id!==k)return;
   if(k==='xl'){
     const {area,pose,hudOpen}=useRd.getState();
     if(area!=='pilot'||hudOpen||!inPressReach(pose,positions.xl))return;
     if(!pressOpen){
       if(!running)setActivePress(null);
       chooseBlendMode(null);setActiveBlend(null);
       pressPage(running?'controls':assessmentOnly||developmentMode==='Assessment'?'assessment':'entry');
       setId(k);inspect('frame');useRd.getState().open('tablet-dev');
     }
     return;
   }
   if(move&&!spatial){const [x,z]=positions[k];camera.position.set(x+.31,1.44,z+1.89);camera.rotation.set(-.18,.13,0,'YXZ');camera.updateMatrixWorld();}
   if(!show||id!==k){
     if(!running)setup('blend',undefined,developmentState);
     chooseBlendMode(null);setActiveBlend(null);say('');
   }
   setId(k);inspect(p??'bin');useRd.getState().open('tablet-dev');
 }
 usePilotStation('tablet',!paused&&!busy&&!running,k=>select(k,undefined,true));
 useEntryActivity('pilot',(key,requested)=>{
  if(key!=='lm'||(requested!=='Training'&&requested!=='Practice')||paused||busy||running||assessmentOnly||developmentMode==='Assessment'||!rdCanInput())return false;
  select('lm');
  chooseBlendMode(requested);setActiveBlend(null);setBlendError(null);
  return useRd.getState().panel==='tablet-dev';
 },['lm']);
 function interact(k:Machine,p?:string){
  if(k==='lm'&&!busy&&!running&&requestLearningEntry('pilot',k))return;
  if(k==='xl'){
    if(!show){if(!useRd.getState().panel)select(k);return;}
    if(!pressOpen||paused||useRd.getState().hudOpen)return;
    if(entryStep==='explore'&&p&&p in parts.xl){focusPress(p);return;}
    if(!pressControls||!p||mode==='Assessment')return;
    if(p==='hmi'){machineSoundClick('press');return;}
    if(p==='hopper')pressCommand('load');
    if(p==='guard')pressCommand(q.locked?'unlock':'lock');
    if(p==='punch')pressCommand('prepare-tooling');
    if(p==='chute')pressCommand('collect');
    if(p==='sample')pressCommand('sample');
    return;
  }else {
    if(pressOpen)return;
    if(blendingOpen&&activeBlend&&p){
      if(p==='guard'||p==='lock')blendCommand(q.locked?'unlock':'lock');
      else if(p==='port')blendCommand(blendReview?'sample':'load');
      else if(p==='bin'||p==='fork')blendCommand('prepare');
      return;
    }
    select(k,p);
  }
  if(!p||!show||k!==id||mode==='Explorer'||running||paused)return;
  if(p==='guard'||p==='lock'){set({locked:!q.locked});say('Pengunci diubah.');}
  if(p==='hopper'||p==='port'){if(!q.identity||!q.clean){say('Periksa identitas sumber dan status kebersihan.');return;}set({loaded:true});say('Bahan dimasukkan melalui port.');}
 }
 const opts=state?sources(state,q.stage):[];
 const blendReview=blendResult?state?.results.find(item=>item.id===blendResult&&item.stage!=='tablet'):undefined;
 const blendBlock=activeBlend&&id==='lm'?blendPrerequisite(state,q):null;
 const blendAlarm=activeBlend&&hmi.history.filter(event=>event.kind==='fault'||event.kind==='reset').at(-1)?.kind==='fault'?
   hmi.history.filter(event=>event.kind==='fault').at(-1)?.text??null:null;
 const blendGuide:BlendStep=running?'stop':blendReview?blendSampled?'done':'sample':blendBlock?.step??(blendApplied?'start':'apply');
 const integratedBlendSources=blendSources(developmentState);
 const mayBlend=()=>blendingOpen&&!paused&&rdCanInput()&&useRd.getState().panel==='tablet-dev'&&!useRd.getState().hudOpen&&!busy&&!working.current&&!blendChanging.current;
 const blendUnavailable=!developmentState?'Buka lot pengembangan yang sah untuk menggunakan bahan dari proses sebelumnya.':
   modeLocked&&developmentMode!==blendMode?'Mode harus mengikuti lot terintegrasi yang aktif.':
   !integratedBlendSources.length?'Tidak ada alikuot yang memenuhi tahap pencampuran.':null;
 function blendRecipe(next:State,source?:string){
   const matches=blendSources(next);
   const material=matches.find(item=>item.id===source)??matches.find(item=>item.stage==='blend')??matches[0];
   setup(material?.stage??'blend',material?.id,next);
   applyBlend(false);sampleBlend(false);setBlendResult(null);
 }
 function blendIntegrate(source:string){
   if(!mayBlend()||!blendMode||blendUnavailable||!developmentState||running||!integratedBlendSources.some(item=>item.id===source))return;
   if(!modeLocked&&developmentMode!==blendMode)switchMode(blendMode);
   blendRecipe(developmentState,source);setActiveBlend({kind:'integrated',mode:blendMode,lot:developmentState.study.lot});setBlendError(null);
 }
 async function blendStandalone(restart=false){
   if(!mayBlend()||!blendMode||running)return;
   const selectedMode=blendMode;
   blendChanging.current=true;setBlendPending(true);setBlendError(null);
   try {
     const attempt=await openOperationPractice('lm',selectedMode,{restart});
     const next=replayOperationPractice(attempt);
     if(useRd.getState().panel!=='tablet-dev'||useRd.getState().hudOpen||!rdCanInput())return;
     blendRecipe(next);
     setActiveBlend({kind:'standalone',mode:selectedMode,attempt});
     const last=next.results.filter(item=>item.stage!=='tablet').at(-1);
     setBlendResult(last?.id??null);
   }catch(e){setBlendError((e as Error).message);}
   finally{blendChanging.current=false;setBlendPending(false);}
 }
 function leaveBlend(toEntry:boolean){
   if(running||op.current||working.current||blendChanging.current)return;
   setActiveBlend(null);chooseBlendMode(null);setBlendError(null);setBlendResult(null);say('');
   useRd.getState().open(toEntry?entryPanel('lm'):null);
 }
 function changeBlend(key:keyof Recipe,value:string){
   if(!mayBlend()||!activeBlend||running||!state)return;
   if(key==='source'){if(blendSources(state).some(item=>item.id===value))blendRecipe(state,value);return;}
   if(key==='formula'){if(q.stage==='blend'&&(value==='F-A'||value==='F-B'))set({formula:value});}
   else if(key==='excipientLot'||key==='note')set({[key]:value});
   else {
     const numeric=Number(value);
     if(!Number.isFinite(numeric))return;
     set({...({[key]:numeric} as Partial<Recipe>),...(key==='grams'?{loaded:false,locked:false}:{})});
   }
   applyBlend(false);setBlendResult(null);
 }
 function blendCommand(command:BlendAction){
   if(!mayBlend()||!activeBlend||!state)return;
   if(command==='stop'){if(op.current)stop();return;}
   if(command==='collect'){if(op.current)void collect();return;}
   if(running||op.current)return;
   if(command==='ack'){if(blendAlarm)hmi.record('reset','Alarm diakui. Koreksi interlock masih diperlukan.');return;}
   if(command==='sample'){if(blendReview)sampleBlend(true);return;}
   if(command==='verify'){if(opts.some(source=>source.id===q.source)){set({identity:true});setBlendResult(null);sampleBlend(false);}return;}
   if(command==='prepare'){if(q.identity&&!q.locked)set({clean:true});return;}
   if(command==='load'){
     if(q.identity&&q.clean&&!q.locked&&Number.isFinite(q.grams)&&q.grams>0&&q.grams<=(opts.find(source=>source.id===q.source)?.grams??0))set({loaded:true});
     else say('Periksa kesiapan wadah dan massa sebelum memuat.');
     return;
   }
   if(command==='lock'){if(q.loaded)set({locked:true});return;}
   if(command==='unlock'){set({locked:false});applyBlend(false);return;}
   const reason=blendBlock?.reason??(command==='start'&&!blendApplied?'Konfirmasikan setelan model.':null);
   if(reason){hmi.record('fault',reason);say(reason);return;}
   if(command==='apply'){applyBlend(true);say('Setelan LM memenuhi pemeriksaan model.');return;}
   if(command==='start'&&blendAlarm){say('Akui alarm dan selesaikan kondisi interlock.');return;}
   if(command==='start'){setBlendResult(null);sampleBlend(false);start();}
 }
 const pressResult=reviewResult?state?.results.find(row=>row.id===reviewResult&&row.stage==='tablet'):undefined;
 const pressValidation=useMemo(()=>{
   if(id!=='xl')return null;
   if(!state)return {step:'lot',reason:'Buka lot dari meja studi partikel.'} as const;
   if(!sources(state,'tablet').some(source=>source.id===q.source))return {step:'lot',reason:'Pilih alikuot siap kempa.'} as const;
   if(!q.identity)return {step:'lot',reason:activePress?.kind==='standalone'
     ?'Periksa identitas bahan latihan yang sudah tersedia.':'Periksa identitas alikuot yang dipilih.'} as const;
   if(!q.clean)return {step:'clean',reason:'Periksa kebersihan alat.'} as const;
   if(toolReady!==q.tooling)return {step:'tooling',reason:'Siapkan tooling yang dipilih.'} as const;
   if(!q.loaded)return {step:'load',reason:'Masukkan bahan melalui hopper.'} as const;
   if(!q.locked)return {step:'guard',reason:'Kunci pelindung mesin.'} as const;
   try{develop(state,q);return null;}
   catch(error){return {step:'settings',reason:(error as Error).message} as const;}
 },[id,state,q,toolReady,activePress?.kind]);
 const latched=hmi.history.filter(event=>event.kind==='fault'||event.kind==='reset').at(-1);
 const alarm=id==='xl'&&latched?.kind==='fault'?latched.text:null;
 const pressStep:PressGuideStep=running?(cycleReady?'collect':'monitor'):
   pressResult?(reviewed?'done':sampled?'review':'sample'):pressValidation?.step??'start';
 const pressStatus:SpectatorStatus=cycleReady&&running?'stopped':pressResult&&!alarm?'complete':hmi.state==='ready'&&pressValidation?'idle':hmi.state;
 function pressEditable(){return pressControls&&!paused&&rdCanInput()&&!useRd.getState().hudOpen&&!busy&&!working.current&&!op.current&&!contextChanging.current;}
 function editPress(patch:Partial<Recipe>){
   if(!pressEditable())return;
   const allowed=Object.fromEntries(editPressKeys.filter(key=>Object.prototype.hasOwnProperty.call(patch,key)).map(key=>[key,patch[key]])) as Partial<Recipe>;
   if(allowed.tooling!==undefined&&allowed.tooling!==q.tooling){prepareTool(null);set({...allowed,loaded:false,locked:false});return;}
   if(allowed.grams!==undefined&&allowed.grams!==q.grams){set({...allowed,loaded:false});return;}
   set(allowed);
 }
 function pressCommand(command:PressHmiCommand){
   if(!pressControls||paused||!rdCanInput()||useRd.getState().hudOpen||!canRunTrial(mode)||working.current)return;
   if(command==='stop'){if(op.current&&!cycleReached.current)stop();return;}
   if(command==='collect'){if(cycleReached.current)void collect();return;}
   if(!pressEditable())return;
   if(command==='reset'){if(alarm){hmi.record('reset','Alarm diakui. Kondisi interlock diperiksa terpisah.');say('Alarm diakui. Periksa alasan START sebelum mencoba lagi.');}return;}
   if(command==='start'){
     if(alarm){say('Akui alarm dan koreksi penyebabnya sebelum START.');return;}
     if(pressValidation){hmi.record('fault',pressValidation.reason);say(pressValidation.reason);return;}
     openResult(null);setSampled(false);setReviewed(false);
     elapsed.current=0;cycleReached.current=false;finishCycle(false);showSeconds(0);start();return;
   }
   if(command==='sample'){if(pressResult){setSampled(true);say('Sampel IPC dibuka dari hasil lot yang sama.');}return;}
   if(command==='record'){
     if(pressResult&&sampled&&q.note.trim().length>=4&&q.note.trim()!==pressResult.note.trim()){
       setReviewed(true);say('Catatan siap untuk percobaan berikutnya. Hasil terdahulu tetap di jurnal.');
     }else say('Tulis pengamatan atau alasan koreksi untuk percobaan berikutnya.');
     return;
   }
   if(command==='verify-identity'){
     if(!opts.some(source=>source.id===q.source)){say('Pilih alikuot siap kempa terlebih dahulu.');return;}
     openResult(null);setSampled(false);setReviewed(false);set({identity:true});say('Identitas alikuot '+q.source+' diperiksa.');return;
   }
   if(command==='verify-clean'&&q.identity){set({clean:true});say('Baki, hopper dan status kebersihan diperiksa.');}
   if(command==='prepare-tooling'&&q.clean&&!q.locked){prepareTool(q.tooling);say('Tooling '+q.tooling+' disiapkan.');}
   if(command==='load'&&q.identity&&q.clean&&toolReady===q.tooling&&!q.locked){
     if(!Number.isFinite(q.grams)||q.grams<=0||q.grams>(opts.find(source=>source.id===q.source)?.grams??0)){say('Periksa muatan terhadap sisa alikuot.');return;}
     set({loaded:true});say('Bahan dimasukkan melalui hopper.');
   }
   if(command==='lock'&&q.loaded){set({locked:true});say('Pelindung fisik terkunci.');}
   if(command==='unlock'){set({locked:false});say('Pelindung terbuka. START terblokir.');}
 }
 function start(){try{if(!canRunTrial(mode)||busy||running||op.current||working.current||id==='xl'&&!activePress)return;if(!state)throw Error('Buka lot di meja trial partikel.');if(!opts.length)throw Error('Belum tersedia alikuot yang sesuai.');
    const result=develop(state,q).results.at(-1);
     op.current={id:crypto.randomUUID(),q:{...q},resultId:id==='xl'||activeBlend?result?.id:undefined,context:id==='xl'?activePress:null,base:state,...(id==='lm'&&activeBlend?{blend:activeBlend}:{})};run(true);hmi.record('start','START · '+q.rpm+' rpm');say('Mesin berjalan. Amati gerak sebelum menampung hasil.');}catch(e){hmi.record('fault',(e as Error).message);say((e as Error).message);}}
 function stop(){op.current=null;run(false);hmi.record('stop','STOP · sumber dipertahankan');say(id==='xl'?'STOP sebelum penampungan. Dalam model pendidikan, sumber tetap utuh dan hasil parsial belum dicatat.':'STOP. Wadah sumber masih utuh.');}
 async function collect(){const ticket=op.current;if(!ticket||working.current||busy)return;working.current=true;op.current=null;
   try{
     const event:Event={id:ticket.id,kind:'development',request:ticket.q};
     if(ticket.context&&(ticket.context!==activePress||ticket.base!==state))throw Error('Lot atau konteks belajar berubah. Buka ulang panel sebelum mencoba lagi.');
      if(ticket.blend&&(ticket.blend!==activeBlend||ticket.base!==state))throw Error('Lot atau konteks blender berubah. Buka ulang panel.');
      if(ticket.blend?.kind==='standalone'){
        const attempt=await commitOperationPractice(ticket.blend.attempt,event);
        setActiveBlend({...ticket.blend,attempt});
      }else if(ticket.context?.kind==='standalone'){
       const attempt=await commitStandalonePress(ticket.context.attempt,event);
       setActivePress({...ticket.context,attempt});
     }else await commitDevelopment(event);
      if(ticket.resultId&&ticket.blend){setBlendResult(ticket.resultId);sampleBlend(false);applyBlend(false);}
      else if(ticket.resultId){openResult(ticket.resultId);setSampled(false);setReviewed(false);}
     hmi.record('complete','Hasil disimpan di jurnal lot');say('Hasil dan neraca tersimpan di jurnal lot.');
    }catch(e){if(id==='xl'||ticket.blend)hmi.record('fault','Hasil belum tersimpan.');say((e as Error).message);}
   finally{working.current=false;run(false);if(id==='xl'){finishCycle(false);cycleReached.current=false;}}}
 function number(label:string,key:keyof Recipe,step=1){return <label>{label}<input type="number" step={step} value={Number.isFinite(q[key])?Number(q[key]):''} onChange={e=>set({[key]:e.target.valueAsNumber})}/></label>;}
 const actualPart=(parts[id] as Record<string,string>)[part];
 const choices=(Object.entries(parts[id]) as [string,string][]);
 const [x,z]=positions[id];
 const selectMode=(m:Mode)=>{if(running||modeLocked||m==='Assessment'&&id==='xl'&&!assessmentOnly)return;switchMode(m);say('');};
 const selectPressMode=(m:Mode)=>{
   if(!mayPickContext()||m!=='Explorer')return;
   setActivePress(null);setContextError(null);
 };
 const cameraFocus=(p:string)=>{inspect(p);if(id==='xl'){mark(p);return;}if(spatial)return;const m=scene.getObjectByName('B03-'+id)?.getObjectByName(p);if(!m)return;
   const box=new Box3().setFromObject(m);if(box.isEmpty())return;
   const aim=box.getCenter(camera.position.clone()),distance=.92;
   camera.position.set(aim.x+.24*distance,aim.y+.24*distance,aim.z+distance);camera.lookAt(aim);camera.updateMatrixWorld();};
 const [controlPage,nextControls]=useState(0);
 const activeSources=state?sources(state,q.stage):[];
 const cycleSource=()=>{const i=activeSources.findIndex(a=>a.id===q.source);if(activeSources.length)setup(q.stage,activeSources[(i+1)%activeSources.length].id);};
 const spatialEdit:[string,()=>void][][]=[
 [['Mode '+mode,()=>selectMode(modes[(modes.indexOf(mode)+1)%modes.length])],['Source',cycleSource],['Tahap',()=>setup(id==='xl'?'tablet':q.stage==='blend'?'lubricate':'blend')]],
 [['Identitas',()=>set({identity:!q.identity})],['Bersih',()=>set({clean:!q.clean})],['Muat',()=>set({loaded:!q.loaded})],['Kunci',()=>set({locked:!q.locked})]],
 [['Lot excip.',()=>set({excipientLot:'EX-TRIAL-GAZE'})],['Massa +1 g',()=>set({weighed:q.weighed+1})],['Massa −1 g',()=>set({weighed:Math.max(0,q.weighed-1)})],['Massa ×0',()=>set({weighed:0})]],
 [['Tool / formula',()=>set(id==='xl'?{tooling:q.tooling==='B'?'D':'B'}:{formula:q.formula==='F-A'?'F-B':'F-A'})],['RPM +5',()=>set({rpm:q.rpm+5})],['RPM −5',()=>set({rpm:Math.max(0,q.rpm-5)})],['Catat pengamatan',()=>enterNote('Pengamatan Anda',q.note,note=>set({note}))]]
 ]; 
 const legacySpatialActions:[string,()=>void][]=[['Inspeksi',()=>cutaway(v=>!v)],['Komponen',()=>{const i=choices.findIndex(([s])=>s===part);inspect(choices[(i+1)%choices.length][0]);}],
 ...(!running?[['Kontrol '+(controlPage+1),()=>nextControls((controlPage+1)%4)],...spatialEdit[controlPage],...(mode!=='Explorer'?[['Jalankan',start],...(!state?[['Buka lot',openParticle]]:[])]:[])] as [string,()=>void][]:[]),['Tutup meja',()=>{if(!running)useRd.getState().open(null);}],...(running?[['STOP',stop],['Tampung',()=>void collect()]]:[]) as [string,()=>void][]];
 const physicalSteps:Partial<Record<PressGuideStep,keyof typeof pressObjects>>={lot:'verify-identity',clean:'verify-clean',tooling:'prepare-tooling',load:'load',guard:'lock',collect:'collect',sample:'sample'};
 const trainingObject=physicalSteps[pressStep];
 const physicalActions=(Object.keys(pressObjects) as (keyof typeof pressObjects)[]).filter(command=>
   command==='collect'?running&&cycleReady:command==='sample'?Boolean(pressResult&&!sampled&&!running):
     !running&&(mode==='Training'?command===trainingObject:
       command==='unlock'?q.locked:command==='lock'?q.loaded&&!q.locked:command==='load'?toolReady===q.tooling&&!q.loaded:
         command==='prepare-tooling'?q.clean&&toolReady!==q.tooling:command==='verify-clean'?q.identity&&!q.clean:!q.identity));
 const markerPart=mode==='Training'?(trainingObject?pressObjects[trainingObject].part:pressGuidance[pressStep].part):marker;
 const showingProcess=pressOpen&&!assessmentOnly&&mode!=='Assessment'&&(process==='demo'||process==='result'&&!!pressResult);
 const enterDemo=()=>{if(mayPickContext()&&(entryStep==='explore'||entryStep==='training'))setProcess('demo');};
 const enterResult=()=>{if(pressResult&&pressEditable()){setReturnToResults(true);setProcess('result');}};
 const exploring=!showingProcess&&pressOpen&&entryStep==='explore'&&mode==='Explorer'&&!assessmentOnly&&!paused;
 const lmAction=(id:BlendAction,label:string,disabled=false)=>({id,label,disabled,run:()=>blendCommand(id)});
 const lmActions=running?[lmAction('collect','Tampung hasil')]:[
   lmAction('verify','Periksa identitas bahan',q.identity||!opts.some(i=>i.id===q.source)),
   lmAction('prepare','Siapkan wadah',!q.identity||q.clean),
   lmAction('load','Isi wadah',!q.clean||q.loaded||q.locked),
   lmAction('lock','Kunci wadah dan pelindung',!q.loaded||q.locked),
   lmAction('unlock','Buka pengunci',!q.locked),
   lmAction('apply','Terapkan setelan',!q.locked),
   lmAction('sample','Ambil sampel',!blendReview||blendSampled),
   ...(blendAttempt?[{id:'restart',label:'Ulangi dengan lot latihan baru',run:()=>void blendStandalone(true)}]:[]),
 ];
 const lmFields:OperationField[]=[
   {id:'source',kind:'select',label:'Alikuot dan tahap',value:q.source,options:activeBlend?blendSources(state).map(v=>({value:v.id,label:names[v.stage]+' · '+v.id+' · '+v.grams+' g'})):[],onChange:value=>changeBlend('source',value)},
   ...(q.stage==='blend'?[{id:'formula',kind:'select' as const,label:'Formula model',value:q.formula,options:['F-A','F-B'],onChange:(value:string)=>changeBlend('formula',value)}]:[]),
   ...([['grams','Muatan · g',.001],['density','Densitas curah · kg/L',.01],['weighed','Eksipien ditimbang · g',.001],['rpm','Kecepatan · rpm',1],['minutes','Durasi model · menit',.1],['sample','Sampel gabungan · g',.001],['loss','Kehilangan · g',.001]] as const)
     .map(([key,label,step])=>({id:key,kind:'number' as const,label,value:q[key],step,onChange:(value:string)=>changeBlend(key,value)})),
   {id:'excipientLot',kind:'text',label:'Lot eksipien',value:q.excipientLot,onChange:value=>changeBlend('excipientLot',value)},
   {id:'note',kind:'text',label:'Tujuan atau catatan trial',value:q.note,onChange:value=>changeBlend('note',value)},
 ];
 const lmResults=blendReview?[
   reading('Hasil dan sumber',blendReview.id+' ← '+blendReview.parent),
   reading('Neraca massa',txt(blendReview.input)+' + '+txt(blendReview.addition)+' = '+txt(blendReview.rest)+' curah · '+txt(blendReview.sample)+' sampel · '+txt(blendReview.loss)+' kehilangan'),
   ...(blendSampled?[
      ...blendReview.assays.map((assay,i)=>reading('Respons model · '+['atas','tengah','bawah'][i],assay+' % acuan')),
      reading('RSD penanda model',blendReview.rsd+' %'),
      reading('Interpretasi','Respons simulasi untuk membandingkan posisi pengambilan, dengan pengujian fisik diperlukan untuk klaim homogenitas.'),
    ]:[]),
 ]:[];
 const lmHistory=blendingOpen&&blendAttempt?readOperationHistory('lm',blendAttempt.mode)
   .filter(item=>item.id!==blendAttempt.id).map(item=>reading(item.id,item.events.length+' hasil tersimpan')):[];
 return <><Unit id="lm" status={id==='lm'?hmi.state:'idle'} locked={q.locked} running={running&&id==='lm'} rpm={q.rpm} cut={id==='lm'&&cut} onSelect={interact}/><Unit id="xl" status={id==='xl'?pressStatus:'idle'} locked={id==='xl'&&q.locked} hidden={showingProcess} flow={id==='xl'?{loaded:q.loaded&&!pressResult,goodCount:pressResult?.goodCount??0,cycle:running?op.current?.id:undefined,elapsed}:undefined} tooling={q.tooling} running={moving&&id==='xl'} rpm={id==='xl'?(op.current?.q.rpm??q.rpm):0} cut={id==='xl'&&cut} onSelect={interact} explorer={exploring?{view:inspection,spatial,pick:focusPress}:undefined}/>
 {!showingProcess&&!spatial&&!paused&&pressControls&&<TabletPressFocus internal={cut}/>}
 {showingProcess&&!paused&&<PressProcess spatial={spatial} result={process==='result'?pressResult:undefined} sampled={sampled} back={()=>setProcess(null)} room={closePress}/>} 
 <group position={[-29.5,0,-19.05]} rotation={[0,Math.PI/2,0]}><primitive object={bay}/><CanvasSign text="Preparasi dan IPC" sub="Neraca · tooling · sampel" position={[0,1.48,-.21]} width={.77} height={.13}/></group>
 {pressControls&&!showingProcess&&!cut&&markerPart&&!paused&&<PartMarker part={markerPart}/>}
 {pressOpen&&!showingProcess&&!paused&&entryStep!=='controls'&&<PressEntry step={entryStep} navigate={pressPage} mode={mode}
   locked={modeLocked} assessed={assessmentOnly} spatial={spatial} inspection={inspection} setInspection={setInspection} focusPart={focusPress}
   chooseMode={selectPressMode} close={closePress} mechanism={enterDemo}
   context={{busy:contextBusy,error:contextError,integratedLots,integratedUnavailable,
     openStandalone:requested=>void openStandalone(requested),openIntegrated}}/>}
 {pressControls&&!showingProcess&&!paused&&<>
   <TabletPressHmi spatial={spatial} onObserve={enterResult} returnToResults={returnToResults} cutaway={cut} onCutaway={()=>cutaway(v=>!v)} mode={mode} recipe={q} lot={state?.study.lot??null} sources={opts}
     status={pressStatus} history={hmi.history} blocker={pressValidation?.reason??(alarm?'Akui alarm sebelum START.':null)} alarm={alarm}
     busy={busy||working.current||contextBusy} running={moving} canCollect={running&&cycleReady&&!busy} canSample={Boolean(pressResult&&!running)} sampled={sampled}
     result={pressResult} step={pressStep} message={message} elapsedSeconds={seconds} context={activePress?.kind}
     onRestart={activePress?.kind==='standalone'?()=>void openStandalone(activePress.mode,true):undefined}
     onCommand={pressCommand} onEdit={editPress} onSource={source=>{if(pressEditable()&&source!==q.source&&opts.some(item=>item.id===source))setup('tablet',source);}}
     onOpenLot={()=>{if(pressEditable()&&activePress?.kind==='integrated'){if(developmentState)select('lm');else openParticle();}}}
     onBack={()=>{if(!running)pressPage('entry');else say('Gunakan Ringkas panel untuk melihat mesin. STOP tetap tersedia selama turret berputar.');}}
     onRoom={closePress}/>
   {!cycleReady&&<Target id="panel-tablet-drive" ui label={moving?'STOP':'START'} onSelect={()=>pressCommand(moving?'stop':'start')}>
     <group position={[x-.37,1.291,z+.30]}><mesh><boxGeometry args={[.121,.041,.015]}/><meshStandardMaterial color={moving?'#974336':'#136b56'}/></mesh><CanvasSign text={moving?'STOP':'START'} width={.113} height={.034} position={[0,0,.01]}/></group>
   </Target>}
   {physicalActions.map(command=>{const {label,offset}=pressObjects[command];return <Target key={command} id={'press-object-'+command} label={label} ui onSelect={()=>pressCommand(command)}>
     <group position={[x+offset[0],offset[1],z+offset[2]]}><mesh><boxGeometry args={[.18,.06,.016]}/><meshBasicMaterial color="#215b56"/></mesh><CanvasSign text={label} position={[0,0,.012]} width={.177} height={.055}/></group>
   </Target>;})}
 </>}
   {blendingOpen&&blendMode&&!paused&&!activeBlend&&<OperationContext machine="lm" title="Laboratory Blender" worldNode="B03-lm" mode={blendMode} spatial={spatial}
    sources={blendUnavailable?[]:integratedBlendSources.map(item=>({id:item.id,label:item.id,detail:names[item.stage]+' · '+item.grams+' g'}))}
    unavailable={blendUnavailable} busy={blendPending} message={blendError} onStandalone={()=>void blendStandalone()} onIntegrated={blendIntegrate}
    onBack={()=>leaveBlend(true)} onRoom={()=>leaveBlend(false)}/>}
  {blendingOpen&&blendMode&&!paused&&activeBlend&&<OperationHmi machine="lm" title="Laboratory Blender" worldNode="B03-lm" mode={blendMode} spatial={spatial}
    context={activeBlend.kind} lot={state?.study.lot??'Lot belum tersedia'} status={blendReview&&!running?'Hasil tersimpan':hmi.state==='idle'?'Persiapan':statusText[hmi.state]}
    step={blendStep(blendGuide)} blocker={running||blendReview?null:blendBlock?.reason??(!blendApplied?'Konfirmasikan setelan model.':null)} alarm={blendAlarm}
    busy={busy||blendPending} message={blendError??message} fields={running?[]:lmFields} readings={state?blendReadings(state,q,mode==='Training'&&!running):[]} results={lmResults}
    material={laboratoryMaterial(q,running,blendReview,blendSampled,lmResults)}
    history={lmHistory} running={running} actions={lmActions} safety={running?[lmAction('stop','STOP')]:[lmAction('start','START'),...(blendAlarm?[lmAction('ack','RESET · Akui alarm')]:[])]}
    onBack={()=>leaveBlend(true)} onRoom={()=>leaveBlend(false)}/>}
  {blendingOpen&&activeBlend&&!paused&&<Target id="lm04c-drive" ui label={running?'STOP':'START'} onSelect={()=>blendCommand(running?'stop':'start')}>
    <group position={[x-.31,.74,z+.39]}><mesh><boxGeometry args={[.17,.06,.016]}/><meshBasicMaterial color={running?'#974336':'#215b56'}/></mesh><CanvasSign text={running?'STOP':'START'} position={[0,0,.012]} width={.16} height={.05}/></group>
  </Target>}
  {controlsOpen&&!pressOpen&&!blendingOpen&&spatial&&<group position={[x,1.42,z+.48]}><CanvasSign text={actualPart||robot[id]} sub={(message||[mode,q.source,q.weighed+' g',q.rpm+' rpm'].join(' · ')).slice(0,65)} width={.8} height={.13}/>{legacySpatialActions.map(([label,action],i)=><Target key={label} id={'b03-gaze-'+i} label={label} onSelect={action}><group position={[(i%4-1.5)*.18,-.12-.075*Math.floor(i/4),0]}><mesh><boxGeometry args={[.165,.055,.015]}/><meshBasicMaterial color="#265753"/></mesh><CanvasSign text={label} position={[0,0,.013]} width={.16} height={.053}/></group></Target>)}</group>}
 <Html wrapperClass="rd-host-overlay" onOcclude={()=>{}} style={{position:'absolute',inset:0,width:'100%',height:'100%',pointerEvents:'none'}}>
 {!spatial&&!paused&&(!panel||controlsOpen&&!pressOpen&&!blendingOpen)&&<div className="b03-ui" onPointerDown={e=>e.stopPropagation()} onPointerUp={e=>e.stopPropagation()} onClick={e=>e.stopPropagation()}>{!show?<nav><button onClick={()=>select('lm',undefined,true)}>Final blending</button>{nearby&&<button className="press-shortcut" onClick={()=>select('xl')}>{pressName}</button>}</nav>:
 <section role="dialog" aria-label="Meja pengembangan tablet"><header><div><small>PILOT PLANT 04 · {mode}</small><h2>{robot[id]}</h2></div><button disabled={running} onClick={()=>useRd.getState().open(null)} aria-label="Tutup pengembangan">×</button></header>
 <div className="b03-grid"><label>Mode lokal<select value={mode} disabled={running} onChange={e=>selectMode(e.target.value as Mode)}>{modes.map(m=><option key={m}>{m}</option>)}</select></label>
 <label>Mesin<select value={id} disabled={running} onChange={e=>select(e.target.value as Machine,undefined,true)}><option value="lm">{robot.lm}</option><option value="xl" disabled={!nearby}>{pressName}</option></select></label></div>
 <div className="b03-actions"><button onClick={()=>cutaway(v=>!v)}>{cut?'Tampilan utuh':'Cutaway virtual'}</button><button onClick={()=>select(id,part,true)}>Lihat seluruh alat</button></div>
 <label>Fokus komponen<select value={part} onChange={e=>cameraFocus(e.target.value)}>{choices.map(([key,text])=><option value={key} key={key}>{text}</option>)}</select></label>
 {mode==='Explorer'?<p>Amati sumbu putar, garpu dudukan, wadah dan elemen internal. Pilih Training atau Practice untuk percobaan.</p>:<>
 {guidance&&<p>Telusuri wadah, hitung fase luar terhadap massa inti, timbang, lalu cek isi dan pengunci. Bandingkan tiga sampel.</p>}
 {!state?<button onClick={openParticle}>Buka lot dari meja B02</button>:<><p className="b03-lot">{state.study.lot} · {state.study.route}</p>
 <fieldset disabled={running||busy}>
 <label>Tahap<select value={q.stage} onChange={e=>setup(e.target.value as Stage)}><option value="blend">Pencampuran fase luar</option><option value="lubricate">Pelumasan</option></select></label>
 <label>Alikuot sumber<select value={q.source} onChange={e=>setup(q.stage,e.target.value)}><option value="">Pilih wadah</option>{opts.map(a=><option key={a.id} value={a.id}>{a.id} · {a.condition} · {a.grams} g</option>)}</select></label>
 <label>Formula model<select disabled={q.stage!=='blend'} value={q.formula} onChange={e=>set({formula:e.target.value as Recipe['formula']})}><option>F-A</option><option>F-B</option></select></label>
 <p>Basis formula {q.formula} per massa inti. Fase luar {formulas[q.formula].external*100}%. Pelumas terpisah {formulas[q.formula].lubricant*100}%.</p>
 <div className="b03-grid">{number('Muatan (g)','grams',.001)}{number('Densitas curah (kg/L)','density',.01)}{number('Kehilangan (g)','loss',.001)}
 <p>Wadah MCL terpasang · 5 L</p>{number('Eksipien ditimbang (g)','weighed',.001)}{number('Waktu (menit)','minutes',.1)}{number('Sampel gabungan (g)','sample',.001)}
 {number('Kecepatan (rpm)','rpm')}</div>
 <label>Lot eksipien<input value={q.excipientLot} onChange={e=>set({excipientLot:e.target.value})}/></label>
 {guidance&&<p>Cek hitungan trial · {target(state,q)} g.</p>}
 {(['identity','clean','loaded','locked'] as const).map((v,i)=><label className="b03-check" key={v}><input type="checkbox" checked={q[v]} onChange={e=>set({[v]:e.target.checked})}/>{['Identitas dan keadaan bahan diperiksa','Status bersih dan akses cleaning diperiksa','Bahan tertimbang dimasukkan','Pengunci wadah / guard tertutup'][i]}</label>)}
 <label>Tujuan, diagnosis atau koreksi<input value={q.note} onChange={e=>set({note:e.target.value})}/></label></fieldset>
 <div className="b03-actions">{running?<><button onClick={stop}>STOP</button><button onClick={()=>void collect()}>Tampung hasil</button></>:<button onClick={start}>Jalankan percobaan</button>}</div></>}
 </>}
 <output aria-live="polite">{message}</output>
 {state&&state.results.length>0&&<details open><summary>Jurnal lot ({state.results.length})</summary>{state.results.slice().reverse().map(r=><Evidence key={r.id} r={assessment?{...r,outcome:r.outcome.split(' · ')[0]}:r}/>)}</details>}
 <small>Model pendidikan lokal · skor resmi OFF</small></section>}</div>}</Html></>;
}
// Keep the selected part's bounds in world coordinates, including its active pose.


import {usePilotStation} from '../particle-b02/pilotStations';
import {canRunTrial,enterNote} from '../particle-b02/spatialNotes';
