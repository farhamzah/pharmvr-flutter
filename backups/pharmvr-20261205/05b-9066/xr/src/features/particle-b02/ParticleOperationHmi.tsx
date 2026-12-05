import {useEffect,useLayoutEffect,useRef,useState} from 'react';
import {Html} from '@react-three/drei';
import {useThree} from '@react-three/fiber';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import {useLobbyDialogFocus} from '../../components/lobby/prototype/LobbyControlHelp';
import UnifiedInteractable from '../../components/navigation/UnifiedInteractable';
import {useRequiredSceneDevices} from '../../components/scene-ui/SceneDeviceControls';
import {SceneSpatialPanel,type SpatialAction} from '../../components/scene-ui/SceneSpatialPanel';
import {learningPanel} from '../rd-tablet-entry/PressEntry';
import {learningChoices} from '../rd-tablet-entry/press';
import {placeBesideEquipment} from '../rd-universal-entry/panelPlacement';
import {reserveScenePicture} from '../rd-universal-entry/picture';
import {speakVira,stopVira} from '../vira/ViraSpeechService';
import {statusText,type SpectatorStatus} from './PilotReadout';
import {commonParticleFields,particleGuidance,particleUnits,type ParticleCommand,type ParticleContext,type ParticleGuideStep,type ParticleLearningMode,type ParticleNumberField} from './particleOperation';
import {enterNote} from './spatialNotes';
import {readStandaloneParticleHistory,replayStandaloneParticle} from './standaloneParticle';
import type {Material,Request,Station,Study,Transfer} from './experiment';
import {rdCanInput,useRd} from '../rd-complex-r01/store';
import {getPilotMode} from './pilotStations';
import {ParticleDemo} from './ParticleDemo';
import {hasParticleLesson} from './particleDemoLessons';
import './particleOperationHmi.css';

const canViewMechanism=()=>rdCanInput()&&!useRd.getState().hudOpen&&useRd.getState().panel==='particle'&&getPilotMode()!=='Assessment';

export type {ParticleCommand,ParticleGuideStep} from './particleOperation';

export type ParticleContextProps={station:Station;mode:ParticleLearningMode;spatial:boolean;busy:boolean;error:string|null;
  integratedLots:readonly Material[];integratedUnavailable?:string|null;onStandalone:()=>void;onIntegrated:(source:string)=>void;
  onPrepareIntegrated?:()=>void;onBack:()=>void;onRoom:()=>void;};

const numberFormat=new Intl.NumberFormat('id-ID',{maximumFractionDigits:2});
const display=(value:number)=>Number.isFinite(value)?numberFormat.format(value):'—';
const contextLabels:Record<ParticleContext,string>={standalone:'Latihan Satu Mesin',integrated:'Proses Terintegrasi'};
const node=(station:Station)=>'B02-station-'+station;

