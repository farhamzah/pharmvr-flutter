import {useEffect,useLayoutEffect,useRef,useState} from 'react';
import {Html} from '@react-three/drei';
import {useThree} from '@react-three/fiber';
import {useLobbyDialogFocus} from '../../components/lobby/prototype/LobbyControlHelp';
import {useRequiredSceneDevices} from '../../components/scene-ui/SceneDeviceControls';
import {SceneSpatialPanel,type SpatialAction} from '../../components/scene-ui/SceneSpatialPanel';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import Target from '../../components/navigation/PremiumTouchTarget';
import {enterNote} from '../particle-b02/spatialNotes';
import {useRd} from '../rd-complex-r01/store';
import {learningChoices} from '../rd-tablet-entry/press';
import {placeBesideEquipment} from '../rd-universal-entry/panelPlacement';
import {reserveScenePicture} from '../rd-universal-entry/picture';
import {EquipmentFocus} from '../rd-universal-entry/EquipmentFocus';
import {speakVira,stopVira} from '../vira/ViraSpeechService';
import type {Result} from './methods';
import {MeasurementDemo} from '../measurement-05d/MeasurementDemo';
import {DevelopmentDemo} from '../development-05e/DevelopmentDemo';
import type {RecordLink} from '../development-05e/records';
import type {MeasurementLive,RecordedMeasurement} from '../measurement-05d/measurementRecord';
import {getPilotMode} from '../particle-b02/pilotStations';
import './laboratory.css';
import './testingPanel.css';

export type Control=(
 |{type:'button';label:string;run:()=>void;disabled?:boolean;emphasis?:boolean}
 |{type:'text';label:string;value:string;change:(v:string)=>void;hint?:string}
 |{type:'select';label:string;value:string;choices:{id:string;name:string}[];change:(v:string)=>void}
 |{type:'read';label:string;value:string}
 |{type:'curve';label:string;result:Result}
 |{type:'plot';label:string;xLabel:string;yLabel:string;lines:{name:string;points:{x:number;y:number}[]}[]})&{id?:string};
