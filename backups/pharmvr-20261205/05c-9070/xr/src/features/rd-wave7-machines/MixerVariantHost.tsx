import {useCallback,useRef,useState} from 'react';
import {rdCanInput,useRd} from '../rd-complex-r01/store';
import {entryPanel} from '../rd-universal-entry/route';
import {useAppStore} from '../../stores/useAppStore';
import {allowsGalleryCommand,galleryCommand,galleryRun,type GalleryMachineControls,type MachineCommand} from '../learning-gallery-r01/galleryEquipment';
import {mixingControls,mixingDuration,mixingParameters,mixingSettingActions,mixingStations,mixingStatus,type MixingReadings} from '../learning-gallery-r01/galleryMixing';
import {OperationContext,OperationHmi,type OperationMode} from '../rd-operation-c/OperationHmi';
import {demonstrationBlendMaterial} from '../mechanism-05c/operationMaterials';
import {blenderDemoHistory,openBlenderDemo,saveBlenderDemo,type BlenderDemo} from '../tablet-b03/blenderDemo';
import {reading} from '../tablet-b03/blendingOperation';
import {type Station} from './catalogue';
import StationView from './StationView';

export function MixerVariantHost({station,variant,mode,paused,close}:{
 station:Station;variant:'ibc'|'drum';mode:OperationMode;paused:boolean;close:()=>void;
}){
 const settings=mixingStations[variant],worldNode='rd-w7-machine-'+variant;
 const [run,setRun]=useState(()=>galleryRun('mixing',variant)),latest=useRef(run);
 const [demo,setDemo]=useState<BlenderDemo|null>(null);
 const [ready,setReady]=useState(false),[verified,setVerified]=useState(false),[prepared,setPrepared]=useState(false);
 const [alarm,setAlarm]=useState<string|null>(null),[message,setMessage]=useState('');
 const [busy,setBusy]=useState(false),[reads,setReads]=useState<MixingReadings|null>(null);
 const pending=useRef(false);
 const spatial=useAppStore(state=>state.platform==='cardboard'||state.isVRActive);
 const available=!paused&&Boolean(demo)&&ready&&!busy;
 const operator=()=>!paused&&rdCanInput()&&!useRd.getState().hudOpen&&useRd.getState().panel==='wave7-machine';
 const active=run.running||Boolean(run.mixingParking);
 const checks=(state:typeof run)=>{
  if(!verified)return 'Cocokkan identitas bahan latihan terlebih dahulu.';
  if(!prepared)return 'Periksa wadah sebelum memasang muatan.';
  if(!state.powered)return 'Nyalakan panel.';
  if(!state.sample)return 'Pasang wadah bahan latihan.';
  if(!state.clamped)return 'Kunci wadah pada dudukan.';
  if(!state.guardClosed)return 'Tutup pengaman.';
  return null;
 };
 const send:GalleryMachineControls=(_machine,command)=>{
  if(!operator()||!available||!demo||pending.current||demo.result.length)return;
  const previous=latest.current;
  const fault=command==='start'?checks(previous)??(alarm?'Akui alarm sebelum START.':null):
    command==='load'&&(!verified||!prepared)?'Periksa identitas dan wadah sebelum memuat.':null;
  if(fault||!allowsGalleryCommand(previous,command)){
   const reason=fault??'Interlock aktif. Periksa daya, muatan, posisi bongkar, dan pelindung.';
   setAlarm(reason);return;
  }
  const next=galleryCommand(previous,command);
  latest.current=next;setRun(next);
  if(command==='start'){readingsRef.current=null;setReads(null);setMessage('Motor berputar. Amati perubahan lapisan granul model.');}
  if(command==='stop')setMessage('STOP. Tunggu wadah kembali ke posisi bongkar.');
  if(command==='mixing-unload')setMessage('Bahan demonstrasi dikeluarkan. Tinjau pengamatan model.');
 };
 async function begin(restart=false){
  if(!operator()||pending.current||active)return;
  pending.current=true;setBusy(true);setMessage('');
  try{
   const attempt=await openBlenderDemo(variant,mode,restart);
   if(!operator())return;
   const reset=galleryRun('mixing',variant);
   latest.current=reset;readingsRef.current=null;setRun(reset);setDemo(attempt);setReads(null);setAlarm(null);setVerified(false);setPrepared(false);
  }catch(e){setMessage((e as Error).message);}
  finally{pending.current=false;setBusy(false);}
 }
 async function observeResult(){
  if(!operator()||!demo||demo.result.length||!latest.current.mixingDischarged||pending.current)return;
  pending.current=true;setBusy(true);
  try {
   const source=readingsRef.current;
   const result=[reading('Keluaran','Pengamatan demonstrasi setelah wadah dikeluarkan'),
     ...(source?[reading('Sebaran partikel berwarna model',source.blue.map(value=>value.toFixed(1)+' %').join(' · ')),
       reading('Putaran teramati pada animasi',source.turns.toFixed(2))]:[reading('Sampel model','Tidak ada pembacaan zona tersimpan pada sesi ini.')])];
   setDemo(await saveBlenderDemo(variant,mode,demo.id,result));
  }catch(e){setMessage((e as Error).message);}
  finally{pending.current=false;setBusy(false);}
 }
 const readingsRef=useRef<MixingReadings|null>(null);
 const observe=useCallback((value:MixingReadings)=>{
  readingsRef.current=value;
  setReads(value);
 },[]);
 const stage=demo?.result.length?'done':run.mixingDischarged?'sample':run.mixingParking?'parking':run.running?'stop':run.sampleUsed?'unload':
   !verified?'verify':!prepared?'prepare':!run.powered?'power':run.guardClosed&&(!run.sample||!run.clamped)?'open-guard':
   !run.sample?'load':!run.clamped?'clamp':!run.guardClosed?'guard':'start';
 const guide:Record<string,[string,string]>={
  done:['Tinjau pengamatan','Bandingkan hasil pengamatan dengan prinsip mekanis model.'],
  sample:['Ambil sampel pengamatan','Simpan pembacaan partikel model dari zona yang tersedia.'],
  parking:['Tunggu posisi bongkar','Biarkan wadah berhenti pada posisi yang memungkinkan pembongkaran.'],
  stop:['Amati pencampuran','Perhatikan lintasan bahan dan jumlah putaran model. STOP menghentikan putaran.'],
  unload:['Keluarkan bahan','Buka pelindung, lepaskan pengunci, lalu keluarkan bahan latihan.'],
  verify:['Periksa identitas bahan','Cocokkan kode lot demonstrasi pada panel dengan bahan latihan.'],
  prepare:['Siapkan wadah','Periksa wadah dan jalur pemasangan.'],
  power:['Nyalakan panel','Gunakan tombol daya untuk mengaktifkan perintah.'],
  'open-guard':['Buka pelindung','Buka pelindung ketika mesin berhenti agar wadah dapat dipasang dan dikunci.'],
  load:[settings.load,'Pasang wadah setelah setelan isi dan jenis granul diperiksa.'],
  clamp:[settings.lock,'Pasang pengunci yang menahan wadah pada penggerak.'],
  guard:['Tutup pelindung','Tutup pelindung sebelum mengaktifkan perubahan gerak.'],
  start:['Jalankan mesin','Gunakan START ketika semua syarat masuk terpenuhi.'],
 };
 const action=(id:MachineCommand,label:string)=>({id,label,disabled:!ready||id!=='start'&&!allowsGalleryCommand(run,id),run:()=>send('mixing',id)});
 const commandPlan=mixingControls(run).filter(item=>!['start','stop','mixing-sound'].includes(item.id)).map(item=>action(item.id,item.label));
 const setupActions=[
   {id:'verify',label:'Periksa identitas bahan',disabled:verified,run:()=>{if(operator()&&!pending.current)setVerified(true);}},
   {id:'prepare',label:'Siapkan wadah',disabled:!verified||prepared,run:()=>{if(operator()&&verified&&!pending.current)setPrepared(true);}},
 ];
 const result=demo?.result??[];
 const actions=result.length?[]:active?[]:[
   ...setupActions,...commandPlan,
   ...mixingSettingActions(run).map(item=>action(item.id,item.label)),
   ...(run.mixingDischarged?[{id:'sample-demo',label:'Ambil sampel pengamatan',run:()=>void observeResult()}]:[]),
 ];
 if(!active)actions.push({id:'restart',label:'Ulangi demonstrasi',run:()=>void begin(true)});
 const given=mixingParameters(run);
 const closeStation=(toEntry:boolean)=>{
  if(active||pending.current)return;
  close();
  if(toEntry)useRd.getState().open(entryPanel(variant));
 };
 return <>
  <StationView key={demo?'operation':'context'} station={station} run={run} paused={paused} inputLock={!available||Boolean(result.length)}
    focus={null} angle={.34} select={()=>{}} send={send} read={observe} onReady={setReady}/>
  {!paused&&(demo?<OperationHmi machine={variant} title={station.name} mode={mode} worldNode={worldNode} spatial={spatial}
    context="standalone" lot={demo.id} status={mixingStatus(run)} running={active} busy={busy} alarm={alarm}
    blocker={result.length||active||run.mixingDischarged?null:checks(run)} message={message}
    step={{id:stage,title:guide[stage][0],where:'Wadah, dudukan mesin, dan panel.',how:guide[stage][1],why:settings.principle,outcome:'Status model berubah setelah tindakan berhasil.'}}
    readings={[reading('Isi wadah disetel',given.fill+' %'),reading('Kecepatan disetel',given.rpm+' rpm'),reading('Jumlah putaran disetel',given.turns),
      reading('Durasi turunan setelan',mixingDuration(given)+' s'),...(reads?[reading('Putaran teramati',reads.turns.toFixed(2))]:[])]}
    material={demonstrationBlendMaterial(stage,Boolean(run.sample),active,Boolean(run.mixingDischarged),demo)}
    results={result} history={blenderDemoHistory(variant,mode)} actions={actions} preservePointerCompute
    safety={result.length?[]:run.running?[action('stop','STOP')]:run.mixingParking?[]:[
      action('start','START'),...(alarm?[{id:'ack',label:'RESET · Akui alarm',run:()=>{if(operator())setAlarm(null);}}]:[])]}
    help={settings.exercise+' Gunakan pembacaan warna sebagai pengamatan simulasi.'}
    onBack={()=>closeStation(true)} onRoom={()=>closeStation(false)}/>:
   <OperationContext machine={variant} title={station.name} worldNode={worldNode} mode={mode} spatial={spatial} busy={busy} message={message}
    unavailable="Varian ini menggunakan demonstrasi mekanis dengan bahan disiapkan. Pemindahan lot B03 tersedia pada Laboratory Blender."
    onStandalone={()=>void begin()} onBack={()=>closeStation(true)} onRoom={()=>closeStation(false)}/>)}
 </>;
}
