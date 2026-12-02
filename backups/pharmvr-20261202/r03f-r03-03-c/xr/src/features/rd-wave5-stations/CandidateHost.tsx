import { useEffect, useMemo, useRef, useState } from 'react';
import { Html } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { Color, PerspectiveCamera, Raycaster, Vector2, Vector3 } from 'three';
import { useLobbyDialogFocus } from '../../components/lobby/prototype/LobbyControlHelp';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import UnifiedInteractable from '../../components/navigation/UnifiedInteractable';
import {SceneSpatialPanel,type SpatialAction} from '../../components/scene-ui/SceneSpatialPanel';
import { speakVira, stopVira } from '../vira/ViraSpeechService';
import type { Area } from '../rd-complex-r01/layout';
import { learningMaterialUrl } from '../rd-wave6-release/config';
import {useMachineEducation} from '../rd-wave7-machines/useMachineEducation';
import { CandidateMachine, CANDIDATE_LAYER } from './Machine';
import { advanceRun, candidates, editParameter, moistureTrend, newRun, operate, operatingHint,
  phaseLabels, powderReading, preparation, report, stationIds, sugarReading, type CandidateId, type Method, type Operation, type Run } from './model';

type Lesson={
  name_id:string;name_en:string;reference_model:string;reference_ids:string[];
  parts:{id:string;name_id:string;name_en:string;function:string;principle:string}[];
  parameters:{id:string;label:string;unit:string;relation:string;quality_risk:string}[];
  mechanism:string;CPOB:unknown;
};
type Catalogue={machinesById:Record<CandidateId,Lesson>;references:Record<string,{title:string;url:string}|string>};
type Training={opening:string;demonstration:{action:string;part_ids:string[];speech:string}[];practice_after_demo:string};
type Practice={normal:string;deviation:string;hint_on_request:string;reflection:string};

async function fetchLesson<T>(mode:'explorer'|'training'|'practice', signal:AbortSignal):Promise<T> {
  const url=learningMaterialUrl('candidates',mode);
  if(!url)throw new Error('Materi mesin belum tersedia.');
  const response=await fetch(url,{credentials:'same-origin',cache:'no-store',signal});
  if(!response.ok)throw new Error('Materi mesin belum tersedia.');
  return response.json() as Promise<T>;
}
const background=new Color('#bdcecf');

function CandidateLens({id,part,zoom,orbit,onPart}:{id:CandidateId;part:string|null;zoom:number;orbit:number;onPart:(part:string)=>void}) {
  const {gl,scene,size}=useThree();
  const position=candidates[id].at;
  const equipment=useMemo(()=>{
    const camera=new PerspectiveCamera(47,1,.03,40);
    camera.layers.set(CANDIDATE_LAYER);
    const ray=new Raycaster(); ray.layers.set(CANDIDATE_LAYER);
    return {camera,ray,aim:new Vector3(),ndc:new Vector2()};
  },[]);
  useEffect(()=>{
    const canvas=gl.domElement;
    const pick=(event:PointerEvent)=>{
      if(event.button!==0)return;
      const mesh=scene.getObjectByName('W5-machine-'+id);
      if(!mesh)return;
      const rect=canvas.getBoundingClientRect();
      equipment.ndc.set((event.clientX-rect.left)/rect.width*2-1,-(event.clientY-rect.top)/rect.height*2+1);
      equipment.ray.setFromCamera(equipment.ndc,equipment.camera);
      for(const hit of equipment.ray.intersectObject(mesh,true)){
        if(hit.object.userData.ignorePick)continue;
        let node=hit.object.parent;
        while(node&&node!==mesh){
          if(typeof node.userData.candidatePart==='string'){
            event.stopImmediatePropagation();onPart(node.userData.candidatePart);return;
          }
          node=node.parent;
        }
      }
    };
    canvas.addEventListener('pointerup',pick,true);
    return ()=>canvas.removeEventListener('pointerup',pick,true);
  },[gl,scene,id,equipment,onPart]);
  useFrame(()=>{
    const mesh=scene.getObjectByName('W5-machine-'+id);
    const target=part&&mesh?.getObjectByName('candidate-anchor-'+part);
    const {camera,aim}=equipment;
    if(target)target.getWorldPosition(aim);else aim.set(position[0],1.15,position[2]);
    const d=(part?1.35:3.1)*Math.max(1,.85/(size.width/size.height))/zoom;
    camera.position.set(aim.x+Math.sin(orbit)*d,aim.y+d*.22,aim.z+Math.cos(orbit)*d);
    camera.lookAt(aim);
    camera.aspect=size.width/Math.max(1,size.height);
    camera.updateProjectionMatrix();
    const portrait=size.width<720&&size.height>size.width;
    camera.projectionMatrix.elements[8]=size.width>=900?.26:0;
    camera.projectionMatrix.elements[9]=portrait?-.36:0;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    camera.updateMatrixWorld();
    const saved=scene.background;scene.background=background;
    try {gl.render(scene,camera);} finally {scene.background=saved;}
  },1);
  return null;
}

