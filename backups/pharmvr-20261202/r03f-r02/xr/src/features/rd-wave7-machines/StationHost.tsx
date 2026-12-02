import { useCallback, useEffect, useRef, useState } from 'react';
import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { CanvasSign } from '../../components/lobby/AtriumPrimitives';
import PremiumTouchTarget from '../../components/navigation/PremiumTouchTarget';
import { useLobbyDialogFocus } from '../../components/lobby/prototype/LobbyControlHelp';
import { SceneSpatialPanel, type SpatialAction } from '../../components/scene-ui/SceneSpatialPanel';
import { useSceneDevices } from '../../components/scene-ui/SceneDeviceControls';
import { useAppStore } from '../../stores/useAppStore';
import { rdCanInput,useRd } from '../rd-complex-r01/store';
import {useWetBayOptional} from '../rd-wet-bay/WetBayContext';
import { speakVira, stopVira } from '../vira/ViraSpeechService';
import { allowsGalleryCommand, galleryCommand, galleryControlPlan, galleryRun, galleryStatus,
  type GalleryMachineControls, type GalleryRun, type MachineCommand } from '../learning-gallery-r01/galleryEquipment';
import { advanceGranulation, granulationLoadActions, granulationNumber, granulationProfiles,
  granulationReadouts, granulationSettingActions, isGranulationKind } from '../learning-gallery-r01/granulationPractice';
import { advanceMachinePractice, machinePracticeProfiles, machineSettingActions } from '../learning-gallery-r01/machinePractice';
import { mixingSettingActions, type MixingReadings } from '../learning-gallery-r01/galleryMixing';
import { formulationSettings } from '../learning-gallery-r01/formulation';
import { equipmentForArea, type Station } from './catalogue';
import { modelGuides } from './learningGuide';
import { fluidBedAirStatus } from './privateFbd';
import { useMachineEducation } from './useMachineEducation';
import {pressExamples,pressTrainingRange,type PressDemonstration} from './pressLesson';
import StationView from './StationView';
import './stations.css';

export { equipmentForArea };
type Mode = 'Explorer'|'Training'|'Practice';
type Control = {id:MachineCommand;label:string};
const modes: Mode[] = ['Explorer','Training','Practice'];
const singleNumber = new Intl.NumberFormat('id-ID',{maximumFractionDigits:2});

function parameters(run: GalleryRun): Control[] {
  if(run.id==='mixing') return mixingSettingActions(run);
  if(run.id==='capsule') return formulationSettings(run);
  if(run.granulation && isGranulationKind(run.device)) {
    const settings=run.granulation.settings;
    return granulationProfiles[run.device].settings.flatMap<Control>(({label,unit},i)=>{
      const action=granulationSettingActions[i];
      const value=granulationNumber(settings[i],unit);
      return [{id:action.less,label:label+' − · '+value},{id:action.more,label:label+' + · '+value}];
    }).concat(run.device==='fbd'?[
      {id:granulationLoadActions.less,label:'Kurangi granul basah'},
      {id:granulationLoadActions.more,label:'Tambah granul basah'},
    ]:[]);
  }
  if(run.practice && run.id==='coating') return machinePracticeProfiles.coating.settings.flatMap(({name,unit},i)=>{
    const action=machineSettingActions[i];
    const value=granulationNumber(run.practice!.settings[i],unit);
    return [{id:action.less,label:name+' − · '+value},{id:action.more,label:name+' + · '+value}];
  });
  return [];
}