export function button(label:string,run:()=>void,disabled=false,emphasis=false,id?:string):Control {
 return {type:'button',label,run,disabled,emphasis,...(id?{id}:{})};
}
export const read=(label:string,value:string):Control=>({type:'read',label,value});
export function Curve({r}:{r:Result}){const points=r.series||[];if(points.length<2)return null;
 const xs=points.map(p=>p.x),ys=points.map(p=>p.y),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(0,...ys),y1=Math.max(...ys);
 const x=(v:number)=>36+(v-x0)/(x1-x0||1)*280,y=(v:number)=>109-(v-y0)/(y1-y0||1)*82;
 return <svg viewBox="0 0 350 143" role="img" aria-label="Kerangka kurva dengan nilai X dan Y dari data tersimpan"><path d="M36 15V109H325" fill="none" stroke="#607078"/><polyline points={points.map(p=>x(p.x)+','+y(p.y)).join(' ')} fill="none" stroke="#236b79" strokeWidth="2.5"/>{points.map((p,i)=><circle key={i} cx={x(p.x)} cy={y(p.y)} r="3" fill="#a76840"><title>{p.x+' / '+p.y}</title></circle>)}<text x="35" y="131">{x0}</text><text x="301" y="131">{x1}</text><text x="2" y="28">{Number(y1.toFixed(2))}</text></svg>;
}
function Plot({c,id}:{c:Extract<Control,{type:'plot'}>;id?:string}){
 const pts=c.lines.flatMap(l=>l.points);if(!pts.length)return null;
 const a=pts[0].x,b=pts[c.lines[0].points.length-1].x, ys=pts.map(p=>p.y),lo=Math.min(...ys),hi=Math.max(...ys);
 const X=(n:number)=>32+(n-a)/(b-a||1)*266,Y=(n:number)=>98-(n-lo)/(hi-lo||1)*68;
 const palette=['#859095','#26788a','#b87932','#63438a','#ac3747'];
 return <figure data-c-control={id}><figcaption>{c.label}</figcaption><svg role="img" aria-label={c.label} viewBox="0 0 330 135"><path d="M32 16V100H300" fill="none" stroke="#607078"/>{c.lines.map((l,i)=><polyline key={l.name} fill="none" stroke={palette[i%5]} strokeWidth="2" points={l.points.map(p=>X(p.x)+','+Y(p.y)).join(' ')}/>)}<text x="32" y="118">{a}</text><text x="280" y="118">{b}</text><text x="32" y="13">{c.yLabel}</text><text x="100" y="132">{c.xLabel}</text></svg>{c.lines.map((l,i)=><small key={l.name} style={{color:palette[i%5]}}>{l.name} · </small>)}</figure>;
}
function Field({c,id,primary}:{c:Control;id?:string;primary?:boolean}){
 if(c.type==='plot')return <Plot c={c} id={id}/>;
 if(c.type==='read')return <div data-c-control={id} className={"c-read"+(c.label==="Monitor instrumen"?" c-instrument-monitor":"")}><b>{c.label}</b><span>{c.value}</span></div>;
 if(c.type==='button')return <button data-c-control={id} data-command={id} className={c.emphasis||primary?'c-primary':''} disabled={c.disabled} onClick={c.run}>{c.label}</button>;
 if(c.type==='text')return <label>{c.label}<input data-c-control={id} aria-label={c.label} value={c.value} maxLength={1000} placeholder={c.hint} onChange={e=>c.change(e.target.value)}/></label>;
 if(c.type==='curve')return <figure data-c-control={id}><figcaption>{c.label}</figcaption><Curve r={c.result}/></figure>;
 return <label>{c.label}<select data-c-control={id} aria-label={c.label} value={c.value} onChange={e=>c.change(e.target.value)}>{c.choices.map(row=><option key={row.id} value={row.id}>{row.name}</option>)}</select></label>;
}
// Screen-space controls remain available when the camera faces away from the scene origin.
const keepScreenOverlay=()=>{};
export function LabShortcut({onOpen,label='Ruang 05 · Buku kerja'}:{onOpen:()=>void;label?:string}){return <Html onOcclude={keepScreenOverlay} wrapperClass="rd-host-overlay c-short-layer" style={{position:'absolute',inset:0,pointerEvents:'none'}}><div className="c-short"><button onClick={onOpen}>{label}</button></div></Html>;}
export type TestingPanelConfig={
 entry:string;
 worldNode:string;
 mode:keyof typeof learningChoices;
 context:'standalone'|'integrated';
 kind:'electronic'|'manual'|'terminal';
 displayFirst?:boolean;
 step?:{id:string;title:string;where:string;how:string;why:string;outcome:string};
 status?:string;
 statusCode?:string;
 sourceAuthority?:string;
 blocker?:string|null;
 primary?:string;
 back?:()=>void;
 help?:string;
 measurement?:{live:MeasurementLive;record?:RecordedMeasurement};
 development?:RecordLink;
 onRecordVisible?:(open:boolean)=>void;
};
type LabControlsProps={
 facility?:string;
 context?:string;
 title:string;
 controls:Control[];
 message:string;
 close:()=>void;
 spatial:boolean;
 section:string;
 testing?:TestingPanelConfig;
};
type TestingControlsProps=LabControlsProps&{testing:TestingPanelConfig};