export function ParticleContextChoice(p:ParticleContextProps) {
  const devices=useRequiredSceneDevices(),panel=useRef<HTMLElement>(null);
  const [integrated,showIntegrated]=useState(false),[demo,setDemo]=useState(false);
  const unit=particleUnits[p.station];
  const actions:(SpatialAction&{description?:string})[]=[];
  const add=(id:string,label:string,run:()=>void,description?:string)=>actions.push({id,label,run,description,disabled:p.busy});
  let text='Pilih sumber bahan untuk mulai mengoperasikan mesin.';
  if(integrated){
    text=p.integratedUnavailable??(p.integratedLots.length?'Pilih alikuot yang cocok dari lot aktif. Identitas lot mengikuti hasil.':'Alikuot dengan kondisi yang sesuai belum tersedia dari proses sebelumnya. Gunakan bahan latihan atau siapkan lot terintegrasi.');
    if(!p.integratedUnavailable)for(const [index,lot] of p.integratedLots.entries()){
      add(`lot-${index}`,`Gunakan ${lot.id}`,()=>p.onIntegrated(lot.id),`${lot.condition} · ${display(lot.remaining)} g`);
    }
    add('standalone','Langsung belajar menjalankan mesin',p.onStandalone,'Gunakan bahan simulasi yang disiapkan sistem.');
    if(p.onPrepareIntegrated)add('prepare-integrated','Buka persiapan lot proses',p.onPrepareIntegrated);
    add('contexts','Kembali ke pilihan bahan',()=>showIntegrated(false));
  }else{
    if(p.mode==='Training'&&hasParticleLesson(p.station))add('mechanism','Demonstrasi mekanisme',()=>{if(canViewMechanism())setDemo(true);},'Amati gerak alat dan perubahan bahan bersama Vira.');
    add('standalone','Langsung belajar menjalankan mesin',p.onStandalone,'Latihan Satu Mesin · bahan yang sesuai sudah disiapkan.');
    add('integrated','Gunakan hasil proses sebelumnya',()=>showIntegrated(true),'Proses Terintegrasi · pilih alikuot yang bisa ditelusuri ke lot aktif.');
  }
  add('back','Kembali ke mesin',p.onBack);
  add('room','Kembali ke ruangan',p.onRoom);
  const step=integrated?'particle-lots':'particle-context';
  if(p.busy)text='Menyiapkan alikuot. '+text;
  if(p.error)text=p.error+' '+text;
  if(demo&&p.mode==='Training'&&hasParticleLesson(p.station))return <ParticleDemo station={p.station} spatial={p.spatial} allowed={canViewMechanism} back={()=>setDemo(false)} room={p.onRoom}/>;
  return learningPanel({step,title:integrated?contextLabels.integrated:learningChoices[p.mode].label,text,actions,spatial:p.spatial,devices,panel,
    back:p.onBack,close:p.onRoom,id:`particle-${p.station}`,worldNode:node(p.station),brandLine:`PharmVR · ${unit.title}`,tool:unit.title});
}

export type ParticleOperationHmiProps={
  station:Station;mode:ParticleLearningMode;context:ParticleContext;spatial:boolean;study:Study;request:Request;sources:readonly Material[];
  identity:boolean;configured:boolean;loaded:boolean;locked:boolean;status:SpectatorStatus;blocker:string|null;alarm:string|null;
  running:boolean;busy:boolean;canCollect:boolean;elapsedSeconds:number;result?:Transfer;history:readonly {text:string;at:number}[];
  onObserve?:()=>void;returnToResults?:boolean;step:ParticleGuideStep;message:string;cutaway?:boolean;onCommand:(command:ParticleCommand)=>void;
  onEdit:(patch:Partial<Request>)=>void;onSource:(id:string)=>void;onRestart?:()=>void;onBack:()=>void;onRoom:()=>void;
};

type Tab='operate'|'settings'|'results';
const tabs:Record<Tab,string>={operate:'Operasi',settings:'Setelan',results:'Hasil'};
const stepTab=(step:ParticleGuideStep):Tab=>step==='settings'?'settings':step==='result'?'results':'operate';
const practiceHint='Cocokkan asal alikuot dengan alat yang dipilih. Amati status pengunci dan bandingkan massa keluaran dengan catatan masukan.';
const fractionNames=['Ayakan atas','Ayakan bawah','Pan'];
const timeText=(seconds:number)=>`${Math.floor(seconds/60)}:${String(Math.floor(seconds%60)).padStart(2,'0')}`;
const isEditable=(p:ParticleOperationHmiProps)=>!p.running&&!p.busy&&!p.canCollect;
const guideText=(g:ReturnType<typeof particleGuidance>)=>`${g.title}. ${g.where} ${g.how} ${g.why} ${g.outcome}`;

function moisture(study:Study,id:string) {
  const material=study.materials.find(m=>m.id===id);
  return material?.grams?display(100*material.water/material.grams)+'%':'—';
}

