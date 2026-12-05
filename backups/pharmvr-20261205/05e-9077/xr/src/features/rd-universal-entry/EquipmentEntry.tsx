import {useMemo,useRef,useState} from 'react';
import {DevelopmentDemo} from '../development-05e/DevelopmentDemo';
import {useRequiredSceneDevices} from '../../components/scene-ui/SceneDeviceControls';
import type {SpatialAction} from '../../components/scene-ui/SceneSpatialPanel';
import {learningPanel} from '../rd-tablet-entry/PressEntry';
import {learningChoices} from '../rd-tablet-entry/press';
import {locationName} from '../rd-tablet-entry/places';
import {catalogue} from '../rd-equipment-parts/catalog';
import type {EquipmentLesson} from '../rd-equipment-parts/types';
import {pendingMode,readLedger} from '../analytical-c/ledger';
import {stationIds} from '../analytical-c/instruments';
import {readLog} from '../tablet-b03/trial';
import {getPilotMode,pilotStations,setPilotMode,usePilotMode} from '../particle-b02/pilotStations';
import {rdCanInput,useRd} from '../rd-complex-r01/store';
import {atReceivingBench} from '../rd-complex-r01/facilityPlan';
import {devInstruments} from '../rd-complex-r01/developmentPlan';
import {entryPanel,launchEntryActivity,openEntryWorkbook,type ActivityMode,type EntryPage} from './route';
import './entry.css';