export function LabControls(props:LabControlsProps){
 const [recordKey,showRecord]=useState('');
 const recordVisible=props.testing?.onRecordVisible,development=props.testing?.development;
 const developmentKey=development&&JSON.stringify([development.owner,development.entry,props.testing?.mode,props.testing?.context,development.record.id]);
 const viewingDevelopment=!!developmentKey&&developmentKey===recordKey;
 useLayoutEffect(()=>{
   if(!recordVisible||!viewingDevelopment)return;
   recordVisible(true);return ()=>recordVisible(false);
 },[recordVisible,viewingDevelopment]);
 if(!props.testing)return <LegacyLabControls {...props}/>;
 const testing=props.testing,measurement=testing.measurement,record=measurement?.record;
 const canRead=()=>testing.mode!=='Assessment'&&getPilotMode()!=='Assessment'&&
   useRd.getState().panel==='analytical-lab'&&!useRd.getState().paused&&!useRd.getState().hudOpen;
 const key=record?JSON.stringify([testing.context,testing.mode,testing.entry,record.id]):undefined;
 if(measurement&&record&&key&&recordKey===key&&canRead())return <MeasurementDemo station={measurement.live.station}
   recorded={record} spatial={props.spatial} allowed={canRead} back={()=>showRecord('')} room={props.close}/>;
 const controls=measurement&&record&&key&&testing.mode!=='Assessment'?
   [...props.controls,button(measurement.live.station==='intake'?'Lihat rekaman penerimaan':'Lihat hasil dan data asal',
     ()=>{if(canRead())showRecord(key);},false,false,'measurement-result')]:props.controls;
 // Only the current station and the record selected in its workbook may be opened.
 const allowedDevelopment=()=>!!development&&testing.mode!=='Assessment'&&getPilotMode()!=='Assessment'&&useRd.getState().panel===development.owner&&!useRd.getState().paused&&!useRd.getState().hudOpen;
 if(development&&developmentKey===recordKey&&allowedDevelopment())return <DevelopmentDemo area={development.area} entry={development.entry} recorded={development.record} spatial={props.spatial} allowed={allowedDevelopment} back={()=>showRecord('')} room={props.close}/>;
 const presentationControls=development&&developmentKey&&allowedDevelopment()?[...controls,button('Lihat rekaman dan data asal',()=>{if(allowedDevelopment())showRecord(developmentKey);},false,false,'development-record')]:controls;
 const testingProps={...props,controls:presentationControls,testing};
 return props.spatial?<SpatialTestingControls {...testingProps}/>:<ScreenTestingControls {...testingProps}/>;
}

function LegacyLabControls({title,controls,message,close,spatial,section,facility='Ruang 05',context='PROTOTYPE TESTING'}:LabControlsProps){
 const [page,setPage]=useState(0);
 useEffect(()=>{setPage(0);},[section,title]);
 const per=4,total=Math.max(1,Math.ceil(controls.length/per)),current=Math.min(page,total-1);
 const pose=useRd(s=>s.pose);
 const [anchor]=useState(()=>({x:pose.x-1.26*Math.sin(pose.yaw),z:pose.z-1.26*Math.cos(pose.yaw),yaw:pose.yaw}));
 function tile(key:string,label:string,x:number,y:number,w:number,h:number,run:()=>void,disabled=false){return <Target key={key} id={'c-ui-'+key} label={label} ui disabled={disabled} onSelect={run}><group position={[x,y,0]}><mesh><boxGeometry args={[w,h,.02]}/><meshBasicMaterial color={disabled?'#697578':'#253f51'}/></mesh><CanvasSign text={label} width={w*.98} height={h*.94} position={[0,0,.014]} bg={disabled?'#697578':'#253f51'}/></group></Target>;}
 if(spatial)return <group position={[anchor.x,1.53,anchor.z]} rotation={[0,anchor.yaw,0]}><CanvasSign text={title} sub={message||'Buku kerja lokal  ·  '+(current+1)+'/'+total} width={1.38} height={.20} position={[0,.42,0]}/>{controls.slice(current*per,current*per+per).map((c,i)=>{
  const y=.225-i*.153,idx=String(current*per+i);
  if(c.type==='button')return tile(idx,c.label,0,y,1.36,.135,c.run,c.disabled);
  if(c.type==='text')return tile(idx,c.label+' · '+(c.value||'Tulis'),0,y,1.36,.135,()=>enterNote(c.label,c.value,c.change));
  if(c.type==='select'){const ord=Math.max(0,c.choices.findIndex(v=>v.id===c.value));return <group key={idx}><CanvasSign text={c.label} sub={c.choices[ord]?.name||'Tidak tersedia'} width={.95} height={.135} position={[0,y,0]}/>{tile(idx+'-prev','‹',-.59,y,.16,.12,()=>c.change(c.choices[(ord-1+c.choices.length)%c.choices.length].id),!c.choices.length)}{tile(idx+'-next','›',.59,y,.16,.12,()=>c.change(c.choices[(ord+1)%c.choices.length].id),!c.choices.length)}</group>;}
  return <CanvasSign key={idx} text={c.label} sub={c.type==='read'?c.value:c.type==='plot'?c.lines.map(l=>l.name+' '+l.points.length+' titik').join(' · '):(c.result.series||[]).map(p=>p.x+'→'+Number(p.y.toFixed(2))).join(' · ')} width={1.36} height={.135} position={[0,y,0]}/>;
 })}{tile('prev','Sebelum',-.45,-.48,.42,.13,()=>setPage(current-1),current===0)}{tile('next','Berikut',0,-.48,.42,.13,()=>setPage(current+1),current===total-1)}{tile('close','Tutup',.45,-.48,.42,.13,close)}</group>;
 return <Html onOcclude={keepScreenOverlay} wrapperClass="rd-host-overlay c-layer" style={{position:'absolute',inset:0,pointerEvents:'none'}}><div className="c-wrap" onPointerDown={e=>e.stopPropagation()} onPointerUp={e=>e.stopPropagation()} onClick={e=>e.stopPropagation()}>
 <section className="c-sheet" data-c-workbook role="dialog" aria-label={'Buku kerja '+facility}><header><div><small>R&amp;D &nbsp;/&nbsp; {context}</small><h2>{title}</h2></div><button aria-label="Tutup buku kerja" onClick={close}>×</button></header>
 {message&&<output aria-live="polite">{message}</output>}<div className="c-fields" key={section}>{controls.map((c,i)=><Field c={c} key={c.label+'-'+i}/>)}</div></section></div></Html>;
}