function resultText(p:ParticleOperationHmiProps) {
  const t=p.result;
  if(!t)return 'Hasil tampil setelah penampungan berhasil.';
  const model=p.station==='fbd'?` Kadar air model basis basah ${moisture(p.study,t.source)} → ${moisture(p.study,t.child)}. LOD memerlukan pengukuran terpisah.`:'';
  const fractions=t.fractions?.map((mass,i)=>`${fractionNames[i]} ${display(mass)} g (${display(100*mass/t.input)}%).`).join(' ')??'';
  return `${p.step==='result'?'Hasil penampungan':'Hasil sebelumnya'} ${t.child}. ${t.condition}. ${t.input} + ${t.added} − ${t.loss} − ${t.evaporation} = ${t.output} g.${model} ${fractions}`;
}

function preparations(p:ParticleOperationHmiProps,focus?:ParticleGuideStep) {
  const unit=particleUnits[p.station];
  const list:{step:ParticleGuideStep;id:ParticleCommand;label:string;state:string;disabled?:boolean}[]=[
    {step:'identity',id:'verify',label:'Periksa identitas bahan',state:p.identity?'Identitas diperiksa':'Identitas bahan',disabled:p.identity||!p.request.source},
    {step:'configure',id:'configure',label:unit.setup.label,state:p.configured?unit.setup.accepted:'Konfigurasi belum siap',disabled:p.configured},
    {step:'load',id:'load',label:unit.intake,state:p.loaded?'Bahan dimuat':`Muatan ${display(p.request.grams)} g`,disabled:p.loaded||!p.request.source},
    {step:'lock',id:p.locked?'unlock':'lock',label:p.locked?'Buka pengunci':unit.latch,state:p.locked?'Pengunci siap':'Pengunci terbuka'},
  ];
  return list.filter(item=>!focus||focus===item.step);
}

function Preparation(p:ParticleOperationHmiProps&{focus?:ParticleGuideStep}) {
  const q=p.request,unit=particleUnits[p.station];
  const stock=p.study.materials.find(material=>material.id===q.source);
  const rows=preparations(p,p.focus);
  return <>
    {(!p.focus||p.focus==='source'||p.focus==='identity')&&<fieldset className="particle-hmi-group" disabled={!isEditable(p)}>
      <legend>Asal bahan</legend>
      <small>{p.context==='standalone'?'Lot latihan':'Lot proses'} · {p.study.lot}</small>
      {p.sources.length>0&&<label>Alikuot sumber<select value={q.source} onChange={event=>p.onSource(event.currentTarget.value)}>
        <option value="">Pilih bahan</option>{p.sources.map(source=><option key={source.id} value={source.id}>{source.id} · {source.condition} · {display(source.remaining)} g</option>)}
      </select></label>}
      {stock&&<p><strong>{stock.condition}</strong> · sisa {display(stock.remaining)} g {p.station==='fbd'&&<span>· kadar air model {moisture(p.study,stock.id)} basis basah</span>}</p>}
      {!p.sources.length&&<p>Alikuot yang sesuai sudah habis atau belum tersedia. Buka hasil yang tercatat atau pilih bahan lain dari konteks yang sesuai.</p>}
    </fieldset>}
    {rows.length>0&&<fieldset className="particle-hmi-group" disabled={!isEditable(p)}>
      <legend>Siapkan alat dan bahan</legend>
      <ul className="particle-hmi-checks">{rows.map(row=><li key={row.id}><span>{row.state}</span>
        <button type="button" data-step={p.focus===row.step?row.step:undefined} data-command={row.id} disabled={row.disabled} onClick={()=>p.onCommand(row.id)}>{row.label}</button></li>)}</ul>
      {(!p.focus||p.focus==='configure')&&<details><summary>Konfigurasi lain</summary><button type="button" data-command="unconfigure" onClick={()=>p.onCommand('unconfigure')}>{unit.setup.fault}</button></details>}
    </fieldset>}
  </>;
}

