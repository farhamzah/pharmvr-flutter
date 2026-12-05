import {entryPanel,requestLearningEntry,useEntryActivity} from '../rd-universal-entry/route';
import {capsuleMaterial,indexMaterial} from '../mechanism-05c/operationMaterials';
import {outputs as allocationSources} from '../coating-b05/study';
import {OperationContext,OperationHmi,type OperationAction,type OperationField,type OperationStep} from '../rd-operation-c/OperationHmi';
import {commitOperationPractice,openOperationPractice,readOperationHistory,replayOperationPractice,type OperationMode,type OperationPractice} from '../rd-operation-c/operationStorage';
import {brandedMachine, capsuleMachines, rdMachineBrand} from '../rd-machine-branding/labels';
import {useEffect,useMemo,useRef,useState} from 'react';
import {Html} from '@react-three/drei';
import {useFrame,useThree} from '@react-three/fiber';
import {useXR} from '@react-three/xr';
import {Box3,Group,Vector3} from 'three';
import Target from '../../components/navigation/PremiumTouchTarget';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import {rdCanInput,useRd} from '../rd-complex-r01/store';
import {useAppStore} from '../../stores/useAppStore';
import type {State,Log,Event,Mode} from '../tablet-b03/trial';
import {capsule,volumes,requiredExcipient,eligible,summary,faults,type Plan,type Size,type CapsuleCommand,type Phase,type Run} from './experiment';
import {makeCapsuleMachine,poseMachine,capsuleBench,sites,choices,descriptions,type Machine,type Part} from './models';
import './bay.css';
import {ProcessSound} from '../polish-r02/ProcessSound';
const labels:Record<Phase,string>={prepared:'Bahan siap',oriented:'Ring terisi',separated:'Cap dan body terpisah',dosed:'Body terisi',locked:'Kapsul terkunci',inspected:'IPC selesai',collected:'Hasil ditampung'};
const actions={prepared:['orient','Orientasikan cangkang','orient'],oriented:['separate','Pisahkan cap dan body','vac'],separated:['dose','Isi body','meter'],dosed:['lock','Satukan dan kunci','close'],locked:['inspect','Timbang dan ambil IPC','out'],inspected:['collect','Tampung dan simpan','out']} as const;
const modes:Mode[]=['Explorer','Training','Practice','Assessment'];
function defaults():Plan{return {sampling:'systematic-before-grading-v2',formula:'premix',source:'',size:'0',tool:'0',issued:'',excipient:'',componentMg:100,targetMg:250,weighedMg:0,density:.5,tareMg:92,count:24,equivalents:26,ipc:3,tolerance:6,fault:'normal',clean:false,verified:false,note:''};}
function dispose(g:Group){g.traverse(o=>{if('geometry' in o)(o.geometry as {dispose():void}).dispose();});}
type Selection={machine:Machine;mode:OperationMode}&({phase:'choose'}|{phase:'integrated';lot:string}|{phase:'standalone';attempt:OperationPractice});
type Props={inBay:boolean;state:State|null;mode:Mode;busy:boolean;commit:(e:Event,mode?:Mode)=>Promise<void>;onMode:(m:Mode)=>void;onSource:()=>void;importLog:(log:Log)=>Promise<void>;assessmentOnly?:boolean;lockedLearningMode?:Mode|null};
const sizes=['00','0','1','2'] as const;
const checkpoint=(id:string,title:string,where:string,how:string,why:string,outcome:string):OperationStep=>({id,title,where,how,why,outcome});
const numberLabels:{key:'count'|'equivalents'|'componentMg'|'targetMg'|'density'|'tareMg'|'weighedMg'|'ipc'|'tolerance';label:string;step?:number}[]=[
 {key:'count',label:'Cangkang masuk (unit)'},{key:'equivalents',label:'Ekuivalen isi yang disiapkan'},{key:'componentMg',label:'Bahan lot sumber (mg/unit)'},
 {key:'targetMg',label:'Target isi bersih (mg/unit)'},{key:'density',label:'Densitas trial (g/mL)',step:.01},{key:'tareMg',label:'Tara cangkang rerata (mg)'},
 {key:'weighedMg',label:'Pengisi ditimbang (mg total)'},{key:'ipc',label:'Sampel IPC (unit)'},{key:'tolerance',label:'Batas investigasi trial (%)',step:.1}
];
const capsuleGuide:Record<Exclude<Phase,'collected'>,OperationStep>={
 prepared:checkpoint('orient','Orientasikan cangkang','Ring orientasi di bagian atas.','Masukkan cangkang sesuai ukuran ring, lalu orientasikan.','Cangkang perlu berada pada arah yang sama.','Status menunjukkan ring terisi.'),
 oriented:checkpoint('separate','Pisahkan cap dan body','Sistem pemisahan pada kepala mesin.','Jalankan pemisahan dan amati perubahan posisi.','Body harus terbuka agar bisa diisi.','Cap dan body tercatat terpisah.'),
 separated:checkpoint('dose','Isi body dengan takaran trial','Penakar di atas body yang terbuka.','Gunakan tindakan Isi body.','Penakaran menghasilkan massa per unit untuk diperiksa.','Isi bersih model tersedia untuk tahap berikutnya.'),
 dosed:checkpoint('lock','Satukan dan kunci','Pelat pengunci di sisi keluaran.','Satukan cap dan body menggunakan pelat pengunci.','Kondisi pengunci diperiksa saat IPC.','Checkpoint kapsul terkunci tersedia.'),
 locked:checkpoint('inspect','Timbang dan ambil IPC','Baki keluaran dan meja IPC.','Lakukan pemeriksaan massa dan ambil sampel sesuai jumlah yang tercatat.','Periksa variasi isi dan kondisi cangkang.','Panel menampilkan unit diterima, reject serta sampel.'),
 inspected:checkpoint('collect','Tampung hasil','Baki keluaran.','Baca temuan dan catat investigasi bila diperlukan, lalu tampung.','Penutupan batch harus memenuhi neraca bahan dan cangkang.','Identitas hasil dan sampel tersimpan pada konteks ini.')
};
export default function CapsuleBay({inBay,state:integratedState,mode:integratedMode,busy,commit,onMode,onSource,importLog,assessmentOnly=false,lockedLearningMode}:Props){
 const {camera}=useThree(),{isPresenting}=useXR(),platform=useAppStore(s=>s.platform);
 const panel=useRd(s=>s.panel),paused=useRd(s=>s.paused||s.hudOpen),show=panel==='capsule',spatial=isPresenting||platform==='cardboard';
 const [machine,selectMachine]=useState<Machine>('sa'),[part,setPart]=useState<Part>('shell'),[cut,setCut]=useState(false),[demo,setDemo]=useState(false);
 const [plan,setPlan]=useState<Plan>(defaults),[msg,say]=useState(''),[note,setNote]=useState(''),[correction,setCorrection]=useState<Plan['fault']>('normal'),writing=useRef(false);
 const [selection,setSelection]=useState<Selection|null>(null),[opening,setOpening]=useState(false),[alarm,setAlarm]=useState<string|null>(null);
 const [nextCapsule,setNextCapsule]=useState(false),[indexPaused,pauseIndex]=useState(false),[showCorrection,showCorrect]=useState(false);
 const contextLock=useRef(false);
 const ready=selection&&selection.phase!=='choose'?selection:null;
 const standalone=ready?.phase==='standalone'?ready.attempt:null;
 const localState=useMemo(()=>standalone?replayOperationPractice(standalone):null,[standalone]);
 const state=standalone?localState:ready?.phase==='integrated'&&ready.lot!==integratedState?.study.lot?null:integratedState;
 const mode=ready?.mode??integratedMode;
 const models=useMemo(()=>({sa:makeCapsuleMachine('sa'),aft:makeCapsuleMachine('aft'),bench:capsuleBench()}),[]),timer=useRef({sa:0,aft:0}),motion=useRef(0);
 const run=state?.capsules.runs.at(-1),active=run&&run.phase!=='collected'?run:undefined;
 const [indexGuard,guard]=useState(false),[indexIdentity,identify]=useState(false),[indexNote,observe]=useState('');
 const indexing=state?.capsules.indexRuns?.at(-1),indexFinished=indexing?.phase==='complete',indexOpen=indexing&&!indexFinished?indexing:undefined;
 const canOperate=()=>rdCanInput()&&inBay&&!paused&&!assessmentOnly&&getPilotMode()!=='Assessment'&&useRd.getState().panel==='capsule';
 async function commitCapsule(event:Event){
  if(!ready){await commit(event);return;}
  if(!canOperate())throw Error('Operasi lokal belum diizinkan.');
  if(ready.phase==='integrated'){
   if(ready.lot!==integratedState?.study.lot||lockedLearningMode&&lockedLearningMode!==ready.mode)throw Error('Lot atau mode proses berubah. Pilih sumber kembali.');
   await commit(event,ready.mode);return;
  }
  const saved=await commitOperationPractice(ready.attempt,event);
  setSelection(current=>current?.phase==='standalone'&&current.attempt.id===saved.id?{...current,attempt:saved}:current);
 }
 const failure=(error:unknown)=>{const text=error instanceof Error?error.message:String(error);say(text);if(ready)setAlarm(text);};
 const indexAction=async()=>{
  if(!canRunTrial(mode)||!inBay||busy||paused||writing.current||machine!=='aft')return;
  if(ready&&!canOperate())return;
  if(!state){say('Buka lot lokal di meja partikel dahulu.');return;}
  writing.current=true;
  try{
   if(ready&&indexPaused)throw Error('Pengindeksan ditahan. Periksa pelindung dan lanjutkan dari checkpoint.');
   const request:IndexAction=!indexOpen?{act:'setup',guard:indexGuard,identified:indexIdentity}:indexOpen.phase==='hold'?{act:'inspect',run:indexOpen.id,note:indexNote}:{act:'index',run:indexOpen.id,guard:indexGuard};
   await commitCapsule({kind:'capsule-index',id:crypto.randomUUID(),request});
   if(request.act==='index'){timer.current.aft=(indexOpen?indexOpen.position+1:0)/1.05;setDemo(false);}
   if(request.act==='setup'){observe('');timer.current.aft=0;setDemo(false);}say('Checkpoint indeks tersimpan.');
  }catch(e){failure(e);}finally{writing.current=false;}
 };
 const indexLabel=!indexOpen?'Siapkan siklus indeks':indexOpen.phase==='hold'?'Simpan pengamatan':'Majukan satu indeks';
 const sources=state?eligible(state,plan.formula):[];
 const patch=(v:Partial<Plan>)=>setPlan(p=>({...p,...v}));
 const integratedCapsules=integratedState?(['premix','granule'] as const).flatMap(formula=>eligible(integratedState,formula).map(material=>({formula,material}))):[];
 const integratedChoices=machine==='sa'?integratedCapsules.map(({material})=>({id:material.id,label:'Gunakan '+material.id,detail:material.condition+' · '+material.remaining+' g'})):
   integratedState?[{id:integratedState.study.lot,label:'Gunakan '+integratedState.study.lot,detail:'Identitas untuk demonstrasi indeks. Alikuot proses tidak dikonsumsi.'}]:[];
 function resetOperation(lot:string,formula:Plan['formula']='premix',source=''){
  const tag=crypto.randomUUID().slice(0,7);
  setPlan({...defaults(),source,formula,issued:lot+'/SH-'+tag,excipient:lot+'/EX-'+tag});
  setDemo(false);setNextCapsule(false);showCorrect(false);setNote('');setCorrection('normal');
  observe('');guard(false);identify(false);pauseIndex(false);setAlarm(null);say('');
 }
 async function chooseStandalone(restart=false){
  if(!selection||!canOperate()||busy||contextLock.current||writing.current)return;
  contextLock.current=true;setOpening(true);
  try{
   const attempt=await openOperationPractice(selection.machine,selection.mode,{restart});
   const initialized=replayOperationPractice(attempt);
   const source=selection.machine==='sa'?eligible(initialized,'premix')[0]?.id??'':'';
   resetOperation(attempt.id,'premix',source);
   timer.current.aft=(initialized.capsules.indexRuns?.at(-1)?.position??0)/1.05;
   setSelection({...selection,phase:'standalone',attempt});
  }catch(e){failure(e);}finally{contextLock.current=false;setOpening(false);}
 }
 function chooseIntegrated(sourceId:string){
  if(!selection||selection.phase!=='choose'||!canOperate()||!integratedState||lockedLearningMode&&lockedLearningMode!==selection.mode)return;
  const selected=integratedCapsules.find(row=>row.material.id===sourceId);
  if(selection.machine==='sa'&&!selected||selection.machine==='aft'&&sourceId!==integratedState.study.lot)return;
  resetOperation(integratedState.study.lot,selected?.formula,selected?.material.id);
  const previous=integratedState.capsules.runs.at(-1);
  if(selection.machine==='sa'&&previous?.phase==='collected'&&previous.source!==sourceId)setNextCapsule(true);
  timer.current.aft=(integratedState.capsules.indexRuns?.at(-1)?.position??0)/1.05;
  setSelection({...selection,phase:'integrated',lot:integratedState.study.lot});onMode(selection.mode);
 }
 function leaveOperation(room:boolean){
  if(!selection||contextLock.current||writing.current)return;
  setDemo(false);setSelection(null);useRd.getState().open(room?null:entryPanel(selection.machine));
 }
 useEffect(()=>{if(!show&&!paused)setSelection(null);},[show,paused]);
 useEffect(()=>()=>{dispose(models.sa.root);dispose(models.aft.root);dispose(models.bench);},[models]);
 useFrame((_,dt)=>{if(!paused){const d=Math.min(dt,.1);if(demo)timer.current[machine]+=d;else if(motion.current>0)timer.current.sa+=d;motion.current=Math.max(0,motion.current-d);}
  poseMachine(models.sa,'sa',timer.current.sa,cut&&machine==='sa',run?.phase);poseMachine(models.aft,'aft',timer.current.aft,cut&&machine==='aft',undefined);});
 function enter(id:Machine,p?:Part,move=false){
  if(!inBay||paused||!rdCanInput()||show&&selection&&selection.machine!==id)return;
  const [x,z]=sites[id];if(move&&!spatial){camera.position.set(x+.38,1.52,z+1.72);camera.lookAt(x,1.06,z);camera.updateMatrixWorld();}
  if(id!==machine){setCut(false);setDemo(false);say('');}selectMachine(id);setPart(p??'shell');useRd.getState().open('capsule');
 }
 usePilotStation('capsule',inBay&&!busy&&!paused,k=>enter(k,undefined,true));
 function focus(p:Part){setPart(p);if(spatial)return;const obj=models[machine].root.getObjectByName(p);if(!obj)return;
  const box=new Box3().setFromObject(obj);if(box.isEmpty())return;const v=box.getCenter(new Vector3());camera.position.set(v.x+.24,v.y+.19,v.z+.67);camera.lookAt(v);camera.updateMatrixWorld();}
 async function send(req:CapsuleCommand){
  if(!inBay||writing.current||busy||paused||!rdCanInput()||mode==='Explorer'||machine!=='sa')return;
  if(ready&&!canOperate())return;
  writing.current=true;try{await commitCapsule({kind:'capsule',id:crypto.randomUUID(),request:req});motion.current=1.5;
    if(req.action==='prepare')setNextCapsule(false);
    if(req.action==='correct')showCorrect(false);
    say(req.action==='collect'?'Hasil dan identitas sampel tersimpan.':'Checkpoint tersimpan.');}
  catch(e){failure(e);}finally{writing.current=false;}
 }
 function operate(){if(!canRunTrial(mode))return;if(active){void send({action:actions[active.phase as keyof typeof actions][0],run:active.id});}else if(state){void send({action:'prepare',plan:{...plan,source:plan.source||sources[0]?.id||''}});}}
 useEntryActivity('pilot',(key,requested)=>{
  if((key!=='sa'&&key!=='aft')||!inBay||paused||busy||!rdCanInput())return false;
  if(requested==='Training'||requested==='Practice'){
   if(assessmentOnly||getPilotMode()==='Assessment'||contextLock.current||writing.current)return false;
   setAlarm(null);say('');setSelection({machine:key,mode:requested,phase:'choose'});enter(key,undefined,true);
   return useRd.getState().panel==='capsule';
  }
  enter(key);
  return useRd.getState().panel==='capsule';
 },['sa','aft']);
 function selectObject(id:Machine,p?:Part){
  if(!busy&&requestLearningEntry('pilot',id))return;
  if(selection&&show){
   if(ready&&id===ready.machine&&p===physicalPart&&physical&&canOperate()&&!busy&&!writing.current)physical.run();
   return;
  }
  if(p)usePart(id,p);else enter(id);
 }
 function usePart(id:Machine,p:Part){if(show&&machine===id&&active&&id==='sa'&&mode!=='Explorer'&&p===actions[active.phase as keyof typeof actions][2])operate();else enter(id,p);}
 function number(label:string,key:keyof Plan,step=1){return <label>{label}<input type="number" step={step} value={Number.isFinite(plan[key])?Number(plan[key]):''} onChange={e=>patch({[key]:e.target.valueAsNumber})}/></label>;}
 const [x,z]=sites[machine],step=active?actions[active.phase as keyof typeof actions]:undefined;
 const preparing=!active&&(run?.phase!=='collected'||nextCapsule);
 const indexRunning=Boolean(indexOpen?.phase==='ready'&&indexGuard&&!indexPaused);
 const preparation:CapsuleCommand={action:'prepare',plan:{...plan,source:plan.source||sources[0]?.id||''}};
 const operationActions:OperationAction[]=[];
 const safety:OperationAction[]=[];
 const fields:OperationField[]=[];
 const add=(id:string,label:string,run:()=>void,disabled=false)=>operationActions.push({id,label,run,disabled});
 const input=(key: keyof Plan,label:string,kind:OperationField['kind']='text',options?:OperationField['options'],step?:number)=>fields.push({
  id:key,label,kind,step,options,value:typeof plan[key]==='boolean'?'':plan[key]??'',
  onChange:value=>patch({[key]:kind==='number'?(value.trim()?Number(value.replace(',','.')):NaN):value})
 });
 const noteInput=(id:string,label:string,value:string,onChange:(text:string)=>void)=>fields.push({id,label,value,onChange,kind:'text'});
 let blocker:string|null=null,operationStep:OperationStep|undefined,physical:OperationAction|undefined,physicalPart:Part='hmi';
 const displayReading:{label:string;value:number|string}[]=[];
 const result:{label:string;value:number|string}[]=[];
 const history:{label:string;value:number|string}[]=[];
 let status='Persiapan';
 if(ready&&state){
  const guided=ready.mode==='Training';
  if(alarm)safety.push({id:'reset',label:'RESET · Akui alarm',run:()=>{setAlarm(null);say('Alarm diakui. Periksa kondisi alat sebelum melanjutkan.');}});
  if(ready.machine==='aft'){
   status=indexFinished?'Demonstrasi selesai':indexOpen?.phase==='hold'?'Catat pengamatan':indexPaused?'Ditahan':indexRunning?'Indeks tersedia':'Persiapan';
   displayReading.push({label:'Kemampuan model',value:'Delapan posisi indeks mekanis; jumlah produksi, dosis, reject dan IPC tidak dihasilkan.'},
    {label:'Posisi indeks',value:(indexing?.position??0)+'/8'},{label:'Pelindung',value:indexGuard?'Tertutup':'Terbuka'});
   if(indexFinished){
    operationStep=checkpoint('result','Tinjau demonstrasi indeks','Bagian hasil pada panel.','Bandingkan pengamatan Anda dengan posisi mekanik yang dilalui.','Indeks memperlihatkan urutan pemindahan dan pengerjaan cangkang.','Tidak ada produk untuk diteruskan dari demonstrasi ini.');
    result.push({label:'Siklus',value:indexing!.id},{label:'Pengamatan operator',value:indexing!.observation});
   }else if(!indexOpen&&!indexIdentity){
    operationStep=checkpoint('identity','Periksa identitas demonstrasi','Hopper dan tampilan lot.','Cocokkan identitas sumber dengan panel.','Urutan indeks dicatat dengan identitas yang dapat ditelusuri.','Pemeriksaan identitas diterima.');
    add('verify','Periksa identitas demonstrasi',()=>identify(true));physicalPart='shell';
   }else if(!indexGuard){
    operationStep=checkpoint('guard','Tutup pelindung','Pelindung di sekeliling meja indeks.','Tutup pelindung sebelum memajukan indeks.','Pelindung terbuka memblokir gerak indeks.','Status pelindung menjadi tertutup.');
    blocker='Tutup pelindung mesin indeks.';add('guard','Tutup pelindung',()=>guard(true));physicalPart='guard';
   }else if(indexPaused){
    operationStep=checkpoint('resume','Lanjutkan dari checkpoint','Kontrol pengindeksan.','Pastikan pelindung tertutup sebelum melanjutkan.','Posisi terakhir tetap tersedia setelah STOP.','Aksi majukan indeks tersedia kembali.');
    blocker='Pengindeksan ditahan oleh operator.';add('resume','Lanjutkan dari checkpoint',()=>pauseIndex(false));
   }else if(indexOpen?.phase==='hold'){
    operationStep=checkpoint('inspect','Catat pengamatan delapan indeks','Bagian pengamatan pada panel.','Tulis proses yang Anda amati lalu simpan pengamatan.','Catatan mengaitkan posisi dengan fungsi mekanik.','Demonstrasi selesai setelah catatan diterima.');
    noteInput('index-note','Pengamatan indeks',indexNote,observe);
    add('inspect','Simpan pengamatan',()=>void indexAction());physicalPart='out';
   }else{
    operationStep=checkpoint(indexOpen?'index':'start',indexOpen?'Majukan satu indeks':'Mulai demonstrasi indeks','Meja berputar di dalam pelindung.',
     indexOpen?'Majukan satu posisi dan amati perubahan yang terjadi.':'Mulai dari posisi nol setelah identitas dan pelindung diperiksa.',
     'Indeks bergerak satu posisi per perintah.','Posisi diperbarui hanya setelah checkpoint tersimpan.');
    add(indexOpen?'index':'start',indexOpen?'Majukan satu indeks':'START · Siapkan siklus indeks',()=>void indexAction());physicalPart='index';
   }
   if(!indexFinished&&!indexOpen&&!indexIdentity)blocker='Periksa identitas dan tutup pelindung sebelum menyiapkan indeks.';
   if(!indexFinished&&!indexOpen&&blocker)safety.push({id:'start',label:'START · Siapkan siklus indeks',run:()=>void indexAction()});
   if(indexRunning){
    safety.unshift({id:'stop',label:'STOP · Tahan pengindeksan',run:()=>{pauseIndex(true);say('STOP. Posisi indeks tetap tercatat.');}});
    add('open-guard','Buka pelindung di checkpoint',()=>{guard(false);pauseIndex(true);});
   }
  }else if(preparing){
   displayReading.push({label:'Alikuot bahan',value:preparation.plan.source||'Belum dipilih'},{label:'Volume nominal body',value:volumes[plan.size]+' mL'});
   if(!plan.verified){
    operationStep=checkpoint('identity','Periksa identitas bahan dan cangkang','Wadah serbuk dan ring preparasi.','Cocokkan alikuot bahan dan label cangkang yang disiapkan pada panel.','Hasil dan IPC perlu ditelusuri ke alikuot yang benar.','Pemeriksaan identitas diterima.');
    displayReading.push({label:'Alikuot cangkang',value:plan.issued},{label:'Lot pengisi',value:plan.excipient});
    add('verify','Periksa identitas bahan dan cangkang',()=>patch({verified:true}));physicalPart='shell';
    blocker='Periksa identitas bahan dan cangkang.';
   }else if(!plan.clean){
    operationStep=checkpoint('clean','Periksa kebersihan alat','Ring, penakar dan baki keluaran.','Periksa area yang menyentuh bahan.','Pemeriksaan mencegah tercampurnya sisa produk.','Panel siap menerima setelan.');
    add('clean','Konfirmasi alat bersih',()=>patch({clean:true}));physicalPart='ring';
    blocker='Pemeriksaan kebersihan alat diperlukan sebelum menimbang.';
   }else{
    operationStep=checkpoint('prepare','Pilih tooling dan siapkan takaran','Ring cangkang dan meja timbang.','Pilih ukuran dan tooling, isi massa tertimbang serta tujuan trial, kemudian siapkan batch.','Volume body dan neraca serbuk membatasi takaran.','Batch siap berisi identitas dan takaran yang telah diperiksa.');
    input('size','Ukuran cangkang','select',sizes);input('tool','Tooling ring','select',sizes);
    numberLabels.forEach(({key,label,step})=>input(key,label,'number',undefined,step));
    input('issued','Alikuot cangkang');input('excipient','Lot pengisi');input('note','Tujuan trial');
    if(!guided)input('fault','Kondisi percobaan','select',faults);
    if(guided)displayReading.push({label:'Hitungan bahan pengisi pada setelan trial',value:requiredExcipient(plan)+' mg'});
    try{capsule(state,preparation);}catch(e){blocker=e instanceof Error?e.message:'Periksa setelan trial.';}
    add('prepare','Timbang dan siapkan trial',()=>void send(preparation));physicalPart='meter';
   }
  }else if(active&&step){
   const phase=active.phase as Exclude<Phase,'collected'>;
   operationStep=capsuleGuide[phase];status=labels[phase];
   displayReading.push({label:'Ukuran / ring',value:active.plan.size+' / '+active.plan.tool},{label:'Muatan',value:active.powderMg+' mg'});
   if(phase==='prepared'&&active.plan.size!==active.plan.tool)blocker='Ukuran ring dan cangkang harus sama sebelum orientasi.';
   if(phase==='oriented'&&active.plan.fault==='vakum')blocker='Pemisahan tertahan. Periksa sistem pemisahan dan catat koreksi.';
   add(step[0],step[1],operate);physicalPart=step[2];
   if(phase==='inspected'){
    noteInput('investigation','Investigasi dan tindak lanjut',note,setNote);
    add('investigate','Simpan investigasi',()=>void send({action:'investigate',run:active.id,note}));
   }
   if(['prepared','oriented','separated'].includes(phase)&&(!guided||blocker||alarm)){
    add('correction',showCorrection?'Tutup koreksi':'Koreksi trial',()=>showCorrect(!showCorrection));
    if(showCorrection){
     if(phase==='prepared')input('tool','Tooling setelah koreksi','select',sizes);
     fields.push({id:'fault-correction',label:'Kondisi setelah koreksi',value:correction,kind:'select',options:faults,onChange:text=>setCorrection(text as Plan['fault'])});
     noteInput('cause','Alasan koreksi',note,setNote);
     add('apply-correction','Catat koreksi',()=>void send({action:'correct',run:active.id,note,tool:phase==='prepared'?plan.tool:active.plan.tool,fault:correction}));
    }
   }
  }else if(run?.phase==='collected'){
   status='Hasil tertampung';
   operationStep=checkpoint('result','Baca hasil dan sampel IPC','Bagian Hasil pada panel.','Bandingkan unit diterima, reject dan IPC dengan jumlah cangkang masuk.','Neraca jumlah dan massa mendukung ketertelusuran.',ready.phase==='standalone'?'Hasil tersimpan di riwayat latihan mesin ini.':'Hasil tertaut ke jurnal lot proses aktif.');
   if(ready.phase==='integrated')add('next','Siapkan trial berikutnya',()=>{resetOperation(state.study.lot,run.plan.formula,run.source);setNextCapsule(true);});
  }
  if(machine==='sa'&&run&&['collected','inspected'].includes(run.phase)&&!nextCapsule){
   const s=summary(run);
   if(run.phase==='collected'&&s.ipcNonconforming>0)status='Tertampung · ada temuan IPC';
   result.push({label:'Hasil',value:s.trial},{label:'Alikuot sumber',value:s.source},{label:'Cangkang masuk',value:s.incoming},{label:'Diterima',value:s.good},
    {label:'Reject',value:s.reject},{label:'IPC',value:s.ipc},{label:'Identitas sampel',value:s.testSample??'Tercatat saat penampungan'},
    {label:'Neraca serbuk',value:`${s.feedMg} mg masuk · ${s.unusedMg} mg sisa · ${s.holdMg} mg tertahan · ${s.lossMg} mg hilang`},
    {label:'IPC dengan temuan model',value:s.ipcNonconforming+' dari '+s.ipc+' unit IPC'},
    ...(s.ipcNonconforming?[{label:'Telaah IPC',value:'Sampel yang memiliki temuan tetap dihitung dalam alokasi IPC. Periksa alasan pada tiap unit.'}]:[]),
    ...s.ipcUnits.map(unit=>({label:unit.id.split('/').at(-1)??unit.id,value:unit.netMg+' mg isi bersih · '+unit.grossMg+' mg utuh · '+unit.tareMg+' mg tara · '+(unit.reason||'Tanpa temuan pada pemeriksaan model')})));
   if(run.investigation.trim())result.push({label:'Investigasi tercatat',value:run.investigation});
   if(run.phase==='collected'){
    const source=allocationSources(state).find(item=>item.id===run.testSample);
    const eligibleAtCollection=source?.count??0;
    result.push({label:'IPC memenuhi syarat saat penampungan',value:eligibleAtCollection+' unit'},
     {label:'IPC tersisa untuk dialokasikan',value:(eligibleAtCollection-(source?.used??0))+' unit'});
   }
  }
  physical=operationActions[0];
  if(ready.phase==='standalone'&&(indexFinished&&machine==='aft'||run?.phase==='collected'&&machine==='sa'&&!nextCapsule)){
   add('restart','Ulangi dengan lot latihan baru',()=>void chooseStandalone(true));
   try{for(const attempt of readOperationHistory(machine,ready.mode))history.push({label:attempt.id,value:attempt.events.length+' tindakan tersimpan'});}
   catch(e){history.push({label:'Penyimpanan lokal',value:e instanceof Error?e.message:'Riwayat tidak dapat dibaca.'});}
  }
  add('cutaway',cut?'Tampilan utuh':'Potongan virtual',()=>setCut(!cut));
 }
 function close(){setDemo(false);useRd.getState().open(null);}
 const [gazePage,setGazePage]=useState(0);
 const nextSource=()=>{const index=sources.findIndex(m=>m.id===(plan.source||sources[0]?.id));patch({source:sources[(index+1)%sources.length]?.id||''});};
 const preset=()=>patch({issued:'SHELL-'+crypto.randomUUID().slice(0,6),excipient:'EX-GAZE'});
 const settings:[string,()=>void][][]=[
 [['Pilih sumber',nextSource],['Formula',()=>patch({formula:plan.formula==='premix'?'granule':'premix',source:''})],['Tandai lot',preset],['Tujuan',()=>enterNote('Tujuan percobaan kapsul',plan.note,note=>patch({note}))]],
 [['Ukuran '+plan.size,()=>patch({size:(['00','0','1','2'] as Size[])[(['00','0','1','2'].indexOf(plan.size)+1)%4]})],['Ring '+plan.tool,()=>patch({tool:(['00','0','1','2'] as Size[])[(['00','0','1','2'].indexOf(plan.tool)+1)%4]})],['Timbang +100',()=>patch({weighedMg:(plan.weighedMg+100)%6100})]],
 [['Timbang +1000',()=>patch({weighedMg:(plan.weighedMg+1000)%6100})],['Identitas',()=>patch({verified:!plan.verified})],['Bersih',()=>patch({clean:!plan.clean})]]
 ];
 const spatialMenu:[string,()=>void][]=[
 ...(machine==='aft'&&mode!=='Explorer'?(state?[['Identitas',()=>identify(!indexIdentity)],['Pelindung',()=>guard(!indexGuard)],['Observasi',()=>enterNote('Pengamatan indeks Anda',indexNote,observe)],[indexLabel,()=>void indexAction()]]:[['Buka lot',onSource]]) as [string,()=>void][]:[]),
 ['Komponen',()=>setPart(choices[machine][(choices[machine].indexOf(part)+1)%choices[machine].length])],['Cutaway',()=>setCut(!cut)],['Gerakan',()=>setDemo(!demo)],['Mode',()=>onMode(modes[(modes.indexOf(mode)+1)%4])],
 ...(!active&&machine==='sa'&&mode!=='Explorer'?(state?[['Set '+(gazePage+1),()=>setGazePage((gazePage+1)%3)],...settings[gazePage],['Siapkan',operate]]:[['Buka lot',onSource]]) as [string,()=>void][]:[]),...(machine==='sa'&&step&&mode!=='Explorer'?[[step[1],operate]] as [string,()=>void][]:[]),...(active&&machine==='sa'&&mode!=='Explorer'&&active.phase==='inspected'?[['Tulis investigasi',()=>enterNote('Temuan dan tindak lanjut Anda',note,setNote)],['Simpan investigasi',()=>void send({action:'investigate',run:active.id,note})]] as [string,()=>void][]:[]),
 ...(active&&machine==='sa'&&mode!=='Explorer'&&(active.phase==='prepared'&&active.plan.tool!==active.plan.size||active.phase==='oriented'&&active.plan.fault==='vakum')?[['Pilih tooling',()=>patch({tool:(['00','0','1','2'] as Size[])[(['00','0','1','2'].indexOf(plan.tool)+1)%4]})],['Kondisi '+correction,()=>setCorrection(faults[(faults.indexOf(correction)+1)%faults.length])],['Alasan koreksi',()=>enterNote('Alasan koreksi Anda',note,setNote)],['Catat koreksi',()=>void send({action:'correct',run:active.id,tool:plan.tool,fault:correction,note})]] as [string,()=>void][]:[]),['Tutup',close]];
 const panelTitle=capsuleMachines[machine],worldNode='B04-'+machine;
 const sessionProps=selection?{machine:selection.machine,mode:selection.mode,title:panelTitle,worldNode,spatial,busy:busy||opening,
   message:msg,onBack:()=>leaveOperation(false),onRoom:()=>leaveOperation(true)}:undefined;
 return <>{(['sa','aft'] as const).map(id=><group key={id} position={[sites[id][0],0,sites[id][1]]} name={'B04-'+id}>
 <ProcessSound id={'capsule/'+id} read={()=>({running:inBay&&((show&&demo&&machine===id)||(id==='sa'&&motion.current>0)),paused,fault:inBay&&id==='aft'&&indexOpen?.phase==='hold'})}/>
 <Target id={'b04-'+id} label={brandedMachine(capsuleMachines[id])} canActivate={rdCanInput} onSelect={()=>selectObject(id)}><primitive object={models[id].root} onClick={(e:{stopPropagation:()=>void;object:import('three').Object3D})=>{e.stopPropagation();let o:import('three').Object3D|null=e.object;
 while(o&&!choices[id].includes(o.name as Part))o=o.parent;selectObject(id,(o?.name??'shell') as Part);}}/></Target>
 <CanvasSign text={id==='sa'?'Pengisi Kapsul Semiotomatis':'Pengisi Kapsul Otomatis'} sub={rdMachineBrand+' · '+(id==='sa'?(active?labels[active.phase]:'ring'):'8 stasiun')} position={[0,.61,id==='sa'?.409:.431]} width={.46} height={.083} bg="#22534f"/></group>)}
 <group position={[-25.8,0,-18.7]}><primitive object={models.bench}/><CanvasSign text="Preparasi dan IPC kapsul" sub="Cangkang · tooling · sampel" position={[0,1.28,-.27]} width={.86} height={.117}/></group>
 {inBay&&show&&!paused&&sessionProps&&selection?.phase==='choose'&&<OperationContext key={machine} {...sessionProps}
   sources={integratedChoices} unavailable={lockedLearningMode&&lockedLearningMode!==selection.mode?'Mode lot aktif mengikuti penugasan. Anda dapat menggunakan bahan latihan.':undefined}
   onStandalone={()=>void chooseStandalone()} onIntegrated={chooseIntegrated}/>}
 {inBay&&show&&!paused&&sessionProps&&ready&&<OperationHmi key={machine} {...sessionProps} context={ready.phase}
   lot={state?.study.lot??(ready.phase==='integrated'?ready.lot:ready.attempt.id)}
   status={state?status:'Sumber berubah'} step={operationStep} blocker={state?blocker:'Pilih ulang sumber lot sebelum melanjutkan.'} alarm={alarm}
   material={machine==='aft'?indexMaterial(indexing,indexPaused,result):capsuleMaterial(nextCapsule?undefined:run,result)}
   fields={fields} readings={displayReading} results={result} history={history} actions={operationActions} safety={safety} running={machine==='aft'&&indexRunning}/>}
 {inBay&&show&&!paused&&ready&&state&&physical&&operationStep?.id!=='result'&&<Target ui id={'b04-operation-'+machine+'-'+physical.id}
   label={physical.label} canActivate={()=>canOperate()&&!busy&&!writing.current} onSelect={physical.run}>
   <group position={[x,1.09,z+.51]}><mesh><boxGeometry args={[.26,.064,.015]}/><meshStandardMaterial color="#367d6a"/>
   </mesh><CanvasSign text={physical.label} position={[0,0,.01]} width={.245} height={.052}/></group>
 </Target>}
 {spatial&&show&&!selection&&<group position={[x,1.40,z+.54]}><CanvasSign text={brandedMachine(capsuleMachines[machine])} sub={msg||(!active&&mode!=='Explorer'?plan.size+' / '+plan.tool+' · '+plan.weighedMg+' mg · '+(plan.clean?'bersih':'cek alat'):descriptions[part])} width={1.1} height={.14}/>{spatialMenu.map(([name,act],i)=><Target key={name} id={'b04-gaze-'+i} label={name} onSelect={act}><group position={[(i%3-1)*.26,-.13-Math.floor(i/3)*.09,0]}><mesh><boxGeometry args={[.24,.075,.018]}/><meshBasicMaterial color="#155658"/></mesh><CanvasSign text={name} position={[0,0,.014]} width={.23} height={.068}/></group></Target>)}</group>}
 <Html wrapperClass="rd-host-overlay" onOcclude={()=>{}} style={{position:'absolute',inset:0,width:'100%',height:'100%',pointerEvents:'none'}}>
 {inBay&&!spatial&&!paused&&!selection&&(!panel||show)&&<div className="capsule-ui">{!show?<button className="capsule-entry" onClick={()=>enter('sa',undefined,true)}>Pengembangan kapsul</button>:<section role="dialog" aria-label="Meja pengembangan kapsul">
 <header><div><small>PILOT PLANT 04 · S08</small><h2>{brandedMachine(capsuleMachines[machine])}</h2></div><button aria-label="Tutup kapsul" onClick={close}>×</button></header>
 <div className="cap-grid"><label>Mesin kapsul<select value={machine} onChange={e=>enter(e.target.value as Machine,undefined,true)}><option value="sa">{brandedMachine(capsuleMachines.sa)}</option><option value="aft">{brandedMachine(capsuleMachines.aft)}</option></select></label>
 <label>Mode kapsul<select value={mode} onChange={e=>onMode(e.target.value as Mode)}>{modes.map(m=><option key={m}>{m}</option>)}</select></label></div>
 <div className="cap-actions"><button onClick={()=>setCut(!cut)}>{cut?'Tampilan utuh':'Cutaway'}</button><button onClick={()=>setDemo(!demo)}>{demo?'Jeda mekanisme':'Amati gerakan'}</button><button onClick={()=>enter(machine,part,true)}>Seluruh alat</button><button onClick={()=>{camera.position.set(-24.20,2.32,-16.58);camera.lookAt(-23.68,.94,-19.18);camera.updateMatrixWorld();close();}}>Lihat zona</button></div>
 <label>Fokus bagian<select value={part} onChange={e=>focus(e.target.value as Part)}>{choices[machine].map(p=><option key={p} value={p}>{descriptions[p].split(' · ')[0]}</option>)}</select></label>
 {mode!=='Assessment'&&<p>{descriptions[part]}</p>}
 {machine==='aft'?<>{mode!=='Assessment'&&<p>Delapan posisi indeks. Amati segmen cangkang, tamping, penutupan dan ejeksi. Siklus lokal memodelkan lintasan mekanik.</p>}{mode!=='Explorer'&&(state?<><p>{indexing?indexing.id+' · posisi '+indexing.position+'/8':'Lot sumber '+state.study.lot}</p><label><input type="checkbox" checked={indexIdentity} onChange={e=>identify(e.target.checked)}/> Identitas lot diperiksa</label><label><input type="checkbox" checked={indexGuard} onChange={e=>guard(e.target.checked)}/> Pelindung tertutup</label>{indexOpen?.phase==='hold'&&<label>Pengamatan indeks<input value={indexNote} onChange={e=>observe(e.target.value)}/></label>}<button onClick={()=>void indexAction()}>{indexLabel}</button>{indexFinished&&<p>{indexing.observation} · selesai</p>}</>:<button onClick={onSource}>Buka lot di meja partikel</button>)}</>:
 mode==='Explorer'?<p>Gerakkan mesin atau buka cutaway untuk mengikuti ring serta pasangan cap dan body. Pilih Training atau Practice untuk membuka trial.</p>:
 !state?<><button onClick={onSource}>Buka lot di meja partikel</button><label>Lanjutkan jurnal lokal dari berkas JSON<input type="file" accept=".json,application/json" onChange={async e=>{const f=e.target.files?.[0];if(f)try{if(f.size>2000000)throw Error('Berkas terlalu besar.');await importLog(JSON.parse(await f.text()));say('Jurnal lot dimuat.');}catch(err){say((err as Error).message);}}}/></label></>:
 <><p className="lot">{state.study.lot} · {state.study.route}</p>
 {mode==='Training'&&<p>{active?'Perhatikan kondisi cangkang dan bahan pada checkpoint berikutnya.':'Tentukan target isi bersih, cek volume terhadap densitas, lalu hitung pengisi yang harus ditimbang.'}</p>}
 {!active?<><div className="cap-grid"><label>Formula trial<select value={plan.formula} onChange={e=>patch({formula:e.target.value as Plan['formula'],source:''})}><option value="premix">Premiks langsung</option><option value="granule">Granul kering</option></select></label>
 <label>Wadah sumber<select value={plan.source||sources[0]?.id||''} onChange={e=>patch({source:e.target.value})}>{sources.map(m=><option value={m.id} key={m.id}>{m.id} · {m.condition} · {m.remaining} g</option>)}</select></label>
 {(['size','tool'] as const).map(k=><label key={k}>{k==='size'?'Ukuran cangkang':'Tooling ring'}<select value={plan[k]} onChange={e=>patch({[k]:e.target.value as Size})}>{['00','0','1','2'].map(s=><option key={s}>{s}</option>)}</select></label>)}
 {number('Cangkang masuk (unit)','count')}{number('Ekuivalen isi yang disiapkan','equivalents')}{number('Bahan lot sumber (mg/unit)','componentMg')}{number('Target isi bersih (mg/unit)','targetMg')}{number('Densitas trial (g/mL)','density',.01)}{number('Tara cangkang rerata (mg)','tareMg')}{number('Pengisi ditimbang (mg total)','weighedMg')}{number('Sampel IPC (unit)','ipc')}{number('Batas investigasi trial (%)','tolerance',.1)}
 <label>Kondisi percobaan<select value={plan.fault} onChange={e=>patch({fault:e.target.value as Plan['fault']})}>{faults.map(f=><option key={f}>{f}</option>)}</select></label></div>
 <p>Volume body {volumes[plan.size]} mL. Massa alikuot dihitung dari bahan lot sumber. Kadar API memerlukan data kadar tersendiri. {mode==='Training'?'Hitungan pengisi trial '+requiredExcipient(plan)+' mg.':''}</p>
 <div className="cap-grid"><label>Alikuot cangkang<input value={plan.issued} onChange={e=>patch({issued:e.target.value})}/></label><label>Lot pengisi<input value={plan.excipient} onChange={e=>patch({excipient:e.target.value})}/></label></div>
 <label>Tujuan trial<input value={plan.note} onChange={e=>patch({note:e.target.value})}/></label>
 <label><input type="checkbox" checked={plan.verified} onChange={e=>patch({verified:e.target.checked})}/> Identitas bahan dan cangkang diperiksa</label>
 <label><input type="checkbox" checked={plan.clean} onChange={e=>patch({clean:e.target.checked})}/> Alat bersih dan bebas sisa produk</label>
 <button disabled={busy} onClick={operate}>Timbang dan siapkan trial</button></>:
 <><h3>{labels[active.phase]}</h3><p>{active.id} · cangkang {active.plan.size} · ring {active.plan.tool} · {active.plan.count} unit · {active.plan.fault}</p>
 <button disabled={busy} onClick={operate}>{step![1]}</button>
 {active.phase==='inspected'&&<><label>Investigasi dan tindak lanjut<input value={note} onChange={e=>setNote(e.target.value)}/></label><button onClick={()=>void send({action:'investigate',run:active.id,note})}>Simpan investigasi</button></>}{['prepared','oriented','separated'].includes(active.phase)&&<details><summary>Koreksi trial</summary><label>Tooling setelah koreksi<select value={plan.tool} onChange={e=>patch({tool:e.target.value as Size})}>{(['00','0','1','2'] as const).map(n=><option key={n}>{n}</option>)}</select></label><label>Kondisi setelah koreksi<select value={correction} onChange={e=>setCorrection(e.target.value as Plan['fault'])}>{faults.map(f=><option key={f}>{f}</option>)}</select></label>
 <label>Alasan koreksi<input value={note} onChange={e=>setNote(e.target.value)}/></label><button onClick={()=>void send({action:'correct',run:active.id,note,tool:plan.tool,fault:correction})}>Catat koreksi</button></details>}</>}
 </>}
 <output aria-live="polite">{msg}</output>
 {state?.capsules.runs.slice().reverse().map(r=><RecordView key={r.id} r={r}/>)}<small>Simulasi lokal · skor resmi OFF</small></section>}</div>}</Html></>;
}
function RecordView({r}:{r:Run}){
 const s=summary(r);return <details open={r.phase==='collected'}><summary>{r.id} · {labels[r.phase]}</summary><p>{r.source} → {r.id} · {r.plan.issued} / {r.plan.excipient}</p>
 <p>Bahan sumber {r.sourceMg} mg + pengisi {r.excipientMg} mg = {s.feedMg} mg. Sisa tersedia {s.unusedMg} mg · tertahan {s.holdMg} mg · kehilangan {s.lossMg} mg.</p>
 {['inspected','collected'].includes(r.phase)&&<><p>Baik {s.good} · reject {s.reject} · IPC {s.ipc} (temuan {s.ipcNonconforming}) · cangkang masuk {s.incoming}.</p><p>Cangkang masuk {s.shellInMg} mg · baik {s.shellGoodMg} mg · reject {s.shellRejectMg} mg · IPC {s.shellIpcMg} mg.</p><p>Isi bersih baik {s.netGoodMg} mg · reject {s.netRejectMg} mg · IPC {s.netIpcMg} mg.</p>
 <table><caption>IPC simulasi (mg per unit)</caption><thead><tr><th>Unit</th><th>Cangkang</th><th>Isi</th><th>Utuh</th></tr></thead><tbody>{s.ipcUnits.map(u=><tr key={u.id}><td>{u.id.split('/').at(-1)}</td><td>{u.tareMg}</td><td>{u.netMg}</td><td>{u.grossMg}</td></tr>)}</tbody></table></>}
 {r.units.some(u=>u.reason)&&<p>Temuan · {[...new Set(r.units.filter(u=>u.reason).map(u=>u.reason))].join(' / ')}</p>}{r.phase==='collected'&&<button onClick={()=>{const url=URL.createObjectURL(new Blob([JSON.stringify({...s,notes:r.notes,units:r.units},null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=r.id.replaceAll('/','-')+'-IPC.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),8000);}}>Unduh catatan sampel</button>}{r.testSample&&<p>Sampel {r.testSample} · tersedia untuk pengujian lanjutan.</p>}{r.notes.map((n,i)=><p key={i}>{n}</p>)}</details>;
}

import {getPilotMode,usePilotStation} from '../particle-b02/pilotStations';
import {enterNote} from '../particle-b02/spatialNotes';
import {canRunTrial} from '../particle-b02/spatialNotes';
import type {IndexAction} from './experiment';