const contextLabels={standalone:'Latihan Satu Alat',integrated:'Proses Terintegrasi'};
const practiceHelp='Periksa identitas sampel, metode yang dipilih, dan status kesiapan. Gunakan hasil pengamatan Anda untuk menentukan tindakan berikutnya.';
const guideSpeech=(step:NonNullable<TestingPanelConfig['step']>)=>
 [step.title,step.where,step.how,step.why,step.outcome].filter(Boolean).join('. ');

function MeasurementTrace({live}:{live:MeasurementLive}){
 return <details className="c-read" data-measurement-live={live.station} data-phase={live.phase}
  data-source-id={live.sourceId} data-test-id={live.testId} data-result-id={live.resultId}
  data-running={live.running} data-source-kind={live.sourceKind}>
  <summary>{live.station==='intake'||live.station==='lims'?'Jejak sampel dan rekaman':'Sampel dan tahap pengukuran'}</summary>
  <p>{live.label}</p>
  {live.sourceId&&<p>Wadah · {live.sourceId}</p>}
  {live.testId&&<p>Pengujian · {live.testId}</p>}
  {live.observations.map(item=><p key={item.label}>{item.label} · {item.value}</p>)}
  {live.fractions?.length?<figure><figcaption>Distribusi massa terhadap umpan awal</figcaption>
    {live.fractions.map(row=><div key={row.label} data-fraction-mass={row.mass}>
      <span>{row.label} · {row.mass} g · {Number(row.percent.toFixed(4))}%</span>
      <progress aria-label={row.label} value={row.percent} max={100}/>
    </div>)}</figure>:null}
 </details>;
}

function ScreenTestingControls(p:TestingControlsProps){
 const canvas=useThree(s=>s.gl.domElement);
 return <>
  <EquipmentFocus worldNode={p.testing.worldNode}/>
  <Html onOcclude={keepScreenOverlay} wrapperClass="rd-host-overlay c-layer" style={{position:'absolute',inset:0,pointerEvents:'none'}}>
   <ScreenTestingPanel {...p} canvas={canvas}/>
  </Html>
 </>;
}