function Fields(p:ParticleOperationHmiProps) {
  const q=p.request;
  const fields=[...commonParticleFields,...particleUnits[p.station].fields];
  return <fieldset className="particle-hmi-group" disabled={!isEditable(p)}><legend>Setelan dan catatan metode</legend>
    {p.station==='fbd'&&<p>Masukkan massa air yang teruapkan menurut catatan trial. Model memakai angka ini untuk menghitung air tersisa.</p>}
    <div className="particle-hmi-fields">{fields.map(f=><label key={f.key}>{f.label} ({f.unit})
      <input type="number" step={f.step} value={Number.isFinite(q[f.key])?q[f.key]:''} onChange={event=>p.onEdit({[f.key]:event.currentTarget.valueAsNumber})}/>
    </label>)}
    {p.station==='as'&&q.fractions.map((value,index)=><label key={index}>{fractionNames[index]} (g)
      <input type="number" step="1" value={Number.isFinite(value)?value:''} onChange={event=>p.onEdit({fractions:q.fractions.map((mass,i)=>i===index?event.currentTarget.valueAsNumber:mass)})}/>
    </label>)}</div>
    {p.station==='fbd'&&<button type="button" className="particle-hmi-endpoint" aria-pressed={q.endpoint} onClick={()=>p.onEdit({endpoint:!q.endpoint})}>Evaluasi endpoint metode lokal</button>}
    <label>Metode / catatan trial<input value={q.method} onChange={event=>p.onEdit({method:event.currentTarget.value})}/></label>
    <button type="button" data-command="apply-settings" onClick={()=>p.onCommand('apply-settings')}>Periksa dan terapkan setelan</button>
  </fieldset>;
}

function Results(p:ParticleOperationHmiProps) {
  const t=p.result;
  if(!t)return <p>Hasil tampil setelah penampungan berhasil.</p>;
  return <section className="particle-hmi-result" aria-label="Hasil penampungan">
    <h3>{p.step==='result'?'Hasil penampungan':'Hasil sebelumnya pada lot ini'}</h3><p><strong>{t.child}</strong> dari {t.source}</p><p>{t.condition}</p>
    <dl><div><dt>Umpan</dt><dd>{display(t.input)} g</dd></div><div><dt>Hasil tertampung</dt><dd>{display(t.output)} g</dd></div></dl>
    <p>Neraca massa {display(t.input)} + {display(t.added)} − {display(t.loss)} − {display(t.evaporation)} = {display(t.output)} g</p>
    {p.station==='fbd'&&<><p>Kadar air model basis basah <strong>{moisture(p.study,t.source)} → {moisture(p.study,t.child)}</strong></p>
      <p>{t.condition==='kering parsial'?'Hasil kering parsial dapat dipilih untuk pengeringan lanjutan.':'Endpoint lokal memenuhi target pada catatan model.'} Pengukuran susut pengeringan tersedia pada metode pengujian terpisah.</p></>}
    {t.fractions&&<table><thead><tr><th scope="col">Fraksi</th><th scope="col">Massa</th><th scope="col">Dari umpan</th></tr></thead>
      <tbody>{t.fractions.map((mass,index)=><tr key={index}><th scope="row">{fractionNames[index]}</th><td>{display(mass)} g</td><td>{display(100*mass/t.input)}%</td></tr>)}</tbody></table>}
    <p className="particle-hmi-muted">{t.basis}</p>
    {p.onObserve&&<button type="button" data-command="observe-result" onClick={p.onObserve}>Amati hasil dalam 3D</button>}
  </section>;
}

function storedHistory(p:ParticleOperationHmiProps) {
  try{return {rows:readStandaloneParticleHistory(p.station,p.mode).map(attempt=>({id:attempt.id,transfers:replayStandaloneParticle(attempt).transfers})),error:''};}
  catch(error){return {rows:[],error:error instanceof Error?error.message:'Riwayat tidak dapat dibuka.'};}
}

