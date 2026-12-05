import {useEffect,useRef,useState,type RefObject} from 'react';
import {createPortal,useFrame,useThree} from '@react-three/fiber';
import type {Group} from 'three';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import TouchTarget from '../../components/navigation/PremiumTouchTarget';
import {useAppStore} from '../../stores/useAppStore';
import {OperationContext,OperationHmi,type OperationMode} from '../rd-operation-c/OperationHmi';
import {demonstrationBlendMaterial} from '../mechanism-05c/operationMaterials';
import {getPilotMode} from '../particle-b02/pilotStations';
import {SpatialNotebook} from '../particle-b02/SpatialNotebook';
import {entryPanel,useEntryActivity} from '../rd-universal-entry/route';
import {foundationActivities} from '../rd-wave6-activities/foundationActivities';
import {blenderDemoHistory,openBlenderDemo,saveBlenderDemo,type BlenderDemo} from '../tablet-b03/blenderDemo';
import {rdCanInput,useRd} from './store';

const machine='mixer';
const title='V-Blender Skala Meja';
const worldNode='D.instrument.mixer';
const exercise=foundationActivities['S03-POWDER'].operations;
const measure=exercise.find(operation=>operation.id==='measure')?.input;
const duration=exercise.find(operation=>operation.id==='mix')?.input;
const observe=exercise.find(operation=>operation.id==='pair')?.observe;
type Phase='identity'|'prepare'|'load'|'lock'|'start'|'running'|'collect'|'sample'|'done';
const inRange=(value:number,input:typeof duration)=>input?.kind==='quantity'&&Number.isFinite(value)&&value>=input.min&&value<=input.max&&Number.isInteger((value-input.min)/input.step);
const process:Record<Phase,[string,string,string]>={
 identity:['Periksa identitas serbuk','Cocokkan lot latihan dan pilih Periksa identitas.','Identitas bahan tercatat di panel.'],
 prepare:['Siapkan wadah V','Amati dua lengan dan sambungan. Periksa posisi tutup sebelum mengisi.','Wadah siap diisi.'],
 load:['Isi kedua bagian serbuk','Gunakan massa latihan dan muat bagian awal lalu bagian tambahan.','Bahan latihan terwakili dalam wadah.'],
 lock:['Kunci tutup','Amankan penutup sebelum menggerakkan wadah.','Pelindung memenuhi interlock.'],
 start:['Jalankan V-blender','Tetapkan langkah putar model, lalu tekan START.','Dua lengan wadah bergerak pada satu sumbu.'],
 running:['Amati pembagian dan rekombinasi','Bahan terbagi ke dua lengan lalu bertemu kembali di sambungan.','Wadah berhenti setelah gerakan demonstrasi.'],
 collect:['Keluarkan bahan latihan','Tampung bahan setelah gerakan model selesai.','Hasil dapat dilanjutkan ke pengamatan sampel.'],
 sample:['Amati sampel dua posisi','Ambil contoh sisi dekat dan sisi jauh setelah gerakan berhenti.','Dua pembacaan model tersimpan dengan lokasinya.'],
 done:['Tinjau pengamatan','Bandingkan dua lokasi untuk merencanakan percobaan lanjutan.','Perbandingan model tersedia dalam hasil latihan.'],
};