function ScreenTestingPanel({title,controls,message,close,section,testing,canvas}:TestingControlsProps&{canvas:HTMLCanvasElement}){
 const panel=useRef<HTMLElement>(null),body=useRef<HTMLDivElement>(null),compactButton=useRef<HTMLButtonElement>(null);
 const [compact,setCompact]=useState(false),[help,setHelp]=useState(false),[voiceUnavailable,setVoiceUnavailable]=useState(false);
 const {entry,step,mode}=testing;
 const guide=mode==='Training'?step:undefined;
 const primary=mode==='Training'?controls.find(c=>c.id&&c.id===testing.primary):undefined;
 const panelId='testing-panel-'+entry;
 const contentId=panelId+'-body';
 const display=testing.displayFirst&&testing.kind==='electronic'
  ?controls.find(c=>c.type==='read'&&c.label==='Monitor instrumen'):undefined;
 useLobbyDialogFocus(!compact,'.c-testing[role="dialog"]');
 useLayoutEffect(()=>{
  const previous=document.activeElement;
  return()=>{if(previous instanceof HTMLElement&&previous.isConnected)previous.focus({preventScroll:true});};
 },[]);
 useLayoutEffect(()=>{if(panel.current)return reserveScenePicture(canvas,panel.current,true);},[canvas,compact]);
 useEffect(()=>{body.current?.scrollTo(0,0);setVoiceUnavailable(false);return stopVira;},[entry,mode,section,step?.id]);
 function toggleCompact(){
  setCompact(!compact);
  if(!compact){stopVira();compactButton.current?.focus();}
 }
 return <div className="c-wrap" onPointerDown={event=>event.stopPropagation()} onPointerUp={event=>event.stopPropagation()} onClick={event=>event.stopPropagation()}>
  <section className="c-sheet c-testing" ref={panel} data-c-workbook data-c-testing={entry} data-context={testing.context}
   data-testing-context={testing.context} data-testing-station={entry} data-testing-step={mode==='Assessment'?undefined:step?.id}
   data-mode={mode} data-status={testing.statusCode??testing.status} data-source-authority={testing.sourceAuthority}
   data-kind={testing.kind} data-compact={compact} role={compact?'region':'dialog'} aria-modal={!compact||undefined}
   aria-labelledby={panelId} onKeyDown={event=>{if(event.key==='Escape'){event.preventDefault();event.stopPropagation();close();}}}>
   <header><div><small>PharmVR · {learningChoices[mode].label}</small><h2 id={panelId}>{title}</h2><span>{contextLabels[testing.context]}</span></div>
    {testing.status&&<strong className="c-testing-status" role="status">{testing.status}</strong>}
   </header>
   <div className="c-testing-scroll" id={contentId} ref={body} hidden={compact}>
    {testing.blocker&&<p className="c-testing-blocker" role="status">{testing.blocker}</p>}
    {message&&<output aria-live="polite">{message}</output>}
    {display&&<div className="c-testing-display"><Field c={display} id={display.id}/></div>}
    {testing.measurement&&mode!=='Assessment'&&<MeasurementTrace live={testing.measurement.live}/>}
    {guide&&<aside className="c-testing-guide" aria-label="Vira, langkah aktif">
     <small>Vira · Langkah aktif</small><h3>{guide.title}</h3><p>{guide.where} {guide.how}</p>
     <details key={guide.id}><summary>Alasan dan hasil tindakan</summary><p>{guide.why} {guide.outcome}</p></details>
     <button type="button" data-c-control="vira" onClick={()=>{
      setVoiceUnavailable(false);
      speakVira(guideSpeech(guide),undefined,result=>setVoiceUnavailable(result==='unavailable'));
     }}>Ulangi penjelasan Vira</button>
     {voiceUnavailable&&<p role="status">Suara bahasa Indonesia belum bisa diputar di browser ini. Panduan tersedia sebagai teks.</p>}
    </aside>}
    {mode==='Practice'&&<div className="c-testing-help">
     <button type="button" data-c-control="help" aria-expanded={help} onClick={()=>setHelp(!help)}>{help?'Tutup bantuan Vira':'Minta bantuan Vira'}</button>
     {help&&<p>{testing.help??practiceHelp}</p>}
    </div>}
    <div className="c-fields">
     {primary&&<div className="c-testing-primary"><Field c={primary} id={primary.id} primary/></div>}
     {controls.map((c,i)=>c!==primary&&c!==display&&<Field key={c.id??c.label+'-'+i} c={c} id={c.id}/>)}
    </div>
   </div>
   <footer>
    <button type="button" data-c-control="compact" ref={compactButton} aria-controls={contentId} aria-expanded={!compact} onClick={toggleCompact}>{compact?'Buka panel':'Ringkas panel'}</button>
    {testing.back&&<button type="button" data-c-control="back" onClick={testing.back}>Kembali ke alat</button>}
    <button type="button" data-c-control="room" onClick={close}>Kembali ke ruangan</button>
   </footer>
  </section>
 </div>;
}