export function candidatesForArea(area:Area) {
  return stationIds.filter(id=>candidates[id].area===area).map(id=>({id,label:candidates[id].label}));
}
function lessonText(value:unknown) {
  if(typeof value==='string')return value;
  if(!Array.isArray(value))return '';
  return value.map(item=>typeof item==='string'?item:
    [item?.symptom,item?.indication,item?.scenario,item?.symptom_or_alarm,item?.inspection,item?.safe_action,item?.action,item?.documentation]
      .filter(piece=>typeof piece==='string').join(' ')).filter(Boolean).join(' ');
}
const known=(id:string):id is CandidateId=>stationIds.includes(id as CandidateId);

export default function CandidateHost({area,pose,active,onOpen,onClose,paused,blocked,muted,spatial=false}:{
  area:string;pose:{x:number;z:number};active:string|null;onOpen:(id:string)=>void;onClose:()=>void;
  paused:boolean;blocked:boolean;muted:boolean;spatial?:boolean;
}) {
  const id=active&&known(active)?active:null;
  const [runs,setRuns]=useState<Partial<Record<CandidateId,Run>>>({});
  const [catalogue,setCatalogue]=useState<Catalogue|null>(null);
  const [training,setTraining]=useState<Record<CandidateId,Training>|null>(null);
  const [practice,setPractice]=useState<Record<CandidateId,Practice>|null>(null);
  const [error,setError]=useState('');
  const [part,setPart]=useState<string|null>(null);
  const [orbit,setOrbit]=useState(.27);
  const [zoom,setZoom]=useState(1);
  const [coach,setCoach]=useState(false);
  const [deviation,setDeviation]=useState(false);
  const [mode,setMode]=useState<'explorer'|'training'|'practice'>('explorer');
  const [step,setStep]=useState(0);
  const education=useMachineEducation(id);
  useLobbyDialogFocus(Boolean(id)&&!paused&&!spatial,'[data-testid="w5-station-panel"]');

  useEffect(()=>{
    if(!id)return;
    setPart(null);setStep(0);setZoom(1);setOrbit(.27);setCoach(false);setDeviation(false);setError('');
    setRuns(values=>values[id]?values:{...values,[id]:newRun(id)});
    const listener=(event:KeyboardEvent)=>{if(event.key==='Escape')onClose();};
    window.addEventListener('keydown',listener);
    return ()=>{window.removeEventListener('keydown',listener);stopVira();};
  },[id,onClose]);
  useEffect(()=>{
    if(!id)return;
    const controller=new AbortController();
    const load=async()=>{
      try{
        if(!catalogue)setCatalogue(await fetchLesson<Catalogue>('explorer',controller.signal));
        if(mode==='training'&&!training)setTraining((await fetchLesson<{machinesById:Record<CandidateId,Training>}>('training',controller.signal)).machinesById);
        if(mode==='practice'&&!practice)setPractice((await fetchLesson<{machinesById:Record<CandidateId,Practice>}>('practice',controller.signal)).machinesById);
      }catch{
        if(!controller.signal.aborted)setError('Materi mesin belum tersedia.');
      }
    };
    void load();
    return ()=>controller.abort();
  },[id,mode,catalogue,training,practice]);
  const run=id?runs[id]:undefined;
  useEffect(()=>{
    if(!id||paused||run?.phase!=='running')return;
    const timer=window.setInterval(()=>setRuns(previous=>{
      const state=previous[id];
      if(!state||state.phase!=='running'||document.hidden)return previous;
      return {...previous,[id]:advanceRun(id,state,.2)};
    }),200);
    return ()=>clearInterval(timer);
  },[id,paused,run?.phase]);

  function update(change:(latest:Run)=>Run) {
    if(!id||!run||paused)return;
    setRuns(current=>{
      const latest=current[id];
      if(!latest||latest.phase!==run.phase)return current;
      const next=change(latest);
      return next===latest?current:{...current,[id]:next};
    });
  }
  const definition=id?candidates[id]:null;
  const lesson=id?catalogue?.machinesById[id]:undefined;
  const selected=lesson?.parts.find(row=>row.id===part);
  const guide=id?training?.[id]:undefined;
  const exercise=id?practice?.[id]:undefined;
  const operation=guide?.demonstration[step];
  const procedure=id?preparation[id]:null;
  const hint=id&&run?operatingHint(id,run):null;
  const coating=id==='sugar_pan'&&run?sugarReading(run):null;
  function command(action:Operation) {
    if(id)update(latest=>operate(id,latest,action));
  }
  const spatialActions:SpatialAction[]=[];
  if(id&&run&&definition&&procedure&&spatial){
    if(mode!=='explorer'){
      if(id==='powder_flow')spatialActions.push({id:'method',label:run.method==='orifice'?'Orifis':'Sudut diam',
        disabled:run.phase!=='empty',run:()=>update(previous=>({...previous,method:previous.method==='orifice'?'repose':'orifice'}))});
      if(id==='moisture_loss')spatialActions.push({id:'tare',label:'Tara pan',disabled:run.phase!=='empty',run:()=>command('tare')});
      spatialActions.push({id:'load',label:procedure.load,disabled:run.phase!==(id==='moisture_loss'?'prepared':'empty'),run:()=>command('load')},
        {id:'secure',label:procedure.secure,disabled:run.phase!=='loaded',run:()=>command('secure')},
        {id:'start',label:coating?.step.action??definition.action,disabled:run.phase!=='ready'||Boolean(hint),run:()=>command('start')},
        {id:'pause',label:run.phase==='paused'?'Lanjut':'Jeda',disabled:run.phase!=='running'&&run.phase!=='paused',run:()=>command('pause')});
      if(coating)spatialActions.push({id:'inspect',label:'Periksa lapisan',disabled:run.phase!=='inspection',run:()=>command('inspect')});
      for(const setting of definition.settings){
        if(id==='powder_flow'&&run.method==='repose'&&setting.id==='outlet_mm')continue;
        const blocked=['running','paused','inspection','complete'].includes(run.phase)||
          (['loaded','ready'].includes(run.phase)&&['sample_mass_g','initial_mass_g'].includes(setting.id));
        const increment=setting.id==='tap_count'?1:Math.max(.1,Math.round((setting.max-setting.min)*2)/10);
        for(const direction of [-1,1])spatialActions.push({id:setting.id+'-'+direction,
          label:setting.label+' '+(direction<0?'−':'+')+' · '+run.values[setting.id]+' '+setting.unit,disabled:blocked,
          run:()=>update(previous=>editParameter(id,previous,setting.id,
            Math.max(setting.min,Math.min(setting.max,Math.round((previous.values[setting.id]+direction*increment)*100)/100))))});
      }
    }
    for(const next of ['explorer','training','practice'] as const){
      if(next!==mode)spatialActions.push({id:next,label:next==='explorer'?'Explorer':next==='training'?'Training':'Practice',
        run:()=>{setMode(next);setCoach(false);}});
    }
    if(mode==='training'&&operation&&guide)spatialActions.push({id:'demonstration',label:'Langkah peragaan',run:()=>{
      setPart(operation.part_ids[0]??null);
      if(!muted)speakVira(operation.speech);
      setStep(current=>(current+1)%guide.demonstration.length);
    }});
    if(mode==='practice')spatialActions.push({id:'help',label:coach?'Tutup bantuan':'Minta bantuan',run:()=>setCoach(value=>!value)});
    if(!muted)spatialActions.push({id:'vira',label:'Dengarkan Vira',run:()=>speakVira(selected?.function??education?.vira??lesson?.mechanism??definition.label)});
  }
  const spatialStatus=id&&run&&procedure?[phaseLabels[run.phase],hint??(selected?selected.name_id+' · '+selected.function:
    mode==='practice'&&coach?education?.practice[0]??exercise?.hint_on_request:
    mode==='training'?education?.observe[0]??operation?.speech:lesson?.mechanism),
    ...(!['empty','prepared'].includes(run.phase)?report(id,run).slice(0,3).map(([label,value,unit])=>label+' '+(value??'—')+' '+unit):[]),
  ].filter(Boolean).join(' · '):'';
  return <>
    {stationIds.filter(key=>candidates[key].area===area||id===key).map(key=>{
      const station=candidates[key];
      const near=Math.hypot(pose.x-station.at[0],pose.z-station.at[2])<=5.7;
      return <group key={key}>
        <CandidateMachine id={key} at={station.at} run={runs[key]??newRun(key)} part={key===id?part:null}
          onPart={value=>{if(id===key)setPart(value);else if(!blocked&&near)onOpen(key);}} suspended={paused||id!==key} inspected={key===id} spatial={spatial}/>
        {near&&!blocked&&!active&&!paused&&(spatial?
          <group position={[station.at[0],1.8,station.at[2]+.55]}>
            <UnifiedInteractable id={'w9-candidate-'+key} label={station.label} onSelect={()=>onOpen(key)}>
              <CanvasSign text={station.label} width={1.05} height={.19} bg="#175465"/>
            </UnifiedInteractable>
          </group>:<Html position={[station.at[0],station.area==='testing'?2.05:2.24,station.at[2]+.4]} center
            zIndexRange={[7,1]} distanceFactor={5}><button className="ph4-world-marker" onClick={()=>onOpen(key)}>{station.label}</button></Html>)}
      </group>;
    })}
    {id&&!paused&&definition&&run&&procedure&&(spatial?
      <SceneSpatialPanel id={'w9-candidate-panel-'+id} title={definition.label+' · '+mode} text={spatialStatus}
        actions={spatialActions} modal beside holdAnchor onClose={onClose} pageResetKey={mode}/>:
      <>
      <CandidateLens id={id} part={part} zoom={zoom} orbit={orbit} onPart={setPart}/>
      <Html wrapperClass="ph4-overlay-anchor" onOcclude={()=>{}} zIndexRange={[130,110]} style={{pointerEvents:'none'}}>
        <div className="ph4-overlay" data-testid="w5-station-panel">
          <section className="ph4-panel" data-machine={id} role="dialog" aria-label={definition.label}>
            <header><div><span className="ph4-location">{definition.area==='testing'?'Prototype Testing 05':'Pilot Plant 04'}</span>
              <h2>{lesson?.name_id??definition.label}</h2><small>{lesson?.name_en}</small></div><button onClick={onClose}>Tutup</button></header>
            <div className="ph4-modes">
              {(['explorer','training','practice'] as const).map(item=><button key={item} aria-pressed={mode===item} onClick={()=>{setMode(item);setCoach(false);}}>{item==='explorer'?'Explorer':item==='training'?'Training':'Practice'}</button>)}
            </div>
            <div className="ph4-tools">
              <button aria-label="Orbit kiri" onClick={()=>setOrbit(value=>value-.28)}>↶</button>
              <button aria-label="Orbit kanan" onClick={()=>setOrbit(value=>value+.28)}>↷</button>
              <button aria-label="Perbesar" onClick={()=>setZoom(value=>Math.min(2.3,value*1.2))}>+</button>
              <button aria-label="Perkecil" onClick={()=>setZoom(value=>Math.max(.7,value/1.2))}>−</button>
              <button onClick={()=>{setPart(null);setZoom(1);setOrbit(.27);}}>Seluruh alat</button>
            </div>
            <div className="ph4-scroll">
              {error&&<p role="alert">{error}</p>}
              {lesson&&<>
                <label>Bagian mesin<select aria-label="Bagian mesin" value={part??''} onChange={event=>setPart(event.target.value||null)}>
                  <option value="">Pilih pada badan mesin</option>
                  {lesson.parts.map(item=><option key={item.id} value={item.id}>{item.name_id}</option>)}
                </select></label>
                {selected&&<section className="ph4-section"><h3>{selected.name_id}<small>{selected.name_en}</small></h3><p>{selected.function} {selected.principle}</p>
                  <button onClick={()=>{if(!muted)speakVira(selected.function+' '+selected.principle);}}>Dengar Vira</button></section>}
                {mode==='explorer'&&<>
                  <p>{lesson.mechanism}</p>
                  <details className="ph4-details"><summary>Parameter, proses dan mutu</summary>{lesson.parameters.map(item=>
                    <p key={item.id}><strong>{item.label} · {item.unit}</strong><small>{item.relation} {item.quality_risk}</small></p>)}</details>
                  <details className="ph4-details"><summary>Acuan, keselamatan dan dokumen</summary><p>{lesson.reference_model}</p>
                    <p>{lessonText(lesson.CPOB)}</p>
                    {lesson.reference_ids.map(key=>{
                      const ref=catalogue?.references[key];const url=typeof ref==='string'?ref:ref?.url;
                      return url?.startsWith('https://')?<a key={key} href={url} target="_blank" rel="noreferrer">{typeof ref==='string'?key:ref?.title??key}</a>:null;
                    })}</details>
                </>}
                {mode==='training'&&guide&&operation&&<div className="ph4-section"><p>{guide.opening}</p>
                  <p>{operation.speech}</p>
                  <button onClick={()=>{setPart(operation.part_ids[0]??null);if(!muted)speakVira(operation.speech);}}>Fokus dan dengarkan langkah ini</button>
                  <button onClick={()=>setStep(value=>(value+1)%guide.demonstration.length)}>Langkah berikutnya</button>
                  <p>{guide.practice_after_demo}</p>
                </div>}
                {mode==='practice'&&exercise&&<div className="ph4-section">
                  <label>Kasus<select value={deviation?'deviation':'normal'} onChange={event=>{setDeviation(event.target.value==='deviation');setCoach(false);}}>
                    <option value="normal">Operasi normal</option><option value="deviation">Penyimpangan</option>
                  </select></label>
                  <p>{deviation?exercise.deviation:exercise.normal}</p>
                  <button onClick={()=>setCoach(value=>!value)}>{coach?'Tutup bantuan':'Minta bantuan'}</button>
                  {coach&&<p>{exercise.hint_on_request}</p>}
                  {run.phase==='complete'&&<p>{exercise.reflection}</p>}
                </div>}
              </>}
              {education&&<details data-w9-education={id} className="ph4-details">
                <summary>Pembacaan dan hubungan antarbagian</summary>
                {mode==='explorer'?Object.entries(education.componentPurpose).map(([label,value])=><p key={label}><strong>{label}</strong> {value}</p>):
                  (mode==='training'?[...education.observe,...education.hmi.map(item=>item.readout+' · '+item.unitPolicy)]:education.practice)
                    .map(line=><p key={line}>{line}</p>)}
              </details>}
              {mode!=='explorer'&&<fieldset className="ph4-hmi">
                <legend>Operasi sintetis</legend>
                <p>{procedure.status}</p>
                <small>Parameter dan hasil adalah contoh simulasi yang memerlukan validasi ahli.</small>
                {id==='powder_flow'&&<label>Metode pengamatan<select aria-label="Metode pengamatan" value={run.method}
                  disabled={run.phase!=='empty'} onChange={event=>{const method=event.target.value as Method;update(latest=>({...latest,method}));}}>
                  <option value="orifice">Aliran melalui orifis</option><option value="repose">Sudut diam (timbunan)</option>
                </select></label>}
                {definition.settings.filter(control=>!(id==='powder_flow'&&run.method==='repose'&&control.id==='outlet_mm')).map(control=>
                  <label key={control.id}>{control.label} ({control.unit})
                    <input type="number" aria-label={control.label} min={control.min} max={control.max} step={control.id==='tap_count'?'1':'any'}
                      value={run.values[control.id]} disabled={['running','paused','inspection','complete'].includes(run.phase)||
                        (['loaded','ready'].includes(run.phase)&&['sample_mass_g','initial_mass_g'].includes(control.id))}
                      onChange={event=>{const value=event.target.valueAsNumber;update(latest=>editParameter(id,latest,control.id,value));}}/>
                  </label>)}
                {coating&&<p><strong>Tahap {run.stage+1} dari 5 · {coating.step.label}</strong>
                  {['running','paused'].includes(run.phase)&&<small>{coating.operation}</small>}</p>}
                <div className="ph4-controls">
                  {id==='moisture_loss'&&<button disabled={run.phase!=='empty'} onClick={()=>command('tare')}>Tara pan kosong</button>}
                  <button disabled={run.phase!==(id==='moisture_loss'?'prepared':'empty')} onClick={()=>command('load')}>{procedure.load}</button>
                  <button disabled={run.phase!=='loaded'} onClick={()=>command('secure')}>{procedure.secure}</button>
                  <button className="ph4-primary" disabled={run.phase!=='ready'||Boolean(hint)}
                    onClick={()=>command('start')}>{coating?.step.action??(id==='powder_flow'&&run.method==='repose'?'Bentuk timbunan':definition.action)}</button>
                  <button disabled={!['running','paused'].includes(run.phase)} onClick={()=>command('pause')}>{run.phase==='paused'?'Lanjut':'Jeda'}</button>
                  {coating&&<button disabled={run.phase!=='inspection'} onClick={()=>command('inspect')}>
                    {run.stage===4?'Catat hasil pemolesan':'Periksa lapisan dan lanjut tahap'}
                  </button>}
                  <button onClick={()=>{setRuns(values=>({...values,[id]:newRun(id)}));}}>Ulang</button>
                </div>
                {hint&&<p>{hint}</p>}
                <p role="status" data-testid="w5-candidate-state" data-phase={run.phase}>{phaseLabels[run.phase]} · {run.elapsed.toFixed(1)} s</p>
                {!['empty','prepared'].includes(run.phase)&&<dl>{report(id,run).map(([label,value,unit])=><div key={label}><dt>{label}</dt><dd>{value===null?'—':`${value} ${unit}`.trim()}</dd></div>)}</dl>}
                {id==='powder_flow'&&powderReading(run).noFlow&&<p role="alert">Contoh tidak mengalir melalui orifis pada setelan latihan ini.</p>}
                {id==='bulk_tap_density'&&run.phase==='complete'&&<small>Hasil mengikuti target ketukan latihan. Verifikasi kestabilan volumenya sebelum membuat kesimpulan.</small>}
                {id==='moisture_loss'&&run.cycleTime>=2&&<MoistureTrend run={run}/>}
              </fieldset>}
            </div>
          </section>
        </div>
      </Html>
    </>)}
    {id&&<group position={[candidates[id].at[0]+1,2.9,candidates[id].at[2]+2]}>
      <CandidateLighting/>
    </group>}
  </>;
}

