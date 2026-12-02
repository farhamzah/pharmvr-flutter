import { useCallback, useEffect, useRef, useState } from 'react';
import { Html } from '@react-three/drei';
import { useLobbyDialogFocus } from '../../components/lobby/prototype/LobbyControlHelp';
import UnifiedInteractable from '../../components/navigation/UnifiedInteractable';
import { CanvasSign } from '../../components/lobby/AtriumPrimitives';
import {SceneSpatialPanel,type SpatialAction} from '../../components/scene-ui/SceneSpatialPanel';
import { speakVira, stopVira } from '../vira/ViraSpeechService';
import { teachingPacket, type LearningMode, type TeachingPacket } from './catalog';
import { hsgAssessmentRequest, type HsgAssessment, type HsgAssessmentAction } from './assessment';
import { ExplorerPanel,hmiLabels } from './ExplorerPanel';
import {useMachineEducation} from '../rd-wave7-machines/useMachineEducation';
import { pilotRequest, type PilotAction, type PilotInput, type PilotState } from '../rd-p1-local/api';
import { HsgMachine } from './HsgMachine';
import {localWetCharge,useWetBayOptional,type WetSource} from '../rd-wet-bay/WetBayContext';
import { HSG_HOME_ORBIT, clampHsgOrbit, HsgInspectionCamera, type HsgOrbit } from './HsgInspectionCamera';
import { HSG_SYNTHETIC_PROFILE, hsgCommand, hsgResponse, isHsgPartId, newHsgState, type HsgAction,
  type HsgSettings,type HsgSetpoint,type HsgPartId, type HsgState, type HsgView, type MachinePosition } from './hsgModel';

const at: MachinePosition = [-9, 0, -16];
const insideParts = new Set<HsgPartId>(['impeller','chopper','load_sensor','motor']);
const moving: readonly HsgState['phase'][] = ['blending', 'dosing', 'wet_massing'];
const emptyAssessment = (): HsgState => newHsgState({
  batch_load_kg: 1, impeller_rpm: 0, chopper_rpm: 0, binder_flow_ml_min: 0, wet_mass_time_s: 0,
});

function machineFromServer(packet: HsgAssessment): HsgState {
  const settings = emptyAssessment().settings;
  for (const key of Object.keys(settings) as (keyof HsgSettings)[]) {
    const value = packet.hmi.operator_setpoints[key];
    if (typeof value === 'number' && Number.isFinite(value)) {
      settings[key] = Math.max(key==='batch_load_kg'?1:0,value);
    }
  }
  const process=packet.hmi.process;
  const phase=process?.phase==='held'?'blending':process?.phase??(packet.hmi.run_state==='running'?'blending':'idle');
  return { ...newHsgState(settings), guardClosed: packet.hmi.guard_closed,phase,
    paused:process?.phase==='held',binder_added_ml:Number(process?.actual.binder_added_ml??0),
    wet_s:Number(process?.actual.wet_mass_time_s??0),alarm:process?.alarm??null };
}