export default function BenchVOperation({rotor}:{rotor:RefObject<Group|null>}){
 const scene=useThree(s=>s.scene);
 const panel=useRd(state=>state.panel),paused=useRd(state=>state.paused||state.hudOpen);
 const spatial=useAppStore(state=>state.platform==='cardboard'||state.isVRActive);
 const [mode,setMode]=useState<OperationMode|null>(null),[demo,setDemo]=useState<BlenderDemo|null>(null);
 const [phase,setPhase]=useState<Phase>('identity'),[mass,setMass]=useState(40),[steps,setSteps]=useState(4);
 const [alarm,setAlarm]=useState<string|null>(null),[message,setMessage]=useState('');
 const [busy,setBusy]=useState(false),pending=useRef(false),motion=useRef(0);
 const enabled=()=>getPilotMode()!=='Assessment'&&useRd.getState().area==='formulation'&&rdCanInput()&&!paused&&!useRd.getState().hudOpen;
 useEntryActivity('formulation',(id,requested)=>{
  if(id!==machine||!enabled()||(requested!=='Training'&&requested!=='Practice'))return false;
  setMode(requested);setDemo(null);setPhase('identity');setMessage('');setAlarm(null);
  useRd.getState().open('blender-v');
  return useRd.getState().panel==='blender-v';
 },[machine]);
 const operator=()=>enabled()&&useRd.getState().panel==='blender-v'&&!pending.current;
 function park(){if(rotor.current)rotor.current.rotation.x=0;}
 useEffect(()=>{if(panel!=='blender-v')park();},[panel,rotor]);
 useFrame((_,dt)=>{
  if(phase!=='running'||panel!=='blender-v'||paused||!enabled())return;
  // The native benchtop model represents one visible turn over two seconds.
  motion.current=Math.min(2,motion.current+Math.min(dt,.09));
  if(rotor.current)rotor.current.rotation.x=Math.PI*motion.current;
  if(motion.current===2){park();setPhase('collect');}
 });
 async function begin(restart=false){
  if(!operator()||!mode||phase==='running')return;
  pending.current=true;setBusy(true);
  try{
   const attempt=await openBlenderDemo(machine,mode,restart);
   if(useRd.getState().panel!=='blender-v')return;
   setDemo(attempt);setPhase(attempt.result.length?'done':'identity');setMass(40);setSteps(4);setAlarm(null);setMessage('');
  }catch(e){setMessage((e as Error).message);}
  finally{pending.current=false;setBusy(false);}
 }
 async function sample(){
  if(!operator()||!demo||!mode||phase!=='sample'||typeof observe!=='function')return;
  pending.current=true;setBusy(true);
  try{
   const readings=observe({attemptId:demo.id,input:null,previous:{'Massa serbuk (g)':mass,'Durasi putar (langkah)':steps},variant:'normal'});
   const result=Object.entries(readings).map(([label,value])=>({label,value}));
   setDemo(await saveBlenderDemo(machine,mode,demo.id,result));setPhase('done');
  }catch(e){setMessage((e as Error).message);}
  finally{pending.current=false;setBusy(false);}
 }
 function operate(action:string){
  if(!operator()||!demo)return;
  if(action==='ack'){setAlarm(null);return;}
  if(action==='stop'){if(phase==='running'){park();setPhase('start');setMessage('STOP. Percobaan model dibatalkan.');}return;}
  if(action==='start'){
   if(phase!=='start'||!inRange(steps,duration)||!inRange(mass,measure)||alarm||typeof observe!=='function'){
    setAlarm(phase!=='start'?'Selesaikan identitas, wadah, pengisian, dan penguncian sebelum START.':
      !inRange(steps,duration)||!inRange(mass,measure)?'Gunakan massa dan langkah putar dalam rentang S03.':
      alarm?'Akui alarm sebelum START.':'Pembanding S03 tidak tersedia.');
    return;
   }
   motion.current=0;setPhase('running');setMessage('Amati gerakan wadah V.');return;
  }
  const next:Partial<Record<Phase,Phase>>={identity:'prepare',prepare:'load',load:'lock',lock:'start',collect:'sample'};
  if(action===phase&&next[phase]){
   if(action==='load'&&!inRange(mass,measure)){setAlarm('Pilih massa serbuk dalam rentang latihan S03.');return;}
   setPhase(next[phase]!);
  }else if(action==='sample')void sample();
 }
 function close(back:boolean){
  if(!operator()||phase==='running')return;
  park();setMode(null);setDemo(null);
  useRd.getState().open(back?entryPanel(machine):null);
 }
 if(!mode||panel!=='blender-v'||paused)return null;
 if(!demo)return <OperationContext machine={machine} title={title} worldNode={worldNode} mode={mode} spatial={spatial}
  busy={busy} message={message} unavailable="V-blender meja memakai bahan latihan S03 dengan pengamatan dua posisi. Mesin ini tidak menerima lot B03."
  onStandalone={()=>void begin()} onBack={()=>close(true)} onRoom={()=>close(false)}/>;
 const [name,how,outcome]=process[phase],action=(id:string,label:string)=>({id,label,run:()=>operate(id)});
 const labels:Partial<Record<Phase,[string,string]>>={
  identity:['identity','Periksa identitas'],prepare:['prepare','Siapkan wadah V'],load:['load','Isi wadah'],lock:['lock','Kunci tutup'],
  collect:['collect','Tampung hasil'],sample:['sample','Ambil sampel dua posisi'],
 };
 const current=labels[phase];
 const motorAction=phase==='running'?'stop':'start',motorLabel=phase==='running'?'STOP':'START';
 const showMotor=phase!=='done'&&phase!=='collect'&&phase!=='sample';
 const changeMass=(value:string)=>{if(operator()&&['identity','prepare','load'].includes(phase))setMass(Number(value));};
 const changeSteps=(value:string)=>{if(operator()&&['identity','prepare','load','lock','start'].includes(phase))setSteps(Number(value));};
 return <>
   {spatial&&createPortal(<SpatialNotebook/>,scene)}
   <OperationHmi machine={machine} title={title} worldNode={worldNode} mode={mode} spatial={spatial} context="standalone" lot={demo.id}
    status={phase==='running'?'Mesin berjalan':phase==='done'?'Hasil tersimpan':'Mesin berhenti'} running={phase==='running'}
    busy={busy} alarm={alarm} message={message} blocker={showMotor&&phase!=='start'&&phase!=='running'?'Selesaikan pemeriksaan yang sedang aktif.':null}
    help="Bandingkan hasil model dari sisi dekat dan sisi jauh. Dua pembacaan tidak menetapkan homogenitas lot fisik."
    step={{id:phase,title:name,where:'Wadah dan panel V-blender meja.',how,why:'Wadah V membantu menjelaskan pembagian serta pertemuan aliran bahan saat berputar.',outcome}}
    fields={[
      {id:'mass',kind:'number',label:'Massa serbuk model · g',value:mass,step:measure?.kind==='quantity'?measure.step:1,disabled:!['identity','prepare','load'].includes(phase),onChange:changeMass},
      {id:'steps',kind:'number',label:'Durasi model · langkah',value:steps,step:1,disabled:!['identity','prepare','load','lock','start'].includes(phase),onChange:changeSteps},
    ]}
    readings={[{label:'Tingkat pengisian',value:'Tidak dihitung pada model meja S03'},{label:'Kecepatan',value:'Gerakan demonstrasi, tanpa rpm terkalibrasi'}]}
    material={demonstrationBlendMaterial(phase,['lock','start','running','collect'].includes(phase),phase==='running',phase==='sample',demo)}
    results={demo.result} history={blenderDemoHistory(machine,mode)}
    actions={[...(current?[action(...current)]:[]),...(phase==='done'?[{id:'restart',label:'Ulangi demonstrasi',run:()=>void begin(true)}]:[])]}
    safety={[...(showMotor?[action(motorAction,motorLabel)]:[]),...(alarm?[action('ack','RESET · Akui alarm')]:[])]}
    onBack={()=>close(true)} onRoom={()=>close(false)}/>
   {showMotor&&<TouchTarget ui id="v-blender-drive" label={motorLabel} canActivate={operator} onSelect={()=>operate(motorAction)}>
    <group position={[-.231,.21,.39]}><mesh><boxGeometry args={[.09,.048,.015]}/><meshBasicMaterial color={phase==='running'?'#974336':'#215b56'}/></mesh>
     <CanvasSign text={motorLabel} position={[0,0,.012]} width={.085} height={.042}/></group>
   </TouchTarget>}
 </>;
}
