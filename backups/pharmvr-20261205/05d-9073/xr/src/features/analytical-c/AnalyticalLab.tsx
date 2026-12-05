import {entryPanel,requestLearningEntry,useEntryActivity} from '../rd-universal-entry/route';
import {analyticalMachineNames, brandedMachine} from '../rd-machine-branding/labels';
import {useEffect,useLayoutEffect,useRef,useState} from 'react';
import {useXR} from '@react-three/xr';
import {useAppStore} from '../../stores/useAppStore';
import {useRd,rdCanInput} from '../rd-complex-r01/store';
import {SpatialNotebook} from '../particle-b02/SpatialNotebook';
import {getPilotMode,usePilotMode,setPilotMode} from '../particle-b02/pilotStations';
import {useLobbyDialogFocus} from '../../components/lobby/prototype/LobbyControlHelp';
import {consoleTools,electronic,operatingReadout,transitionGate,type GateAction,type InstrumentAudit} from './instrumentCycle';
import {machineSoundClick} from '../polish-r02/useMachineSound';
import {InstrumentModel,LabTerminal} from './InstrumentModel';
import {LabControls,LabShortcut,read,button,type Control,type TestingPanelConfig} from './LabControls';
import {instruments,stationIds,zones,type LabZone} from './instruments';
import {METHODS,exampleRaw,type Raw,type StationId} from './methods';
import {readSources,readLedger,emptyLedger,mutate,observedFor,compatible,recommendedQuantity,pendingMode,coverage,LEDGER_KEY,type Source,type Action,type Test} from './ledger';
import type {Mode} from '../tablet-b03/trial';
import {useRequiredSceneDevices} from '../../components/scene-ui/SceneDeviceControls';
import {learningPanel} from '../rd-tablet-entry/PressEntry';
import {analyticalTeaching,clearTestingDraft,readTestingDraft,reissuePracticeSample,testingLedger,testingSources,testingStoreLabel,writeTesting,writeTestingDraft,
 type GuideText,type InstrumentTeaching,type TestingContext,type TestingEntry,type TestingMode,type TestingSession} from './testingContext';