function History(p:ParticleOperationHmiProps) {
  const [history,setHistory]=useState<ReturnType<typeof storedHistory>|null>(null);
  if(p.context!=='standalone')return null;
  return <div className="particle-hmi-history">
    <button type="button" aria-expanded={Boolean(history)} onClick={()=>setHistory(history?null:storedHistory(p))}>{history?'Tutup riwayat latihan':'Lihat riwayat latihan'}</button>
    {p.onRestart&&<button type="button" disabled={!isEditable(p)} onClick={()=>{setHistory(null);p.onRestart?.();}}>Ulangi dengan lot latihan baru</button>}
    {history&&<section aria-label="Riwayat latihan per mesin">{history.error&&<p role="alert">{history.error}</p>}
      {!history.error&&!history.rows.length&&<p>Riwayat muncul setelah hasil pertama ditampung.</p>}
      {history.rows.map(row=><details key={row.id}><summary>{row.id} · {row.transfers.length} hasil</summary><ul>{row.transfers.map(t=><li key={t.child}>{t.child} · {t.condition} · {display(t.output)} g</li>)}</ul></details>)}
    </section>}
  </div>;
}

function FlatOperator(p:ParticleOperationHmiProps) {
  const canvas=useThree(state=>state.gl.domElement);
  return <Html onOcclude={()=>{}} wrapperClass="rd-host-overlay particle-hmi-layer" style={{position:'absolute',inset:0,width:'100%',height:'100%',pointerEvents:'none'}}>
    <FlatPanel {...p} canvas={canvas}/>
  </Html>;
}

