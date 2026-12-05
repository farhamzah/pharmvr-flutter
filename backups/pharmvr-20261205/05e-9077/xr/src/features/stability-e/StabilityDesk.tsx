import {useEffect,useRef,useState} from 'react';
import {Html} from '@react-three/drei';
import {useXR} from '@react-three/xr';
import {LabControls,button,read,type Control,type TestingPanelConfig} from '../analytical-c/LabControls';
import {METHODS,type Form,type StationId} from '../analytical-c/methods';
import {readLedger,type TrialMode} from '../analytical-c/ledger';
import {readBook,type Project,type Formula,type Mode} from '../development-d/notebook';
import {rdCanInput,useRd} from '../rd-complex-r01/store';
import {useAppStore} from '../../stores/useAppStore';
import {getPilotMode,setPilotMode,usePilotMode} from '../particle-b02/pilotStations';
import {SpatialNotebook} from '../particle-b02/SpatialNotebook';
import {useLobbyDialogFocus} from '../../components/lobby/prototype/LobbyControlHelp';
import {readArchive,update,design,place,advance,investigate,allocate,must,numeric,amountUnit,allowedMethods,forms,shelves,topics,decisions,model,type Archive,type Study} from './archive';
import {evidenceForTopic,snapshot,issueDossier,reviewDossier} from './dossier';
import {DevelopmentGuide} from '../development-05e/DevelopmentGuide';
import {archiveRecord,sourceHolds} from '../development-05e/records';
import {useRequiredSceneDevices} from '../../components/scene-ui/SceneDeviceControls';
import {learningPanel} from '../rd-tablet-entry/PressEntry';
import {entryPanel,useEntryActivity,type ActivityMode} from '../rd-universal-entry/route';
import {isStabilityStation,isStudyMode,practiceProject,readPracticeArchive,stabilityStations,
 stationTitles,studyOwner,transferStations,updatePracticeArchive,
 type Station,type StudyMode,type WorkbookContext} from './workbookSession04e';
import {bindChamberPlacement} from './chamberControl';

const formNames:Record<string,string>={tablet:'Tablet',capsule:'Kapsul',granule:'Granul',powder:'Serbuk',suppository:'Suppositoria',ovule:'Ovula'};
const routes={stability:'Stabilitas dan retain',transfer:'Development Review dan transfer'};
type Route=keyof typeof routes;
type StationEntry={station:Station;mode:StudyMode};
type Session=StationEntry&{context:WorkbookContext;owner:string|null};
const startTab:Record<Station,string>={chamber:'Protokol',monitor:'Chamber',retain:'Sampling dan retain',pull:'Sampling dan retain',
 sender:'Unit pengirim',receiver:'Unit penerima'};