import {powderTeaching} from './powderTeaching04d';
import {physicalTeaching} from './physicalTeaching04d';
import {MeasurementDemo} from '../measurement-05d/MeasurementDemo';
import {liveTest,recordedReception,recordedTest} from '../measurement-05d/measurementRecord';
type View='map'|'intake'|'station'|'review';
type Choice={id:string;name:string};
const options=(a:string[])=>a.map(id=>({id,name:id}));
const field=(label:string,value:string,change:(v:string)=>void,hint='',id?:string):Control=>({type:'text',label,value,change,hint,id});
const select=(label:string,value:string,choices:Choice[],change:(v:string)=>void,id?:string):Control=>({type:'select',label,value,choices,change,id});
const disp=(v:unknown)=>v==null?'—':String(v);
const srcTitle=(s:Source)=>s.id+' · '+s.condition;
const stageNames=['Komponen','Sampel dan kontrol','Observasi','Hasil'];
function facts(s:Source){return [read('Wadah / lot induk',s.id+' / '+s.parent),read('Kondisi dan jumlah',s.condition+' · '+disp(s.massMg)+' mg · '+disp(s.units)+' unit'),read('Lot akar trial',s.originLot),read('Tujuan / versi asal',s.purpose+' · '+s.modelVersion),read('Asal data',s.provenance==='stability-local'?'Sampel stabilitas R&D · '+s.formulaKey+' · '+s.sourceMode:s.provenance==='pilot-local'?'Alokasi lokal dari jurnal Pilot 04':'Dataset sintetis · '+s.datasetId)];}
const journey=(zone:LabZone)=>window.dispatchEvent(new CustomEvent('pharmvr:c-zone',{detail:zone}));
type ChoiceSession={entry:TestingEntry;mode:TestingMode};
const roomNames={intake:'Penerimaan sampel',lims:'LIMS · Telaah data'} as const;
const titleFor=(entry:TestingEntry)=>entry==='intake'||entry==='lims'?roomNames[entry]:analyticalMachineNames[entry];
const nodeFor=(entry:TestingEntry)=>entry==='intake'||entry==='lims'?'C.terminal.'+roomNames[entry]:'C.instrument.'+entry;
const teaching:Partial<Record<StationId,InstrumentTeaching>>={...analyticalTeaching,...powderTeaching,...physicalTeaching};
const flowGuide=(where:string,how:string,why:string,outcome:string):GuideText=>({where,how,why,outcome});
const wizardStep=(id:string,title:string,g:GuideText)=>({...g,id,title});
const modeLabel={Training:'Belajar Terpandu',Practice:'Latihan Mandiri'};
function TestingChoice({choice,spatial,error,onChoose,back,close}:{choice:ChoiceSession;spatial:boolean;error:string;onChoose:(c:TestingContext)=>void;back:()=>void;close:()=>void}){
 const panel=useRef<HTMLElement>(null),devices=useRequiredSceneDevices(),title=titleFor(choice.entry);
 const [demonstrating,showDemo]=useState(false);
 const canDemonstrate=()=>choice.mode==='Training'&&getPilotMode()!=='Assessment'&&rdCanInput()&&
  useRd.getState().panel==='analytical-lab'&&!useRd.getState().paused&&!useRd.getState().hudOpen;
 if(demonstrating&&canDemonstrate())return <MeasurementDemo station={choice.entry} spatial={spatial}
  allowed={canDemonstrate} back={()=>showDemo(false)} room={close}/>;
 const text='Gunakan sampel latihan yang disiapkan sistem, atau pilih sampel yang telah dialokasikan dari lot pengembangan.';
 const focus=choice.entry==='hplc'||choice.entry==='uv'?' Instrumen analitik ini memakai dataset latihan. Sumber proses hanya dapat dipilih jika kontrak metode menyediakan alokasi yang sesuai.':'';
 return learningPanel({step:'testing-context',title:modeLabel[choice.mode],text:(error?error+' ':'')+text+focus,
  actions:[...(choice.mode==='Training'?[{id:'mechanism',label:choice.entry==='intake'||choice.entry==='lims'?'Demonstrasi alur kerja':'Demonstrasi pengukuran',
    description:'Amati tahap, kondisi sampel dan asal hasil.',run:()=>{if(canDemonstrate())showDemo(true);}}]:[]),
   {id:'standalone',label:'Langsung belajar menggunakan alat',description:'Latihan Satu Alat · sampel sintetis dan catatan perangkat terpisah.',run:()=>onChoose('standalone')},
   {id:'integrated',label:'Gunakan sampel proses sebelumnya',description:'Proses Terintegrasi · identitas lot dan alikuot tetap tertelusur.',run:()=>onChoose('integrated')},
   {id:'back',label:'Kembali ke alat',run:back},{id:'room',label:'Kembali ke ruangan',run:close}],
  spatial,devices,panel,back,close,id:'testing-context-'+choice.entry,tool:title,worldNode:nodeFor(choice.entry),brandLine:'PharmVR · '+title});
}
export default function AnalyticalLab(){
 const area=useRd(s=>s.area),panel=useRd(s=>s.panel),paused=useRd(s=>s.paused||s.hudOpen);
 const nativeXR=useXR().isPresenting,cardboard=useAppStore(s=>s.platform==='cardboard'),spatial=nativeXR||cardboard;
 const selectedMode=usePilotMode(),active=panel==='analytical-lab';
 const [view,setView]=useState<View>('map'),[station,setStation]=useState<StationId>('flow'),[part,setPart]=useState(0);
 const [demo,setDemo]=useState<number|null>(null),[elapsed,setElapsed]=useState(0);
 const [watch,observeMachine]=useState(false);
 const [guard,setGuard]=useState(false),[alarm,setAlarm]=useState(false),[reason,setReason]=useState('');
 const [acknowledged,acknowledge]=useState(false),[setupDone,setSetupDone]=useState<string[]>([]);
 const [trace,setTrace]=useState<InstrumentAudit['actions']>([]);
 const resetConsole=()=>{observeMachine(false);setGuard(false);setAlarm(false);acknowledge(false);setReason('');setTrace([]);setSetupDone([]);};
 const [stage,setStage]=useState(0),[running,run]=useState(false),[cut,cutaway]=useState(false),[progress,advance]=useState(0);
 const [raw,writeRaw]=useState<Raw>({}),[quantity,setQuantity]=useState(''),[interpret,writeInterpret]=useState(''),[comment,writeComment]=useState('');
 const [ticket,setTicket]=useState(''),[reviewId,setReviewId]=useState(''),[compareId,setCompareId]=useState('');
 const [sources,setSources]=useState<Source[]>([]),[book,setBook]=useState(emptyLedger);
 const [choice,setChoice]=useState<ChoiceSession|null>(null),[session,setSession]=useState<TestingSession|null>(null);
 const pinned=pendingMode(book),mode=session?.mode??pinned??selectedMode,previousMode=useRef(mode);
 const [sourceId,pickSource]=useState(''),[sampleId,pickSample]=useState(''),[seen,setSeen]=useState<Raw>({});
 const [error,feedback]=useState(''),[busy,setBusy]=useState(false),lock=useRef(false);
 const [readings,showReadings]=useState(false),[zone,chooseZone]=useState<LabZone>('intake');
 const instruction=teaching[station];
 const needsBalanceTare=Boolean(session&&station==='balance'&&progress===1&&!setupDone.includes('balance-tare'));
 const ref=instruments[station],method=METHODS[station],source=sources.find(s=>s.id===sourceId);
 const samples=book.samples.filter(s=>s.station===station),sample=samples.find(s=>s.id===sampleId);
 const test=book.tests.find(t=>t.id===ticket),selectedTest=book.tests.find(t=>t.id===reviewId);
 function refresh(using=session){try{setSources(using?testingSources(using):readSources());setBook(using?testingLedger(using):readLedger());}catch(e){feedback(String((e as Error).message));}}
 useLayoutEffect(()=>{refresh();const storage=(e:StorageEvent)=>{if(e.key===LEDGER_KEY||e.key?.includes('pharmvr'))refresh();};window.addEventListener('storage',storage);return()=>window.removeEventListener('storage',storage);},[session]);
 useLayoutEffect(()=>{
  if(!session&&!choice&&(area==='testing'||active)&&pinned&&selectedMode!==pinned)setPilotMode(pinned);
  if(previousMode.current===mode)return;
  previousMode.current=mode;if(session||choice)return;
  resetConsole();writeRaw({});setSeen({});setQuantity('');writeInterpret('');showReadings(false);setDemo(null);advance(0);run(false);setElapsed(0);feedback('');
 },[area,active,selectedMode,pinned,mode,session,choice]);
 useEffect(()=>{if(!active||paused){run(false);setDemo(null);}},[active,paused]);
 useEffect(()=>{if(demo===null||paused||!active||mode!=='Training')return;setPart(demo);feedback('Vira · '+ref.parts[demo].function);const id=window.setTimeout(()=>setDemo(demo<2?demo+1:null),2000);return()=>clearTimeout(id);},[demo,paused,active,mode,ref]);
 useEffect(()=>{if(!running||paused)return;const id=window.setInterval(()=>setElapsed(t=>t+1),1000);return()=>clearInterval(id);},[running,paused]);
 useLobbyDialogFocus(active&&!spatial&&!session&&!choice,'[data-c-workbook]');
 function close(){setChoice(null);setSession(null);useRd.getState().open(null);run(false);}
 function backToEntry(){
  const entry=session?.entry??choice?.entry;
  if(!entry)return close();
  setChoice(null);setSession(null);run(false);useRd.getState().open(entryPanel(entry));
 }
 function openChoice(entry:TestingEntry,requested:TestingMode){
  if(!rdCanInput()||paused||busy||running||getPilotMode()==='Assessment')return false;
  resetConsole();feedback('');setSession(null);setChoice({entry,mode:requested});
  useRd.getState().open('analytical-lab');return useRd.getState().panel==='analytical-lab';
 }
 function chooseContext(context:TestingContext){
  if(!choice||!active||lock.current||paused||!rdCanInput()||getPilotMode()==='Assessment')return;
  try {
   if(context==='integrated'){
    const locked=pendingMode(readLedger());
    if(locked&&locked!==choice.mode){feedback('Jurnal proses masih menjalankan pengujian mode '+locked+'. Selesaikan percobaan itu atau gunakan Latihan Satu Alat.');return;}
   }
   const scope={...choice,context},next=testingLedger(scope),available=testingSources(scope);
   setSession(scope);setChoice(null);setSources(available);setBook(next);feedback('');
   const entry=scope.entry,id=entry==='intake'||entry==='lims'?'balance':entry;
   setStation(id);setPart(0);setStage(1);setView(entry==='intake'?'intake':entry==='lims'?'review':'station');
   pickSource('');setSeen({});pickSample('');setTicket('');showReadings(false);writeComment('');setReviewId('');setCompareId('');
   resetConsole();run(false);advance(0);setElapsed(0);setQuantity('');writeRaw({});writeInterpret('');
   if(context==='integrated')setPilotMode(choice.mode);
   if(entry!=='intake'&&entry!=='lims'){
    const recent=next.tests.find(t=>t.station===id&&t.status==='digunakan');
    if(recent)selectSample(recent.sampleId,next,id,scope);
   }
  }catch(e){feedback(String((e as Error).message));}
 }
 function open(v:View){if(!rdCanInput()||paused)return;feedback('');refresh();setView(v);useRd.getState().open('analytical-lab');}
 function relocate(z:LabZone){useRd.getState().open(null);journey(z);chooseZone(z);}
 function inspect(id:StationId,component=0,go=false){if(!rdCanInput()||paused)return;
  if(go)relocate(instruments[id].zone);setStation(id);setPart(component);
  if(id!==station||!active||view!=='station'){resetConsole();setStage(0);advance(0);run(false);setElapsed(0);setDemo(null);cutaway(false);setQuantity('');writeRaw({});writeInterpret('');setTicket('');pickSample('');showReadings(false);}
  open('station');
 }
 function reception(id=station){setStation(id);setSeen({});pickSource('');if(session){setView('intake');feedback('');return;}relocate('intake');open('intake');}
 function sourceChange(id:string){pickSource(id);setSeen({});feedback('');}
 async function commit(action:Action){
  if(lock.current||paused||!rdCanInput())return;
  if(mode==='Explorer'){feedback('Pilih Training, Practice, atau Assessment untuk mencatat percobaan.');return;}
  lock.current=true;setBusy(true);feedback('');
  try{const updated=await (session?writeTesting(session,action):mutate(action));setBook(updated);setSources(session?testingSources(session):readSources());return updated;}
  catch(e){feedback((e as Error).message);}finally{lock.current=false;setBusy(false);}
 }
 function selectSample(id:string,from=book,instrument=station,scope=session){
  resetConsole();pickSample(id);setPart(0);showReadings(false);writeRaw({});writeInterpret('');advance(0);run(false);
  const activeTest=from.tests.find(t=>t.sampleId===id&&t.station===instrument&&t.status==='digunakan');
  setTicket(activeTest?.id||'');
  const prior=activeTest?.instrumentGate;
  const draft=scope&&activeTest?readTestingDraft(scope,activeTest.id):undefined;
  setElapsed(Math.max(prior?.trace.elapsedSeconds??0,draft?.elapsed??0));
  if(prior){setAlarm(prior.alarm);setGuard(prior.open);setTrace(prior.trace.actions);}
  if(draft){advance(draft.progress);setPart(Math.min(draft.progress,2));setSetupDone(draft.setup);writeRaw(draft.raw);writeInterpret(draft.interpretation);setStage(draft.stage);}
  else if(scope)setStage(1);
  const s=from.samples.find(r=>r.id===id);
  setQuantity((scope?scope.mode==='Training':mode!=='Assessment')&&s?.source.provenance==='synthetic-analytical'?String(recommendedQuantity(instrument,exampleRaw(instrument,s.source.form,s.source.datasetId),s.source.form)):'');
 }
 useEffect(()=>{
  if(!session||view!=='station'||test?.status!=='digunakan'||!active||stage!==1&&stage!==2)return;
  try{writeTestingDraft(session,test.id,{stage,progress,setup:setupDone,elapsed,raw,interpretation:interpret});}
  catch{feedback('Catatan kerja sementara tidak dapat disimpan di tab ini. Alikuot tetap tercatat.');}
 },[session,view,test?.id,test?.status,active,stage,progress,setupDone,elapsed,raw,interpret]);
 async function operateGuard(kind:GateAction){
  if(!electronic(station)||busy)return;
  const tool=consoleTools[station],note=kind==='trip'?tool.failure:kind==='close'?tool.ready:reason.trim();
  if(!note)return;
  if(mode!=='Explorer'&&!test){feedback('Keluarkan alikuot terlebih dahulu.');return;}
  if(kind==='trip'){run(false);acknowledge(false);}
  let next;
  if(test&&mode!=='Explorer'){
   const saved=await commit({type:'instrument',testId:test.id,station,mode,kind,seconds:elapsed,note});
   next=saved?.tests.find(t=>t.id===test.id)?.instrumentGate;if(!next)return;
  }else{next=transitionGate({open:guard,alarm,trace:{version:1,elapsedSeconds:elapsed,actions:trace}},kind,elapsed,note);}
  setGuard(next.open);setAlarm(next.alarm);setTrace(next.trace.actions);if(kind==='correct'){setReason('');acknowledge(false);}
  feedback(kind==='trip'?tool.failure:kind==='close'?'Posisi dikembalikan. Catat koreksi dan periksa interlock.':'Koreksi tercatat. Periksa kesiapan sebelum melanjutkan.');
 }
 function mechanism(i:number){
  if(session&&(lock.current||!active||view!=='station'||stage!==1||test?.status!=='digunakan'))return;
  if(session&&instruction?.setup?.some(item=>!setupDone.includes(item.id))){feedback('Selesaikan pemeriksaan persiapan yang aktif.');return;}
  if(needsBalanceTare){
   if(i===2){tareBalance();return;}
   feedback('Tetapkan tara dari terminal neraca sebelum menempatkan unit.');return;
  }
  if(electronic(station)&&alarm){feedback('Interlock aktif. Periksa alat dan selesaikan koreksi.');return;}
  setPart(i);if(mode!=='Explorer'&&!test){feedback('Keluarkan alikuot yang telah diterima untuk memulai pengukuran.');return;}
  if(i===2&&station==='dissolution'&&(!['paddle','basket'].includes(raw.apparatus||'')||!(Number(raw.rpm)>0)||!(Number(raw.temp)>0)||!(Number(raw.volume)>Number(raw.aliquot))||!(Number(raw.aliquot)>0)||!raw.medium?.trim())){feedback('Periksa pengaduk, media, volume, suhu, kecepatan dan alikuot pada metode.');return;}
  if(session&&i===2&&station==='uv'&&!(Number(raw.wavelength)>0)){feedback('Pilih panjang gelombang pada lembar metode sebelum akuisisi.');return;}
  if(i!==progress){feedback(i<progress?'Langkah sudah dicatat pada siklus ini.':'Urutan belum sesuai. Periksa posisi sampel dan pengaman.');return;}
  advance(i+1);if(session&&mode==='Training')setPart(Math.min(i+1,2));
  feedback(mode==='Training'?ref.parts[i].function:'Kontrol dioperasikan · '+ref.parts[i].label);
  if(electronic(station))machineSoundClick(station==='uv'?'uvvis':station);
  if(i===2){run(!session||station!=='balance'&&instruction?.mount!=='manual');showReadings(false);}
 }
 function tareBalance(){
  if(!needsBalanceTare||lock.current)return;
  setSetupDone(done=>[...done,'balance-tare']);setPart(1);feedback('Tara wadah dicatat sebagai acuan massa netto.');
 }
 function guide(){if(mode==='Assessment')return 'Periksa keselamatan dan dokumen metode. Masukkan pengamatan serta interpretasi Anda sendiri.';if(mode==='Training')return 'Vira · '+(progress<3?ref.parts[progress].action+'. '+ref.parts[progress].function:ref.observe);if(mode==='Practice')return 'Amati respons instrumen. Jika urutan terhenti, periksa sampel dan pengaman sebelum melanjutkan.';return method.principle;}
 const closeBook=()=>{close();};
 const list:Control[]=[];
 const setMode=(v:string)=>{if(!pinned&&!lock.current)setPilotMode(v as Mode);};
 const title=view==='intake'?'Penerimaan sampel':view==='review'?'Telaah data dan LIMS':view==='map'?'Ruang 05 · Buku kerja':brandedMachine(analyticalMachineNames[station]);
 const modeControl=pinned?read('Mode percobaan terkunci',pinned+' · Selesaikan pengujian aktif sebelum mengganti mode.'):select('Mode pembelajaran',mode,options(['Explorer','Training','Practice','Assessment']),setMode);
 function resultFields(t:Test){const out:Control[]=[];if(!t.result)return out;if(t.instrument)out.push(read('Operasi instrumen',t.instrument.elapsedSeconds+' s · '+(t.instrument.actions.map(a=>a.note).join(' / ')||'Tanpa interlock tercatat')));out.push(read('Metode dan sumber',t.methodVersion+' · '+(t.datasetId||t.sourceId)),read('Hasil perhitungan',t.result.values.map(v=>v.label+'  '+Number(v.value.toFixed(4))+' '+v.unit).join('\n')),read('Dasar perhitungan',t.result.basis));if(t.result.series?.length)out.push({type:'curve',label:t.station==='dissolution'?'Pelepasan (%) menurut waktu (menit)':'Respons menurut konsentrasi standar (µg/mL)',result:t.result});out.push(read('Interpretasi tersimpan',t.interpretation||'—'));return out;}
 let testingPanel:TestingPanelConfig|undefined;
 let displayedTitle=title;
 if(session){
  const entry:TestingEntry=view==='intake'?'intake':view==='review'?'lims':station;
  const authority=testingStoreLabel(session);
  const guided=session.mode==='Training';
  const add=(id:string,label:string,run:()=>void,disabled=false,emphasis=false)=>list.push(button(label,run,disabled,emphasis,id));
  const setRaw=(key:string,value:string)=>writeRaw(values=>({...values,[key]:value}));
  const goReview=(id='')=>{run(false);setReviewId(id);setCompareId('');writeComment('');setView('review');feedback('');};
  const goInstrument=()=>{setView('station');setStage(1);feedback('');};
  const configure=(step:TestingPanelConfig['step'],status:string,primary?:string,blocker?:string|null)=>{
   testingPanel={entry,worldNode:nodeFor(entry),mode:session.mode,context:session.context,
    kind:entry==='intake'||entry==='lims'?'terminal':entry==='balance'?'electronic':instruction?.mount??'manual',
    step,status,primary,blocker,sourceAuthority:testingStoreLabel(session),back:backToEntry,
    help:'Periksa identitas alikuot, persiapan alat dan dokumen metode. Gunakan hasil pengamatan Anda sendiri.'};
  };
  displayedTitle=titleFor(entry);
  const identity=(s:Source)=>read('Identitas dan asal',s.id+' · '+s.originLot+' · '+s.modelVersion);
  const storage=read('Penyimpanan',testingStoreLabel(session));
  if(view==='intake'){
   const candidates=sources.filter(s=>compatible(s,station)&&(!s.sourceMode||s.sourceMode===mode));
   const already=source&&book.samples.some(s=>s.id===source.id);
   const matching=samples.find(s=>s.id===sourceId);
   const interchangeable=stationIds.filter(id=>sources.some(s=>compatible(s,id)&&(!s.sourceMode||s.sourceMode===mode)));
   const methodChoices=(session.entry==='intake'||session.entry==='lims'?interchangeable:[station]).map(id=>({id,name:instruments[id].label}));
   configure(
    matching?wizardStep('received','Teruskan ke instrumen',flowGuide('Panel penerimaan.','Pilih Ke instrumen untuk membuka alikuot yang sudah diterima.','Alikuot diteruskan dengan identitas dan versi metode yang sama.','Operator dapat mengeluarkan jumlah yang dibutuhkan.')):
    !source?wizardStep('select-source','Pilih alikuot yang dialokasikan',flowGuide('Daftar wadah penerimaan.','Pilih metode dan wadah yang dituju.','Asal bahan serta tujuan perlu cocok sebelum pengujian.','Identitas dan versi metode wadah dapat dibandingkan.')):
    !seen.id?wizardStep('scan','Pindai label wadah',flowGuide('Label alikuot di terminal.','Pindai label dan bandingkan dengan alokasi yang dipilih.','Pemindaian mengaitkan wadah fisik simulasi ke rekaman sumber.','Data label terbuka untuk diverifikasi sebelum penerimaan.')):
    wizardStep('receive','Verifikasi identitas dan terima',flowGuide('Formulir label.','Cocokkan identitas, kondisi, jumlah, dan versi metode. Koreksi pembacaan jika diperlukan.','Wadah yang berbeda identitas harus ditahan.','Jurnal mencatat penerimaan atau penahanan tanpa mengubah asal lot.')),
    matching?'Alikuot diterima':source?'Verifikasi label':'Pilih sumber',matching?'instrument':source?seen.id?'receive':'scan':undefined,
    !candidates.length?'Belum ada alokasi yang memenuhi metode ini. Pilih konteks latihan untuk sampel yang disiapkan.':null
   );
   if(methodChoices.length&&session.entry!==station)list.push(select('Metode yang dituju',station,[{id:'',name:'Pilih metode'},...methodChoices],v=>{
    if(stationIds.includes(v as StationId)){setStation(v as StationId);sourceChange('');pickSample('');setTicket('');}
   },'method'));
   list.push(select('Wadah dialokasikan',sourceId,[{id:'',name:'Pilih alikuot'},...candidates.map(s=>({id:s.id,name:srcTitle(s)}))],sourceChange,'source'));
   if(source){
    list.push(identity(source),read('Metode penerimaan',method.version),read('Kondisi alokasi',source.condition+' · '+disp(source.massMg)+' mg · '+disp(source.units)+' unit'));
    if(!already){
     add('scan','Pindai label wadah',()=>{
      const o=observedFor(source,station);setSeen(Object.fromEntries(Object.entries(o).map(([k,v])=>[k,v==null?'':String(v)])));
      feedback('Label terbaca. Bandingkan dengan identitas alokasi sebelum menerima.');
     });
     if(seen.id||!guided){
      const labels=[['id','ID pada wadah'],['parent','Lot induk pada wadah'],['originLot','Lot asal trial'],['condition','Kondisi teramati'],
       ...(source.massMg===null?[]:[['massMg','Massa label (mg)']]),...(source.units===null?[]:[['units','Jumlah label (unit)']]),['purpose','Tujuan pada label'],['methodVersion','Revisi metode pada permintaan']];
      for(const [key,label] of labels)list.push(field(label,seen[key]||'',v=>setSeen(p=>({...p,[key]:v})),'','observed-'+key));
      add('receive','Periksa dan terima',async()=>{
       const numeric=(key:string)=>seen[key]?.trim()?Number(seen[key]):null;
       const observed={id:seen.id||'',parent:seen.parent||'',originLot:seen.originLot||'',condition:seen.condition||'',purpose:seen.purpose||'',methodVersion:seen.methodVersion||'',massMg:numeric('massMg'),units:numeric('units')};
       const updated=await commit({type:'receive',sourceId:source.id,station,observed});
       if(!updated)return;
       const accepted=updated.samples.find(s=>s.source.id===source.id&&s.station===station);
       if(accepted){selectSample(accepted.id,updated);feedback('Diterima · '+accepted.id);}
       else feedback('DITAHAN · '+(updated.holds.at(-1)?.reason||'Periksa identitas.'));
      },busy,true);
     }
    }
    if(matching)add('instrument','Ke instrumen',()=>{selectSample(matching.id);goInstrument();},busy,true);
   }
   const hold=source&&book.holds.filter(row=>row.sourceId===source.id&&row.station===station).at(-1);
   if(hold)list.push(read('Penahanan tercatat untuk wadah ini',hold.sourceId+' · '+hold.reason));
   if(testingPanel)testingPanel.measurement={
    live:{station:'intake',sourceId:source?.id,sourceKind:source?.provenance,running:false,
     phase:matching?'received':hold?'held':seen.id?'scanned':source?'selected':'unselected',
     label:matching?'Wadah telah diterima untuk metode ini.':hold?'Ada catatan penahanan untuk wadah ini.':seen.id?'Label sudah dipindai. Verifikasi sebelum menerima.':source?'Wadah dialokasikan, menunggu verifikasi.':'Pilih wadah dan metode.',
     observations:source?[{label:'Lot asal',value:source.originLot},{label:'Metode',value:method.version}]:[]},
    record:recordedReception(book,source,station,authority,session.mode)};
   if(session.entry!=='intake')add('back-instrument','Kembali ke instrumen',goInstrument);
   list.push(storage);
  }else if(view==='review'){
   const tested=book.tests.filter(t=>t.result&&(!t.mode||t.mode===mode)),cov=coverage(book,mode);
   const labelTest=(t:Test)=>{const seq=book.tests.filter(v=>v.sampleId===t.sampleId&&v.station===t.station).findIndex(row=>row.id===t.id);
    return (seq>0?'Uji ulang '+seq:'Hasil awal')+' · '+t.id;};
   const reviewed=selectedTest&&tested.some(t=>t.id===selectedTest.id)?selectedTest:undefined;
   configure(reviewed?wizardStep('review','Telaah hasil dan asal sampel',flowGuide('Jurnal telaah hasil.','Bandingkan hasil yang tersedia dan catat alasan telaah.','Hasil awal dan uji ulang harus tetap dapat ditelusuri.','Catatan telaah mengikuti ID pengujian yang dipilih.')):
    wizardStep('select-result','Pilih rekaman hasil',flowGuide('Daftar pengujian pada terminal LIMS.','Pilih hasil dari konteks saat ini. Jika belum ada, terima sampel dan jalankan pengujian.','Telaah memerlukan hasil dengan sumber dan metode yang dapat diperiksa.','Identitas, observasi, dan status histori hasil tampil.')),
    reviewed?.reviewNote?'Ditinjau':reviewed?'Hasil siap ditelaah':'Pilih hasil',reviewed?.reviewNote?undefined:reviewed?'review':undefined);
   list.push(read('Ringkasan konteks',book.samples.length+' penerimaan · '+tested.length+' hasil · '+book.holds.length+' penahanan'),
    select('Pengujian',reviewId,[{id:'',name:'Pilih hasil'},...tested.map(t=>({id:t.id,name:instruments[t.station].label+' · '+labelTest(t)}))],v=>{setReviewId(v);setCompareId('');writeComment('');},'test-result'));
   if(reviewed){
    const t=reviewed,rec=book.samples.find(row=>row.id===t.sampleId);
    list.push(read('Jenis rekaman',labelTest(t)),read('Asal observasi',t.observationOrigin||'Belum tercatat'),read('Status',t.status));
    if(rec)list.push(identity(rec.source));
    list.push(...resultFields(t));
    const related=tested.filter(row=>row.id!==t.id&&row.station===t.station&&row.methodVersion===t.methodVersion&&row.sourceId===t.sourceId);
    if(related.length){
     list.push(select('Bandingkan percobaan dengan',compareId,[{id:'',name:'Pilih pembanding'},...related.map(v=>({id:v.id,name:labelTest(v)}))],setCompareId,'compare'));
     const before=related.find(v=>v.id===compareId);if(before?.result)list.push(read('Hasil pembanding',labelTest(before)+' · '+before.result.values.map(v=>Number(v.value.toFixed(3))+' '+v.unit).join(' / ')));
    }
    if(t.reviewNote)list.push(read('Catatan telaah',t.reviewNote));
    else{
     list.push(field('Catatan telaah lokal',comment,writeComment,'','review-note'));
     add('review','Tandai sudah ditinjau',async()=>{if(await commit({type:'review',testId:t.id,note:comment}))feedback('Telaah tersimpan sebagai catatan pada pengujian ini.');},busy||comment.trim().length<4,true);
    }
    if(rec&&(rec.remainingUnits??rec.remainingMg??0)>0)add('repeat','Siapkan uji ulang',()=>{setStation(t.station);selectSample(rec.id,book,t.station);goInstrument();},busy);
   }
   if(testingPanel)testingPanel.measurement={
    live:{station:'lims',sourceId:reviewed?.sourceId,testId:reviewed?.id,resultId:reviewed?.id,running:false,
     phase:reviewed?.reviewNote?'reviewed':reviewed?'recorded':'unselected',
     label:reviewed?.reviewNote?'Catatan telaah lokal tersimpan pada percobaan ini.':reviewed?'Rekaman pengujian terpilih siap diperiksa.':'Pilih ID hasil untuk melihat asal dan riwayatnya.',
     observations:reviewed?[{label:'Rekaman',value:labelTest(reviewed)},{label:'Metode',value:reviewed.methodVersion}]:[]},
    record:recordedTest(book,reviewed,authority)};
   if(!tested.length)add('receive-sample','Buka penerimaan sampel',()=>reception(),busy,true);
   list.push(read('Cakupan lokal',`S06: serbuk ${cov.s06ByForm.powder.length}/4, granul ${cov.s06ByForm.granule.length}/4. S09: ${cov.s09Methods.length} keluarga berbeda (${cov.s09Forms.join(', ')||'belum ada bentuk tercatat'}). S12: ${cov.s12Complete?'tablet, kapsul, dan granul tercatat':(cov.s12Forms.join(', ')||'belum ada bentuk tercatat')+' · tablet, kapsul, dan granul tetap diperlukan'}.`),storage);
  }else {
   const status=alarm?'Interlock aktif':stage===3?'Hasil tercatat':stage===2?'Observasi terbuka':running?'Berjalan':progress===3?'Siklus dapat dibaca':test?'Persiapan':'Pilih alikuot';
   const scope=instruction;
   const rawField=(key:string)=>{
    const item=method.fields.find(f=>f.key===key);
    if(item)list.push(field(item.label+(item.unit?' ('+item.unit+')':''),raw[item.key]||'',v=>setRaw(item.key,v),item.hint,key));
   };
   list.push(read('Metode',method.version),read('Tujuan',scope?.purpose??method.principle));
   if(stage!==3&&sample){
    list.push(identity(sample.source));
    if(test?.unitIds.length)list.push(read('Unit yang digunakan',test.unitIds.join(' · ')));
   }
   if(!sample||!test){
    configure(sample?wizardStep('issue','Keluarkan jumlah yang akan diuji',flowGuide('Alikuot yang telah diterima.','Bandingkan metode dan saldo, kemudian masukkan jumlah yang akan diuji.','Bagian yang diuji harus tercatat terpisah dari stok.','Identitas pengujian terbit sebelum alat dioperasikan.')):
     wizardStep('sample','Pilih alikuot pengujian',flowGuide('Panel alat dan terminal penerimaan.','Buka penerimaan jika belum ada alikuot yang sudah diterima.','Pengujian dilacak dari alokasi, penerimaan, lalu penggunaan.','Setelah menerima, pilih alikuot yang akan digunakan.')),
     status,sample?'issue':'receive-sample');
    list.push(select('Alikuot diterima',sampleId,[{id:'',name:'Pilih alikuot'},...samples.map(s=>({id:s.id,name:s.id+' · '+s.status}))],v=>selectSample(v),'sample'));
    add('receive-sample','Ke penerimaan sampel',()=>reception(),busy,!sample);
    if(sample){
     list.push(read('Saldo',disp(sample.remainingMg)+' mg · '+disp(sample.remainingUnits)+' unit'),
      field(sample.source.units!==null?'Jumlah yang dikeluarkan (unit)':'Massa yang dikeluarkan (mg)',quantity,setQuantity,'','quantity'));
     if(sample.source.datasetId){
      const ex=exampleRaw(station,sample.source.form,sample.source.datasetId);
      list.push(read('Jumlah pada dokumen latihan',recommendedQuantity(station,ex,sample.source.form)+(sample.source.units!==null?' unit':' mg')));
     }
     add('issue','Keluarkan untuk pengujian',async()=>{
      const updated=await commit({type:'use',sampleId:sample.id,station,quantity:Number(quantity),mode:session.mode});
      const opened=updated?.tests.find(t=>t.sampleId===sample.id&&t.station===station&&t.status==='digunakan');
      if(opened){setTicket(opened.id);setStage(1);feedback('Alikuot dikeluarkan · '+opened.id);}
     },busy||!quantity,true);
    }
   }else if(stage===1){
    const pendingSetup=scope?.setup?.find(item=>!setupDone.includes(item.id));
    const currentPart=ref.parts[progress];
    const target=sample.source.datasetId?exampleRaw(station,sample.source.form,sample.source.datasetId):null;
    const nextSetup=pendingSetup?'prepare-'+pendingSetup.id:undefined;
    const nextPart=currentPart?'part-'+progress:undefined;
    const primary=alarm?guard?'guard-close':!acknowledged?'ack':'correct':needsBalanceTare?'prepare-balance-tare':nextSetup??nextPart??'read';
    const blocked=alarm?(guard?'Tutup pelindung dan periksa kondisi alat.':'Akui alarm dan catat koreksi setelah posisi dipulihkan.'):null;
    const nextStep=alarm?wizardStep('alarm','Pulihkan interlock',flowGuide('Panel alarm dan pelindung instrumen.','Amankan pelindung, akui alarm, lalu catat tindakan koreksi.','Pengakuan alarm tidak menghapus kondisi penyebab.','Setelah koreksi tervalidasi, langkah yang tertahan dapat dilanjutkan.')):
     needsBalanceTare?wizardStep('prepare-balance-tare','Tetapkan tara wadah',flowGuide('Terminal neraca dengan wadah kosong di pan.','Gunakan Tara wadah sebelum memasukkan unit.','Tara menetapkan acuan massa netto setelah kontribusi wadah diperhitungkan.','Acuan massa netto siap untuk pembacaan unit.')):
     pendingSetup?wizardStep(nextSetup!,pendingSetup.label,pendingSetup):
     currentPart?wizardStep(nextPart!,currentPart.action,scope?.actions[progress]??flowGuide(currentPart.label,currentPart.action,currentPart.function,'Kontrol tercatat pada siklus aktif.')):
     wizardStep('read','Buka lembar observasi',scope?.read??flowGuide('Buku data alat.','Buka lembar dan catat hasil pengamatan.','Setiap hasil perlu ditautkan pada alikuot.','Lembar data aktif.'));
    configure(nextStep,status,primary,blocked);
    if(electronic(station)){
     const tool=consoleTools[station],live=operatingReadout(station,raw,elapsed,running,alarm);
     list.push(read('Monitor instrumen',`Target metode · ${live.target}\nBalikan model · ${live.actual}\n${live.channel}`),
      read(tool.guard,guard?tool.failure:tool.ready));
     add(guard?'guard-close':'guard-open',guard?tool.close:tool.open,()=>void operateGuard(guard?'close':'trip'),busy);
     if(alarm&&!acknowledged)add('ack','RESET · Akui alarm',()=>{acknowledge(true);feedback('Alarm diakui. Interlock tetap aktif sampai penyebab diperbaiki.');});
     if(alarm&&acknowledged&&!guard){
      list.push(field('Alasan koreksi instrumen',reason,setReason,'','correction-note'));
      add('correct','Konfirmasi koreksi',()=>void operateGuard('correct'),busy||!reason.trim(),true);
     }
    }
    if(!alarm){
     if(station==='dissolution'){
      const keys=['apparatus','medium','rpm','temp','volume','aliquot','replacement'] as const;
      list.push(select('Konfigurasi pengaduk',raw.apparatus||'',[{id:'',name:'Pilih sistem'},...options(['paddle','basket'])],v=>setRaw('apparatus',v),'apparatus'));
      for(const key of keys.slice(1,-1))rawField(key);
      list.push(select('Ganti volume media',raw.replacement||'tidak',options(['tidak','ya']),v=>setRaw('replacement',v),'replacement'));
      if(target){
       list.push(read('Dokumen metode latihan',keys.map(k=>target[k]).join(' · ')));
       if(guided)add('method-preset','Terapkan setelan lembar metode',()=>writeRaw(prev=>({...prev,...Object.fromEntries(keys.map(k=>[k,target[k]]))})));
      }
     }else{
      const prepFields:Partial<Record<StationId,string[]>>={uv:['wavelength'],disintegration:['medium','temperature'],lod:['tare','temperature','endpoint'],sieve:['openings'],density:['taps'],friability:['turns'],hplc:['standardId','samplePrep']};
      const keys=prepFields[station]??[];
      for(const key of keys)rawField(key);
      if(keys.length&&target)list.push(read('Dokumen metode latihan',keys.map(k=>method.fields.find(f=>f.key===k)?.label+': '+(target[k]??'—')).join('\n')));
     }
     if(needsBalanceTare)add('prepare-balance-tare','Tara wadah',tareBalance,busy,true);
     else if(pendingSetup){
      const prepared=guided?[pendingSetup]:scope!.setup!.filter(item=>!setupDone.includes(item.id));
      for(const item of prepared)add('prepare-'+item.id,item.label,()=>{
       if(item.id!==pendingSetup.id){feedback('Periksa urutan persiapan sebelum melanjutkan.');return;}
       setSetupDone(done=>[...done,item.id]);feedback(item.outcome);
      },busy,item.id===pendingSetup.id);
     }else if(currentPart){
      const indices=guided?[progress]:ref.parts.map((_,i)=>i);
      for(const i of indices)add('part-'+i,ref.parts[i].action,()=>mechanism(i),busy||i<progress,i===progress);
     }else{
      if(station!=='balance'&&scope?.mount==='electronic')add('stop',running?'STOP · Jeda gerak':'Lanjutkan gerak',()=>run(!running),busy);
      add('read','Baca instrumen',()=>{setStage(2);run(false);feedback('');},busy,true);
     }
    }
    if(scope?.limit)list.push(read('Batas pembacaan',scope.limit));
   }else if(stage===2){
    const target=sample.source.datasetId?exampleRaw(station,sample.source.form,sample.source.datasetId):null;
    configure(wizardStep('observations','Catat pengamatan dan interpretasi',scope?.read??flowGuide('Lembar observasi.','Catat pembacaan sesuai alikuot yang diuji.','Hasil memerlukan pengamatan yang dapat ditelusuri.','Hasil perhitungan dan catatan tersimpan.')),
     status,'finish',alarm?'Selesaikan interlock sebelum mencatat hasil.':null);
    list.push(read('Asal pembacaan',target?'Dataset latihan sintetis berversi · '+sample.source.datasetId:'Alikuot terintegrasi. Masukkan hanya observasi yang tersedia bersama identitasnya.'));
    if(target){
     add('show-acquisition',readings?'Tutup lembar akuisisi':'Lihat lembar akuisisi',()=>showReadings(!readings));
     if(readings){
      list.push(read('Observasi sumber',method.fields.map(f=>f.label+': '+(target[f.key]??'—')+' '+f.unit).join('\n')));
      if(guided)add('transfer','Transfer pembacaan instrumen',()=>writeRaw({...raw,...target}));
     }
    }
    for(const row of method.fields){
     if(!target&&station==='dissolution'&&['dose','concentrations'].includes(row.key))continue;
     rawField(row.key);
    }
    list.push(field('Interpretasi dan alasan',interpret,writeInterpret,'','interpretation'));
    add('finish','Catat hasil pengujian',async()=>{
     if(alarm||progress<3)return;
     const updated=await commit({type:'finish',testId:test.id,raw,interpretation:interpret,mode:session.mode,
      instrument:electronic(station)?{version:1,elapsedSeconds:elapsed,actions:trace}:undefined});
     if(updated){clearTestingDraft(session,test.id);setStage(3);feedback('Pengujian tercatat · '+test.id);}
    },busy||alarm||interpret.trim().length<4,true);
   }else{
    configure(wizardStep('result','Baca hasil dan periksa identitasnya',flowGuide('Bagian hasil pengujian.','Cocokkan hasil dengan metode, alikuot dan pengamatan. Buka LIMS untuk menelaahnya.','Temuan, catatan awal, dan uji ulang harus tetap terpisah.','LIMS dapat meninjau hasil dan histori tanpa mengubah hasil awal.')),status,'open-lims');
    list.push(...resultFields(test),identity(sample.source));
    add('open-lims','Ke LIMS',()=>goReview(test.id),busy,true);
    add('repeat','Siapkan uji ulang',()=>selectSample(sample.id),busy||(sample.remainingUnits??sample.remainingMg??0)<=0);
    if(session.context==='standalone')add('new-practice-sample','Siapkan wadah latihan baru',async()=>{
     if(lock.current)return;lock.current=true;setBusy(true);
     try {const issued=await reissuePracticeSample(session,sample.source.id);refresh();reception();pickSource(issued.id);}
     catch(e){feedback(String((e as Error).message));}finally{lock.current=false;setBusy(false);}
    },busy);
   }
   if(testingPanel)testingPanel.measurement={
    live:liveTest({station,stage,progress,running,alarm,setup:setupDone,raw,test,sample}),
    record:stage===3&&test?.mode===session.mode&&test.sampleId===sample?.id?recordedTest(book,test,authority):undefined};
   list.push(storage);
  }
 }
 if(!session&&view==='map'){
  list.push(modeControl,select('Zona kerja',zone,Object.entries(zones).map(([id,name])=>({id,name})),v=>chooseZone(v as LabZone)),button('Kunjungi zona',()=>relocate(zone)),button('Penerimaan sampel',()=>reception()),button('Telaah hasil',()=>{relocate('review');open('review');}));
  stationIds.forEach(id=>list.push(button(brandedMachine(analyticalMachineNames[id]),()=>inspect(id,0,true))));
 }
 if(!session&&view==='intake'){
  const candidates=sources.filter(s=>compatible(s,station)&&(!s.sourceMode||s.sourceMode===mode));
  list.push(modeControl,select('Metode yang dituju',station,stationIds.map(id=>({id,name:instruments[id].label})),v=>{setStation(v as StationId);sourceChange('');}),select('Wadah dialokasikan',sourceId,[{id:'',name:'Pilih alikuot'},...candidates.map(s=>({id:s.id,name:srcTitle(s)}))],sourceChange));
  if(source){
   list.push(...facts(source),read('Metode penerimaan',method.version));
   if(mode!=='Assessment')list.push(button('Pindai label wadah',()=>{const o=observedFor(source,station);setSeen(Object.fromEntries(Object.entries(o).map(([k,v])=>[k,v==null?'':String(v)])));feedback('Label terbaca. Periksa kembali sebelum menerima.');}));
   const fields=[['id','ID pada wadah'],['parent','Lot induk pada wadah'],['originLot','Lot asal trial'],['condition','Kondisi teramati'],...(source.massMg!==null?[['massMg','Massa label (mg)']]:[]),...(source.units!==null?[['units','Jumlah label (unit)']]:[]),['purpose','Tujuan pada label'],['methodVersion','Revisi metode pada permintaan']];
   fields.forEach(([key,label])=>list.push(field(label,seen[key]||'',v=>setSeen(p=>({...p,[key]:v})))));
   list.push(button('Periksa dan terima',async()=>{const numeric=(k:string)=>seen[k]?.trim()?Number(seen[k]):null;
    const updated=await commit({type:'receive',sourceId:source.id,station,observed:{id:seen.id||'',parent:seen.parent||'',originLot:seen.originLot||'',condition:seen.condition||'',purpose:seen.purpose||'',methodVersion:seen.methodVersion||'',massMg:numeric('massMg'),units:numeric('units')}});
    if(updated){const s=updated.samples.find(s=>s.source.id===source.id&&s.station===station);if(s&&updated.holds.length===book.holds.length){selectSample(s.id);feedback('Diterima · '+s.id);}else feedback('DITAHAN · '+(updated.holds.at(-1)?.reason||'Periksa identitas.'));}},busy||mode==='Explorer',true));
  }
  if(book.holds.length)list.push(read('Terakhir ditahan',book.holds.at(-1)!.sourceId+' · '+book.holds.at(-1)!.reason));
  list.push(button('Ke instrumen',()=>inspect(station,0,true)),button('Semua zona',()=>open('map')));
 }
 if(!session&&view==='station'){
  list.push(modeControl,select('Lembar kerja',stageNames[stage],options(stageNames),v=>{setStage(stageNames.indexOf(v));feedback('');}),read('Metode',method.version));
  if(electronic(station)&&stage===1){
   const tool=consoleTools[station],live=operatingReadout(station,raw,elapsed,running,alarm);
   list.push(read('Monitor instrumen',analyticalMachineNames[station]+'  ·  '+(alarm?'INTERLOCK':running?'AKUISISI':progress===3?'JEDA':progress?'PERSIAPAN':'SIAP')+'  ·  '+elapsed+' s\nTarget metode  ·  '+live.target+'\nAktual model  ·  '+live.actual+'\n'+live.channel),read(tool.guard,guard?tool.failure:tool.ready));
   list.push(button(guard?tool.close:tool.open,()=>operateGuard(guard?'close':'trip'),busy));
   if(alarm)list.push(field('Alasan koreksi instrumen',reason,setReason),button('Konfirmasi koreksi',()=>operateGuard('correct'),busy||guard||!reason.trim()));
   if(!spatial)list.push(button('Amati mekanisme 3D',()=>{window.dispatchEvent(new CustomEvent('pharmvr:c-focus',{detail:{x:ref.x,z:ref.z}}));observeMachine(true);}));
   if(trace.length)list.push(read('Riwayat interlock',trace.map(a=>a.seconds+' s · '+a.note).join('\n')));
   if(station==='uv')list.push(field('Setpoint panjang gelombang (nm)',raw.wavelength||'',v=>writeRaw(p=>({...p,wavelength:v}))));
  }
  if(stage===0){
   list.push(read('Bagian terfokus',ref.parts[part].label+' · '+ref.parts[part].function));
   if(mode==='Training')list.push(button('Demonstrasi Vira',()=>setDemo(0),demo!==null));
   ref.parts.forEach((p,i)=>list.push(button(p.label,()=>{setPart(i);feedback(p.function);})));
   list.push(button(cut?'Tutup tampilan internal':'Lihat bagian dalam',()=>cutaway(!cut)),button('Dekati instrumen',()=>{window.dispatchEvent(new CustomEvent('pharmvr:c-focus',{detail:{x:ref.x,z:ref.z}}));}),button('Ke kontrol alat',()=>setStage(1),false,true));
  }else if(stage===1){
   list.push(read('Panduan',guide()));
   if(mode!=='Explorer'){
    list.push(select('Alikuot diterima',sampleId,[{id:'',name:'Pilih alikuot'},...samples.map(s=>({id:s.id,name:s.id+' · '+s.status}))],selectSample),button('Ke registrasi',()=>reception()));
    if(sample){list.push(read('Saldo',disp(sample.remainingMg)+' mg · '+disp(sample.remainingUnits)+' unit'),field(sample.source.units!==null?'Jumlah yang dikeluarkan (unit)':'Massa yang dikeluarkan (mg)',quantity,setQuantity));
     list.push(button('Keluarkan untuk pengujian',async()=>{if(test){feedback('Percobaan aktif · '+test.id);return;}const res=await commit({type:'use',sampleId:sample.id,station,quantity:Number(quantity),mode});if(res){const t=res.tests.at(-1)!;setTicket(t.id);feedback('Alikuot dikeluarkan · '+t.id);}},busy||!!test,true));}
   }
   if(station==='dissolution'){
    const set=(key:string,v:string)=>writeRaw(prev=>({...prev,[key]:v}));
    list.push(select('Konfigurasi pengaduk',raw.apparatus||'',[{id:'',name:'Pilih sistem'},...options(['paddle','basket'])],v=>set('apparatus',v)));
    for(const [key,label] of [['medium','Media kerja'],['rpm','Kecepatan kerja (rpm)'],['temp','Suhu media (°C)'],['volume','Volume kerja (mL)'],['aliquot','Volume alikuot (mL)']])list.push(field(label,raw[key]||'',v=>set(key,v)));
    list.push(select('Ganti volume media',raw.replacement||'tidak',options(['tidak','ya']),v=>set('replacement',v)));
    const data=exampleRaw(station,sample?.source.form,sample?.source.datasetId);
    if(sample?.source.provenance==='synthetic-analytical'||mode==='Explorer')list.push(read('Dokumen metode latihan',data.apparatus+' · '+data.medium+' · '+data.rpm+' rpm · '+data.temp+' °C · '+data.volume+' mL · alikuot '+data.aliquot+' mL · penggantian '+data.replacement));
    if(mode==='Training'&&sample?.source.provenance==='synthetic-analytical')list.push(button('Terapkan setelan lembar metode',()=>writeRaw(prev=>({...prev,...Object.fromEntries(['apparatus','medium','rpm','temp','volume','aliquot','replacement'].map(k=>[k,data[k]]))}))));
   }
   ref.parts.forEach((pt,i)=>list.push(button(pt.action,()=>mechanism(i),busy||progress>=3)));
   if(progress===3){list.push(read('Timer pengoperasian lokal',elapsed+' s'),button(running?'Jeda gerak':'Lanjutkan gerak',()=>run(!running),alarm),button('Baca instrumen',()=>{setStage(2);run(false);},alarm,true));}
  }else if(stage===2){
   const example=sample?.source.provenance==='synthetic-analytical'||mode==='Explorer';
   const fixture=exampleRaw(station,sample?.source.form,sample?.source.datasetId);
   list.push(read('Asal pembacaan',example?'Dataset latihan sintetis berversi.':'Alikuot Pilot. Masukkan hanya observasi yang tersedia dengan identitasnya.'));
   if(!test&&mode!=='Explorer'||progress<3||alarm)list.push(read('Status instrumen','Selesaikan pengoperasian untuk membuka buku data.'),button('Kembali ke kontrol',()=>setStage(1)));
   else{
    if(example){list.push(button(readings?'Tutup lembar akuisisi':'Lihat lembar akuisisi',()=>showReadings(!readings)));
     if(readings){list.push(read('Observasi sumber',method.fields.map(f=>f.label+': '+(fixture[f.key]??'—')+' '+f.unit).join('\n')));
      if(mode==='Training')list.push(button('Transfer pembacaan instrumen',()=>writeRaw({...fixture})));}}
    if(mode!=='Explorer'){method.fields.forEach(f=>list.push(field(f.label+(f.unit?' ('+f.unit+')':''),raw[f.key]||'',v=>writeRaw(prev=>({...prev,[f.key]:v})),f.hint)));
     list.push(field('Interpretasi dan alasan',interpret,writeInterpret),button('Catat hasil pengujian',async()=>{if(!test)return;const res=await commit({type:'finish',testId:test.id,raw,interpretation:interpret,mode,instrument:electronic(station)?{version:1,elapsedSeconds:elapsed,actions:trace}:undefined});if(res){setStage(3);feedback('Pengujian tercatat pada perangkat ini.');}},busy||!test||!interpret.trim(),true));}
   }
  }else{if(test?.result)list.push(...resultFields(test));else list.push(read('Belum ada hasil','Penggunaan alikuot berdiri sendiri sampai observasi dan interpretasi disimpan.'));list.push(button('Ke LIMS',()=>{setReviewId(test?.id||'');relocate('review');open('review');}));}
  list.push(button('Semua zona',()=>open('map')));
 }
 if(!session&&view==='review'){
  const tested=book.tests.filter(t=>!!t.result),cov=coverage(book,mode);
  list.push(modeControl,read('Penerimaan dan penggunaan',book.samples.length+' penerimaan · '+book.tests.length+' penggunaan · '+tested.length+' hasil · '+book.holds.length+' penahanan'),select('Pengujian',reviewId,[{id:'',name:'Pilih hasil'},...tested.map(t=>({id:t.id,name:instruments[t.station].label+' · '+t.id}))],v=>{setReviewId(v);setCompareId('');writeComment('');}));
  list.push(read('Cakupan setempat · '+mode, 'S06: serbuk '+cov.s06ByForm.powder.length+'/4 dan granul '+cov.s06ByForm.granule.length+'/4. S09: '+cov.s09Methods.length+' metode berbeda; bentuk '+(cov.s09Forms.join(', ')||'—')+'. S12: '+(cov.s12Complete?'tablet, kapsul dan granul pembanding tercatat':('belum lengkap · bentuk yang tercatat: '+(cov.s12Forms.join(', ')||'belum ada')+'; wajib tablet, kapsul dan granul pembanding'))+'.'));
  if(selectedTest?.result){
   const t=selectedTest;
   list.push(read('Status pengujian',t.status),read('Mode saat alikuot dikeluarkan',t.mode??'Tidak tercatat pada rekaman lama'),read('Asal observasi',t.observationOrigin||'Belum tercatat'),read('Identitas sampel',t.sourceId),read('Data mentah',Object.entries(t.raw||{}).map(([k,v])=>(METHODS[t.station].fields.find(f=>f.key===k)?.label||k)+': '+v).join('\n')),...resultFields(t));
   const matches=tested.filter(v=>v.id!==t.id&&v.station===t.station&&v.methodVersion===t.methodVersion);
   if(matches.length){list.push(select('Bandingkan percobaan dengan',compareId,[{id:'',name:'Pilih pembanding'},...matches.map(v=>({id:v.id,name:v.id+' · '+v.sourceId}))],setCompareId));const other=matches.find(v=>v.id===compareId);if(other?.result)list.push(read('Hasil pembanding',other.sourceId+' · '+other.result.values.map(v=>Number(v.value.toFixed(3))+' '+v.unit).join(' / ')));}
   if(t.reviewNote)list.push(read('Catatan telaah',t.reviewNote));else list.push(field('Catatan telaah lokal',comment,writeComment),button('Tandai sudah ditinjau',async()=>{const res=await commit({type:'review',testId:t.id,note:comment});if(res)feedback('Telaah lokal tercatat. Validasi ahli tetap menunggu.');},busy||!comment.trim()||mode==='Explorer',true));
  }list.push(read('Otoritas','Trial dan telaah disimpan pada browser ini. Validasi ahli, bukti server dan nilai resmi memerlukan otoritas tersendiri.'),button('Semua zona',()=>open('map')));
 }
 const worldPart=(id:StationId,i:number)=>{
  if(!busy&&!running&&requestLearningEntry('testing',id))return;
  if(active&&view==='station'&&id===station&&stage===1){mechanism(i);return;}
  if(active&&(choice||session))return;
  inspect(id,i);
 };
 const menu=(v:View)=>{
  if(area==='testing'&&(v==='intake'||v==='review')&&getPilotMode()!=='Assessment'){
   openChoice(v==='intake'?'intake':'lims',selectedMode==='Practice'?'Practice':'Training');return;
  }
  open(v);if(v==='intake'){setSeen({});sourceChange('');}
 };
 useEntryActivity('testing',(key,requested)=>{
  if(area!=='testing'||paused||busy||running||!rdCanInput())return false;
  const id=stationIds.find(stationId=>stationId===key);
  const entry=id??(key==='intake'||key==='lims'?key:undefined);
  if(entry&&(requested==='Training'||requested==='Practice'))return openChoice(entry,requested);
  if(pinned&&pinned!==requested)return false;
  if(id)inspect(id,0,false);
  else if(key==='intake'||key==='lims')menu(key==='intake'?'intake':'review');
  else return false;
  return useRd.getState().panel==='analytical-lab';
 },[...stationIds,'intake','lims']);
 return <>
 {area==='testing'&&<>{stationIds.map(id=><InstrumentModel key={id} id={id}
  balancePanAccess={id==='balance'&&station===id&&active&&view==='station'&&!!session&&stage===1&&
   test?.status==='digunakan'&&progress===0&&!running&&!busy&&!paused&&!instruction?.setup?.some(item=>!setupDone.includes(item.id))}
  selected={active&&view==='station'&&station===id} fault={station===id&&alarm} guardOpen={station===id&&guard} component={part} progress={station===id?progress:0} running={station===id&&(running||demo===2)} rpm={Number(raw.rpm)||0} cut={station===id&&cut} referenceAppearance={station===id&&sample?.source.provenance==='synthetic-analytical'} capsuleForm={station===id&&sample?.source.form==='capsule'} basket={!!(station===id&&(raw.apparatus==='basket'||(!raw.apparatus&&sample?.source.form==='capsule')))} paused={paused} onPart={i=>worldPart(id,i)}/>)}<LabTerminal room05 at={[5.2,.94,-5.16]} yaw={Math.PI} label="Penerimaan sampel" onSelect={()=>{if(!busy&&!running&&requestLearningEntry('testing','intake'))return;menu('intake');}}/><LabTerminal room05 at={[16.92,.94,-5.16]} yaw={Math.PI} label="LIMS · Telaah data" onSelect={()=>{if(!busy&&!running&&requestLearningEntry('testing','lims'))return;menu('review');}}/><SpatialNotebook/></>}
 {area==='pilot'&&<LabTerminal at={[-16.50,.94,-21.97]} label="Pengujian sampel · 05" onSelect={()=>{relocate('intake');menu('intake');}}/>}
 {area==='testing'&&!spatial&&!paused&&!panel&&<LabShortcut onOpen={()=>menu('map')}/>}
 {active&&!paused&&watch&&!spatial&&<LabShortcut label={'Kembali ke HMI · '+analyticalMachineNames[station]} onOpen={()=>observeMachine(false)}/>}
 {active&&!paused&&choice&&<TestingChoice choice={choice} spatial={spatial} error={error} onChoose={chooseContext} back={backToEntry} close={close}/>}
 {active&&!paused&&!choice&&(!watch||spatial)&&<LabControls key={view} title={displayedTitle} section={view+'-'+station+'-'+stage} controls={list}
  message={error} close={closeBook} spatial={spatial} testing={testingPanel}/>}
 </>;
}