function spatialField(c:Control,i:number,read:(text:string)=>void):SpatialAction[]{
 const id=c.id??'field-'+i;
 switch(c.type){
  case 'button':return [{id,label:c.label,run:c.run,disabled:c.disabled}];
  case 'text':return [{id,label:c.label+' · '+(c.value||'Tulis'),run:()=>enterNote(c.label,c.value,c.change)}];
  case 'select':{
   const index=Math.max(0,c.choices.findIndex(choice=>choice.id===c.value));
   const {choices,change}=c,choice=choices[index];
   function move(offset:number){
    if(choices.length)change(choices[(index+offset+choices.length)%choices.length].id);
   }
   return [
    {id,label:c.label+' · '+(choice?.name??'Tidak tersedia'),run:()=>move(1),disabled:c.choices.length<2},
    {id:id+'-previous-value',label:c.label+' · Opsi sebelumnya',run:()=>move(-1),disabled:c.choices.length<2},
   ];
  }
  case 'read':return [{id,label:c.label,run:()=>read(c.label+'. '+c.value)}];
  case 'curve':return [{id,label:c.label,run:()=>read(c.label+'. '+(c.result.series??[]).map(p=>p.x+' → '+Number(p.y.toFixed(2))).join(' · '))}];
  case 'plot':return [{id,label:c.label,run:()=>read([c.label,c.xLabel+' / '+c.yLabel,...c.lines.map(line=>line.name+' '+line.points.map(p=>p.x+' → '+p.y).join(' · '))].join('. '))}];
 }
}

function SpatialTestingControls({title,controls,message,close,section,testing}:TestingControlsProps){
 const devices=useRequiredSceneDevices();
 const [compact,setCompact]=useState(false),[detail,setDetail]=useState('');
 const {entry,step,mode}=testing;
 const view=entry+':'+section+':'+(step?.id??'');
 const guide=mode==='Training'?step:undefined;
 const signals=[testing.status,contextLabels[testing.context],testing.blocker,message].filter(Boolean).join(' · ');
 const [detailView,setDetailView]=useState('');
 const currentDetail=detailView===view?detail:'';
 const readDetail=(value:string)=>{setDetailView(view);setDetail(value);};
 const text=[guide?.title,signals,currentDetail||(
  guide?[guide.where,guide.how,guide.why,guide.outcome].filter(Boolean).join(' '):'')
 ].filter(Boolean).join('. ');
 const actions=controls.flatMap((c,i)=>spatialField(c,i,readDetail));
 if(testing.measurement&&mode!=='Assessment'){
  const live=testing.measurement.live;
  actions.push({id:'measurement-trace',label:'Jejak sampel dan pengukuran',run:()=>readDetail([
   live.label,live.sourceId,live.testId,...live.observations.map(row=>row.label+' · '+row.value)
  ].filter(Boolean).join('. '))});
 }
 const main=mode==='Training'?actions.findIndex(action=>action.id===testing.primary):-1;
 if(main>0)actions.unshift(...actions.splice(main,1));
 if(guide)actions.push({id:'vira',label:'Ulangi penjelasan Vira',run:()=>speakVira(guideSpeech(guide))});
 if(mode==='Practice')actions.push({id:'help',label:'Minta bantuan Vira',run:()=>readDetail(testing.help??practiceHelp)});
 if(currentDetail)actions.unshift({id:'return-to-step',label:'Kembali ke pengujian',run:()=>readDetail('')});
 if(testing.back)actions.push({id:'back',label:'Kembali ke alat',run:testing.back});
 useEffect(()=>stopVira,[view,mode]);
 const id='c-testing-'+entry;
 const room={id:'room',label:'Kembali ke ruangan',run:close};
 const exit={id:'exit',label:devices.stereo.enabled?'Keluar Cardboard':'Keluar VR',run:()=>{
  if(devices.stereo.enabled)devices.stereo.exit();else void devices.session.exit();
 }};
 return <SceneSpatialPanel id={id} title={title} text={text} actions={actions} modal={!compact} beside={!compact}
  holdAnchor placeBeside={(panel,eye,scene,fit,initial)=>placeBesideEquipment(testing.worldNode,panel,eye,scene,fit,initial)}
  pageResetKey={view+':'+currentDetail}
  launcher={{label:'Buka panel',open:()=>setCompact(false),controls:[room,exit]}}>
  <Target ui id={id+':compact'} label="Ringkas panel" onSelect={()=>{stopVira();setCompact(true);}}>
   <CanvasSign text="Ringkas panel" width={.76} height={.145} position={[0,-.95,.02]} bg="#1b4e5b"/>
  </Target>
 </SceneSpatialPanel>;
}