function FlatPanel(p:ParticleOperationHmiProps&{canvas:HTMLCanvasElement}) {
  const unit=particleUnits[p.station],guided=p.mode==='Training';
  const guide=particleGuidance(p.station,p.step,p.context);
  const [full,setFull]=useState(false),[compact,setCompact]=useState(false),[help,setHelp]=useState(false);
  const [tab,setTab]=useState<Tab>(p.returnToResults?'results':'operate');
  const focus=guided&&!full?p.step:undefined;
  const activeTab=focus?stepTab(focus):tab;
  const panel=useRef<HTMLElement>(null),scroll=useRef<HTMLDivElement>(null);
  useLobbyDialogFocus(!compact,'.particle-hmi');
  useLayoutEffect(()=>{if(panel.current)return reserveScenePicture(p.canvas,panel.current);},[p.canvas,compact]);
  useEffect(()=>{scroll.current?.scrollTo(0,0);},[activeTab,focus]);
  useEffect(()=>()=>stopVira(),[p.station,p.step,p.mode]);
  const back=()=>{if(p.running||p.canCollect)setCompact(true);else p.onBack();};
  const room=()=>{if(p.running||p.canCollect)setCompact(true);else p.onRoom();};
  return <section className="particle-hmi" ref={panel} data-particle-hmi={p.station} data-context={p.context} data-step={p.step} data-status={p.status}
    data-compact={compact} role={compact?'region':'dialog'} aria-modal={!compact||undefined} aria-labelledby="particle-hmi-title"
    onPointerDown={event=>event.stopPropagation()} onPointerUp={event=>event.stopPropagation()} onClick={event=>event.stopPropagation()}
    onKeyDown={event=>{if(event.key==='Escape'){event.stopPropagation();event.preventDefault();room();}}}>
    <header><div><small>PharmVR · {learningChoices[p.mode].label}</small><h2 id="particle-hmi-title">{unit.title}</h2><span>{contextLabels[p.context]}</span></div>
      <strong aria-live="polite">{statusText[p.status]}</strong></header>
    <div className="particle-hmi-scroller" id="particle-hmi-content" ref={scroll} hidden={compact}>
      <p className="particle-hmi-interlock" data-blocked={Boolean(p.blocker)}><strong>{p.locked?'Pengunci siap':'Pengunci terbuka'}</strong>
        <span>{p.running?`Sedang berjalan · ${timeText(p.elapsedSeconds)} waktu gerak`:p.blocker?`${unit.manual?'Transfer':'START'} terblokir · ${p.blocker}`:'Izin operasi tersedia'}</span></p>
      {p.alarm&&<div className="particle-hmi-alarm"><p role="status"><strong>Alarm</strong> {p.alarm}</p>
        <button type="button" data-command="ack" disabled={p.running||p.busy} onClick={()=>p.onCommand('ack')}>RESET · Akui alarm</button></div>}
      {p.message&&<p className="particle-hmi-feedback" role="status">{p.message}</p>}
      {guided&&<aside className="particle-hmi-guide"><small>Vira · Langkah aktif</small><h3>{guide.title}</h3><p>{guide.where} {guide.how}</p>
        <details><summary>Alasan dan hasil tindakan</summary><p>{guide.why} {guide.outcome}</p></details>
        <button type="button" onClick={()=>speakVira(guideText(guide))}>Ulangi penjelasan Vira</button></aside>}
      {!guided&&<div className="particle-hmi-help"><button type="button" aria-expanded={help} onClick={()=>setHelp(value=>!value)}>{help?'Tutup bantuan Vira':'Minta bantuan Vira'}</button>{help&&<p>{practiceHint}</p>}</div>}
      {!focus&&<nav aria-label="Bagian panel" className="particle-hmi-tabs">{Object.entries(tabs).map(([key,label])=><button key={key} type="button" aria-pressed={activeTab===key} onClick={()=>setTab(key as Tab)}>{label}</button>)}</nav>}
      {activeTab==='operate'&&<Preparation {...p} focus={focus}/>}
      {activeTab==='settings'&&<Fields {...p}/>}
      {activeTab==='results'&&<Results {...p}/>}
      {guided&&<button type="button" aria-expanded={full} onClick={()=>{if(!full)setTab(stepTab(p.step));setFull(!full);}}>{full?'Kembali ke langkah aktif':'Lihat panel lengkap'}</button>}
      {(!focus||p.step==='result')&&<History key={p.study.lot} {...p}/>}
      {(!focus||p.step==='settings'||p.step==='result')&&<details><summary>Pembacaan dan batas model</summary><p>{unit.modelLimits}</p></details>}
      {!focus&&p.history.length>0&&<details><summary>Riwayat tindakan</summary><ol>{p.history.map((event,i)=><li key={`${event.at}-${i}`}>{event.text}</li>)}</ol></details>}
      {!unit.manual&&<button type="button" data-command="cutaway" aria-pressed={Boolean(p.cutaway)} onClick={()=>p.onCommand('cutaway')}>{p.cutaway?'Tampilan utuh':'Potongan virtual'}</button>}
    </div>
    <footer>
      <div>
        {p.running&&<button className="particle-hmi-stop" type="button" data-command="stop" onClick={()=>p.onCommand('stop')}>STOP</button>}
        {!p.running&&!unit.manual&&<button className="particle-hmi-start" data-blocked={Boolean(p.blocker)} type="button" data-command="start" disabled={p.busy} onClick={()=>p.onCommand('start')}>START</button>}
        {(p.canCollect||unit.manual)&&<button className="particle-hmi-collect" type="button" data-command="collect" disabled={p.busy||!p.canCollect} onClick={()=>p.onCommand('collect')}>{unit.collect}</button>}
      </div><div>
        <button type="button" aria-controls="particle-hmi-content" aria-expanded={!compact} onClick={()=>setCompact(value=>!value)}>{compact?'Buka panel':'Ringkas panel'}</button>
        <button type="button" onClick={back}>Kembali ke mesin</button><button type="button" disabled={p.running||p.canCollect||p.busy} onClick={room}>Kembali ke ruangan</button>
      </div>
    </footer>
  </section>;
}