const contextual:Record<string,string>={
  'pilot/press':'Buka persiapan premiks','testing/intake':'Buka penerimaan sampel','testing/lims':'Buka telaah data LIMS',
  'design/brief':'Buka proyek dan formula','design/risk':'Buka matriks risiko','design/doe':'Buka rancangan eksperimen',
  'pre/identity':'Buka penerimaan dan preparasi','pre/compatibility':'Buka kajian bahan',
  'formulation/dose':'Buka pembagian dosis','formulation/mould':'Buka lembar cetakan torpedo','formulation/ovula':'Buka lembar cetakan ovula',
  'stability/monitor':'Buka studi stabilitas','stability/retain':'Buka studi sampel simpan','stability/pull':'Buka studi penarikan sampel',
  'review/sender':'Buka berkas transfer','review/receiver':'Buka berkas transfer','review/review':'Buka keputusan pengembangan',
  'receiving/receiving':'Periksa penerimaan bahan',
};
// Keep catalogue names shared with the map and Part Explorer. Explain unfamiliar terms at entry.
const purpose:Record<string,string>={
  'testing/friability':'Friabilator menguji kerapuhan tablet.',
  'testing/hplc':'HPLC memisahkan komponen sampel untuk dianalisis.',
  'testing/uv':'Alat ini mengukur penyerapan cahaya ultraviolet dan cahaya tampak oleh sampel.',
  'testing/lims':'LIMS adalah sistem informasi laboratorium untuk menelaah hasil pengujian.',
  'design/brief':'ELN adalah buku catatan laboratorium elektronik untuk proyek dan versi formula.',
  'design/doe':'Di stasiun ini Anda dapat merancang dan membandingkan percobaan.',
  'pre/dsc':'DSC mengukur perubahan aliran panas pada sampel.',
  'pre/ftir':'ATR-FTIR membantu membandingkan bahan melalui pola serapan inframerah.',
  'pre/compatibility':'API adalah zat aktif. Bandingkan zat aktif dengan bahan tambahan dan kemasan.',
  'formulation/dose':'Meja ini digunakan untuk membagi serbuk menjadi dosis.',
  'pilot/ibc':'Mesin ini mencampur bahan di dalam wadah yang dapat dipindahkan.',
};
const contextOperations=new Set([
  ...pilotStations.particle.map(key=>`pilot/${key}`),
  ...[...stationIds,'intake','lims'].map(key=>`testing/${key}`),
  'pilot/lm','pilot/ibc','pilot/drum','formulation/mixer','pilot/sa','pilot/aft',
  'pilot/film','pilot/sugar','pilot/wurster','pilot/spray','pilot/precision',
]);
const developmentWorkflows=new Set([
  'design/brief','design/risk','design/doe',
  'pre/identity','pre/dsc','pre/ftir','pre/compatibility',
  'formulation/balance','formulation/dose','formulation/bath','formulation/mould','formulation/ovula','formulation/chiller',
  'stability/chamber','stability/monitor','stability/retain','stability/pull',
  'review/review','review/sender','review/receiver',
]);
export const findLesson=(area:string,key:string)=>catalogue.find(e=>e.area===area&&e.key===key);
function pinnedMode(area:string){
  try{
    if(area==='testing')return pendingMode(readLedger());
    if(area==='pilot')return readLog()?.origin.development?.mode??null;
    return null;
  }catch{return 'unreadable' as const;}
}
// These desks already consume station requests and retain their own experiment and operation guards.
function openWorkbook(entry:EquipmentLesson){
  const item=devInstruments.find(i=>i.id===entry.key);
  if(['pre','formulation','design','review'].includes(entry.area)&&item){
    window.dispatchEvent(new CustomEvent('pharmvr:d-station',{detail:item.station}));
    if(useRd.getState().panel!=='development-d')return false;
    if(entry.key==='ovula'||entry.key==='mould')window.dispatchEvent(new CustomEvent('pharmvr:d-shape',{detail:entry.key==='ovula'?'Ovula':'Suppositoria'}));
    return true;
  }
  if(entry.area==='stability'||entry.area==='review'){
    window.dispatchEvent(new CustomEvent('pharmvr:e-station',{detail:entry.area==='review'?'transfer':'stability'}));
    return useRd.getState().panel==='stability-e';
  }
  return false;
}
export function EquipmentEntry({entry,page,spatial,variantsReady}:{entry:EquipmentLesson;page:EntryPage;spatial:boolean;variantsReady:'ready'|'loading'|'failed'}){
  const devices=useRequiredSceneDevices(),panel=useRef<HTMLElement>(null),selectedMode=usePilotMode();
  const [receiptGuide,showReceiptGuide]=useState(false);
  const area=entry.area,key=entry.key,id=area+'/'+key,context=contextual[id];
  const opensDevelopment=developmentWorkflows.has(id);
  const choosesContext=contextOperations.has(id)||opensDevelopment;
  const machine=area==='pilot'&&!['as','precision','press'].includes(key)||['mixer','chiller','chamber','bath'].includes(key);
  const knownLock=useMemo(()=>pinnedMode(area),[area,key,page,selectedMode]);
  const active=()=>{const q=useRd.getState();return rdCanInput()&&!q.hudOpen&&q.area===area&&q.panel===entryPanel(key,page);};
  const open=(next:EntryPage,selected=key)=>{if(active())useRd.getState().open(entryPanel(selected,next));};
  const back=()=>open('entry'),room=()=>{if(active())useRd.getState().open(null);};
  if(receiptGuide&&id==='receiving/receiving'&&selectedMode!=='Assessment')return <DevelopmentDemo area={area} entry={key} spatial={spatial} allowed={active} back={()=>showReceiptGuide(false)} room={room}/>;
  const actions:(SpatialAction & {description?:string})[]=[];
  const add=(id:string,label:string,run:()=>void,description?:string,disabled=false)=>actions.push({id,label,description,disabled,run:()=>{if(active()&&!disabled)run();}});
  const hasLock=(mode:ActivityMode,lock:ReturnType<typeof pinnedMode>)=>getPilotMode()==='Assessment'||!!lock&&lock!==mode;
  const lockReason='Mode mengikuti tugas atau percobaan yang sedang aktif.';
  const launch=(mode:ActivityMode,work=false)=>{
    const held=pinnedMode(area);
    if(opensDevelopment&&(work||mode==='Training'||mode==='Practice')){
      const requested=work?(selectedMode==='Practice'?'Practice':'Training'):mode;
      if(getPilotMode()==='Assessment'||!launchEntryActivity(area,key,requested))open('unavailable');
      return;
    }
    if(choosesContext&&!work&&(mode==='Training'||mode==='Practice')){
      if(getPilotMode()==='Assessment'||!launchEntryActivity(area,key,mode))open('unavailable');
      return;
    }
    if(hasLock(mode,held)){open('unavailable');return;}
    if(!work&&mode==='Explorer'){setPilotMode(mode);open('parts');return;}
    const accepted=openWorkbook(entry)||(work?openEntryWorkbook(area,key,mode):launchEntryActivity(area,key,mode));
    if(accepted){if(!work)setPilotMode(mode);}
    else open('unavailable');
  };
  let title=entry.name,text=purpose[id]??'Apa yang ingin Anda pelajari?';
  if(page==='variants'){
    title='Pilih mesin pencampur';text='Pilih jenis mesin pada dudukan pencampur ini.';
    for(const v of ['lm','ibc','drum']){const e=findLesson(area,v)!;add(v,e.name,()=>open('entry',v));}
  }else if(page==='assessment'){
    title=learningChoices.Assessment.label;text='Uji Kompetensi memerlukan tugas yang diberikan pada akun mahasiswa. Buka penugasan yang sesuai dari akun Anda.';
    add('back','Kembali ke alat',back);
  }else if(page==='unavailable'){
    title='Aktivitas belum dapat dibuka';
    text=knownLock||selectedMode==='Assessment'?lockReason:'Meja kerja belum siap untuk pilihan ini. Selesaikan operasi yang aktif atau periksa akses sesi pada ruangan ini.';
    add('back','Kembali ke alat',back);
  }else{
    const disabled=(m:ActivityMode)=>hasLock(m,knownLock);
    const partLabel=machine?'Kenali Mesin':'Kenali Alat';
    add('explore',partLabel,()=>launch('Explorer'),disabled('Explorer')?lockReason:'Mengenal bagian '+(machine?'mesin':'alat')+' dan fungsinya.',disabled('Explorer'));
    if(context&&area!=='testing'){
      text=purpose[id]??'Kenali bagian alat atau buka kegiatan stasiun ini.';
      if(id==='receiving/receiving')add('training','Belajar Terpandu',()=>{setPilotMode('Training');showReceiptGuide(true);},'Ikuti pemeriksaan label, dokumen dan status wadah.',selectedMode==='Assessment');
      const q=useRd.getState();
      const blocked=selectedMode==='Assessment'||knownLock==='unreadable'||id==='receiving/receiving'&&(!q.receivingEnabled||!atReceivingBench(q.pose));
      const why=selectedMode==='Assessment'?lockReason:id==='receiving/receiving'?'Pemeriksaan memerlukan akses penerimaan dan posisi di dekat meja.':'Status percobaan belum dapat dibaca.';
      add('work',context,()=>launch(knownLock&&knownLock!=='unreadable'&&knownLock!=='Assessment'?knownLock:selectedMode==='Assessment'?'Explorer':selectedMode,true),blocked?why:undefined,blocked);
    }else{
      for(const m of ['Training','Practice'] as const){
        const c=learningChoices[m],loading=Boolean(entry.variant)&&variantsReady!=='ready';
        const description=id==='pilot/precision'?(m==='Training'?'Belajar menimbang dengan neraca. Panduan Vira tersedia di ruang Pilot.':'Timbang sampel dan amati hasilnya sendiri.')
          :machine?c.description:m==='Training'?'Pelajari cara menggunakan alat ini langkah demi langkah bersama Vira.':'Gunakan alat ini dan amati hasilnya sendiri.';
        const held=choosesContext?selectedMode==='Assessment':disabled(m);
        add(c.page,c.label,()=>launch(m),held?lockReason:loading&&variantsReady==='failed'?'Meja kerja gagal dimuat. Buka kembali ruangan untuk mencoba lagi.':loading?'Menyiapkan meja kerja mesin…':description,held||loading);
      }
      add('assessment',learningChoices.Assessment.label,()=>open('assessment'),learningChoices.Assessment.description);
    }
  }
  add('room','Kembali ke ruangan',room);
  const introduction=spatial&&(page==='entry'||page==='variants')?'PharmVR · '+text:text;
  return learningPanel({step:page,title,text:introduction,actions,spatial,devices,panel,back,close:room,id:'rd-learning-'+area+'-'+key,tool:entry.name,worldNode:entry.variant?'B03-lm':entry.node,brandLine:'PharmVR · '+locationName(area)});
}
