import {useEffect,useLayoutEffect,useRef,useState} from 'react';
import {Html} from '@react-three/drei';
import {useThree} from '@react-three/fiber';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import {useLobbyDialogFocus} from '../../components/lobby/prototype/LobbyControlHelp';
import UnifiedInteractable from '../../components/navigation/UnifiedInteractable';
import {useRequiredSceneDevices} from '../../components/scene-ui/SceneDeviceControls';
import {SceneSpatialPanel,type SpatialAction} from '../../components/scene-ui/SceneSpatialPanel';
import {enterNote} from '../particle-b02/spatialNotes';
import {learningPanel} from '../rd-tablet-entry/PressEntry';
import {learningChoices} from '../rd-tablet-entry/press';
import {placeBesideEquipment} from '../rd-universal-entry/panelPlacement';
import {reserveScenePicture} from '../rd-universal-entry/picture';
import {speakVira,stopVira} from '../vira/ViraSpeechService';
import {ProcessDemo} from '../mechanism-05c/ProcessDemo';
import type {RecordedMaterial} from '../mechanism-05c/types';
import {OperationMaterial,type OperationMaterialState} from '../mechanism-05c/OperationMaterial';
import {getPilotMode} from '../particle-b02/pilotStations';
import type {OperationMachine,OperationMode} from './operationStorage';
import '../particle-b02/particleOperationHmi.css';
import './operationHmi.css';

export type {OperationMachine,OperationMode} from './operationStorage';
export type OperationSource={id:string;label:string;detail?:string};
export type OperationStep={id:string;title:string;where:string;how:string;why:string;outcome:string};
export type OperationAction=SpatialAction;
type NamedValue={label:string;value:string|number};
export type OperationField={id:string;label:string;value:string|number;kind:'text'|'number'|'select';options?:readonly (string|{value:string;label:string})[];step?:number;onChange:(value:string)=>void;disabled?:boolean};
type Common={machine:OperationMachine;title:string;worldNode:string;mode:OperationMode;spatial:boolean;busy?:boolean;message?:string|null;onBack:()=>void;onRoom:()=>void};
type Context='standalone'|'integrated';
const contextLabels={standalone:'Latihan Satu Mesin',integrated:'Proses Terintegrasi'} as const;
export type OperationContextProps=Common&{sources?:readonly OperationSource[];unavailable?:string|null;onStandalone:()=>void;onIntegrated?:(sourceId:string)=>void};

export function OperationContext(p:OperationContextProps) {
  const devices=useRequiredSceneDevices(),panel=useRef<HTMLElement>(null);
  const [integrated,setIntegrated]=useState(false);
  const [mechanism,showMechanism]=useState(false);
  if(mechanism&&p.mode==='Training'&&getPilotMode()!=='Assessment')return <ProcessDemo station={p.machine} spatial={p.spatial}
    back={()=>showMechanism(false)} room={p.onRoom}/>;
  const actions:(SpatialAction&{description?:string})[]=[];
  const add=(id:string,label:string,run:()=>void,description?:string)=>actions.push({id,label,run,description,disabled:p.busy});
  const sources=p.sources??[];
  let text='Gunakan bahan yang disiapkan sistem atau pilih sumber dari proses sebelumnya apabila tersedia.';
  if(integrated){
    text=p.unavailable??(sources.length?'Pilih sumber yang memenuhi syarat dari lot aktif.':'Sumber yang sesuai belum tersedia pada lot aktif. Anda dapat langsung memulai Latihan Satu Mesin.');
    if(!p.unavailable&&p.onIntegrated)sources.forEach((row,i)=>add('lot-'+i,row.label,()=>p.onIntegrated?.(row.id),row.detail));
    add('standalone','Langsung belajar menjalankan mesin',p.onStandalone,'Latihan Satu Mesin.');
    add('contexts','Kembali ke pilihan bahan',()=>setIntegrated(false));
  }else{
    if(p.mode==='Training'&&getPilotMode()!=='Assessment')add('mechanism','Demonstrasi mekanisme',()=>showMechanism(true),'Amati gerak alat dan perubahan bahan sebelum memilih sumber.');
    add('standalone','Langsung belajar menjalankan mesin',p.onStandalone,'Latihan Satu Mesin · bahan latihan disiapkan sistem.');
    if(p.onIntegrated)add('integrated','Gunakan hasil proses sebelumnya',()=>setIntegrated(true),'Proses Terintegrasi · alikuot ditelusuri dari lot aktif.');
    else if(p.unavailable)text=p.unavailable;
  }
  add('back','Kembali ke mesin',p.onBack);
  add('room','Kembali ke ruangan',p.onRoom);
  if(p.message)text=p.message+' '+text;
  return learningPanel({step:integrated?'operation-lots':'operation-context',title:integrated?contextLabels.integrated:learningChoices[p.mode].label,text,
    actions,spatial:p.spatial,devices,panel,back:p.onBack,close:p.onRoom,id:'operation-context-'+p.machine,
    worldNode:p.worldNode,tool:p.title,brandLine:'PharmVR · '+p.title});
}