function SpatialOperator(p:ParticleOperationHmiProps) {
  const unit=particleUnits[p.station],devices=useRequiredSceneDevices();
  const guided=p.mode==='Training',guide=particleGuidance(p.station,p.step,p.context);
  const [full,setFull]=useState(false),[compact,setCompact]=useState(false),[help,setHelp]=useState(false),[tab,setTab]=useState<Tab>(p.returnToResults?'results':'operate');
  const [history,setHistory]=useState<ReturnType<typeof storedHistory>|null>(null);
  useEffect(()=>setHistory(null),[p.study.lot]);
  useEffect(()=>()=>stopVira(),[p.station,p.step,p.mode]);
  const focus=guided&&!full?p.step:undefined,activeTab=focus?stepTab(focus):tab;
  const actions:SpatialAction[]=[];
  const add=(id:string,label:string,run:()=>void,disabled=false)=>actions.push({id,label,run,disabled});
  const command=(id:ParticleCommand,label:string,disabled=false)=>add(id,label,()=>p.onCommand(id),disabled);
  const editable=isEditable(p);
  const edit=(field:ParticleNumberField)=>add(field.key,`${field.label} · ${display(p.request[field.key])} ${field.unit}`,()=>enterNote(field.label,String(p.request[field.key]),value=>p.onEdit({[field.key]:Number(value.replace(',','.'))})),!editable);
  const blocked=p.blocker?`START terblokir. ${p.blocker}. `:'';
  let text=focus?`${guide.title}. ${guide.how} `:'';
  text+=`${statusText[p.status]}. ${p.locked?'Pengunci siap.':'Pengunci terbuka.'} ${blocked}${p.running?`Waktu gerak ${timeText(p.elapsedSeconds)}. `:''}`;
  if(p.alarm){text+=`Alarm. ${p.alarm}. `;command('ack','RESET · Akui alarm',p.running||p.busy);}
  if(p.message)text+=p.message+' ';
  if(activeTab==='operate'){
    if(!focus||focus==='source'||focus==='identity'){
      text+=`Lot ${p.study.lot}. Alikuot ${p.request.source||'belum dipilih'}. `;
      if(p.sources.length>0)add('source','Pilih alikuot berikut',()=>{const index=p.sources.findIndex(item=>item.id===p.request.source);p.onSource(p.sources[(index+1)%p.sources.length].id);},!editable||p.sources.length===1&&Boolean(p.request.source));
    }
    preparations(p,focus).forEach(row=>command(row.id,row.label,!editable||Boolean(row.disabled)));
  }else if(activeTab==='settings'){
    text+=unit.modelLimits+' ';
    if(p.station==='fbd')text+='Massa air yang teruapkan adalah masukan operator untuk neraca air. ';
    command('apply-settings','Periksa dan terapkan setelan',!editable);
    [...commonParticleFields,...unit.fields].forEach(edit);
    if(p.station==='as')p.request.fractions.forEach((mass,i)=>add(`fraction-${i}`,`${fractionNames[i]} · ${display(mass)} g`,()=>enterNote(fractionNames[i],String(mass),value=>p.onEdit({fractions:p.request.fractions.map((m,j)=>j===i?Number(value.replace(',','.')):m)})),!editable));
    if(p.station==='fbd')add('endpoint',p.request.endpoint?'Catat hasil parsial':'Evaluasi endpoint',()=>p.onEdit({endpoint:!p.request.endpoint}),!editable);
    add('method','Catat metode',()=>enterNote('Metode atau pengamatan',p.request.method,method=>p.onEdit({method})),!editable);
  }else{
    text+=resultText(p)+' ';
    if(p.onObserve)add('observe-result','Amati hasil dalam 3D',p.onObserve);
  }
  if(!p.running&&!unit.manual)command('start','START',p.busy);
  if(p.canCollect||unit.manual)command('collect',unit.collect,p.busy||!p.canCollect);
  if(guided){
    add('vira','Ulangi penjelasan Vira',()=>speakVira(guideText(guide)));
    add('full',full?'Kembali ke langkah aktif':'Lihat panel lengkap',()=>{if(!full)setTab(stepTab(p.step));setFull(!full);});
  }else{
    if(help)text+=practiceHint+' ';
    add('vira',help?'Tutup bantuan Vira':'Minta bantuan Vira',()=>setHelp(!help));
  }
  if(!focus)for(const [key,label] of Object.entries(tabs))if(key!==activeTab)add('view-'+key,label,()=>setTab(key as Tab));
  if(p.context==='standalone'&&(!focus||p.step==='result')){
    add('history',history?'Tutup riwayat latihan':'Lihat riwayat latihan',()=>setHistory(history?null:storedHistory(p)));
    if(p.onRestart)add('restart','Ulangi dengan lot latihan baru',p.onRestart,!editable);
    if(history)text+=history.error||history.rows.map(row=>`${row.id}: ${row.transfers.length} hasil.`).join(' ')||'Belum ada hasil latihan.';
  }
  if(!unit.manual)command('cutaway',p.cutaway?'Tampilan utuh':'Potongan virtual');
  add('room','Kembali ke ruangan',p.onRoom,p.running||p.canCollect||p.busy);
  const primary:Partial<Record<ParticleGuideStep,string>>={identity:'verify',configure:'configure',load:'load',lock:'lock',settings:'apply-settings',start:unit.manual?'collect':'start',run:'collect'};
  const index=focus?actions.findIndex(item=>item.id===primary[focus]):-1;
  if(index>0)actions.unshift(actions.splice(index,1)[0]);
  const stop={id:'stop',label:'STOP',run:()=>p.onCommand('stop')};
  const back={id:'back',label:'Kembali ke mesin',run:()=>{if(p.running||p.canCollect)setCompact(true);else p.onBack();}};
  const exit={id:'exit',label:devices.stereo.enabled?'Keluar Cardboard':'Keluar VR',run:()=>{if(devices.stereo.enabled)devices.stereo.exit();else void devices.session.exit();}};
  const footer=[{id:'fold',label:'Ringkas panel',run:()=>setCompact(true)},p.running?stop:back];
  return <SceneSpatialPanel id={`particle-hmi-${p.station}`} title={`${unit.title} · ${contextLabels[p.context]}`} text={text.trim()} actions={actions}
    modal={!compact} beside={!compact} holdAnchor pageResetKey={`${p.step}:${tab}:${full}:${help}:${Boolean(history)}`}
    placeBeside={(panel,eye,scene,fit,initial)=>placeBesideEquipment(node(p.station),panel,eye,scene,fit,initial)}
    launcher={{label:'Buka HMI',open:()=>setCompact(false),controls:compact?[p.running?stop:back,exit]:[{id:'pause',label:'Jeda',run:()=>devices.controls?.pause()},exit]}}>
    {footer.map((action,i)=><UnifiedInteractable ui key={action.id} id={`particle-hmi-${p.station}:${action.id}`} label={action.label} onSelect={action.run}>
      {({hovered,gazeProgress})=><group position={[i===0?-.43:.43,-.95,.02]}><CanvasSign text={action.label} width={.76} height={.145}
        bg={action.id==='stop'?'#a5222c':hovered||gazeProgress>0?'#287d87':'#1b4e5b'}/></group>}
    </UnifiedInteractable>)}
  </SceneSpatialPanel>;
}

export default function ParticleOperationHmi(props:ParticleOperationHmiProps) {
  const [observedId,observe]=useState<string|null>(null);
  const [returnToResults,setReturnToResults]=useState(false);
  const transfer=props.result;
  const material=transfer&&props.study.materials.find(m=>m.id===transfer.child&&m.lot===props.study.lot);
  const canObserve=hasParticleLesson(props.station)&&!props.running&&!props.busy&&!props.loaded&&
    !!transfer&&!!material&&transfer.destination===props.station&&transfer.lot===props.study.lot;
  if(canObserve&&material&&transfer&&material.id===observedId&&hasParticleLesson(props.station))
    return <ParticleDemo station={props.station} spatial={props.spatial} recorded={{transfer,material}} allowed={canViewMechanism}
      back={()=>{setReturnToResults(true);observe(null);}} room={props.onRoom}/>;
  const onObserve=canObserve&&material?()=>{if(canViewMechanism())observe(material.id);}:undefined;
  return props.spatial?<SpatialOperator {...props} onObserve={onObserve} returnToResults={returnToResults}/>:<FlatOperator {...props} onObserve={onObserve} returnToResults={returnToResults}/>;
}