export default function ExplorerHost({ visible, near, opened, onOpen, onClose, paused, muted, spatial,
  assessmentOnly, token, trialId, onTrialChange }: {
  visible: boolean; near: boolean; opened: boolean; onOpen: () => void; onClose: () => void; paused: boolean; muted: boolean;
  spatial: boolean; assessmentOnly: boolean; token?: string; trialId?: string; onTrialChange?:(state:PilotState)=>void;
}) {
  const [mode, setMode] = useState<LearningMode>(assessmentOnly ? 'assessment' : 'explorer');
  const [view, setView] = useState<HsgView>('exterior');
  const [orbit, setOrbit] = useState<HsgOrbit>(HSG_HOME_ORBIT);
  const [part, setPart] = useState<HsgPartId|null>(null);
  const [state, setState] = useState(newHsgState);
  const [charge,setCharge]=useState<WetSource|null>(null);
  const wet=useWetBayOptional();
  const publish=wet?.publish;
  const [packet, setPacket] = useState<TeachingPacket|null>(null);
  const [labels, setLabels] = useState<TeachingPacket|null>(null);
  const [assessment, setAssessment] = useState<HsgAssessment|null>(null);
  const [trial,setTrial]=useState<PilotState|null>(null);
  const [demo, setDemo] = useState(0);
  const [variant, setVariant] = useState('normal');
  const [coaching, setCoaching] = useState(false);
  const [subtitle, setSubtitle] = useState('');
  const [speaking, setSpeaking] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const commandLock = useRef(false);
  const actionGeneration = useRef(0);
  const assessmentMode = assessmentOnly || mode === 'assessment';
  const education=useMachineEducation(opened&&!assessmentMode?'hsg':null);
  const active = opened && !paused;
  const portState = assessmentMode ? (assessment ? machineFromServer(assessment) : emptyAssessment()) : state;
  const actual = hsgResponse(portState);

  useEffect(()=>{
    if(!publish)return;
    if(assessmentMode){
      const kg=assessment?.hmi.operator_setpoints.batch_load_kg;
      if(trial?.lot_id&&assessment?.hmi.process?.phase==='discharged'&&typeof kg==='number')
        publish({lot:trial.lot_id,origin:'assessment',trialId:trial.id,kg});
    }else if(charge&&state.phase==='discharged'&&charge.kg===state.settings.batch_load_kg)publish(charge);
  },[publish,assessmentMode,assessment,trial,charge,state.phase,state.settings.batch_load_kg]);
  function chargeMaterial(){
    if(!wet||paused||!active||state.phase!=='idle'||state.guardClosed||charge||
      (mode!=='training'&&mode!=='practice'))return;
    setCharge(localWetCharge(mode,state.settings.batch_load_kg));
  }

  useEffect(()=>{if(trial&&assessmentMode)onTrialChange?.(trial);},[trial,assessmentMode,onTrialChange]);
  useLobbyDialogFocus(active&&!spatial,'[data-testid="hsg-explorer"]');
  useEffect(()=>{
    if(!opened)return;
    const escape = (event: KeyboardEvent) => { if(event.key==='Escape')onClose(); };
    window.addEventListener('keydown',escape);
    return ()=>window.removeEventListener('keydown',escape);
  },[opened,onClose]);
  useEffect(()=>{
    if(!opened||paused||muted||assessmentMode) { stopVira(); setSpeaking(false); setSubtitle(''); }
  },[opened,paused,muted,assessmentMode]);
  useEffect(()=>()=>stopVira(),[]);
  useEffect(()=>{
    if (!opened || assessmentMode || !moving.includes(state.phase) || state.paused || paused) return;
    let last = performance.now();
    const timer = window.setInterval(()=>{
      const now = performance.now();
      const seconds = (now-last)/1000;
      last=now;
      if(!document.hidden) setState(current=>hsgCommand(current,{type:'tick',seconds}));
    },160);
    return ()=>window.clearInterval(timer);
  },[opened,assessmentMode,state.phase,state.paused,paused]);

  useEffect(()=>{
    if(!opened||assessmentMode)return;
    let current=true;
    setBusy(true);
    setPacket(null);
    const localMode=mode;
    const common=teachingPacket('explorer');
    void Promise.all([common,localMode==='explorer'?common:teachingPacket(localMode)]).then(([reference,lesson])=>{
      if(!current)return;
      if(!reference||!lesson) {setError('Materi HSG belum tersedia.');return;}
      setLabels(reference);setPacket(lesson);
    }).catch(()=>{if(current)setError('Materi HSG belum tersedia.');}).finally(()=>{if(current)setBusy(false);});
    return ()=>{current=false;};
  },[opened,assessmentMode,mode]);

  useEffect(()=>{
    if(!opened||!assessmentMode)return;
    const cancel = new AbortController();
    ++actionGeneration.current;
    setAssessment(null);setLabels(null);setPacket(null);setError('');
    if(!token||!trialId)return;
    setBusy(true);
    const timer = window.setTimeout(()=>{ cancel.abort(); setBusy(false); setError('Konteks sesi belum merespons. Muat ulang status.'); },16000);
    void Promise.all([hsgAssessmentRequest(token,trialId,undefined,cancel.signal),pilotRequest(token,'/'+trialId)]).then(([result,legacy])=>{
      if(!cancel.signal.aborted){setAssessment(result);setTrial(legacy);}
    }).catch(problem=>{
      if(!cancel.signal.aborted)setError(problem instanceof Error?problem.message:'Sesi tidak tersedia.');
    }).finally(()=>{ clearTimeout(timer);if(!cancel.signal.aborted)setBusy(false);});
    return ()=>{ clearTimeout(timer);cancel.abort();++actionGeneration.current;commandLock.current=false; };
  },[opened,assessmentMode,token,trialId,refresh]);

  const renderMode = assessmentMode ? 'assessment' : mode;
  const viewForRecord = assessmentMode ? 'exterior' : view;
  const choosePart = useCallback((next:HsgPartId|null)=>{
    if(paused)return;
    if(assessmentMode&&(!assessment||!assessment.parts.some(item=>item.id===next))&&next!==null)return;
    setPart(next); setOrbit({ ...HSG_HOME_ORBIT });
    if(next&&!assessmentMode&&(insideParts.has(next)||spatial&&next==='lid_guard'))setView(current=>current==='exterior'?'cutaway':current);
    if(!opened&&near)onOpen();
  },[assessmentMode,assessment,paused,opened,near,onOpen,spatial]);
  function chooseMode(next:LearningMode) {
    if (assessmentOnly||next==='assessment'&&(!token||!trialId)||next===mode) return;
    stopVira();setSubtitle('');setSpeaking(false);setError('');setPart(null);setView('exterior');setDemo(0);setCoaching(false);setMode(next);
  }
  function narrate(text?:string) {
    if(!text||assessmentMode||paused)return;
    if(speaking){stopVira();setSpeaking(false);setSubtitle('');return;}
    setSubtitle(text);
    if(!muted)speakVira(text,()=>setSpeaking(true),()=>{setSpeaking(false);setSubtitle('');});
  }
  function demonstrate(index:number) {
    const step=packet?.demonstration?.[index];
    if(!step||assessmentMode||paused)return;
    setDemo(index);
    const id=step.part_ids[0];
    if(isHsgPartId(id))choosePart(id);
    if(index===0)setView('exterior');
    if(index>0)setView(index===1||index===3||step.id==='end_point_review'?'flow':'cutaway');
    setState(current=>{
      const ready = newHsgState(current.settings);
      if(step.id==='inspect'||step.id==='transfer') {
        if(step.id==='transfer'&&current.phase==='ready')return hsgCommand(current,{type:'discharge'});
        return ready;
      }
      if(step.id==='dry_mix')return hsgCommand(ready,{type:'start'});
      if(step.id==='binder_addition'||step.id==='wet_mass')
        return hsgCommand(current.phase==='blending'?current:hsgCommand(ready,{type:'start'}),{type:'dose'});
      if(step.id==='hold_and_recheck') {
        const demoRun=hsgCommand(hsgCommand(ready,{type:'configure',channel:'binder_flow_ml_min',value:0}),{type:'start'});
        return hsgCommand(demoRun,{type:'dose'});
      }
      return current;
    });
    stopVira();setSpeaking(false);setSubtitle(step.speech);
    if(!muted)speakVira(step.speech,()=>setSpeaking(true),()=>{setSpeaking(false);setSubtitle('');});
  }
  function chooseVariant(next:string) {
    if(next!=='normal'&&next!=='deviation')return;
    setVariant(next);setCoaching(false);setError('');
    const initial=newHsgState();
    setState(next==='deviation'?hsgCommand(initial,{type:'configure',channel:'binder_flow_ml_min',value:HSG_SYNTHETIC_PROFILE.binder_flow_ml_min.min}):initial);
  }
  async function submit(action:HsgAssessmentAction,input:object) {
    if(!assessmentMode||!opened||paused||!token||!trialId||!assessment?.hmi.allowed_actions.includes(action)||commandLock.current)return;
    commandLock.current=true;
    const generation=actionGeneration.current;
    setBusy(true);setError('');
    try {
      const next=await hsgAssessmentRequest(token,trialId,{event_id:crypto.randomUUID(),revision:assessment.hmi.revision,action,input});
      if(generation===actionGeneration.current)setAssessment(next);
      if(action==='discharge') {
        const legacy=await pilotRequest(token,'/'+trialId);
        if(generation===actionGeneration.current)setTrial(legacy);
      }
    } catch (reason) {
      if(generation===actionGeneration.current)setError(reason instanceof Error?reason.message:'Tindakan belum diterima.');
    } finally {
      if(generation===actionGeneration.current){setBusy(false);commandLock.current=false;}
    }
  }

  async function submitPilot(action:PilotAction,input:PilotInput) {
    if(!assessmentMode||!opened||paused||!token||!trialId||!trial||commandLock.current)return;
    commandLock.current=true;setBusy(true);setError('');
    const generation=actionGeneration.current;
    try {
      const legacy=await pilotRequest(token,'/'+trialId+'/events',{event_id:crypto.randomUUID(),sequence:trial.sequence+1,action,input});
      if(generation===actionGeneration.current){
        setTrial(legacy);
        setAssessment(await hsgAssessmentRequest(token,trialId));
      }
    } catch(reason) {
      if(generation===actionGeneration.current)setError(reason instanceof Error?reason.message:'Perubahan belum diterima.');
    } finally {
      if(generation===actionGeneration.current){commandLock.current=false;setBusy(false);}
    }
  }

  const currentPart = assessmentMode ? assessment?.parts.find(item=>item.id===part) : labels?.parts?.find(item=>item.id===part);
  const localRun = (action:HsgAction) => {
    if(assessmentMode||paused)return;
    if((action.type==='reset'&&state.phase==='discharged')||
      (action.type==='configure'&&action.channel==='batch_load_kg'&&state.phase==='idle'&&action.value!==state.settings.batch_load_kg))setCharge(null);
    setState(current=>hsgCommand(current,action));
  };
  const spatialTitle = currentPart ? ('name_id' in currentPart ? currentPart.name_id : currentPart.label_id) : 'Granulator HSG';
  const spatialCaption = currentPart ? ('name_en' in currentPart ? currentPart.name_en : currentPart.label_en) : 'Pilih bagian pada mesin';
  const spatialAction = (id:string,label:string,x:number,y:number,run:()=>void) =>
    <UnifiedInteractable key={id} ui id={'ui:hsg:'+id} label={label} onSelect={run}>
      <group position={[x,y,.01]}><CanvasSign text={label} width={.49} height={.16} bg="#1a555d"/></group>
    </UnifiedInteractable>;
  const learningActions:SpatialAction[]=[
    {id:'view',label:view==='cutaway'?'Mesin utuh':'Lihat irisan',run:()=>setView(view==='cutaway'?'exterior':'cutaway')},
    ...(['explorer','training','practice'] as const).filter(item=>item!==mode).map(next=>({
      id:next,label:next==='explorer'?'Explorer':next==='training'?'Training':'Practice',run:()=>chooseMode(next),
    })),
  ];
  if(!muted)learningActions.push({id:'vira',label:'Dengarkan Vira',run:()=>narrate(labels?.parts?.find(item=>item.id===part)?.vira??education?.vira??packet?.vira?.opening)});
  if(mode==='training')learningActions.push({id:'demo',label:'Langkah peragaan',run:()=>demonstrate((demo+1)%(packet?.demonstration?.length??1))});
  if(wet&&(mode==='practice'||mode==='training'))learningActions.push({id:'charge-b01',label:charge?'Wadah '+charge.lot:'Isi bahan dan beri identitas lot',
    disabled:paused||Boolean(charge)||state.guardClosed||state.phase!=='idle',run:chargeMaterial});
  if(mode==='practice'){
    learningActions.unshift(
      {id:'guard',label:state.guardClosed?'Buka pelindung':'Tutup pelindung',disabled:actual.guardLocked,run:()=>localRun({type:'guard',closed:!state.guardClosed})},
      {id:'start',label:'START',disabled:state.phase!=='idle'||!state.guardClosed,run:()=>localRun({type:'start'})},
      {id:'dose',label:'Dosis pengikat',disabled:state.phase!=='blending'||state.paused,run:()=>localRun({type:'dose'})},
      {id:'stop',label:'STOP',disabled:!actual.guardLocked,run:()=>localRun({type:'stop'})},
      {id:'pause',label:state.paused?'Lanjut':'Jeda',disabled:!actual.guardLocked,run:()=>localRun({type:state.paused?'resume':'pause'})},
      {id:'discharge',label:'Keluarkan massa',disabled:state.phase!=='ready',run:()=>localRun({type:'discharge'})},
    );
    if(state.alarm)learningActions.push({id:'alarm',label:'Akui alarm',run:()=>localRun({type:'clear_alarm'})});
    if(state.phase==='discharged')learningActions.push({id:'reset',label:'Ulangi percobaan',run:()=>localRun({type:'reset'})});
    for(const channel of Object.keys(HSG_SYNTHETIC_PROFILE) as HsgSetpoint[]){
      const profile=HSG_SYNTHETIC_PROFILE[channel];
      const value=state.settings[channel];
      const delta=Math.max(1,Math.round((profile.max-profile.min)/10));
      for(const direction of [-1,1])learningActions.push({id:channel+'-'+direction,
        label:hmiLabels[channel]+' '+(direction<0?'−':'+')+' '+value+' '+profile.unit,
        disabled:state.phase!=='idle'&&!(state.phase==='blending'&&channel==='binder_flow_ml_min'),
        run:()=>localRun({type:'configure',channel,value:Math.max(profile.min,Math.min(profile.max,value+delta*direction))})});
    }
  }
  const hsgSpatialNote=mode==='practice'
    ? (state.paused?'Dijeda':state.phase)+' · '+actual.actual.impeller_rpm+' rpm · '+actual.actual.binder_added_ml+' mL pengikat'
    : labels?.parts?.find(item=>item.id===part)?.function??education?.observe[0]??spatialCaption;

  return <>
    {(visible||opened)&&<HsgMachine position={at} view={viewForRecord} selectedPart={opened?part:null} controls={portState}
      paused={paused||!opened} interactive={near&&opened} onSelect={choosePart}/>}
    {near&&!opened&&!paused&&(!spatial&&<Html position={[-8.44,.52,-16.70]} center zIndexRange={[8,1]} distanceFactor={1.65}>
      <button className="ph4-world-marker ph4-plate" data-testid="hsg-open" aria-label="Inspeksi HSG" onClick={onOpen}>HSG</button>
    </Html>)}
    <HsgInspectionCamera position={at} active={opened&&!spatial} paused={paused} part={part} orbit={orbit}
      view={viewForRecord} onOrbitChange={setOrbit} onSelect={choosePart}/>
    {opened&&spatial&&!paused&&!assessmentMode&&<SceneSpatialPanel id="w9-hsg-learning" title={spatialTitle}
      text={hsgSpatialNote} actions={learningActions} modal beside holdAnchor onClose={onClose} pageResetKey={mode}/>}
    {opened&&spatial&&!paused&&assessmentMode&&<group position={[-8,1.38,-14.9]} rotation={[0,Math.PI/2,0]}>
      <CanvasSign text={spatialTitle} sub={spatialCaption} width={1.5} height={.24} position={[0,.53,0]} bg="#154653"/>
      {spatialAction('close','Tutup',.5,.23,onClose)}
    </group>}
    {opened&&!paused&&!spatial&&<Html wrapperClass="ph4-overlay-anchor" onOcclude={()=>{}} style={{pointerEvents:'none'}} zIndexRange={[130,110]}>
      <div className="ph4-overlay" data-hsg-active={actual.active?'true':'false'}>
        <ExplorerPanel mode={renderMode} assessmentOnly={assessmentOnly||assessmentMode} canAssess={Boolean(token&&trialId)}
          onMode={chooseMode} part={part} onPart={choosePart} view={viewForRecord} onView={setView}
          moveOrbit={(azimuth,zoom=1)=>setOrbit(current=>clampHsgOrbit({...current,azimuth:current.azimuth+azimuth,zoom:current.zoom*zoom}))}
          onClose={onClose} onReset={()=>{setPart(null);setOrbit(HSG_HOME_ORBIT);}} packet={packet} labels={labels}
          state={portState} command={localRun} charge={charge} onCharge={wet?chargeMaterial:undefined}
          demoIndex={demo} onDemo={demonstrate} variant={variant} onVariant={chooseVariant} coaching={coaching}
          requestHelp={()=>setCoaching(current=>!current)} subtitle={subtitle} speaking={speaking} onSpeak={narrate}
          assessment={assessment} send={(action,input)=>{void submit(action,input);}} reload={()=>setRefresh(value=>value+1)}
          trial={trial} sendPilot={(action,input)=>{void submitPilot(action,input);}}
          busy={busy} error={error} spatial={spatial} education={education}/>
      </div>
    </Html>}
  </>;
}