function MoistureTrend({run}:{run:Run}) {
  const points=moistureTrend(run);
  const maxTime=Math.max(2,points[points.length-1].t);
  const initialMass=run.values.initial_mass_g;
  const massLine=points.map(point=>[10+point.t/maxTime*190,10+(initialMass-point.mass)/(initialMass*.065)*52].join(',')).join(' ');
  const heatLine=points.map(point=>[10+point.t/maxTime*190,62-(point.temperature-24)/(run.values.drying_temp_c-24)*52].join(',')).join(' ');
  return <figure style={{margin:'0.5rem 0'}} aria-label="Tren massa dan suhu sintetis">
    <svg viewBox="0 0 210 72" width="100%" role="img" aria-label="Massa turun dan suhu naik selama pemanasan">
      <path d="M10 8 V62 H200" fill="none" stroke="#536f71"/>
      <polyline points={massLine} fill="none" stroke="#0b756c" strokeWidth="2"/>
      <polyline points={heatLine} fill="none" stroke="#a75020" strokeWidth="2" strokeDasharray="4 2"/>
    </svg>
    <figcaption><small>Massa (garis utuh), suhu (putus-putus), dan waktu (sumbu mendatar). Skala tiap besaran terpisah.</small></figcaption>
  </figure>;
}

function CandidateLighting() {
  const lights=useRef<import('three').Group>(null);
  useEffect(()=>{lights.current?.traverse(object=>object.layers.set(CANDIDATE_LAYER));},[]);
  return <group ref={lights}><hemisphereLight color="#efffff" groundColor="#576871" intensity={2.3}/>
    <directionalLight color="#fff3de" intensity={2.1}/></group>;
}