export type OperationHmiProps=Common&{
  material?:OperationMaterialState;
  context:Context;lot:string;status:string;step?:OperationStep;blocker?:string|null;alarm?:string|null;
  fields?:readonly OperationField[];readings?:readonly NamedValue[];results?:readonly NamedValue[];
  actions:readonly OperationAction[];safety?:readonly OperationAction[];history?:readonly NamedValue[];help?:string;running?:boolean;preservePointerCompute?:boolean;
  onDesktopPause?:()=>void;
};

const practiceHelp='Periksa identitas bahan, kondisi alat dan kesiapan pengaman. Gunakan status panel untuk memeriksa tindakan Anda.';
const option=(raw:string|{value:string;label:string})=>typeof raw==='string'?{value:raw,label:raw}:raw;
const guideText=(step:OperationStep)=>[step.title,step.where,step.how,step.why,step.outcome].join(' ');
const fieldsAction=(field:OperationField)=>()=>{
  if(field.kind==='select'){
    const options=(field.options??[]).map(option);
    const next=options[(options.findIndex(row=>row.value===String(field.value))+1)%options.length];
    if(next)field.onChange(next.value);
  }else enterNote(field.label,String(field.value),field.onChange);
};

function Field({field}:{field:OperationField}) {
  return <label>{field.label}{field.kind==='select'?
    <select aria-label={field.label} disabled={field.disabled} value={String(field.value)} onChange={e=>field.onChange(e.currentTarget.value)}>
      {field.options?.map(option).map(row=><option key={row.value} value={row.value}>{row.label}</option>)}
    </select>:
    <input aria-label={field.label} disabled={field.disabled} type={field.kind} step={field.step} value={typeof field.value==='number'&&!Number.isFinite(field.value)?'':field.value} onChange={e=>field.onChange(e.currentTarget.value)}/>}</label>;
}

function Values({title,rows}:{title:string;rows?:readonly NamedValue[]}) {
  if(!rows?.length)return null;
  return <section className="particle-hmi-result" aria-label={title}><h3>{title}</h3>
    <dl>{rows.map((row,i)=><div key={i}><dt>{row.label}</dt><dd>{row.value}</dd></div>)}</dl>
  </section>;
}

function Action({action,busy}:{action:OperationAction;busy?:boolean}) {
  const style=action.id==='stop'?'particle-hmi-stop':action.id==='start'?'particle-hmi-start':action.id==='collect'?'particle-hmi-collect':undefined;
  return <button className={style} type="button" data-action={action.id} data-command={action.id} disabled={busy||action.disabled} onClick={action.run}>{action.label}</button>;
}

function FlatOperation(p:OperationHmiProps) {
  const {get,setEvents,gl}=useThree();
  useLayoutEffect(()=>{
    if(p.preservePointerCompute)return;
    const original=get().events.compute;
    const compute:NonNullable<typeof original>=(event,state,previous)=>{
      const canvas=state.gl.domElement;
      if(event.target!==canvas||!canvas.hasAttribute('data-entry-picture')){original?.(event,state,previous);return;}
      const {left,top,width,height}=canvas.getBoundingClientRect();
      if(!width||!height)return;
      state.pointer.set(2*(event.clientX-left)/width-1,1-2*(event.clientY-top)/height);
      state.raycaster.setFromCamera(state.pointer,state.camera);
    };
    setEvents({compute});
    return()=>{if(get().events.compute===compute)setEvents({compute:original});};
  },[get,setEvents,p.preservePointerCompute]);
  return <Html wrapperClass="rd-host-overlay particle-hmi-layer" onOcclude={()=>{}} style={{position:'absolute',inset:0,width:'100%',height:'100%',pointerEvents:'none'}}>
    <FlatOperationPanel {...p} canvas={gl.domElement}/>
  </Html>;
}

