import {entryPanel,requestLearningEntry,useEntryActivity} from '../rd-universal-entry/route';
import {coatingMaterial} from '../mechanism-05c/operationMaterials';
import {brandedMachine, coatingMachines, rdMachineBrand} from '../rd-machine-branding/labels';
import {useEffect,useMemo,useRef,useState} from 'react';
import {Html} from '@react-three/drei';
import {useThree,useFrame} from '@react-three/fiber';
import {useXR} from '@react-three/xr';
import {Box3,Vector3,type Object3D} from 'three';
import Target from '../../components/navigation/PremiumTouchTarget';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import {useRd,rdCanInput} from '../rd-complex-r01/store';
import {useAppStore} from '../../stores/useAppStore';
import type {State,Event,Mode,Log} from '../tablet-b03/trial';
import {buildMachine,pose,bench,sites,names,parts,type Part} from './machines';
import {standard,layers,target,outputs,totals,purposes,readings,deviation,type Command,type Control,type Method,type Drum,type Purpose,type Run} from './study';
import {coreTrial} from './coreTrial';
import {OperationContext,OperationHmi,type OperationField,type OperationMode} from '../rd-operation-c/OperationHmi';
import {openOperationPractice,replayOperationPractice,commitOperationPractice,readOperationHistory} from '../rd-operation-c/operationStorage';
import {coatingBlocker,coatingCommand,coatingControlDefaults,coatingCue,coatingFillText,coatingLimits,coatingPlan,coatingSettings,coatingSources,isCoatingMethod,learningControls,processControlLabels} from './coatingOperation04c';
import {SceneSpatialPanel,type SpatialAction} from '../../components/scene-ui/SceneSpatialPanel';
import {useLobbyDialogFocus} from '../../components/lobby/prototype/LobbyControlHelp';
import './bay.css';
import {ProcessSound} from '../polish-r02/ProcessSound';
type Props={extendLot:()=>Promise<void>;state:State|null;mode:Mode;busy:boolean;commit:(e:Event,learningMode?:OperationMode)=>Promise<void>;onMode:(m:Mode)=>void;importLog:(log:Log)=>Promise<void>;assessmentOnly?:boolean;lockedLearningMode?:Mode|null};
type PracticeAttempt=Awaited<ReturnType<typeof openOperationPractice>>;
type CoatingSession={mode:OperationMode}&({context:'integrated'}|{context:'standalone';attempt:PracticeAttempt});
const isLearningMode=(mode:Mode):mode is OperationMode=>mode==='Training'||mode==='Practice';
const modes:Mode[]=['Explorer','Training','Practice','Assessment'];
const inputLabels:Record<keyof Control,string>={spray:'Suplai cairan (g/menit)',atom:'Tekanan atomisasi (bar)',rpm:'Putaran (rpm)',air:'Udara proses (m³/jam)',inlet:'Udara masuk (°C)'};
const steps={loaded:'Siapkan bahan salut',prepared:'Tambahkan fase',wet:'Distribusikan lapisan',distributed:'Selesaikan pengeringan',dried:'Keluarkan tablet',unloaded:'Hasil tersedia'};
function saveFile(data:unknown){const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='S10-trial-lokal.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),9000);}
export default function CoatingBay({extendLot,state:integratedState,mode,busy,commit,onMode,importLog,assessmentOnly=false,lockedLearningMode}:Props){
 const {camera,gl}=useThree(),panel=useRd(s=>s.panel),paused=useRd(s=>s.paused||s.hudOpen),{isPresenting}=useXR(),platform=useAppStore(s=>s.platform);
 const spatial=isPresenting||platform==='cardboard',show=panel==='coating';
 const models=useMemo(()=>({film:buildMachine('film'),sugar:buildMachine('sugar'),bench:bench()}),[]);
 const [m,change]=useState<Method>('film'),[part,select]=useState<Part>('drum'),[cut,cutaway]=useState(false),[demo,roll]=useState(false),[message,say]=useState('');
 const [q,set]=useState(()=>coatingPlan('film'));
 const [control,adjust]=useState<Control>({...standard}),[weighed,weigh]=useState(0),[material,mark]=useState(''),[ready,stir]=useState(false),[note,record]=useState('');
 const [testRef,fillRef]=useState(''),[sampleSource,origin]=useState(''),[amount,units]=useState(3),[purpose,dest]=useState<Purpose>('Fisik');
 const [learning,selectLearning]=useState<OperationMode|null>(null),[session,changeSession]=useState<CoatingSession|null>(null);
 const [operationBusy,working]=useState(false),[alarm,alarmSet]=useState<string|null>(null),[processHeld,holdProcess]=useState(true);
 const [restartFrom,hideResult]=useState<string|null>(null);
 const [allocationMode,setAllocationMode]=useState<OperationMode|''|null>(null);
 const allocating=allocationMode!==null;
 const operation=learning!==null&&!assessmentOnly&&mode!=='Assessment';
 const attempt=session?.context==='standalone'?session.attempt:null;
 const isolatedState=useMemo(()=>attempt?replayOperationPractice(attempt):null,[attempt]);
 const state=isolatedState??integratedState;
 const held=useRef(false),timers=useRef({film:0,sugar:0}),seen=useRef({film:'',sugar:''});
 const all=state?outputs(state):[],cores=all.filter(p=>p.kind==='inti B03'),runs=state?.coating.runs??[],latest=runs.at(-1),r=latest?.method===m&&latest.id!==restartFrom?latest:undefined;
 const active=r?.phase!=='unloaded'?r:undefined,l=active?layers[m][active.stage]:undefined;
 useEffect(()=>{weigh(0);stir(false);mark('');},[active?.id,active?.stage]);
 const source=q.source||cores.at(-1)?.id||'',store=useRd.getState;
 const canOperate=()=>rdCanInput()&&!assessmentOnly&&mode!=='Assessment'&&store().area==='pilot'&&store().panel==='coating'&&!store().hudOpen;
 const allocationAllowed=!assessmentOnly&&mode!=='Assessment'&&lockedLearningMode!=='Assessment';
 const allocationLock=lockedLearningMode&&isLearningMode(lockedLearningMode)?lockedLearningMode:null;
 const allocationOptions=allocating&&integratedState?outputs(integratedState).filter(output=>output.count>output.used):[];
 const allocationSource=allocationOptions.find(output=>output.id===sampleSource);
 const allocationRemaining=allocationSource?allocationSource.count-allocationSource.used:0;
 const allocationValid=allocationAllowed&&!!allocationMode&&!!allocationSource&&Number.isSafeInteger(amount)&&amount>0&&amount<=allocationRemaining;
 useLobbyDialogFocus(allocating&&show&&!spatial&&!paused,'[data-coating-allocation]');
 function openAllocation(){
  const current=store();
  if(!allocationAllowed||!rdCanInput()||current.area!=='pilot'||current.hudOpen||
    current.panel!==null&&(current.panel!=='coating'||operation)||busy||held.current)return;
  setAllocationMode(allocationLock??(isLearningMode(mode)?mode:''));
  origin('');units(3);dest('Fisik');say('');roll(false);
  current.open('coating');
 }
 function leaveAllocation(){
  setAllocationMode(null);say('');store().open(null);
 }
 async function allocateSample(){
  if(!allocationMode||!allocationValid||!canOperate()||busy||held.current||
    allocationLock&&allocationMode!==allocationLock)return;
  held.current=true;working(true);
  try{
   await commit({id:crypto.randomUUID(),kind:'coating',request:{act:'allocate',source:sampleSource,count:amount,purpose}},allocationMode);
   say('Alikuot tercatat pada lot aktif. Cocokkan label di Terminal penerimaan sampel Ruang 05.');
  }catch(error){say((error as Error).message);}
  finally{held.current=false;working(false);}
 }
 function open(k:Method,move=true){if(paused||!rdCanInput())return;const [x,z]=sites[k];
  if(move&&!spatial){camera.position.set(x+.49,k==='film'?1.55:1.42,z+(k==='film'?2.18:1.35));camera.lookAt(x, k==='film'?1.02:1.13,z);camera.updateMatrixWorld();}
  if(k!==m){cutaway(false);roll(false);set(v=>({...v,count:k==='sugar'?650:1600,machine:k==='sugar'?'SLC-8':'BFC5-D1-div'}));say('');}
  setAllocationMode(null);change(k);select('drum');store().open('coating');}
 const resetPlan=(method:Method,src='',available?:number)=>{
  set(coatingPlan(method,src,available));adjust(coatingControlDefaults());holdProcess(true);alarmSet(null);say('');
  weigh(0);mark('');stir(false);record('');origin('');units(3);dest('Fisik');fillRef('');
 };
 function chooseLearning(method:Method,requested:OperationMode){
  if(assessmentOnly||mode==='Assessment'||paused||busy||held.current||!rdCanInput()||store().area!=='pilot')return false;
  open(method,false);resetPlan(method);hideResult(null);selectLearning(requested);changeSession(null);
  return store().panel==='coating';
 }
 function leaveOperation(toEntry:boolean){
  if(!canOperate()||held.current)return;
  holdProcess(true);roll(false);cutaway(false);alarmSet(null);say('');changeSession(null);selectLearning(null);hideResult(null);
  store().open(toEntry?entryPanel(m):null);
 }
 async function startPractice(requested:OperationMode,restart=false){
  if(!canOperate()||busy||held.current)return;
  held.current=true;working(true);
  try{
   const previous=await openOperationPractice(m,requested,{restart});
   const data=replayOperationPractice(previous),last=data.coating.runs.at(-1);
   const next=outputs(data).find(row=>row.id===last?.plan.source)||coatingSources(data,m)[0];
   if(!next)throw Error('Bahan latihan inti belum tersedia.');
   if(!canOperate())return;
   resetPlan(m,next.id,next.count-next.used);hideResult(null);changeSession({mode:requested,context:'standalone',attempt:previous});
  }catch(e){say((e as Error).message);}
  finally{held.current=false;working(false);}
 }
 function startIntegrated(requested:OperationMode,id:string){
  if(!canOperate()||busy||held.current||lockedLearningMode&&lockedLearningMode!==requested||!integratedState)return;
  const row=coatingSources(integratedState,m).find(core=>core.id===id);
  if(!row)return;
  const last=integratedState.coating.runs.at(-1);
  resetPlan(m,row.id,row.count-row.used);
  hideResult(last?.phase==='unloaded'&&last.plan.source!==id?last.id:null);
  changeSession({mode:requested,context:'integrated'});
 }
 usePilotStation('coating',!paused&&!busy,k=>{
  if(isLearningMode(mode)&&!assessmentOnly)chooseLearning(k,mode);
  else open(k);
 });
 function focus(p:Part){select(p);if(spatial)return;const obj=models[m].root.getObjectByName(p);if(obj){const v=new Box3().setFromObject(obj).getCenter(new Vector3());camera.position.set(v.x+.15,v.y+.14,v.z+(m==='film'?.96:.63));camera.lookAt(v);camera.updateMatrixWorld();}}
 async function send(request:Command){
  if(held.current||busy||paused||operation&&(!session||!canOperate())||!operation&&mode==='Explorer')return false;
  held.current=true;working(true);
  try{
   const event:Event={id:crypto.randomUUID(),kind:'coating',request};
   if(session?.context==='standalone'){
    const after=await commitOperationPractice(session.attempt,event);
    changeSession({...session,attempt:after});
   }else await commit(event,session?.mode);
   say('Checkpoint tersimpan.');return true;
  }catch(e){const error=(e as Error).message;say(error);if(operation)alarmSet(error);return false;}
  finally{held.current=false;working(false);}
 }
 async function loadLog(log:Log){try{await importLog(log);say('Jurnal inti siap.');}catch(e){say((e as Error).message);}}
 const cycle=()=>{if(!active)return;const run=active.id;
  if(active.phase==='loaded')void send({act:'prepare',run,weighed,lot:material,agitated:ready});
  if(active.phase==='prepared')void send({act:'apply',run,control});
  if(active.phase==='wet')void send({act:'distribute',run});
  if(active.phase==='distributed')void send({act:'dry',run});
  if(active.phase==='dried')void send({act:'unload',run});
 };
 const load=()=>void send({act:'load',plan:{...q,source,growth:'wet-v2'}});
 const recent = (method:Method) => {for(let i=runs.length-1;i>=0;i--)if(runs[i].method===method)return runs[i];};
 const cycleState = {film:recent('film'),sugar:recent('sugar')};
 const turning=(run:Run|undefined)=>run?.phase==='wet'||run?.phase==='distributed';
 const rotating = (method:Method) => !paused&&show&&m===method&&(operation?!!session&&!processHeld&&turning(active):demo||turning(cycleState[method]));
 useFrame((_,dt)=>{for(const k of ['film','sugar'] as const){
  const last=cycleState[k];
  const moving=rotating(k);
  if(moving)timers.current[k]+=Math.min(dt,.09)*(last?.history.at(-1)?.control.rpm??16)/16;
  const key=[last?.id,last?.phase,last?.stage,last?.history.length,cut&&m===k,moving].join('/');
  if(moving||seen.current[k]!==key){
   pose(models[k],timers.current[k],last,cut&&m===k);
   if(!moving)models[k].spray.visible=false;
   seen.current[k]=key;
  }
 }});
 useEffect(()=>()=>{for(const k of ['film','sugar'] as const){models[k].beads.geometry.dispose();(models[k].beads.material as {dispose():void}).dispose();models[k].spray.geometry.dispose();models[k].spray.material.dispose();}
 for(const g of [models.film.root,models.sugar.root,models.bench])g.traverse(o=>{if('geometry'in o)(o.geometry as {dispose():void}).dispose();});},[models]);
 const actionPart:Part=active?.phase==='loaded'?'feed':active?.phase==='prepared'?'gun':active?.phase==='wet'?'drum':active?.phase==='distributed'?'air':'out';
 useEntryActivity('pilot',(key,requested)=>{
  if(!isCoatingMethod(key)||!isLearningMode(requested))return false;
  return chooseLearning(key,requested);
 },['film','sugar']);
 function selectObject(k:Method,p?:Part){
  if(allocating&&show)return;
  if(operation&&show){if(p&&m===k)interact(k,p);return;}
  if(!busy&&requestLearningEntry('pilot',k))return;
  if(!show&&isLearningMode(mode)&&!assessmentOnly){chooseLearning(k,mode);return;}
  if(p)interact(k,p);else open(k,false);
 }
 function interact(k:Method,p:Part){
  if(operation&&show){if(session&&p===primaryStep.part&&p===part)performPrimary();select(p);return;}
  if(!show||m!==k){open(k,false);select(p);return;}
  select(p);if(active&&mode!=='Explorer'&&p===actionPart&&p===part)cycle();
 }
 const options=all.filter(v=>v.count>v.used),chosen=sampleSource||options.at(-1)?.id||'';
 const measured=active?.history.at(-1),view=r?totals(r):null;
 const otherTrial=integratedState?.coating.runs.at(-1);
 const modeMismatch=!!learning&&!!lockedLearningMode&&learning!==lockedLearningMode;
 const availableCores=coatingSources(integratedState,m);
 const sourceList=availableCores.map(core=>({id:core.id,label:core.id,detail:core.count>core.used?
  (core.count-core.used)+' tablet inti tersedia':'Inti untuk melanjutkan checkpoint atau membaca hasil'}));
 const integratedNotice=modeMismatch?'Lot pengembangan ini terkunci pada mode '+lockedLearningMode+'.':
  otherTrial&&otherTrial.method!==m&&otherTrial.phase!=='unloaded'?'Selesaikan penyalutan yang masih aktif pada alat lain.':
  !availableCores.length?'Belum ada tablet inti yang memenuhi syarat pada lot aktif. Selesaikan Mesin Cetak Tablet untuk menyiapkan sumber terintegrasi.':null;
 const primaryStep=coatingCue(m,q,r,processHeld);
 const primaryCommand=coatingCommand({...q,source},r,material,weighed,true,control,amount,purpose);
 const blocker=primaryStep.id==='resume'?'Gerak ditahan pada checkpoint yang tersimpan.':primaryStep.id.startsWith('verify-')?
  primaryStep.title+' sebelum pemuatan.':coatingBlocker(state,primaryCommand);
 const running=!!session&&!!active&&turning(active)&&!processHeld;
 const title=brandedMachine(coatingMachines[m]);

 function performPrimary(){
  if(!session||!canOperate()||busy||held.current)return;
  if(primaryStep.id==='verify-core'){set(previous=>({...previous,identity:true}));return;}
  if(primaryStep.id==='verify-clean'){set(previous=>({...previous,clean:true}));return;}
  if(primaryStep.id==='verify-quality'){set(previous=>({...previous,suitable:true}));return;}
  if(primaryStep.id==='resume'){holdProcess(false);say('Gerak dilanjutkan dari checkpoint yang tersimpan.');return;}
  void send(primaryCommand).then(ok=>{
   if(ok&&primaryCommand.act==='apply')holdProcess(false);
  });
 }
 function pressStop(){
  if(!canOperate()||!running)return;
  holdProcess(true);say('STOP · gerak simulasi ditahan. Kondisi lapisan tetap pada checkpoint terakhir.');
 }
 function nextIntegrated(){
  if(session?.context!=='integrated'||!integratedState||!r||r.phase!=='unloaded'||busy||held.current)return;
  const material=coatingSources(integratedState,m).find(core=>core.id===source&&core.count>core.used);
  if(!material)return;
  resetPlan(m,material.id,material.count-material.used);hideResult(r.id);
 }
 const fields:OperationField[]=[];
 const text=(id:string,label:string,value:string,onChange:(value:string)=>void)=>fields.push({id,label,kind:'text',value,onChange});
 const numberField=(id:string,label:string,value:number,onChange:(value:number)=>void,step=1)=>
  fields.push({id,label,kind:'number',value,step,onChange:raw=>onChange(raw.trim()?Number(raw):NaN)});
 const chooseField=(id:string,label:string,value:string,options:readonly string[],onChange:(value:string)=>void)=>
  fields.push({id,label,kind:'select',value,options,onChange});
 if(session){
  if(!r&&primaryStep.id==='load'){
   text('vessel-lot','Identitas wadah trial',q.lot,lot=>set(previous=>({...previous,lot})));
   text('trial-purpose','Tujuan percobaan',q.note,note=>set(previous=>({...previous,note})));
   if(m==='film')chooseField('drum','Konfigurasi drum',q.machine,coatingSettings.film,machine=>set(previous=>({...previous,machine:machine as Drum})));
   numberField('quantity','Unit untuk trial',q.count,count=>set(previous=>({...previous,count})));
   numberField('bulk-density','Densitas curah inti (g/mL)',q.density,density=>set(previous=>({...previous,density})),.01);
  }
  if(active?.phase==='loaded'){
   text('phase-lot','Identitas bahan fase',material,mark);
   numberField('phase-weight','Massa fase tertimbang (mg)',weighed,weigh);
  }
  if(active?.phase==='prepared')for(const key of learningControls[m]){
   numberField(key,processControlLabels[key],control[key],value=>adjust(previous=>({...previous,[key]:value})),.1);
  }
  if(active?.history.some(h=>h.defects.length))text('investigation','Catatan investigasi dan koreksi',note,record);
  if(r?.phase==='unloaded'){
   chooseField('sample-purpose','Tujuan sampel',purpose,purposes,value=>dest(value as Purpose));
   numberField('sample-amount','Jumlah sampel (unit)',amount,units);
   if(state?.coating.samples.some(sample=>sample.source===r.id&&sample.status==='digunakan')){
    text('sample-reference','Referensi pengujian lokal',testRef,fillRef);
   }
  }
 }
 const currentLayer=active?layers[m][active.stage]:undefined;
 const guideStep={...primaryStep,how:currentLayer&&active?.phase==='loaded'&&learning==='Training'?
  primaryStep.how+' '+currentLayer.material+' · timbang '+target(active)+' mg.':primaryStep.how};
 const actions:SpatialAction[]=[{id:primaryStep.id,label:primaryStep.title,run:performPrimary,
  disabled:!session||!!(r?.phase==='unloaded'&&blocker)}];
 if(active?.history.some(h=>h.defects.length))actions.push({id:'investigate',label:'Catat investigasi',run:()=>void send({act:'investigate',run:active.id,note})});
 if(r?.phase==='unloaded'){
  for(const sample of state?.coating.samples.filter(row=>row.source===r.id)??[]){
   if(sample.status==='disiapkan'&&sample.purpose!=='Retain')actions.push({id:'sample-use-'+sample.id,label:'Gunakan '+sample.id.split('/').at(-1),run:()=>void send({act:'consume',sample:sample.id})});
   if(sample.status==='digunakan')actions.push({id:'sample-ref-'+sample.id,label:'Simpan referensi uji '+sample.id.split('/').at(-1),run:()=>void send({act:'record-reference',sample:sample.id,reference:testRef})});
  }
  if(session?.context==='standalone')actions.push({id:'restart',label:'Ulangi dengan lot latihan baru',run:()=>void startPractice(session.mode,true)});
  if(session?.context==='integrated'&&availableCores.some(core=>core.id===source&&core.count>core.used)){
   actions.push({id:'restart',label:'Siapkan trial berikutnya dari lot aktif',run:nextIntegrated});
  }
 }
 actions.push({id:'cutaway',label:cut?'Tampilan utuh':'Potongan virtual',run:()=>cutaway(!cut)});
 const safety:SpatialAction[]=[];
 if(running)safety.push({id:'stop',label:'STOP',run:pressStop});
 if(alarm)safety.push({id:'ack',label:'Akui alarm',run:()=>alarmSet(null)});

 const loggedPhase=r?.history.at(-1);
 const readingsPanel=[
  {label:'Sumber inti',value:source||'Belum dipilih'},
  ...(r?[{label:'Checkpoint',value:r.phase},{label:'Massa inti',value:(r.core/1000).toFixed(2)+' g'}]:
   [{label:'Estimasi muatan',value:coatingFillText(m,q,cores.find(core=>core.id===source))}]),
  ...(currentLayer?[{label:'Lapisan',value:currentLayer.name+' · '+(active!.stage+1)+'/'+layers[m].length}]:[]),
  ...(loggedPhase&&loggedPhase.deposited>0?[{label:'Suhu bed model',value:loggedPhase.bed+' °C'},
   {label:'Air tertahan',value:loggedPhase.pending+' mg'},{label:'Setelan tercatat',value:learningControls[m].map(key=>processControlLabels[key]+' '+loggedPhase.control[key]).join(' · ')},
   {label:'Indikasi penyimpangan model',value:loggedPhase.defects.join(', ')||'Tidak terpicu'}]:[]),
  {label:'Cakupan pembacaan',value:coatingLimits[m]},
 ];
 const resultRows=r?.phase==='unloaded'&&view?[{label:'Lot hasil',value:r.id},{label:'Pertambahan massa kering model',value:view.weightGain.toFixed(2)+'%'},
  {label:'Neraca massa lapisan',value:view.input+' mg masuk · '+view.deposited+' mg melekat · '+view.evap+' mg uap · '+view.wet+' mg tertahan · '+view.residue+' mg residu · '+view.loss+' mg kehilangan'},
  {label:'Pembacaan model lima posisi',value:readings(r).map(row=>row.gainPercent+'%').join(' / ')||'Belum tersedia'},
  {label:'Tahap selesai',value:r.history.map(row=>row.stage).join(' → ')},
   {label:'Unit baik / reject model',value:(r.plan.count-r.reject)+' / '+r.reject},
   ...(state?.coating.samples.filter(sample=>sample.source===r.id).map(sample=>({label:sample.id,value:sample.purpose+' · '+sample.count+' unit · '+sample.status}))??[])]:[];
 const operationStatus=running?'Gerak model aktif':primaryStep.id==='resume'?'Gerak ditahan':r?.phase==='unloaded'?'Hasil tercatat':
  r?.phase==='dried'?'Siap ditampung':active?.phase==='prepared'?(m==='film'?'Siap START':'Siap menambah lapisan'):'Persiapan penyalutan';
 const history=useMemo(()=>session?.context==='standalone'?
  readOperationHistory(m,session.mode).filter(row=>row.id!==session.attempt.id).map(row=>({label:row.id,value:row.events.length+' checkpoint'})):[],[m,session]);
 const changeMode=(next:Mode)=>{
  if(isLearningMode(next)&&!assessmentOnly){chooseLearning(m,next);return;}
  onMode(next);
 };

 const xrActions:[string,()=>void][]=[['Bagian',()=>select((Object.keys(parts[m]) as Part[])[((Object.keys(parts[m]) as Part[]).indexOf(part)+1)%6])],['Cutaway',()=>cutaway(!cut)],['Putar',()=>roll(!demo)],['Mode',()=>changeMode(modes[(modes.indexOf(mode)+1)%4])],['Mesin',()=>open(m==='film'?'sugar':'film')]];
 if(mode!=='Explorer'){
  if(!state)xrActions.push(['Trial inti',()=>void loadLog(coreTrial('S07-'+crypto.randomUUID().slice(0,8)))]);
  else if(!active)xrActions.push(['Identitas',()=>set(p=>({...p,identity:!p.identity,lot:state.study.lot+'/COAT'}))],['Bersih',()=>set(p=>({...p,clean:!p.clean}))],['Kelayakan',()=>set(p=>({...p,suitable:!p.suitable}))],['Tujuan',()=>enterNote('Tujuan penyalutan',q.note,note=>set(p=>({...p,note})))],['Muat inti',load]);
  else{if(active.phase==='loaded')xrActions.push(['Lot fase',()=>{mark(active.id+'/M'+active.stage);stir(true);}],['Timbang (mg)',()=>enterNote('Massa tertimbang dalam mg',String(weighed),s=>{if(/^\d+$/.test(s))weigh(Number(s));})]);
   if(active.history.some(h=>h.defects.length))xrActions.push(['Tulis investigasi',()=>enterNote('Investigasi dan koreksi Anda',note,record)],['Catat investigasi',()=>void send({act:'investigate',run:active.id,note})]);
   xrActions.push([steps[active.phase],cycle]);}}
 xrActions.push(['Tutup',()=>store().open(null)]);
 const chooser=<><label>Alat<select value={m} onChange={e=>open(e.target.value as Method)}><option value="film">{brandedMachine(coatingMachines.film)}</option><option value="sugar">{brandedMachine(coatingMachines.sugar)}</option></select></label><label>Mode<select value={mode} onChange={e=>changeMode(e.target.value as Mode)}>{modes.map(i=><option key={i}>{i}</option>)}</select></label></>;
 const allocationStatus=integratedState?'Lot '+integratedState.study.lot+
  ' · '+(allocationSource?allocationSource.id+' · '+allocationRemaining+' unit tersisa':'Pilih keluaran dengan saldo unit tersedia.'):'Belum ada lot aktif untuk dialokasikan.';
 const allocationModes:SpatialAction[]=allocationLock?[]:[
  {id:'mode-training',label:'Belajar Terpandu',run:()=>setAllocationMode('Training')},
  {id:'mode-practice',label:'Latihan Mandiri',run:()=>setAllocationMode('Practice')},
 ];
 const spatialAllocation:SpatialAction[]=[...allocationModes,
  {id:'source',label:'Pilih keluaran',disabled:!allocationOptions.length,run:()=>{
   const index=allocationOptions.findIndex(output=>output.id===sampleSource);
   const next=allocationOptions[(index+1)%allocationOptions.length];
   if(next)origin(next.id);
  }},
  {id:'purpose',label:'Tujuan · '+purpose,run:()=>dest(purposes[(purposes.indexOf(purpose)+1)%purposes.length])},
  {id:'count',label:'Jumlah · '+amount+' unit',run:()=>enterNote('Jumlah sampel (unit)',String(amount),value=>units(value.trim()?Number(value):NaN))},
  {id:'allocate',label:'Alokasikan unit',disabled:!allocationValid||busy||operationBusy,run:()=>void allocateSample()},
  {id:'close',label:'Kembali ke ruangan',run:leaveAllocation},
 ];
 return <>{(['film','sugar'] as const).map(k=><group key={k} position={[sites[k][0],0,sites[k][1]]}>
 <ProcessSound id={'coater/'+k} read={()=>({running:rotating(k),paused,speed:Math.min(1,(cycleState[k]?.history.at(-1)?.control.rpm??16)/32)})}/>
 <Target id={'coating-'+k} label={brandedMachine(coatingMachines[k])} canActivate={rdCanInput} onSelect={()=>selectObject(k)}><primitive object={models[k].root} onClick={(e:{stopPropagation():void;object:Object3D;nativeEvent:MouseEvent})=>{e.stopPropagation();if(e.nativeEvent.target!==gl.domElement)return;let obj:Object3D|null=e.object;while(obj&&!Object.hasOwn(parts[k],obj.name))obj=obj.parent;selectObject(k,(obj?.name??'drum') as Part);}}/></Target>
 <CanvasSign text={coatingMachines[k]} sub={rdMachineBrand+' · '+(k==='film'?'drum perforasi':'panci terbuka')} position={[0,.67,k==='film'?.28:.29]} width={.60} height={.094}/></group>)}
 <group position={[-13.3,0,-28.15]}><Target id="coating-physical-allocation" label="Alokasi sampel lot aktif"
  canActivate={()=>allocationAllowed&&!store().panel&&rdCanInput()} onSelect={openAllocation}><primitive object={models.bench}/></Target>
  <CanvasSign text="Preparasi suspensi dan sampel" sub="Timbang • lot • retain" position={[0,1.50,-.18]} width={.82} height={.10}/></group>
 {allocating&&show&&spatial&&!paused&&allocationAllowed&&<SceneSpatialPanel id="coating-allocation" title="Alokasi sampel lot aktif"
  text={allocationStatus+' · '+(allocationMode||'Pilih mode belajar')+(message?' · '+message:'')}
  actions={spatialAllocation} onClose={leaveAllocation} modal/>}
 {allocating&&show&&!spatial&&!paused&&allocationAllowed&&<Html wrapperClass="rd-host-overlay" onOcclude={()=>{}} style={{position:'absolute',inset:0,pointerEvents:'none'}}>
  <div className="coat-ui" onPointerDown={event=>event.stopPropagation()} onPointerUp={event=>event.stopPropagation()} onClick={event=>event.stopPropagation()}>
   <section data-coating-allocation role="dialog" aria-modal="true" aria-label="Alokasi sampel lot aktif"
    onKeyDown={event=>{if(event.key==='Escape'){event.stopPropagation();leaveAllocation();}}}>
    <header><div><small>PharmVR · Pilot Plant 04</small><h2>Alokasi sampel lot aktif</h2></div>
     <button type="button" aria-label="Tutup panel alokasi" onClick={leaveAllocation}>×</button></header>
    <p>{allocationStatus}</p>
    {allocationLock?<p>Mode lot · {allocationLock==='Training'?'Belajar Terpandu':'Latihan Mandiri'}</p>:
     <label>Mode alokasi<select aria-label="Mode alokasi" value={allocationMode} onChange={event=>{
      const next=event.currentTarget.value;
      if(next==='Training'||next==='Practice'||next==='')setAllocationMode(next);
     }}><option value="">Pilih mode belajar</option><option value="Training">Belajar Terpandu</option><option value="Practice">Latihan Mandiri</option></select></label>}
    <label>Sumber sampel<select aria-label="Sumber sampel" value={allocationSource?.id??''} onChange={event=>origin(event.currentTarget.value)}>
     <option value="">Pilih keluaran</option>{allocationOptions.map(output=><option key={output.id} value={output.id}>
      {output.id} · {output.kind} · {output.count-output.used} unit</option>)}</select></label>
    <div className="grid"><label>Tujuan pengujian<select aria-label="Tujuan pengujian" value={purpose}
     onChange={event=>dest(event.currentTarget.value as Purpose)}>{purposes.map(value=><option key={value}>{value}</option>)}</select></label>
     <label>Jumlah sampel<input aria-label="Jumlah sampel" type="number" min={1} max={allocationRemaining}
      value={Number.isFinite(amount)?amount:''} onChange={event=>units(event.currentTarget.valueAsNumber)}/></label></div>
    <button type="button" onClick={()=>void allocateSample()} disabled={!allocationValid||busy||operationBusy}>Alokasikan unit</button>
    <button type="button" onClick={leaveAllocation}>Kembali ke ruangan</button><output aria-live="polite">{message}</output>
   </section>
  </div>
 </Html>}
 {show&&!allocating&&operation&&!paused&&learning&&(session?
  <OperationHmi machine={m} title={title} worldNode={names[m]} mode={session.mode} spatial={spatial} context={session.context}
    lot={state?.study.lot??'—'} status={operationStatus}
    step={guideStep} blocker={blocker} alarm={alarm} message={message} busy={busy||operationBusy} running={running}
    material={coatingMaterial(r,running,resultRows)}
    fields={fields} readings={readingsPanel} results={resultRows} actions={actions} safety={safety} history={history}
    help={m==='film'?'Periksa hubungan gerak bed, semprotan dan pengeringan. Bandingkan keluaran model dengan catatan setelan.':'Cocokkan nama tahap dengan bahan dan tindakan operator sebelum menambah lapisan berikutnya.'}
    onBack={()=>leaveOperation(true)} onRoom={()=>leaveOperation(false)}/>:
  <OperationContext key={m+'/'+learning} machine={m} title={title} worldNode={names[m]} mode={learning} spatial={spatial}
    sources={sourceList} unavailable={integratedNotice} busy={busy||operationBusy} message={message}
    onStandalone={()=>void startPractice(learning)} onIntegrated={source=>startIntegrated(learning,source)}
    onBack={()=>leaveOperation(true)} onRoom={()=>leaveOperation(false)}/>)}
 {operation&&!allocating&&show&&session&&!paused&&<>
  <Target id={'coating-object-'+m+'-'+primaryStep.id} label={primaryStep.title} ui canActivate={()=>canOperate()&&!held.current} onSelect={performPrimary}>
   <group position={[sites[m][0]+.38,1.05,sites[m][1]+.42]}><mesh><boxGeometry args={[.22,.065,.016]}/><meshBasicMaterial color="#1b4d50"/></mesh>
    <CanvasSign text={primaryStep.id==='start'&&m==='film'?'START':primaryStep.title} wrap width={.20} height={.057} position={[0,0,.011]}/>
   </group>
  </Target>
  {running&&<Target id={'coating-object-'+m+'-stop'} label="STOP" ui canActivate={canOperate} onSelect={pressStop}>
   <group position={[sites[m][0]+.38,.965,sites[m][1]+.42]}><mesh><boxGeometry args={[.19,.057,.016]}/><meshBasicMaterial color="#934039"/></mesh>
    <CanvasSign text="STOP" width={.17} height={.051} position={[0,0,.011]}/>
   </group>
  </Target>}
 </>}
 {spatial&&show&&!allocating&&!operation&&<group position={[sites[m][0],1.48,sites[m][1]+.64]}><CanvasSign text={brandedMachine(coatingMachines[m])} sub={(message||parts[m][part])+' · '+weighed+' mg'} width={1} height={.13}/>{xrActions.map(([v,fn],i)=><Target key={i} id={'coat-xr-'+i} label={v} onSelect={fn}><group position={[(i%3-1)*.25,-.12-.08*Math.floor(i/3),0]}><mesh><boxGeometry args={[.23,.072,.012]}/><meshBasicMaterial color="#1b4d50"/></mesh><CanvasSign text={v} width={.22} height={.065} position={[0,0,.011]}/></group></Target>)}</group>}
 <Html wrapperClass="rd-host-overlay" onOcclude={()=>{}} style={{position:"absolute",width:"100%",height:"100%",inset:0,pointerEvents:'none'}}>{!spatial&&!paused&&(!panel||show&&!operation&&!allocating)&&<div className="coat-ui" onPointerDown={e=>e.stopPropagation()} onPointerUp={e=>e.stopPropagation()} onClick={e=>e.stopPropagation()}>
 {!show?<button className="coat-open" onClick={()=>selectObject('film')}>Penyalutan tablet</button>:<section role="dialog" aria-label="Pengembangan salut tablet">
 <header><div><small>PILOT PLANT 04 · S10</small><h2>{brandedMachine(coatingMachines[m])}</h2></div><button aria-label="Tutup penyalutan" onClick={()=>{roll(false);store().open(null);}}>×</button></header>
 {allocationAllowed&&integratedState&&<button type="button" onClick={openAllocation}>Alokasi sampel lot aktif</button>}
 <div className="grid">{chooser}</div><div className="tools"><button onClick={()=>cutaway(!cut)}>{cut?'Tampilan utuh':'Cutaway'}</button><button onClick={()=>roll(!demo)}>{demo?'Jeda':'Amati gerakan'}</button><button onClick={()=>open(m)}>Seluruh alat</button><button onClick={()=>{camera.position.set(-17.55,2.12,-24.55);camera.lookAt(-16.75,1.02,-27.9);camera.updateMatrixWorld();roll(false);store().open(null);}}>Lihat zona</button></div>
 <label>Fokus komponen<select value={part} onChange={e=>focus(e.target.value as Part)}>{Object.entries(parts[m]).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>
 {mode==='Training'&&<details><summary>Lintasan belajar S10 · {m==='film'?'7 dari 10 bagian':'3 dari 10 bagian'}</summary><ol>{(m==='film'?['Telusuri kelayakan inti','Pilih konfigurasi drum dan periksa muatan','Hitung serta siapkan dispersi','Atur nozzle, agitator dan pompa','Seimbangkan pembasahan dan pengeringan','Investigasi cacat dan bandingkan fase','Rekonsiliasi hasil dan alokasikan sampel']:['Lindungi dan bulatkan inti: sealing dan subcoating','Ratakan serta warnai permukaan: smoothing dan colouring','Poles, inspeksi, rekonsiliasi dan alokasikan sampel']).map(v=><li key={v}>{v}</li>)}</ol></details>}
 {mode==='Explorer'?<p>{m==='film'?'Amati drum yang mencampur inti ketika nozzle menyemprot dan udara melewati bed.':'Amati pan miring, penambahan fase secara bertahap dan pengguliran tablet.'} Pilih Training untuk membuka percobaan.</p>:<>
 {!state?<><button onClick={()=>void loadLog(coreTrial('S07-'+crypto.randomUUID().slice(0,8)))}>Buat trial inti B03 tersendiri</button><p>Persiapan otomatis merekam pencampuran dan pencetakan sebagai sumber latihan. Aktivitas mahasiswa dimulai dengan menilai dan memuat inti.</p><label>Impor jurnal B03/B04<input type="file" accept=".json" onChange={async e=>{const f=e.target.files?.[0];if(f)try{if(f.size>2e6)throw Error('Berkas terlalu besar.');await loadLog(JSON.parse(await f.text()));}catch(err){say((err as Error).message);}}}/></label></>:<>
 {!active?<><details><summary>Trial inti tambahan dari stok tersedia</summary><p>Gunakan campuran siap kempa 1.150 g atau jalankan pencampuran B03 dari alikuot yang memenuhi syarat. Keluaran memiliki identitas trial baru.</p><button onClick={async()=>{try{await extendLot();set(v=>({...v,source:''}));say('Trial B03 tambahan tersimpan.');}catch(e){say((e as Error).message);}}}>Cetak trial inti tambahan</button></details><label>Lot tablet inti<select value={source} onChange={e=>set({...q,source:e.target.value})}>{cores.map(x=><option key={x.id} value={x.id}>{x.id} · {x.count-x.used} unit tersedia</option>)}</select></label>
 {m==='film'&&<label>Konfigurasi drum<select value={q.machine} onChange={e=>set({...q,machine:e.target.value as Drum})}>{['BFC5-D1-div','BFC5-D1','BFC5-D2'].map(v=><option key={v}>{v}</option>)}</select></label>}
 <div className="grid"><label>Unit untuk trial<input type="number" value={q.count} onChange={e=>set({...q,count:Number(e.target.value)})}/></label><label>Densitas curah inti (g/mL)<input type="number" step=".01" value={q.density} onChange={e=>set({...q,density:Number(e.target.value)})}/></label></div>
 {cores.find(p=>p.id===source)&&<p>{(q.count*cores.find(p=>p.id===source)!.mg/cores.find(p=>p.id===source)!.count/1000).toFixed(2)} g · {(q.count*cores.find(p=>p.id===source)!.mg/cores.find(p=>p.id===source)!.count/1e6/q.density).toFixed(3)} L</p>}
 <label>Identitas wadah trial<input value={q.lot} onChange={e=>set({...q,lot:e.target.value})}/></label><label>Tujuan percobaan<input value={q.note} onChange={e=>set({...q,note:e.target.value})}/></label>
 {([['identity','Identitas lot cocok'],['clean','Higiene dan kebersihan alat diperiksa'],['suitable','Inti utuh dan layak untuk trial']] as const).map(([k,name])=><label key={k}><input type="checkbox" checked={q[k]} onChange={e=>set({...q,[k]:e.target.checked})}/>{name}</label>)}<button onClick={load}>Muat inti terpilih</button></>:
 <><h3>{l?.name} · {active.stage+1}/{layers[m].length}</h3><p>{active.id} · {active.core/1000} g inti · fase {active.phase}</p>
 {active.phase==='loaded'&&<><p>{l?.material} · {l?.solid}% padatan · {l?.gain}% padatan masuk terhadap inti. {mode==='Training'&&l?.purpose}</p>{mode==='Training'&&<p>Perhitungan fase untuk ditimbang <b>{target(active)} mg</b>.</p>}<label>Lot bahan fase<input value={material} onChange={e=>mark(e.target.value)}/></label><label>Massa fase ditimbang (mg)<input type="number" value={weighed} onChange={e=>weigh(Number(e.target.value))}/></label><label><input type="checkbox" checked={ready} onChange={e=>stir(e.target.checked)}/>Bahan siap dan homogen sesuai tahap</label></>}
 {active.phase==='prepared'&&<div className="grid">{(Object.keys(standard) as (keyof Control)[]).filter(k=>m==='film'||['rpm','air','inlet'].includes(k)).map(k=><label key={k}>{inputLabels[k]}<input type="number" step=".1" value={control[k]} onChange={e=>adjust({...control,[k]:Number(e.target.value)})}/></label>)}</div>}
 <button onClick={cycle} disabled={busy}>{m==='sugar'&&active.stage===4&&active.phase==='distributed'?'Selesaikan pemolesan kering':steps[active.phase]}</button>
 {measured&&measured.deposited>0&&<p>Bed model {measured.bed} °C · {measured.defects.length?measured.defects.join(', '):'Pengamatan merata'}.</p>}
 {active.history.some(h=>h.defects.length>0)&&<><label>Investigasi dan koreksi<input value={note} onChange={e=>record(e.target.value)}/></label><button onClick={()=>void send({act:'investigate',run:active.id,note})}>Catat investigasi</button>{mode==='Training'&&active.history.flatMap(h=>h.defects).map((k,i)=><p key={i}>{deviation[k].join(' ')}</p>)}</>}</>}
 {r&&view&&<details open={r.phase==='unloaded'}><summary>Jurnal salut dan neraca</summary><p>{r.id} · {r.phase} · gain kering {view.weightGain.toFixed(2)}% · reject {r.reject} unit</p><p>Fase masuk {view.input} mg · padatan melekat {view.deposited} mg · uap {view.evap} mg · tertahan di bed {view.wet} mg · residu {view.residue} mg · kehilangan {view.loss} mg.</p><p>Gain lokal lima posisi (%) {readings(r).map(a=>a.gainPercent).join(' / ')}</p></details>}
 {options.length>0&&<details><summary>Alokasi sampel pengujian</summary><label>Sumber sampel<select value={chosen} onChange={e=>origin(e.target.value)}>{options.map(p=><option value={p.id} key={p.id}>{p.id} · {p.kind} · {p.count-p.used} unit</option>)}</select></label>
 <div className="grid"><label>Tujuan pengujian<select value={purpose} onChange={e=>dest(e.target.value as Purpose)}>{purposes.map(p=><option key={p}>{p}</option>)}</select></label><label>Jumlah sampel<input type="number" value={amount} onChange={e=>units(Number(e.target.value))}/></label></div><button onClick={()=>void send({act:'allocate',source:chosen,purpose,count:amount})}>Alokasikan unit</button></details>}
 {state.coating.samples.some(a=>a.status==='digunakan')&&<label>Referensi hasil uji lokal<input value={testRef} onChange={e=>fillRef(e.target.value)}/></label>}
 {state.coating.samples.map(a=><p key={a.id}>{a.id} · {a.purpose} · {a.count} unit · {a.status==='selesai diuji'?'referensi uji lokal tercatat':a.status} {(a.status==='selesai diuji'||a.status==='referensi tercatat')&&<> · {a.testRef} · validasi pengampu belum tercatat</>}{a.status==='digunakan'&&<button onClick={()=>void send({act:'record-reference',sample:a.id,reference:testRef})}>Simpan referensi uji</button>} {a.status==='disiapkan'&&a.purpose!=='Retain'&&<button onClick={()=>void send({act:'consume',sample:a.id})}>Gunakan {a.id.split('/').at(-1)}</button>}</p>)}
 {runs.length>0&&<button onClick={()=>saveFile({profile:'S10-PLACEBO-1',lot:state.study.lot,origin:'local-simulation',official:false,runs:runs.map(v=>({...v,massBalance:totals(v),uniformity:readings(v)})),allocations:state.coating.samples,inventory:outputs(state)})}>Unduh jurnal salut</button>}</>}</>}
 <output aria-live="polite">{message}</output><small>Film 70% · gula 30% porsi belajar · simulasi lokal</small></section>}</div>}</Html></>;
}

import {usePilotStation} from '../particle-b02/pilotStations';
import {enterNote} from '../particle-b02/spatialNotes';