export function StationBeacons({area,open}: {area:string;open:(id:string)=>void}) {
  const spatial=useAppStore(s=>s.platform==='cardboard'||s.isVRActive);
  const pose=useRd(s=>s.pose);
  const seen=new Map<string,number>();
  return <group name="R&D Wave 7 equipment entry">{equipmentForArea(area).map(station=>{
    if(area==='pilot'&&Math.hypot(pose.x-station.at[0],pose.z-station.at[2])>3)return null;
    // The mixer and scale-up bays reuse their stands. Markers are laid out across the front edge.
    const bay=station.at.join(',');
    const count=seen.get(bay)??0;
    seen.set(bay,count+1);
    const shift=[0,1.02,-1.05][count]??0;
    const shortLabel=station.id==='capsule'?'Kapsul rotary':station.name;
    const dryerPlate=area==='pilot'&&station.id==='fbd';
    const label=dryerPlate?'FBD':shortLabel;
    return <group key={station.id} position={dryerPlate?[station.at[0]+.62,.63,station.at[2]+.57]:[station.at[0]+shift,station.area==='testing'?2.14:1.77,station.at[2]+.72]}>
      {spatial ? <PremiumTouchTarget id={'rd-w7-entry-'+station.id} label={'Inspeksi '+shortLabel} onSelect={()=>open(station.id)}>
        <mesh><planeGeometry args={dryerPlate?[.25,.09]:[1.16,.22]}/><meshStandardMaterial color="#155365"/></mesh>
        <CanvasSign text={label} position={[0,0,.009]} width={dryerPlate?.24:1.13} height={dryerPlate?.08:.19} bg="#155365"/>
      </PremiumTouchTarget> : <Html center distanceFactor={dryerPlate?1.65:5} zIndexRange={[6,1]}>
        <button className={'rd-w7-beacon'+(dryerPlate?' rd-w7-plate':'')} aria-label={shortLabel} onClick={()=>open(station.id)}>{label}</button>
      </Html>}
    </group>;
  })}</group>;
}