function FlatOperationPanel(p:OperationHmiProps&{canvas:HTMLCanvasElement}) {
  const panel=useRef<HTMLElement>(null),main=useRef<HTMLDivElement>(null);
  const [compact,setCompact]=useState(false),[help,setHelp]=useState(false);
  const showGuide=p.mode==='Training'&&p.step;
  useLobbyDialogFocus(!compact,'.operation-hmi');
  useLayoutEffect(()=>{if(panel.current)return reserveScenePicture(p.canvas,panel.current);},[p.canvas,compact]);
  useEffect(()=>{main.current?.scrollTo(0,0);return stopVira;},[p.machine,p.step?.id,p.mode]);
  function leave(room:boolean){if(p.running)setCompact(true);else if(!p.busy)(room?p.onRoom:p.onBack)();}
  return <section className="particle-hmi operation-hmi" ref={panel} role={compact?'region':'dialog'} aria-modal={!compact||undefined}
      aria-labelledby={'operation-title-'+p.machine} data-operation-machine={p.machine} data-context={p.context} data-step={p.step?.id}
      data-status={p.status} data-compact={compact} onPointerDown={e=>e.stopPropagation()} onPointerUp={e=>e.stopPropagation()} onClick={e=>e.stopPropagation()}
      onKeyDown={e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();leave(true);}}}>
      <header><div><small>PharmVR · {learningChoices[p.mode].label}</small><h2 id={'operation-title-'+p.machine}>{p.title}</h2><span>{contextLabels[p.context]} · {p.lot}</span></div>
        <strong aria-live="polite">{p.status}</strong></header>
      <div className="particle-hmi-scroller" id={'operation-content-'+p.machine} ref={main} hidden={compact}>
        {p.material&&<OperationMaterial machine={p.machine} material={p.material}/>}
        {p.blocker&&<p className="particle-hmi-interlock" data-blocked="true"><strong>Interlock</strong><span>{p.blocker}</span></p>}
        {p.alarm&&<p className="particle-hmi-alarm" role="status"><strong>Alarm</strong><span>{p.alarm}</span></p>}
        {p.message&&<p className="particle-hmi-feedback" role="status">{p.message}</p>}
        {showGuide&&<aside className="particle-hmi-guide"><small>Vira · Langkah aktif</small><h3>{showGuide.title}</h3><p>{showGuide.where} {showGuide.how}</p>
          <details><summary>Alasan dan hasil tindakan</summary><p>{showGuide.why} {showGuide.outcome}</p></details>
          <button type="button" onClick={()=>speakVira(guideText(showGuide))}>Ulangi penjelasan Vira</button></aside>}
        {p.mode==='Practice'&&<div className="particle-hmi-help"><button type="button" aria-expanded={help} onClick={()=>setHelp(!help)}>{help?'Tutup bantuan Vira':'Minta bantuan Vira'}</button>
          {help&&<p>{p.help??practiceHelp}</p>}</div>}
        {!!p.fields?.length&&<fieldset className="particle-hmi-group" disabled={p.busy}><legend>Setelan dan pemeriksaan</legend><div className="particle-hmi-fields">
          {p.fields.map(field=><Field key={field.id} field={field}/>)}</div></fieldset>}
        <div className="operation-hmi-actions">{p.actions.map(action=><Action key={action.id} action={action} busy={p.busy}/>)}</div>
        <Values title="Pembacaan model" rows={p.readings}/>
        <Values title={p.material?.previous?'Hasil sebelumnya':p.material?.phase==='inspected'?'Pemeriksaan sebelum penampungan':'Hasil penampungan'} rows={p.results}/>
        {!!p.history?.length&&<details><summary>Riwayat latihan</summary><Values title="Catatan latihan terdahulu" rows={p.history}/></details>}
      </div>
      <footer><div>{p.safety?.map(action=><Action key={action.id} action={action} busy={p.busy&&action.id!=='stop'}/>)}
        {p.onDesktopPause&&<Action action={{id:'pause',label:'Jeda',run:p.onDesktopPause}}/>}</div>
        <div><button type="button" aria-expanded={!compact} aria-controls={'operation-content-'+p.machine} onClick={()=>setCompact(!compact)}>{compact?'Buka panel':'Ringkas panel'}</button>
          <button type="button" onClick={()=>leave(false)}>Kembali ke mesin</button><button type="button" disabled={p.busy||p.running} onClick={()=>leave(true)}>Kembali ke ruangan</button></div></footer>
    </section>;
}

