import {analyticalMachineNames, brandedMachine} from '../rd-machine-branding/labels';
import {useEffect,useLayoutEffect,useRef,useState} from 'react';
import {useXR} from '@react-three/xr';
import {useAppStore} from '../../stores/useAppStore';
import {useRd,rdCanInput} from '../rd-complex-r01/store';
import {SpatialNotebook} from '../particle-b02/SpatialNotebook';
import {usePilotMode,setPilotMode} from '../particle-b02/pilotStations';
import {useLobbyDialogFocus} from '../../components/lobby/prototype/LobbyControlHelp';
import {consoleTools,electronic,operatingReadout,transitionGate,type GateAction,type InstrumentAudit} from './instrumentCycle';
import {machineSoundClick} from '../polish-r02/useMachineSound';
import {InstrumentModel,LabTerminal} from './InstrumentModel';
import {LabControls,LabShortcut,read,button,type Control} from './LabControls';
import {instruments,stationIds,zones,type LabZone} from './instruments';
import {METHODS,exampleRaw,type Raw,type StationId} from './methods';
import {readSources,readLedger,emptyLedger,mutate,observedFor,compatible,recommendedQuantity,pendingMode,coverage,LEDGER_KEY,type Source,type Action,type Test} from './ledger';
import type {Mode} from '../tablet-b03/trial';
type View='map'|'intake'|'station'|'review';
type Choice={id:string;name:string};
const options=(a:string[])=>a.map(id=>({id,name:id}));
const field=(label:string,value:string,change:(v:string)=>void,hint=''):Control=>({type:'text',label,value,change,hint});
const select=(label:string,value:string,choices:Choice[],change:(v:string)=>void):Control=>({type:'select',label,value,choices,change});
const disp=(v:unknown)=>v==null?'—':String(v);
const srcTitle=(s:Source)=>s.id+' · '+s.condition;
const stageNames=['Komponen','Sampel dan kontrol','Observasi','Hasil'];
function facts(s:Source){return [read('Wadah / lot induk',s.id+' / '+s.parent),read('Kondisi dan jumlah',s.condition+' · '+disp(s.massMg)+' mg · '+disp(s.units)+' unit'),read('Lot akar trial',s.originLot),read('Tujuan / versi asal',s.purpose+' · '+s.modelVersion),read('Asal data',s.provenance==='stability-local'?'Sampel stabilitas R&D · '+s.formulaKey+' · '+s.sourceMode:s.provenance==='pilot-local'?'Alokasi lokal dari jurnal Pilot 04':'Dataset sintetis · '+s.datasetId)];}
const journey=(zone:LabZone)=>window.dispatchEvent(new CustomEvent('pharmvr:c-zone',{detail:zone}));
export default function AnalyticalLab(){
 const area=useRd(s=>s.area),panel=useRd(s=>s.panel),paused=useRd(s=>s.paused||s.hudOpen);
 const nativeXR=useXR().isPresenting,cardboard=useAppStore(s=>s.platform==='cardboard'),spatial=nativeXR||cardboard;
 const selectedMode=usePilotMode(),active=panel==='analytical-lab';
 const [view,setView]=useState<View>('map'),[station,setStation]=useState<StationId>('flow'),[part,setPart]=useState(0);
 const [demo,setDemo]=useState<number|null>(null),[elapsed,setElapsed]=useState(0);
 const [watch,observeMachine]=useState(false);
 const [guard,setGuard]=useState(false),[alarm,setAlarm]=useState(false),[reason,setReason]=useState('');
 const [trace,setTrace]=useState<InstrumentAudit['actions']>([]);
 const resetConsole=()=>{observeMachine(false);setGuard(false);setAlarm(false);setReason('');setTrace([]);};
 const [stage,setStage]=useState(0),[running,run]=useState(false),[cut,cutaway]=useState(false),[progress,advance]=useState(0);
 const [raw,writeRaw]=useState<Raw>({}),[quantity,setQuantity]=useState(''),[interpret,writeInterpret]=useState(''),[comment,writeComment]=useState('');
 const [ticket,setTicket]=useState(''),[reviewId,setReviewId]=useState(''),[compareId,setCompareId]=useState('');
 const [sources,setSources]=useState<Source[]>([]),[book,setBook]=useState(emptyLedger);
 const pinned=pendingMode(book),mode=pinned??selectedMode,previousMode=useRef(mode);
 const [sourceId,pickSource]=useState(''),[sampleId,pickSample]=useState(''),[seen,setSeen]=useState<Raw>({});
 const [error,feedback]=useState(''),[busy,setBusy]=useState(false),lock=useRef(false);
 const [readings,showReadings]=useState(false),[zone,chooseZone]=useState<LabZone>('intake');
 const ref=instruments[station],method=METHODS[station],source=sources.find(s=>s.id===sourceId);
 const samples=book.samples.filter(s=>s.station===station),sample=samples.find(s=>s.id===sampleId);
 const test=book.tests.find(t=>t.id===ticket),selectedTest=book.tests.find(t=>t.id===reviewId);
 const pending=(sid:string)=>book.tests.find(t=>t.sampleId===sid&&t.station===station&&t.status==='digunakan');
 function refresh(){try{setSources(readSources());setBook(readLedger());}catch(e){feedback(String((e as Error).message));}}
 useLayoutEffect(()=>{refresh();const storage=(e:StorageEvent)=>{if(e.key===LEDGER_KEY||e.key?.includes('pharmvr'))refresh();};window.addEventListener('storage',storage);return()=>window.removeEventListener('storage',storage);},[]);
 useLayoutEffect(()=>{
  if((area==='testing'||active)&&pinned&&selectedMode!==pinned)setPilotMode(pinned);
  if(previousMode.current===mode)return;
  previousMode.current=mode;resetConsole();writeRaw({});setSeen({});setQuantity('');writeInterpret('');showReadings(false);setDemo(null);advance(0);run(false);setElapsed(0);feedback('');
 },[area,active,selectedMode,pinned,mode]);
 useEffect(()=>{if(!active||paused){run(false);setDemo(null);}},[active,paused]);
 useEffect(()=>{if(demo===null||paused||!active||mode!=='Training')return;setPart(demo);feedback('Vira · '+ref.parts[demo].function);const id=window.setTimeout(()=>setDemo(demo<2?demo+1:null),2000);return()=>clearTimeout(id);},[demo,paused,active,mode,ref]);
 useEffect(()=>{if(!running||paused)return;const id=window.setInterval(()=>setElapsed(t=>t+1),1000);return()=>clearInterval(id);},[running,paused]);
 useLobbyDialogFocus(active&&!spatial,'[data-c-workbook]');
 function close(){useRd.getState().open(null);run(false);}
 function open(v:View){if(!rdCanInput()||paused)return;feedback('');refresh();setView(v);useRd.getState().open('analytical-lab');}
 function relocate(z:LabZone){useRd.getState().open(null);journey(z);chooseZone(z);}
 function inspect(id:StationId,component=0,go=false){if(!rdCanInput()||paused)return;
  if(go)relocate(instruments[id].zone);setStation(id);setPart(component);
  if(id!==station||!active||view!=='station'){resetConsole();setStage(0);advance(0);run(false);setElapsed(0);setDemo(null);cutaway(false);setQuantity('');writeRaw({});writeInterpret('');setTicket('');pickSample('');showReadings(false);}
  open('station');
 }
 function reception(id=station){setStation(id);setSeen({});pickSource('');relocate('intake');open('intake');}
 function sourceChange(id:string){pickSource(id);setSeen({});feedback('');}
 async function commit(action:Action){
  if(lock.current||paused||!rdCanInput())return;
  if(mode==='Explorer'){feedback('Pilih Training, Practice, atau Assessment untuk mencatat percobaan.');return;}
  lock.current=true;setBusy(true);feedback('');
  try{const updated=await mutate(action);setBook(updated);setSources(readSources());return updated;}
  catch(e){feedback((e as Error).message);}finally{lock.current=false;setBusy(false);}
 }
 function selectSample(id:string){resetConsole();pickSample(id);showReadings(false);writeRaw({});writeInterpret('');advance(0);run(false);setTicket(pending(id)?.id||'');
  const prior=pending(id)?.instrumentGate;setElapsed(prior?.trace.elapsedSeconds??0);if(prior){setAlarm(prior.alarm);setGuard(prior.open);setTrace(prior.trace.actions);}
  const s=samples.find(r=>r.id===id);setQuantity(mode!=='Assessment'&&s?.source.provenance==='synthetic-analytical'?String(recommendedQuantity(station,exampleRaw(station,s.source.form,s.source.datasetId),s.source.form)):'');
 }
 async function operateGuard(kind:GateAction){
  if(!electronic(station)||busy)return;
  const tool=consoleTools[station],note=kind==='trip'?tool.failure:kind==='close'?tool.ready:reason.trim();
  if(!note)return;
  if(mode!=='Explorer'&&!test){feedback('Keluarkan alikuot terlebih dahulu.');return;}
  if(kind==='trip')run(false);
  let next;
  if(test&&mode!=='Explorer'){
   const saved=await commit({type:'instrument',testId:test.id,station,mode,kind,seconds:elapsed,note});
   next=saved?.tests.find(t=>t.id===test.id)?.instrumentGate;if(!next)return;
  }else{next=transitionGate({open:guard,alarm,trace:{version:1,elapsedSeconds:elapsed,actions:trace}},kind,elapsed,note);}
  setGuard(next.open);setAlarm(next.alarm);setTrace(next.trace.actions);if(kind==='correct')setReason('');
  feedback(kind==='trip'?tool.failure:kind==='close'?'Posisi dikembalikan. Catat koreksi dan periksa interlock.':'Koreksi tercatat. Periksa kesiapan sebelum melanjutkan.');
 }
 function mechanism(i:number){
  if(electronic(station)&&alarm){feedback('Interlock aktif. Periksa alat dan selesaikan koreksi.');return;}
  setPart(i);if(mode!=='Explorer'&&!test){feedback('Keluarkan alikuot yang telah diterima untuk memulai pengukuran.');return;}
  if(i===2&&station==='dissolution'&&(!['paddle','basket'].includes(raw.apparatus||'')||!(Number(raw.rpm)>0)||!(Number(raw.temp)>0)||!(Number(raw.volume)>Number(raw.aliquot))||!(Number(raw.aliquot)>0)||!raw.medium?.trim())){feedback('Periksa pengaduk, media, volume, suhu, kecepatan dan alikuot pada metode.');return;}
  if(i!==progress){feedback(i<progress?'Langkah sudah dicatat pada siklus ini.':'Urutan belum sesuai. Periksa posisi sampel dan pengaman.');return;}
  advance(i+1);feedback(mode==='Training'?ref.parts[i].function:'Kontrol dioperasikan · '+ref.parts[i].label);
  if(electronic(station))machineSoundClick(station==='uv'?'uvvis':station);
  if(i===2){run(true);showReadings(false);}
 }
 function guide(){if(mode==='Assessment')return 'Periksa keselamatan dan dokumen metode. Masukkan pengamatan serta interpretasi Anda sendiri.';if(mode==='Training')return 'Vira · '+(progress<3?ref.parts[progress].action+'. '+ref.parts[progress].function:ref.observe);if(mode==='Practice')return 'Amati respons instrumen. Jika urutan terhenti, periksa sampel dan pengaman sebelum melanjutkan.';return method.principle;}
 const closeBook=()=>{close();};
 const list:Control[]=[];
 const setMode=(v:string)=>{if(!pinned&&!lock.current)setPilotMode(v as Mode);};
 const title=view==='intake'?'Penerimaan sampel':view==='review'?'Telaah data dan LIMS':view==='map'?'Ruang 05 · Buku kerja':brandedMachine(analyticalMachineNames[station]);
 const modeControl=pinned?read('Mode percobaan terkunci',pinned+' · Selesaikan pengujian aktif sebelum mengganti mode.'):select('Mode pembelajaran',mode,options(['Explorer','Training','Practice','Assessment']),setMode);
 function resultFields(t:Test){const out:Control[]=[];if(!t.result)return out;if(t.instrument)out.push(read('Operasi instrumen',t.instrument.elapsedSeconds+' s · '+(t.instrument.actions.map(a=>a.note).join(' / ')||'Tanpa interlock tercatat')));out.push(read('Metode dan sumber',t.methodVersion+' · '+(t.datasetId||t.sourceId)),read('Hasil perhitungan',t.result.values.map(v=>v.label+'  '+Number(v.value.toFixed(4))+' '+v.unit).join('\n')),read('Dasar perhitungan',t.result.basis));if(t.result.series?.length)out.push({type:'curve',label:t.station==='dissolution'?'Pelepasan (%) menurut waktu (menit)':'Respons menurut konsentrasi standar (µg/mL)',result:t.result});out.push(read('Interpretasi tersimpan',t.interpretation||'—'));return out;}
 if(view==='map'){
  list.push(modeControl,select('Zona kerja',zone,Object.entries(zones).map(([id,name])=>({id,name})),v=>chooseZone(v as LabZone)),button('Kunjungi zona',()=>relocate(zone)),button('Penerimaan sampel',()=>reception()),button('Telaah hasil',()=>{relocate('review');open('review');}));
  stationIds.forEach(id=>list.push(button(brandedMachine(analyticalMachineNames[id]),()=>inspect(id,0,true))));
 }
 if(view==='intake'){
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
 if(view==='station'){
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
 if(view==='review'){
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
 const worldPart=(id:StationId,i:number)=>{if(active&&view==='station'&&id===station&&stage===1){mechanism(i);return;}inspect(id,i);};
 const menu=(v:View)=>{open(v);if(v==='intake'){setSeen({});sourceChange('');}};
 return <>
 {area==='testing'&&<>{stationIds.map(id=><InstrumentModel key={id} id={id} selected={active&&view==='station'&&station===id} fault={station===id&&alarm} guardOpen={station===id&&guard} component={part} progress={station===id?progress:0} running={station===id&&(running||demo===2)} rpm={Number(raw.rpm)||0} cut={station===id&&cut} referenceAppearance={station===id&&sample?.source.provenance==='synthetic-analytical'} capsuleForm={station===id&&sample?.source.form==='capsule'} basket={!!(station===id&&(raw.apparatus==='basket'||(!raw.apparatus&&sample?.source.form==='capsule')))} paused={paused} onPart={i=>worldPart(id,i)}/>)}<LabTerminal at={[5.2,.94,-5.16]} yaw={Math.PI} label="Penerimaan sampel" onSelect={()=>menu('intake')}/><LabTerminal at={[16.92,.94,-5.16]} yaw={Math.PI} label="LIMS · Telaah data" onSelect={()=>menu('review')}/><SpatialNotebook/></>}
 {area==='pilot'&&<LabTerminal at={[-16.50,.94,-21.97]} label="Pengujian sampel · 05" onSelect={()=>{relocate('intake');menu('intake');}}/>}
 {area==='testing'&&!spatial&&!paused&&!panel&&<LabShortcut onOpen={()=>menu('map')}/>}
 {active&&!paused&&watch&&!spatial&&<LabShortcut label={'Kembali ke HMI · '+analyticalMachineNames[station]} onOpen={()=>observeMachine(false)}/>}
 {active&&!paused&&(!watch||spatial)&&<LabControls key={view} title={title} section={view+'-'+station+'-'+stage} controls={list} message={error} close={closeBook} spatial={spatial}/>}
 </>;
}