const panelActive=()=>useRd.getState().panel==='stability-e'&&rdCanInput()&&!useRd.getState().hudOpen;
const chapter=(id:string,title:string,where:string,how:string,why:string,outcome:string)=>({id,title,where,how,why,outcome});
const practiceProtocol=(f:Formula,revision=0)=>({
 container:f.lot+'/W'+(revision+1),lot:f.lot,origin:'Stok prototipe sintetis 04-E',form:'tablet' as const,
 pack:'Wadah placebo tersegel',purpose:'Amati histori kondisi simulasi dan saldo sampel',
 temp:25,rh:60,toleranceC:2,toleranceRH:5,days:[1,2],stock:12,per:3,retain:3,rack:'S1'
});
const worksheets:Record<Route,string[]>={stability:['Protokol','Chamber','Sampling dan retain','Evaluasi'],transfer:['Ringkasan ilmiah','Unit pengirim','Unit penerima']};
const str=(things:string[])=>things.map(x=>[x,x] as [string,string]);
function choose(label:string,value:string,options:[string,string][],change:(val:string)=>void,id?:string):Control{return {type:'select',label,value,choices:options.map(([key,name])=>({id:key,name})),change,id};}
const nameOf=(s:Study)=>s.container+' · '+s.pack+' · '+s.mode;
function localFile(data:unknown,id:string){const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=id+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);}
function reportMotion(s:Study,door:boolean){window.dispatchEvent(new CustomEvent('pharmvr:e-motion',{detail:{door,temperature:s.readings.at(-1)?.c,humidity:s.readings.at(-1)?.rh,shelf:s.placed?s.rack:'',alarm:s.alarms.some(a=>a.closed==null)}}));}
function chamberStatus(study:Study|undefined){
 if(!study)return 'Menunggu protokol';
 if(study.alarms.some(record=>record.disposition==='hold'))return 'HOLD · disposisi tersimpan';
 const open=study.alarms.find(record=>record.closed==null);
 if(open)return open.recovered==null?'HOLD · excursion':'HOLD · kondisi pulih, investigasi terbuka';
 if(study.interpretation)return 'Evaluasi tersimpan';
 return study.placed?'Wadah pada rak':'Siap penempatan';
}
function chamberReadout(study:Study|undefined){
 if(!study)return ['SETPOINT  — °C  /  — %RH','PEMBACAAN SIMULASI  — °C  /  — %RH',
  'PINTU  Menunggu protokol', chamberStatus(study)].join('\n');
 const latest=study.readings.at(-1);
 const open=study.alarms.find(record=>record.closed==null);
 const due=study.placed?study.days.filter(day=>day*24<=study.hour&&!study.pulls.some(pull=>pull.day===day)):[];
 const next=study.days.find(day=>day*24>study.hour);
 const schedule=!study.placed?'Jadwal mulai setelah penempatan':due.length?'Jatuh tempo '+due.map(day=>'H'+day).join(', '):next!==undefined?'Terdekat H'+next:'Seluruh titik teralokasi';
 return [
  'SETPOINT  '+study.temp+' °C  /  '+study.rh+' %RH',
  'PEMBACAAN SIMULASI  '+(latest?.c??'—')+' °C  /  '+(latest?.rh??'—')+' %RH',
  'TOLERANSI PROTOKOL  ±'+study.toleranceC+' °C  /  ±'+study.toleranceRH+' %RH',
  'PINTU (MODEL)  '+(study.placed?'Ditutup saat penempatan · '+study.rack:'Penutupan belum terkonfirmasi'),
  'JAM MODEL  '+study.hour+' h  ·  '+schedule,
  'STATUS  '+chamberStatus(study),
  ...(open?.recovered==null?[]:['PEMULIHAN  Jam '+open.recovered+' · Menunggu disposisi']),
 ].join('\n');
}
export default function StabilityDesk(){
 const area=useRd(s=>s.area),panel=useRd(s=>s.panel),paused=useRd(s=>s.paused||s.hudOpen),started=useRd(s=>s.started),active=panel==='stability-e';
 const stereo=useAppStore(s=>s.platform==='cardboard'),vr=useXR().isPresenting,spatial=stereo||vr;
 const devices=useRequiredSceneDevices(),entryRef=useRef<HTMLElement>(null),globalMode=usePilotMode();
 const [choiceEntry,chooseEntry]=useState<StationEntry|null>(null),[session,setSession]=useState<Session|null>(null);
 const mode=session?.mode??globalMode;
 const [route,setRoute]=useState<Route>('stability'),[tab,setTab]=useState('Protokol');
 const [archive,book]=useState<Archive>({schema:1,revision:0,studies:[],transfers:[]}),[projects,loadProjects]=useState<Project[]>([]);
 const [projectId,selectP]=useState(''),[formulaId,selectF]=useState(''),[studyId,selectS]=useState(''),[dossierId,selectD]=useState('');
 const [fields,setFields]=useState<Record<string,string>>({}),[message,notify]=useState(''),[busy,setBusy]=useState(false),mutex=useRef(false);
 const reset=()=>{setFields({});notify('');};
 const clearSelection=()=>{selectP('');selectF('');selectS('');selectD('');};
 const reload=(scope=session)=>{
  try{
   if(scope?.context==='standalone'){book(readPracticeArchive(scope.owner,scope.mode));loadProjects([practiceProject(scope.mode)]);}
   else {book(readArchive());loadProjects(readBook().projects);}
  }catch(e){notify((e as Error).message);}
 };
 const open=(id:Route)=>{
  if(!rdCanInput()||useRd.getState().hudOpen)return;
  chooseEntry(null);setSession(null);reload(null);clearSelection();setRoute(id);setTab(worksheets[id][0]);reset();useRd.getState().open('stability-e');
 };
 const launch=(key:string,mode:ActivityMode,keys:readonly Station[])=>{
  const station=keys.find(id=>id===key);
  if(!station||!isStudyMode(mode)||getPilotMode()==='Assessment'||!rdCanInput()||useRd.getState().hudOpen)return false;
  clearSelection();setSession(null);reset();chooseEntry({station,mode});useRd.getState().open('stability-e');
  return useRd.getState().panel==='stability-e';
 };
 useEntryActivity('stability',(key,mode)=>launch(key,mode,stabilityStations),stabilityStations);
 useEntryActivity('review',(key,mode)=>launch(key,mode,transferStations),transferStations);
 const room=()=>{chooseEntry(null);setSession(null);useRd.getState().open(null);};
 const back=(key:Station)=>{chooseEntry(null);setSession(null);useRd.getState().open(entryPanel(key));};
 async function openSession(context:WorkbookContext){
  if(!choiceEntry||!panelActive()||mutex.current)return;
  const next:Session={...choiceEntry,context,owner:studyOwner()};
  const at=next.station;
  mutex.current=true;setBusy(true);reset();
  try{
   let data:Archive;
   if(context==='standalone'){
    const fixture=practiceProject(next.mode),formula=fixture.formulas.at(-1)!;
    data=readPracticeArchive(next.owner,next.mode);
    if((isStabilityStation(at)&&at!=='chamber'&&!data.studies.length)||(at==='receiver'&&!data.dossiers?.length)){
     data=await updatePracticeArchive(next.owner,next.mode,data.revision,a=>{
      if(isStabilityStation(at)&&!a.studies.length){
       const seed=design(a,fixture.id,formula,next.mode,practiceProtocol(formula));
       place(seed);
       if(at==='pull')advance(seed,24,false);
      }
      if(at==='receiver'&&!a.dossiers?.length){
       issueDossier(a,fixture,formula,next.mode,'R&D formulasi','Pengembangan proses','Penyusun simulasi',
        'Telaah dokumen sintetis dan identifikasi kebutuhan tindak lanjut.',true);
      }
     });
    }
    if(!panelActive())return;
    loadProjects([fixture]);selectP(fixture.id);selectF(formula.id);
    selectS(data.studies.filter(study=>study.formula===formula.id).at(-1)?.id??'');
    selectD(data.dossiers?.filter(dossier=>dossier.formula===formula.id).at(-1)?.id??'');
    if(isStabilityStation(at))setFields(Object.fromEntries(Object.entries(practiceProtocol(formula,data.revision))
     .map(([key,value])=>[({purpose:'purpose',toleranceC:'tc',toleranceRH:'trh'} as Record<string,string>)[key]??key,
      Array.isArray(value)?value.join(' '):String(value)])));
   }else{
    data=readArchive();
    loadProjects(readBook().projects);clearSelection();
   }
   book(data);setRoute(isStabilityStation(at)?'stability':'transfer');
   setTab(at==='chamber'&&context==='standalone'&&data.studies.length?'Chamber':startTab[at]);
   setSession(next);chooseEntry(null);
  }catch(e){notify((e as Error).message);}
  finally{mutex.current=false;setBusy(false);}
 }
 useEffect(()=>{
  const event=(e:Event)=>{const id=(e as CustomEvent).detail;if(id==='transfer'||id==='stability')open(id);};
  const changed=(e:StorageEvent)=>{if(e.key?.startsWith('pharmvr.'))reload();};
  window.addEventListener('pharmvr:e-station',event);window.addEventListener('storage',changed);
  return()=>{window.removeEventListener('pharmvr:e-station',event);window.removeEventListener('storage',changed);};
 },[session]);
 useLobbyDialogFocus(active&&!spatial&&!session&&!choiceEntry,'[aria-label="Buku kerja R&D 06–07"]');
 const p=projects.find(v=>v.id===projectId),f=p?.formulas.find(v=>v.id===formulaId)??p?.formulas.at(-1);
 const standalone=session?.context==='standalone';
 const selectedMode=mode as TrialMode;
 const readonly=mode==='Explorer'||busy||!!(session&&session.owner!==studyOwner());
 const filter=<T extends {formula:string;formulaTime:string;project:string;mode:TrialMode}>(x:T)=>x.formula===f?.id&&x.formulaTime===f?.at&&x.project===p?.id&&(mode==='Explorer'||mode===x.mode);
 const studies=archive.studies.filter(filter),s=studies.find(v=>v.id===studyId);
 useEffect(()=>{if(s&&area==='stability')reportMotion(s,false);},[s?.id,area]);
 const dossiers=(archive.dossiers??[]).filter(filter),d=dossiers.find(x=>x.id===dossierId);
 const recent=archive.transfers.find(r=>r.dossier===dossierId);
 const resultRows=()=>{
  if(standalone)return [];
  const ids=new Set(s?.pulls.map(v=>v.id)??[]);
  return readLedger().tests.filter(v=>ids.has(v.sampleId)&&v.result&&s?.mode===v.mode);
 };
 async function store(fn:(a:Archive)=>void,msg:string){
  if(!active||mutex.current||!rdCanInput()||paused||readonly)return;
  mutex.current=true;setBusy(true);
  try{
   const mutate=(a:Archive)=>{must(!session||session.owner===studyOwner(),'Pemilik catatan berubah. Buka kembali stasiun.');fn(a);};
   const fresh=session?.context==='standalone'
    ?await updatePracticeArchive(session.owner,session.mode,archive.revision,mutate)
    :await update(archive.revision,mutate);
   book(fresh);notify(msg);return fresh;
  }catch(e){notify((e as Error).message);reload();}finally{mutex.current=false;setBusy(false);}
 }
 const changeStudy=(fn:(st:Study)=>void,msg:string,door=false)=>store(a=>{const x=a.studies.find(v=>v.id===s?.id&&filter(v)&&v.mode===selectedMode);must(x,'Pilih studi dalam mode asal.');fn(x);},msg).then(next=>{const x=next?.studies.find(v=>v.id===s?.id);if(x)reportMotion(x,door);});
 const get=(k:string,def='')=>fields[k]??def;
 const set=(k:string,v:string)=>setFields(old=>({...old,[k]:v}));
 const C:Control[]=[];const info=(l:string,v:string,id?:string)=>C.push({...read(l,v),id});
 const field=(l:string,k:string,hint='')=>C.push({type:'text',label:l,value:get(k),change:v=>set(k,v),hint,id:k});
 const choice=(l:string,k:string,opts:[string,string][],def='')=>C.push(choose(l,get(k,def),opts,v=>set(k,v),k));
 const b=(l:string,fn:()=>void,off=false,id?:string)=>C.push(button(l,fn,off,false,id));
 const writable=(l:string,fn:()=>void,off=false,id?:string)=>C.push(button(l,fn,off||readonly,true,id));
 const placeContainer=()=>changeStudy(place,'Sampel ditempatkan pada rak.');
 const [inRecord,setInRecord]=useState(false);
 const placeEnabled=active&&!paused&&!inRecord&&panelActive()&&session?.station==='chamber'&&tab==='Chamber'&&!!s&&!s.placed&&!readonly;
 useEffect(()=>{
  if(!placeEnabled)return;
  return bindChamberPlacement(()=>{if(panelActive())void placeContainer();});
 },[placeEnabled,s,archive,session]);
 const station=session?.station;
 let step=chapter('project','Pilih proyek dan versi formula','Daftar proyek R&D.','Pilih catatan sesuai mode beserta versi formula yang sedang ditelaah.',
  'Identitas formula mengikat data terhadap versi yang benar.','Referensi proyek aktif terlihat.');
 let primary:string|undefined;
 const archiveStudySource=()=>{
  if(!p||!f)return [];
  const form=get('form','tablet');
  return p.experiments.filter(e=>e.formula===f.id&&e.mode===mode&&!!e.report&&(
   (form==='powder'&&e.run.caseId==='S03-POWDER')||(form==='ovule'&&e.run.caseId==='S13-OVU')||
   (form==='suppository'&&e.run.caseId==='S13-SUP')));
 };
 if(active&&!choiceEntry){
 if(!session)C.push(choose('Mode pembelajaran',mode,str(['Explorer','Training','Practice','Assessment']),v=>{setPilotMode(v as Mode);selectS('');selectD('');reset();}),
 choose('Lembar kerja',tab,str(worksheets[route]),v=>{setTab(v);reset();}));
 if(session){
  if(station==='chamber'||station==='monitor')info('Monitor instrumen',chamberReadout(s),'chamber-hmi');
  info('Asal konteks',standalone?'Dataset sintetis 04-E · catatan latihan perangkat':'Catatan pengembangan sesuai versi formula · status sinkronisasi akun terpisah');
  if(station==='chamber'&&s)b(tab==='Chamber'?'Lihat protokol':'Buka chamber',()=>setTab(tab==='Chamber'?'Protokol':'Chamber'),false,'chamber-tab');
  if(station==='sender')b(tab==='Unit pengirim'?'Buka ringkasan ilmiah':'Ke unit pengirim',
   ()=>setTab(tab==='Unit pengirim'?'Ringkasan ilmiah':'Unit pengirim'),false,'sender-summary');
 }
 if(!session&&mode==='Training')info('Vira',route==='stability'?'Rancang studi berdasarkan bentuk dan kemasan. Amati histori sejak penempatan, lalu periksa saldo studi dan retain sebelum mengambil sampel.':'Periksa asal bukti, bandingkan versi dan diskusikan gap antara unit pengirim dan penerima sebelum memberikan keputusan.');
 C.push(choose('Proyek R&D',p?.id??'',[['','Pilih proyek'],...str(projects.map(v=>v.id))],v=>{selectP(v);selectF('');selectS('');selectD('');reset();},'project'));
 if(f&&p)C.push(choose('Versi formula',f.id,str(p.formulas.map(v=>v.id)),v=>{selectF(v);selectS('');selectD('');reset();},'formula'));
 else {info('Asal formula','Gunakan versi formula yang dicatat di ruang 01.');b('Ke desain formula',()=>location.assign('?dev=design'));}
 if(p&&f&&route==='stability'){
 C.push(choose('Studi stabilitas',s?.id??'',[['','Studi baru'],...studies.map(v=>[v.id,nameOf(v)] as [string,string])],v=>{selectS(v);if(session?.station==='chamber')setTab(v?'Chamber':'Protokol');reset();},'study'));
 if(tab==='Protokol'){
 if(!s){const form=get('form','tablet') as Form;info('Penerimaan prototipe','Catat wadah fisik simulasi yang diterima dan dokumen penyerahan. Setiap studi memakai satu sesi chamber virtual mandiri. Identitas sumber dari luar harus ditandai sebagai deklarasi penerimaan.');
 choice('Bentuk prototipe','form',forms.map(k=>[k,formNames[k]]),'tablet');
 const trials=archiveStudySource();
 const sourceMode=standalone?'practice':session?'':'intake';
 const sourceOptions:[string,string][]=standalone?[['practice','Wadah latihan yang disediakan']]:session?
  [['','Pilih percobaan/formula asal']]:[['intake','Terima prototipe dengan dokumen sumber']];
 choice('Asal prototipe','src',[...sourceOptions,...(standalone?[]:trials.map(x=>[x.run.id,x.run.caseId+' · '+x.run.id] as [string,string]))],sourceMode);
 step=chapter('protocol','Siapkan protokol simulasi','Lembar protokol stabilitas.',
  'Cocokkan lot dan wadah sumber, lalu catat kemasan, kondisi, jadwal penarikan, dan saldo.',
  'Identitas dan neraca wajib tersedia sebelum penempatan.','Protokol tersimpan dan wadah siap ditempatkan di chamber.');
 primary='design';
 const chosenTrial=trials.find(x=>x.run.id===get('src'));if(chosenTrial?.portions&&form==='powder')choice('Wadah pulveres asal','slice',chosenTrial.portions.containers.map(v=>[v.id,v.id+' · '+v.g+' g']),chosenTrial.portions.containers[0]?.id);
 field('ID wadah sumber','container');field('Lot sampel','lot');field('Dokumen penyerahan atau catatan pengeluaran','origin');field('Sistem kemasan dan penutup','pack');field('Tujuan serta alasan kondisi','purpose');
 field('Target suhu (°C)','temp');field('Target kelembapan (%RH)','rh');field('Toleransi suhu studi (±°C)','tc');field('Toleransi kelembapan (±%RH)','trh');
 field('Jadwal pengambilan (hari simulasi)','days','Pisahkan hari dengan spasi');field('Jumlah diterima ('+amountUnit(form)+')','stock');field('Jumlah tiap pengambilan ('+amountUnit(form)+')','per');field('Jumlah retain ('+amountUnit(form)+')','retain');choice('Rak chamber','rack',str([...shelves]),'S1');
 writable('Simpan protokol stabilitas',async()=>{let id='';const out=await store(a=>{const chosen=trials.find(x=>x.run.id===get('src'));const src=get('src',sourceMode);must((standalone&&src==='practice')||(!session&&src==='intake')||chosen,'Percobaan asal tidak cocok dengan versi, bentuk atau mode.');const lot=get('lot').trim(),stock=numeric(get('stock'));let originContainer:string|undefined;let origin=get('origin').trim(),container=get('container').trim();
 must(origin&&container,'Isi dokumen penyerahan dan ID wadah.');
 if(chosen){must(lot===chosen.run.lotId,'Lot sampel berbeda dari lot percobaan.');const prefix=chosen.run.id+' / ';const portion=chosen.portions?.containers.find(v=>v.id===get('slice',chosen.portions?.containers[0]?.id));if(form==='powder')must(portion,'Pilih wadah pulveres yang memiliki catatan timbang.');originContainer=form==='powder'?portion?.id:chosen.run.id+'/tray';const used=a.studies.filter(st=>st.project===p.id&&st.formula===f.id&&st.originRun===chosen.run.id&&st.originContainer===originContainer).reduce((n,st)=>n+st.stock,0);
 const available=form==='powder'?Math.round((portion?.g??0)*1000):Number(chosen.run.facts['Rongga terisi']);must(available>0&&used+stock<=available,'Jumlah penerimaan melebihi hasil sumber yang tersedia.');origin=prefix+originContainer+' / '+origin;}
 else origin=(standalone?'Latihan sintetis / ':'Penerimaan dinyatakan pengguna / ')+origin;
 const planned=get('days').trim();must(planned,'Tentukan jadwal pengambilan.');id=design(a,p.id,f,selectedMode,{container,lot,origin,originRun:chosen?.run.id,originContainer,form,pack:get('pack'),purpose:get('purpose'),temp:numeric(get('temp')),rh:numeric(get('rh')),toleranceC:numeric(get('tc')),toleranceRH:numeric(get('trh')),days:planned.split(/[ ,;]+/).map(Number),per:numeric(get('per')),retain:numeric(get('retain')),stock,rack:get('rack','S1')}).id;},'Protokol studi tersimpan.');if(out){selectS(id);setTab('Chamber');setFields({});}},false,'design');}
 else info('Protokol tersimpan',s.pack+' · '+s.purpose+' · '+s.origin+' · '+s.temp+' °C / '+s.rh+' %RH · hari '+s.days.join(', '));
 }
 if(s){
 info('Identitas studi',s.id+' · '+s.formula+' · '+s.lot+' · '+s.container+' · '+s.mode);
 if(tab==='Chamber'){
 step=chapter('place','Tempatkan wadah pada rak','Gagang chamber dan panel penempatan.',
  'Periksa posisi rak lalu pilih penempatan. Di chamber, gagang 3D menjalankan tindakan yang sama.',
  'Catatan waktu dimulai ketika wadah ditempatkan.','Histori memuat pembacaan penempatan.');
 primary='place';
 info('Posisi dan kondisi',s.id+'/CH/'+s.rack+' · '+(s.placed?'ditempati':'direncanakan')+' · '+s.temp+' ± '+s.toleranceC+' °C / '+s.rh+' ± '+s.toleranceRH+' %RH');
 if(!s.placed){
  if(station==='monitor')info('Menunggu penempatan','Tempatkan wadah melalui lemari uji stabilitas sebelum memantau.');
  else writable('Masukkan wadah dan tutup chamber',placeContainer,false,'place');
 }
 else{
 step=chapter('monitor','Amati perubahan kondisi','Riwayat suhu dan kelembapan.',
  'Simulasikan waktu berjalan lalu bandingkan pembacaan terakhir dengan target protokol.',
  'Penyimpangan tercatat bersama kondisi pemulihannya.','Histori pembacaan bertambah dan status penyimpangan diperbarui.');
 primary='advance';
 info('Jam simulasi dipercepat',s.hour+' jam sejak penempatan · '+model+' · pembacaan sintetis','hour');
 field('Majukan waktu (jam simulasi)','hours','1–168');choice('Peristiwa alat','event',[['normal','Operasi normal atau pemulihan'],['fault','Simulasikan gangguan kendali']],'normal');
 writable('Majukan dan rekam kondisi',()=>changeStudy(x=>advance(x,numeric(get('hours')),get('event','normal')==='fault'),'Histori kondisi diperbarui.'),!!s.interpretation,'advance');
 const history=s.readings.slice(-60);for(const [k,unit] of [['c','°C'],['rh','%RH']] as const){C.push({type:'plot',label:k==='c'?'Riwayat suhu':'Riwayat kelembapan',xLabel:'Jam simulasi',yLabel:unit,lines:[{name:unit,points:history.map(v=>({x:v.hour,y:v[k]}))}]});}
 info('Pembacaan terakhir',history.slice(-4).map(r=>r.hour+' jam · '+r.c+' °C · '+r.rh+' %RH · '+r.event).join('\n'));}
 const alarm=s.alarms.find(v=>v.closed==null);if(alarm){
 if(alarm.recovered!=null){
  step=chapter('investigate','Telaah penyimpangan yang pulih','Formulir investigasi.',
   'Catat penyebab, dampak, tindakan dan disposisi sebelum menutup investigasi.',
   'Pemulihan kondisi tidak otomatis mengubah status penahanan.','Riwayat tetap menyimpan penyimpangan dan keputusan.');
  primary='investigate';
 }
 info('Alarm excursion',alarm.id+' · awal teramati jam '+alarm.start+' · pemulihan '+(alarm.recovered??'belum teramati'));
 field('Temuan investigasi','cause');field('Dampak pada sampel dan keputusan penanganan','impact');field('Tindakan koreksi','action');
 choice('Disposisi sampel setelah investigasi','disposition',[['','Pilih'],['hold','Tahan sampel'],['investigational','Izinkan pengambilan untuk pengujian investigatif']]);
 writable('Tutup investigasi',()=>changeStudy(x=>investigate(x,alarm.id,get('cause'),get('impact'),get('action'),get('disposition')),'Investigasi dan tindakan tersimpan.'),false,'investigate');}
 }
 if(tab==='Sampling dan retain'){
 const retainOnly=station==='retain';
 step=retainOnly?chapter('retain','Verifikasi identitas sampel simpan','Arsip retain dan catatan protokol.',
  'Bandingkan lot, wadah dan jumlah cadangan dengan riwayat penerimaan.','Retain dicadangkan terpisah dari alikuot uji.','Identitas dan jumlah retain dapat ditelaah tanpa mengurangi saldo.'):
  chapter('allocation','Alokasikan titik penarikan','Jadwal dan saldo studi.',
   'Pilih hari yang jatuh tempo dan metode yang sesuai. Telaah status HOLD sebelum meminta alokasi.',
   'Satu titik terjadwal menghasilkan satu ID alikuot yang dapat ditelusuri.','Alikuot tercatat tanpa mengurangi retain.');
 primary=retainOnly?'retain-check':'allocate';
 info('Retain tersimpan',s.id+'/R1 · '+s.retain+' '+amountUnit(s.form)+' · disisihkan saat penerimaan','retain');
 info('Jadwal dan saldo',s.days.map(d=>'H'+d+' · '+(s.pulls.some(p=>p.day===d)?'dialokasikan':d*24<=s.hour?'jatuh tempo':'terjadwal')).join('\n')+'\nTersedia untuk studi '+(s.stock-s.retain-s.pulls.reduce((n,v)=>n+v.qty,0))+' '+amountUnit(s.form));
 if(retainOnly)b('Cocokkan identitas retain',()=>notify('Retain '+s.id+'/R1 · lot '+s.lot+' · wadah sumber '+s.container+' · '+s.retain+' '+amountUnit(s.form)+'.'),false,'retain-check');
 if(!retainOnly){
 choice('Titik pengambilan','day',s.days.map(d=>[String(d),'Hari '+d]),String(s.days[0]));const methods=allowedMethods(s.form);choice('Metode tujuan Ruang 05','method',methods.map(k=>[k,METHODS[k].label]),methods[0]);
 writable('Tarik alikuot untuk Ruang 05',()=>changeStudy(x=>{const k=get('method',methods[0]) as StationId;allocate(x,Number(get('day',String(s.days[0]))),k,METHODS[k].version);},standalone?'Alikuot simulasi tercatat di catatan latihan.':'Wadah pengujian dialokasikan ke Ruang 05.'),false,'allocate');
 s.pulls.forEach(v=>info('Alikuot hari '+v.day,v.id+' · '+v.qty+' '+amountUnit(s.form)+' · '+v.method+' · jam '+v.hour));
 if(standalone)info('Tujuan','Alikuot latihan tetap tercatat pada catatan perangkat 04-E.');
 else b('Buka penerimaan Ruang 05',()=>location.assign('?lab=intake'),false,'to-intake');
 }}
 if(tab==='Evaluasi'){const results=resultRows();info('Hasil LIMS',results.map(t=>t.id+' · '+t.methodVersion+' · '+t.result!.values.map(v=>v.value+' '+v.unit).join(', ')+' · '+t.interpretation).join('\n')||'Belum ada hasil yang tertaut.');
 info('Riwayat penyimpangan',s.alarms.map(a=>a.id+' · '+(a.closed==null?'terbuka':'ditutup jam '+a.closed+' · '+a.impact+' · '+(a.disposition==='hold'?'ditahan':a.disposition==='investigational'?'pengujian investigatif':'keputusan historis'))).join('\n')||'Belum ada excursion yang teramati.');
 if(s.interpretation)info('Telaah studi',s.interpretation);else{field('Interpretasi, keterbatasan dan rencana berikut','studyNote');writable('Simpan evaluasi studi',()=>changeStudy(x=>{must(x.pulls.length===x.days.length&&x.pulls.every(v=>results.some(t=>t.sampleId===v.id))&&x.alarms.every(v=>v.closed!=null),'Perlu hasil tiap titik terjadwal dan seluruh investigasi tertutup.');must(get('studyNote').trim().length>=8,'Tuliskan telaah mandiri.');x.interpretation=get('studyNote').trim();},'Evaluasi stabilitas tersimpan.'));}
 info('Batas interpretasi','Data latihan lokal. Masa simpan produk memerlukan data dan evaluasi yang tervalidasi.');b('Ke telaah transfer',()=>location.assign('?dev=transfer'));}
 }else if(tab!=='Protokol')info('Studi diperlukan','Pilih studi tersimpan atau buka Protokol untuk merancang studi.');
 }
 if(p&&f&&route==='transfer'){
 const packet=snapshot(p,f,selectedMode,archive,standalone);
 if(mode!=='Assessment'){
  const currentHolds=sourceHolds(packet);
  const dossierHolds=d?sourceHolds(d.packet):[];
  if(currentHolds.length)info('HOLD pada sumber bukti saat ini',currentHolds.map(r=>r.label+' · '+r.value).join('\n'),'development-source-hold');
  if(dossierHolds.length)info('HOLD saat dossier dibekukan',dossierHolds.map(r=>r.label+' · '+r.value).join('\n'),'development-dossier-hold');
 }
 if(tab==='Ringkasan ilmiah'){
 info('Formula dan sasaran',f.id+' · '+f.brief+' · QTPP '+f.target+' · CQA '+f.cqa);info('Perbandingan versi',packet.formulaHistory.map(v=>v.id+' · '+v.ingredient+' '+v.percent+'% + '+v.base+' '+(100-v.percent)+'% · '+v.cqa).join('\n'));
 info('CMA / CPP dan kontrol',packet.risk.map(r=>r.cma+' / '+r.cpp+' · '+r.priority+' · '+r.control).join('\n')||'Belum dicatat.');
 info('Eksperimen dan preformulasi',[...packet.experiments.map(r=>r.method+' · '+r.report),...packet.preform.map(r=>r.pair+' · '+r.argument)].join('\n')||'Belum tersedia pada mode ini.');
 info('Pilot dan LIMS',packet.pilot?packet.pilot.pilotLot+' · '+packet.pilotResults.map(l=>l.method+' · '+l.values.map(v=>v.value+' '+v.unit).join(', ')).join('\n'):'Belum ada transaksi pembentukan lot pada mode ini.');
 info('Stabilitas dan hasil',packet.stability.map(t=>t.id+' · '+(t.interpretation||'studi berjalan')).join('\n')+'\n'+packet.stabilityResults.map(t=>t.id+' · '+t.method+' · '+t.results?.values.map(v=>v.value+' '+v.unit).join(', ')).join('\n'));
 }
 if(tab==='Unit pengirim'){
 step=chapter('sender','Bekukan dossier pengirim','Lembar unit pengirim.',
  'Periksa versi formula, bukti dan lingkup. Isi unit pengirim, unit penerima dan penyusun.',
  'Dossier mengunci versi bukti yang diterima untuk telaah.','Dossier tersedia di meja unit penerima.');
 primary='issue';
 if(d)info('Dossier dibekukan',d.id+' · '+d.formula+' · '+d.sending+' → '+d.receiving,'issued');
 field('Unit pengirim','from');field('Unit penerima','to');field('Penyusun unit pengirim','author');field('Tujuan, batas dan lingkup transfer','objective');
 writable('Terbitkan dossier pengirim',async()=>{let id='';const next=await store(a=>{id=issueDossier(a,p,f,selectedMode,get('from'),get('to'),get('author'),get('objective'),standalone).id;},'Dossier pengirim tersimpan.');if(next){selectD(id);if(!session)setTab('Unit penerima');setFields({});}},false,'issue');}
 if(tab==='Unit penerima'){
 step=chapter('receiver','Telaah kesiapan unit penerima','Lembar unit penerima.',
  'Pilih dossier pengirim, lalu catat gap, dasar keputusan, risiko residual, kendali, dan tindak lanjut.',
  'Penelaah penerima berbeda dari penyusun dan rekomendasi R&D mempertahankan batas kewenangannya.',
  'Keputusan penerima tercatat bersama rujukan dossier.');
 primary='review';
 C.push(choose('Dossier pengirim',d?.id??'',[['','Pilih dossier'],...dossiers.map(t=>[t.id,t.id+' · '+t.sending+' → '+t.receiving] as [string,string])],v=>{selectD(v);reset();},'dossier'));
 if(d){info('Serah terima simulasi',d.sending+' → '+d.receiving+' · '+d.author+' · '+d.objective+' · '+d.at);
 if(recent)info('Keputusan R&D',recent.decision+' · '+recent.rationale+' · '+recent.next,'decision-record');else{
 field('Penelaah unit penerima','reviewer');
 for(const [i,topic] of topics.entries()){choice('Kesiapan · '+topic,'g'+i,[['','Pilih'],...str(['Siap','Butuh verifikasi','Ada gap'])]);field('Bukti atau gap · '+topic,'b'+i);choice('Rujukan dossier · '+topic,'ref'+i,[['','Pilih bukti'],...str(evidenceForTopic(d.packet,topic))]);}
 field('Risiko residual','residual');field('Strategi pengendalian','control');choice('Keputusan R&D','decision',[['','Pilih'],...str(decisions)]);field('Dasar keputusan','reason');field('Tindak lanjut dan penanggung jawab','next');
 writable('Rekam keputusan penerima',()=>store(a=>reviewDossier(a,p,f,selectedMode,d.id,get('reviewer'),get('decision'),get('reason'),get('residual'),get('control'),get('next'),topics.map((topic,i)=>({topic,status:get('g'+i),basis:get('b'+i),evidenceRef:get('ref'+i)})),standalone),'Keputusan R&D tersimpan.'),false,'review');}
 b('Unduh dossier dan keputusan',()=>localFile({sender:d,receiver:recent??null,authority:'Simulasi lokal R&D'},d.id));}
 info('Kewenangan','Peran pengirim dan penerima disimulasikan secara lokal. Keputusan disimpan sebagai rekomendasi pengembangan. Pelulusan batch memerlukan kewenangan QA.');}
 }
 }
 const shortcut=area==='stability'?'stability':area==='review'?'transfer':null;
 const present:TestingPanelConfig|undefined=session?{
  entry:session.station,worldNode:'E.station.'+session.station,mode:session.mode,context:session.context,
  development:active&&mode!=='Assessment'?archiveRecord(session.station,session.context,session.mode,p,f,s,d,recent):undefined,onRecordVisible:setInRecord,
  kind:session.station==='chamber'||session.station==='monitor'?'electronic':session.station==='retain'||session.station==='pull'?'manual':'terminal',
  displayFirst:session.station==='chamber'||session.station==='monitor',
  step,primary,sourceAuthority:standalone?'synthetic-device':'development-workspace',
  status:route==='stability'?chamberStatus(s):undefined,
  back:()=>back(session.station),
  help:'Periksa identitas dan kelengkapan dokumen. Gunakan catatan dan pembacaan untuk menentukan tindakan berikutnya.'
 }:undefined;
 return <>
  {shortcut&&started&&!panel&&!paused&&!spatial&&<Html wrapperClass="rd-host-overlay c-short-layer" onOcclude={()=>{}} style={{position:'absolute',inset:0,pointerEvents:'none'}}>
   <div className="c-short" style={{top:area==='review'?'auto':undefined,bottom:area==='review'?78:undefined}}>
    <button onClick={()=>open(shortcut)}>{shortcut==='stability'?'Studi stabilitas':'Dossier transfer'}</button>
   </div>
  </Html>}
  {active&&!paused&&choiceEntry&&<DevelopmentGuide area={isStabilityStation(choiceEntry.station)?'stability':'review'} entry={choiceEntry.station} owner="stability-e" training={choiceEntry.mode==='Training'&&!busy} spatial={spatial} room={room}>{demo=>learningPanel({
   step:'stability-context',title:stationTitles[choiceEntry.station],
   text:message||'Pilih asal dokumen dan sampel untuk kegiatan ini.',
   actions:[
    ...demo,{id:'standalone',label:'Latihan Satu Alat',description:'Gunakan sampel atau dokumen sintetis yang tersedia.',disabled:busy,run:()=>void openSession('standalone')},
    {id:'integrated',label:'Proses Terintegrasi',description:'Gunakan catatan, lot atau dossier pengembangan yang sudah ditelusuri.',disabled:busy,run:()=>void openSession('integrated')},
    {id:'back',label:'Kembali ke alat',run:()=>back(choiceEntry.station)},
    {id:'room',label:'Kembali ke ruangan',run:room}
   ],spatial,devices,panel:entryRef,close:room,back:()=>back(choiceEntry.station),
   id:'stability-context-'+choiceEntry.station,worldNode:'E.station.'+choiceEntry.station,
   brandLine:'PharmVR · '+(isStabilityStation(choiceEntry.station)?'Studi Stabilitas':'Transfer Teknologi'),tool:stationTitles[choiceEntry.station]
  })}</DevelopmentGuide>}
  {active&&!paused&&!choiceEntry&&<><LabControls facility="R&D 06–07"
   title={station?stationTitles[station]:routes[route]} context={route==='stability'?'06 · STABILITY DEVELOPMENT':'07 · TECHNOLOGY TRANSFER'}
   section={route+tab+projectId+studyId+dossierId} controls={C} message={message} spatial={spatial} close={room} testing={present}/>
   {spatial&&!inRecord&&<SpatialNotebook/>}
  </>}
 </>;
}