function SpatialOperation(p:OperationHmiProps) {
  const devices=useRequiredSceneDevices();
  const [reading,setReading]=useState(false),[help,setHelp]=useState(false),[compact,setCompact]=useState(false);
  const guide=p.mode==='Training'?p.step:undefined;
  const tone=[p.status,contextLabels[p.context],p.lot,p.material?.description,p.blocker,p.alarm,p.message].filter(Boolean).join(' · ');
  const data=[...(p.readings??[]),...(p.material?.previous?[{label:'Hasil sebelumnya',value:''}]:[]),...(p.results??[]),...(p.history??[])].map(row=>row.label+' '+row.value).join('. ');
  const text=[tone,reading?data:guide?guideText(guide):help?(p.help??practiceHelp):null].filter(Boolean).join('. ');
  const nav=[
    {id:'back',label:'Kembali ke mesin',run:p.onBack,disabled:p.busy||p.running},
    {id:'room',label:'Kembali ke ruangan',run:p.onRoom,disabled:p.busy||p.running}
  ];
  const fields=(p.fields??[]).map(field=>({id:'field-'+field.id,label:field.label+' · '+field.value,run:fieldsAction(field),disabled:p.busy||field.disabled}));
  const stop=p.safety?.find(action=>action.id==='stop'&&!action.disabled);
  const actions=[...(p.safety??[]).filter(action=>action!==stop),...p.actions.map(action=>({...action,disabled:p.busy||action.disabled})),...fields];
  if(guide)actions.push({id:'vira',label:'Ulangi penjelasan Vira',run:()=>speakVira(guideText(guide))});
  if(p.mode==='Practice')actions.push({id:'help',label:help?'Tutup bantuan Vira':'Minta bantuan Vira',run:()=>{setReading(false);setHelp(!help);}});
  if(data)actions.push({id:'reading',label:reading?'Kembali ke operasi':'Pembacaan dan hasil',run:()=>setReading(!reading)});
  actions.push(...nav);
  useEffect(()=>stopVira,[p.machine,p.step?.id,p.mode]);
  const id='operation-'+p.machine;
  const exit={id:'exit',label:devices.stereo.enabled?'Keluar Cardboard':'Keluar VR',run:()=>{if(devices.stereo.enabled)devices.stereo.exit();else void devices.session.exit();}};
  const footer:OperationAction[]=[{id:'compact',label:'Ringkas panel',run:()=>setCompact(true)},stop??nav[0]];
  return <SceneSpatialPanel id={id} title={p.title} text={text} actions={actions} modal={!compact} beside={!compact} holdAnchor
    placeBeside={(panel,eye,scene,fit,initial)=>placeBesideEquipment(p.worldNode,panel,eye,scene,fit,initial)}
    pageResetKey={p.step?.id}
    launcher={{label:'Buka panel',open:()=>setCompact(false),controls:compact?[stop??nav[0],exit]:[{id:'pause',label:'Jeda',run:()=>devices.controls?.pause()},exit]}}>
    {footer.map((action,i)=><UnifiedInteractable key={action.id} ui id={id+':footer:'+action.id} label={action.label} disabled={action.disabled} onSelect={action.run}>
      {({hovered,gazeProgress})=><group position={[i===0?-.43:.43,-.95,.02]}>
        <CanvasSign text={action.label} width={.76} height={.145} bg={action.id==='stop'?'#a5222c':hovered||gazeProgress>0?'#287d87':'#1b4e5b'}/>
      </group>}
    </UnifiedInteractable>)}
  </SceneSpatialPanel>;
}

export function OperationHmi(p:OperationHmiProps) {
  const [selected,select]=useState<{identity:string;record:RecordedMaterial}|null>(null);
  const record=p.material?.recorded;
  const available=Boolean(record&&!p.busy&&!p.running&&getPilotMode()!=='Assessment');
  const identity=record?JSON.stringify([p.machine,p.context,p.lot,record.id,record.source]):null;
  useEffect(()=>{if(selected&&(!available||selected.identity!==identity))select(null);},[available,identity,selected]);
  if(selected&&available&&selected.identity===identity)return <ProcessDemo station={p.machine} spatial={p.spatial}
    recorded={selected.record} back={()=>select(null)} room={p.onRoom}/>;
  const actions=available&&record&&identity?[...p.actions,{id:'material-result',label:'Amati hasil tercatat',run:()=>select({identity,record})}]:p.actions;
  return p.spatial?<SpatialOperation {...p} actions={actions}/>:<FlatOperation {...p} actions={actions}/>;
}