export default function StationHost({station,paused,muted,onPause,close,loadReferenceMaterials=true}: {
  station:Station;paused:boolean;muted:boolean;loadReferenceMaterials?:boolean;onPause?:()=>void;close:()=>void;
}) {
  const [mode,setMode]=useState<Mode>('Explorer');
  const [focus,setFocus]=useState<number|null>(null);
  const [angle,setAngle]=useState(.34);
  const [reads,setReads]=useState<MixingReadings|null>(null);
  const [notice,setNotice]=useState('');
  const [minimal,setMinimal]=useState(false);
  const [ready,setReady]=useState(false);
  const [showGuide,setShowGuide]=useState(false);
  const [tooling,setTooling]=useState(false);
  const [pressure,setPressure]=useState(5);
  const [pressExample,setPressExample]=useState<PressDemonstration>('normal');
  const [run,setRun]=useState(()=>galleryRun(station.exhibit,station.device));
  const latest=useRef(run);
  latest.current=run;
  const spatial=useAppStore(s=>s.platform==='cardboard'||s.isVRActive);
  const devices=useSceneDevices();
  const guide=modelGuides[station.id];
  const education=useMachineEducation(loadReferenceMaterials?station.equipmentId:null);
  const currentPart=focus===null?null:station.parts[focus];
  const running=run.running||Boolean(run.mixingParking)||Boolean(run.filterShaking);
  const press=station.id==='press';
  const example=pressExamples.find(item=>item.id===pressExample)??pressExamples[0];
  const [minimum,maximum,step]=pressTrainingRange;
  const guard = useCallback(()=>!paused&&rdCanInput(),[paused]);
  const wet=useWetBayOptional();
  const openTransfer=()=>{
    if(station.id==='fbd'&&guard()&&!running)useRd.getState().open('wet-transfer');
  };
  useLobbyDialogFocus(!spatial, '[data-rd-w7-panel]');
  useEffect(()=>()=>stopVira(),[]);
  useEffect(()=>{if(paused||muted)stopVira();},[paused,muted]);

  const choose=useCallback((next: number|null)=>{
    if(!guard())return;
    setFocus(next);
    setNotice('');
  },[guard]);
  const send=useCallback<GalleryMachineControls>((device,action)=>{
    if(!guard()||!ready||device!==station.exhibit||mode==='Explorer')return;
    const previous=latest.current;
    if(!allowsGalleryCommand(previous,action)){
      setNotice('Interlock aktif. Periksa kondisi mesin dan sampel.');
      return;
    }
    const next=galleryCommand(previous,action);
    latest.current=next;
    setRun(next);
    setNotice('');
    if(action==='start')setFocus(null);
  },[guard, mode, ready, station.exhibit]);
  const read=useCallback((value: MixingReadings)=>setReads(value),[]);
  const changeMode=(next:Mode)=>{
    if(!guard()||running)return;
    setMode(next);setNotice('');setShowGuide(false);
  };
  const toggleTooling=()=>{
    if(!guard())return;
    setTooling(value=>!value);
    setFocus(null);
  };
  const choosePressure=(value:number)=>{
    if(!guard()||running||!Number.isInteger(value))return;
    setPressure(Math.max(minimum,Math.min(maximum,value)));
  };
  const choosePressExample=(id:PressDemonstration)=>{
    if(!guard()||running)return;
    setPressExample(id);
    setTooling(true);
  };
  const exit=useCallback(()=>{
    if(!guard())return;
    if(running){setNotice('Hentikan mesin dan tunggu bagian bergerak berhenti sebelum kembali.');return;}
    close();
  },[close, guard, running]);
  useEffect(()=>{
    const key=(event: KeyboardEvent)=>{if(event.key==='Escape'){event.preventDefault();exit();}};
    window.addEventListener('keydown',key);
    return ()=>window.removeEventListener('keydown',key);
  },[exit]);
  const clock=useRef(0);
  useFrame((_,dt)=>{
    const state=latest.current;
    if(!guard()||(!state.running&&!state.filterShaking)||(!state.granulation&&!state.practice))return;
    clock.current+=Math.min(.075,dt);
    if(clock.current<.09)return;
    const elapsed=clock.current;
    clock.current=0;
    const next=state.granulation?advanceGranulation(state,elapsed):advanceMachinePractice(state,elapsed);
    if(state!==next){latest.current=next;setRun(next);}
  });

  const actions=mode==='Explorer'?[]:galleryControlPlan(run);
  const choices=mode==='Explorer'?[]:parameters(run);
  const readouts=granulationReadouts(run);
  if(run.granulation&&run.device==='fbd')readouts.push(
    {label:'Isi granul basah',value:granulationNumber(run.granulation.loadKg,'kg')},
    {label:'Aliran udara model',value:fluidBedAirStatus(run,paused).label},
  );
  if(run.practice?.kind==='coating')readouts.push({label:'Cakupan simulasi',value:singleNumber.format(run.practice.coverage*100)+' %'});
  const control=(action:Control)=><button type="button" key={action.id} data-w7-command={action.id}
    disabled={paused||!ready||!allowsGalleryCommand(run,action.id)}
    onClick={()=>send(station.exhibit,action.id)}>{action.label}</button>;
  const spatialActions:SpatialAction[]=[
    ...actions.concat(choices).map(action=>({id:action.id,label:action.label,
      disabled:paused||!ready||!allowsGalleryCommand(run,action.id),run:()=>send(station.exhibit,action.id)})),
    ...modes.filter(item=>item!==mode).map(item=>({id:'mode-'+item,label:item,disabled:paused||running,run:()=>changeMode(item)})),
  ];
  const voice=currentPart?.purpose??education?.vira??station.principle;
  if(wet&&station.id==='fbd')spatialActions.push({id:'wet-transfer',label:'Transfer lot HSG–FBD',disabled:paused||running,run:openTransfer});
  if(guide||education)spatialActions.push({id:'guide',label:showGuide?'Tutup bantuan':'Aliran dan troubleshooting',disabled:paused,
    run:()=>{if(guard())setShowGuide(value=>!value);}});
  if(!muted)spatialActions.push({id:'vira',label:'Dengarkan Vira',run:()=>speakVira(voice)});
  if(onPause)spatialActions.push({id:'pause',label:'Jeda',run:onPause});
  if(devices)spatialActions.push({id:'exit-device',label:devices.stereo.enabled?'Keluar Cardboard':'Keluar VR',
    run:()=>{if(devices.stereo.enabled)devices.stereo.exit();else void devices.session.exit();}});
  if(press){
    spatialActions.push({id:'tooling',label:tooling?'Lihat mesin utuh':'Lihat irisan tooling',run:toggleTooling});
    if(mode!=='Explorer'){
      spatialActions.push({id:'pressure-lower',label:'Kurangi tekanan',disabled:running||pressure<=minimum,run:()=>choosePressure(pressure-step)},
        {id:'pressure-higher',label:'Tambah tekanan',disabled:running||pressure>=maximum,run:()=>choosePressure(pressure+step)});
      for(const item of pressExamples)spatialActions.push({id:'press-'+item.id,label:item.label,disabled:running,
        run:()=>choosePressExample(item.id)});
    }
  }
  const notes=education?(mode==='Practice'?education.practice:mode==='Training'?
    [...education.observe,...education.hmi.map(item=>item.readout+' · '+item.unitPolicy)]:
    Object.entries(education.componentPurpose).map(([label,purpose])=>label+' · '+purpose)):[];
  const help=showGuide?(guide?[guide.path,guide.check(run),...notes]:notes).join(' '):'';
  const message=notice||(help|| (currentPart&&mode==='Explorer'?
    currentPart.name+' · '+currentPart.purpose:mode==='Explorer'?station.principle:
    galleryStatus(run)+(readouts.length?' · '+readouts.map(r=>r.label+' '+r.value).join(' · '):'')+
    (press?' · Tekanan relatif '+pressure+' indeks. '+(tooling?example.observation:''):'')));
  return <>
    <StationView station={station} run={run} paused={paused} inputLock={mode==='Explorer'||!ready} focus={focus} angle={angle}
      select={choose} send={send} read={read} onReady={setReady} showTrace={showGuide}
      pressLesson={press&&tooling?{pressure,example:pressExample}:undefined}/>
    {spatial?<SceneSpatialPanel id={'rd-w8-station-'+station.id} title={station.name+' · '+mode} text={message}
       actions={spatialActions} modal beside holdAnchor onClose={exit} pageResetKey={mode}/>:
    <Html onOcclude={()=>{}} wrapperClass="rd-w7-layer" zIndexRange={[120,119]} style={{pointerEvents:'none'}}>
      <section data-rd-w7-panel={station.id} data-running={run.running?'true':'false'}
        data-w7-model={ready?'ready':'loading'}
        data-stage={run.granulation?.phase??run.practice?.phase??run.formulation?.step??(run.running?'running':'stopped')}
        aria-label={station.name} className={'rd-w7-panel'+(minimal?' rd-w7-compact':'')}>
        <header>
          <div><small>{station.area==='testing'?'Prototype Testing · 05':'Pilot Plant · 04'}</small><h2>{station.name}</h2></div>
          <button type="button" onClick={exit}>Kembali</button>
        </header>
        <div className="rd-w7-body">
          <div className="rd-w7-inline">
            <strong role="status">{paused?'Dijeda':notice||(!ready?'Menyiapkan model':mode==='Explorer'?'Inspeksi bagian':run.running?'Mesin berjalan':'Mesin berhenti')}</strong>
            <div className="rd-w7-actions">
              {!paused&&onPause&&<button type="button" onClick={onPause}>Jeda</button>}
              <button type="button" aria-expanded={!minimal} onClick={()=>setMinimal(value=>!value)}>{minimal?'Buka panel':'Ringkas'}</button>
            </div>
          </div>
          {!minimal&&<>
            {station.id==='fbd'&&wet&&<button type="button" onClick={openTransfer} disabled={paused||running}>Transfer lot HSG–FBD</button>}
            <div className="rd-w7-actions" role="group" aria-label="Mode pembelajaran">
              {modes.map(item=><button type="button" key={item} aria-pressed={mode===item} disabled={paused||running}
                onClick={()=>changeMode(item)}>{item}</button>)}
            </div>
            {!spatial&&<div className="rd-w7-actions" aria-label="Sudut pandang">
              <button type="button" onClick={()=>choose(null)} disabled={paused}>Seluruh alat</button>
              <button type="button" onClick={()=>setAngle(current=>current-.48)} disabled={paused}>Putar kiri</button>
              <button type="button" onClick={()=>setAngle(current=>current+.48)} disabled={paused}>Putar kanan</button>
            </div>}
            {!running&&<details open={mode==='Explorer'}>
              <summary>Bagian mesin</summary>
              {currentPart&&<p className="rd-w7-selected" data-w7-part={focus} role="status"><strong>{currentPart.name} · {currentPart.english}</strong><br/>{currentPart.purpose}</p>}
              <div className="rd-w7-actions">{station.parts.map((part,index)=><button key={part.name} type="button"
                disabled={paused} aria-pressed={focus===index} onClick={()=>choose(index)}>{part.name}</button>)}</div>
            </details>}
            {mode==='Explorer'?<p>{station.principle}{station.id==='fbd'&&<> Bentuk pengering merujuk pada GEA MP-1. Angka muatan dan parameter pada HMI mengikuti skenario PharmVR. Kapasitas pabrikan mengikuti konfigurasi pada
              {' '}<a href="https://www.gea.com/en/products/dryers-particle-processing/fluid-beds/fluid-bed-rd-processing/#mp-1" target="_blank" rel="noreferrer">lembar produk GEA</a>.</>}</p>:<>
              {mode==='Training'&&<p>{station.principle}</p>}
              {mode==='Practice'&&<p>{station.practice}</p>}
              <p>{galleryStatus(run)}</p>
              <div className="rd-w7-actions" aria-label="HMI mesin">{actions.map(control)}</div>
              {choices.length>0&&<details><summary>Parameter simulasi</summary><div className="rd-w7-actions">{choices.map(control)}</div></details>}
            </>}
            {press&&<section data-w9-press-workshop={pressExample}>
              <button type="button" aria-pressed={tooling} disabled={paused} onClick={toggleTooling}>
                {tooling?'Lihat mesin utuh':'Lihat irisan tooling'}
              </button>
              {mode!=='Explorer'&&<div className="rd-w7-inline">
                <label>Tekanan relatif (indeks) <input type="number" min={minimum} max={maximum} step={step}
                  value={pressure} onChange={event=>choosePressure(event.target.valueAsNumber)} disabled={paused||running}/></label>
                <label>Contoh keluaran <select value={pressExample} disabled={paused||running}
                  onChange={event=>choosePressExample(event.target.value as PressDemonstration)}>
                  {pressExamples.map(item=><option key={item.id} value={item.id}>{item.label}</option>)}
                </select></label>
              </div>}
              {tooling&&<p>{example.observation} Jarak gerak mengikuti model latihan.</p>}
            </section>}
            {guide&&<details open={mode==='Training'||undefined}>
              <summary>Jalur proses dan troubleshooting</summary>
              <p>{guide.path}</p><p>{guide.distinguish}</p><p>{guide.check(run)}</p>
              <button type="button" aria-pressed={showGuide} disabled={paused}
                onClick={()=>setShowGuide(value=>!value)}>{showGuide?'Sembunyikan jalur pada model':'Tampilkan jalur pada model'}</button>
            </details>}
            {education&&<details data-w8-education={station.equipmentId} open={mode==='Training'||undefined}>
              <summary>{mode==='Explorer'?'Peta bagian dan jalur model':mode==='Training'?'Bedakan setelan dan hasil':'Bantuan Practice opsional'}</summary>
              {mode==='Explorer'&&<dl>{Object.entries(education.componentPurpose).map(([key,value])=><div key={key}>
                <dt>{key}</dt><dd>{value}</dd>
              </div>)}</dl>}
              {mode!=='Explorer'&&<ul>{notes.map(item=><li key={item}>{item}</li>)}</ul>}
            </details>}
            {(readouts.length>0||reads)&&<dl className="rd-w7-values">
              {readouts.map(({label,value})=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
              {reads&&<div><dt>Tiga zona granul</dt><dd>{reads.blue.map(value=>singleNumber.format(value)+' %').join(' · ')}</dd></div>}
            </dl>}
            <details>
              <summary>Keselamatan, CPOB dan rujukan</summary>
              <p>{station.safety}</p>
              <p>Data latihan sintetis. Parameter dan konfigurasi model menunggu validasi ahli.</p>
              <a href={station.source} target="_blank" rel="noopener noreferrer">{station.reference}</a>
            </details>
            <button type="button" disabled={muted||paused} onClick={()=>speakVira(voice)}>
              Dengarkan Vira
            </button>
          </>}
        </div>
      </section>
    </Html>}
  </>;
}
