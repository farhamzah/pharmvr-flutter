import {SceneSpatialPanel} from '../../components/scene-ui/SceneSpatialPanel';
import {useSceneDevices} from '../../components/scene-ui/SceneDeviceControls';
import {alignSceneRig} from '../../components/xr/sceneTravel';
import {isPresentationPaused,subscribePresentationPause} from '../player-resume-r01/presentationPause';
import {HygieneEntryXR,HygieneEntryXRButtons,mayRelocateHygieneEntry} from './HygieneEntryXR';
import {PremiumActionButton,PremiumMoveStick} from '../../components/navigation/PremiumTouchControls';
import {premiumControls} from '../../components/navigation/premiumControlProfile';
import { Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode, type MutableRefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { XR, useXR, stopSession } from '@react-three/xr';
import {useDeviceModeStore} from '../../stores/useDeviceModeStore';
import * as THREE from 'three';
import PlayerController from '../../components/navigation/PlayerController';
import { activateHygieneNavigation, registerHygieneNavigationExtension, type PointXZ } from '../../components/hygiene/architecture/facilityLayout';
import { useAppStore } from '../../stores/useAppStore';
import { activateLegacyRuntime, LEGACY_MOVEMENT_DEFAULTS } from '../../interaction/legacyBridge';
import { InteractionEngine } from '../../interaction/InteractionEngine';
import HygieneEntryWorld, { type MotionCue } from './HygieneEntryWorld';
import { useEntryAudio } from './entryAudio';
import { ACTIONS, ENTRY_ANCHORS as A, ENTRY_ROOM as R, ENTRY_OBSTACLES, INITIAL_ENTRY, ORDER, STAGES,
  attemptEntryAction, completedStages, reachableStation, seated, stageAt, waterRunning,
  type EntryAction, type EntryMode, type EntryState } from './entryModel';
import './entryReview.css';

const spawn: [number,number,number]=[A.spawn.x,R.eye,A.spawn.z];
const eyeLow=1.07;
import {REVIEW_MOTION_MS as moveTime} from './processMotion';

function actionAt(state:EntryState, position:PointXZ) {
  const next=ORDER[state.index];
  if(!next)return reachableStation('exit',position,state)?'inspectExit':undefined;
  if(reachableStation(ACTIONS[next].station,position,state))return next;
  if(reachableStation('exit',position,state))return 'inspectExit';
  if(reachableStation('items',position,state))return 'openItems';
  if(reachableStation('sink',position,state))return 'tap';
  if(reachableStation('shoes',position,state))return 'openShoes';
  if(reachableStation('seat',position,state))return 'sit';
  return undefined;
}
const busyNow = (cue: MotionCue | null) => !!cue && performance.now() < cue.at+cue.duration;
type Runtime = {state:EntryState; paused:boolean; position:THREE.Vector3; ready:boolean};
export type ReviewSample = { position: [number,number,number]; yaw:number; pitch:number; index:number;
  calls:number; triangles:number; geometries:number; textures:number; frameMs:number; busy:boolean };
type Props = { active?:boolean; onBack:()=>void; onContinue?:()=>void; renderWorld?:(world:ReactNode)=>ReactNode; probe?:(value:ReviewSample)=>void };

function ReviewMotion({runtime,motion,sample,step,probe}: {
  runtime:MutableRefObject<Runtime>;motion:MutableRefObject<MotionCue|null>;
  sample:(action:EntryAction|undefined)=>void; step:()=>void; probe?:Props['probe'];
}) {
  const {camera}=useThree();
  const {isPresenting,player,referenceSpace}=useXR();
  const enteredXR=useRef(false);
  const deviceMode=useDeviceModeStore(state=>state.deviceMode);
  const viewerMode=isPresenting||deviceMode==='cardboard';
  const view=useRef<{cue:MotionCue;from:THREE.Quaternion;target:THREE.Quaternion;done:boolean}>();
  const viewMatrix=useMemo(()=>new THREE.Matrix4(),[]);
  const engine=useMemo(()=>new InteractionEngine({sceneSlug:'hygiene-entry-review',sessionId:()=>null,runtimeIdentityRef:null}),[]);
  const head=useRef(new THREE.Vector3());
  const stride=useRef(0),prev=useRef(new THREE.Vector3(...spawn)),last=useRef<EntryAction>();
  const paused=useRef(false),menu=useRef<ReturnType<typeof engine.contexts.enter>>();
  useLayoutEffect(()=>{
    const deactivate=activateHygieneNavigation();
    const remove=registerHygieneNavigationExtension({
      layout:R,obstacles:ENTRY_OBSTACLES,
      permitsRelocation:(from,to)=>mayRelocateHygieneEntry(from,to,runtime.current.state,
        runtime.current.paused||busyNow(motion.current)),
      movementLocked:()=>runtime.current.paused||seated(runtime.current.state)||busyNow(motion.current),
    });
    const release=activateLegacyRuntime(engine,{...LEGACY_MOVEMENT_DEFAULTS,speed:premiumControls.speed,runMultiplier:1,lookSensitivity:premiumControls.look,mobileSensitivity:premiumControls.look,keyboardTurnSpeed:premiumControls.turn,keyboardPitchSpeed:premiumControls.pitch});
    const clear=()=>useAppStore.setState({teleportTarget:null,teleportFacingDirection:null,joystickMove:{x:0,y:0}});
    clear();
    if(!isPresenting){
      camera.position.set(...spawn);
      if(deviceMode!=='cardboard'){camera.rotation.order='YXZ';camera.lookAt(-1.28,1.12,-3.55);}
    }
    camera.getWorldPosition(runtime.current.position);
    runtime.current.ready=true;
    return ()=>{
      if(menu.current) engine.contexts.exit(menu.current);
      menu.current=undefined; paused.current=false;
      runtime.current.ready=false; clear(); release(); remove(); deactivate();
    };
  },[camera,engine,motion,runtime]);

  useFrame(({gl},delta)=>{
    const active=runtime.current;
    if(isPresenting&&!enteredXR.current){alignSceneRig(player,camera,{x:A.spawn.x,z:A.spawn.z,yaw:0},referenceSpace);enteredXR.current=true;}else if(!isPresenting)enteredXR.current=false;
    if(active.paused!==paused.current) {
      paused.current=active.paused;
      if(active.paused)menu.current=engine.contexts.enter('MENU');
      else if(menu.current){engine.contexts.exit(menu.current);menu.current=undefined;}
    }
    const c=motion.current;
    if(viewerMode&&c?.to)c.to=null;
    if(c?.to&&!viewerMode) {
      const elapsed=Math.max(0,Math.min(1,(performance.now()-c.at)/c.duration));
      const t=elapsed*elapsed*(3-2*elapsed);
      const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if(!reduced || elapsed>=1)camera.position.set(...c.from.map((v,i)=>THREE.MathUtils.lerp(v,c.to![i],reduced?1:t)) as [number,number,number]);
      if(elapsed>=1)c.to=null;
    }

    // A deliberate local seated/washing action turns the desktop/mobile view to its visible task.
    // Never steer headset/Cardboard orientation. This is not a world-controller or physics change.
    if(c&&!isPresenting&&deviceMode!=='cardboard') {
      if(view.current?.cue!==c) {
        let target:THREE.Vector3|undefined;
        if(c.action==='sit')target=new THREE.Vector3(A.seat.x,.20,A.dirtyFeet.z+.10);
        else if(c.action==='swing'||c.action==='wear')target=new THREE.Vector3(A.seat.x,.20,A.cleanFeet.z-.13);
        else if(c.action==='storeShoes')target=new THREE.Vector3(-2.84,.30,1.65);
        else if(c.action==='stand'||ACTIONS[c.action].station==='items')target=new THREE.Vector3(-2.82,1.12,A.items.z);
        else if(c.action==='soap')target=new THREE.Vector3(-2.93,1.27,A.sink.z+.53);
        else if(c.action==='dry')target=new THREE.Vector3(-2.93,1.03,A.sink.z-.55);
        else if(ACTIONS[c.action].station==='sink')target=new THREE.Vector3(-2.86,1.05,A.sink.z);
        if(target){
          viewMatrix.lookAt(c.to?new THREE.Vector3(...c.to):camera.position,target,camera.up);
          view.current={cue:c,from:camera.quaternion.clone(),target:new THREE.Quaternion().setFromRotationMatrix(viewMatrix),done:false};
        }else view.current=undefined;
      }
      const v=view.current;
      if(v&&v.cue===c&&!v.done){
        const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const duration=c.action==='swing'?c.duration:Math.min(550,c.duration*.6);
        const t=Math.max(0,Math.min(1,(performance.now()-c.at)/duration)),smooth=t*t*(3-2*t);
        if(!reduced||t>=1)camera.quaternion.slerpQuaternions(v.from,v.target,reduced?1:smooth);
        if(t>=1)v.done=true;
      }
    }

    camera.getWorldPosition(head.current);
    active.position.copy(head.current);
    const walking=!busyNow(c)&&!seated(active.state)&&!active.paused;
    if(walking) {
      stride.current+=Math.hypot(active.position.x-prev.current.x,active.position.z-prev.current.z);
      if(stride.current>.54){stride.current=0;step();}
    }
    prev.current.copy(active.position);
    const available=actionAt(active.state,active.position);
    if(last.current!==available){last.current=available;sample(available);}
    if(probe){
      probe({position:active.position.toArray(),yaw:camera.rotation.y,pitch:camera.rotation.x,index:active.state.index,
        calls:gl.info.render.calls,triangles:gl.info.render.triangles,geometries:gl.info.memory.geometries,textures:gl.info.memory.textures,frameMs:delta*1000,busy:busyNow(c)});
    }
  },-2);

  return <PlayerController initialPosition={spawn} premium/>;
}

const ReviewButton = PremiumActionButton;

function MoveStick({locked}:{locked:boolean}) {
  const platform=useAppStore(state=>state.platform);
  const isVRActive=useAppStore(state=>state.isVRActive);
  const move=useCallback(({x,y}:{x:number;y:number})=>useAppStore.getState().setJoystickMove({x,y:-y}),[]);
  return <PremiumMoveStick className="he-r02-stick" locked={locked} visible={platform==='mobile'&&!isVRActive} onMove={move}/>;
}

export default function HygieneEntryReview({onBack,onContinue,probe,renderWorld,active=true}:Props) {
  const runtime=useRef<Runtime>({state:INITIAL_ENTRY,paused:false,position:new THREE.Vector3(...spawn),ready:false});
  const motion=useRef<MotionCue|null>(null);
  const [state,setState]=useState<EntryState>(INITIAL_ENTRY);
  const [mode,setMode]=useState<EntryMode>('training');
  const [action,setAction]=useState<EntryAction>();
  const [feedback,setFeedback]=useState('');
  const [busy,setBusy]=useState(false);
  const [guide,setGuide]=useState(false);
  const [spatialOpen,setSpatialOpen]=useState(false);
  const devices=useSceneDevices();
  const native=useAppStore(s=>s.isVRActive),platform=useAppStore(s=>s.platform);
  const spatialViewing=native||platform==='cardboard';
  const [reset,setReset]=useState(0);
  const [guideStage,setGuideStage]=useState(0);
  const unlock=useRef<number>();
  const guideButton=useRef<HTMLButtonElement>(null);
  const guideClose=useRef<HTMLButtonElement>(null);
  const helpDialog=useRef<HTMLDialogElement>(null);
  const presentationPaused=useSyncExternalStore(subscribePresentationPause,isPresentationPaused);
  const audio=useEntryAudio(active&&waterRunning(state)&&!presentationPaused&&!guide&&!spatialOpen);
  useLayoutEffect(()=>{runtime.current.paused=!active||guide||spatialOpen||presentationPaused;},[active,guide,spatialOpen,presentationPaused]);
  const closeSpatial=()=>{
    runtime.current.paused=!active||guide||isPresentationPaused();
    setSpatialOpen(false);
  };
  const openSpatial=()=>{
    if(!active||busyNow(motion.current)||isPresentationPaused())return;
    runtime.current.paused=true;
    useAppStore.setState({teleportTarget:null,teleportFacingDirection:null,joystickMove:{x:0,y:0}});
    setSpatialOpen(true);
  };
  const spatialAction=(run:()=>void)=>()=>{
    closeSpatial();
    if(active&&!isPresentationPaused())run();
  };
  const exitSpatial=()=>{
    if(native){void stopSession().catch(()=>setFeedback('VR belum dapat ditutup. Gunakan kontrol keluar pada perangkat.'));}
    else devices?.stereo.exit();
  };
  useEffect(()=>{if(!native&&platform!=='cardboard')setSpatialOpen(false);},[native,platform]);
  const stage=stageAt(state),done=completedStages(state);
  const openGuide=useCallback(()=>{
    if(busyNow(motion.current))return;
    setSpatialOpen(false);
    runtime.current.paused=true;
    setGuideStage(stageAt(runtime.current.state)); setGuide(true);
  },[]);
  const closeGuide=useCallback(()=>{
    runtime.current.paused=false; setGuide(false);guideButton.current?.focus();
  },[]);
  useEffect(()=>{
    const dialog=helpDialog.current;
    if(guide&&!spatialViewing&&dialog&&!dialog.open){dialog.showModal();guideClose.current?.focus();}
    return ()=>{if(dialog?.open)dialog.close();};
  },[guide,spatialViewing]);
  useEffect(()=>()=>{window.clearTimeout(unlock.current);},[]);
  const apply=(intent:EntryAction)=>{
    const rt=runtime.current;
    if(!active||!rt.ready||rt.paused||isPresentationPaused())return;
    // A completed local draft may continue only through the supplied, separately gated review route.
    if(intent==='inspectExit'&&rt.state.index===ORDER.length&&onContinue){
      if(busyNow(motion.current)||!reachableStation('exit',rt.position,rt.state))return;
      onContinue();return;
    }
    const result=attemptEntryAction(rt.state,intent,rt.position,busyNow(motion.current));
    if(result.reason){setFeedback(result.reason);return;}
    const to:MotionCue['to']=intent==='sit'?[A.seat.x,eyeLow,R.benchZ+.28]:
      intent==='swing'?[A.seat.x,eyeLow,R.benchZ-.28]:
      intent==='stand'?[A.cleanFeet.x,R.eye,A.cleanFeet.z]:null;
    const duration=moveTime[intent];
    motion.current={ action:intent,at:performance.now(),duration,from:rt.position.toArray(),to };
    rt.state=result.state;setState(result.state);setBusy(true);audio.action(intent);
    setFeedback(intent==='inspectExit'
      ? onContinue?'Persiapan review Hygiene selesai. Masuk melalui pintu Gowning; akses akun akan diperiksa kembali.':'Batas Gowning tercapai. Ruangan berikutnya hanya dapat dibuka melalui akses resmi Laravel.'
      : '');
    window.clearTimeout(unlock.current);
    unlock.current=window.setTimeout(()=>setBusy(false),duration+48);
  };
  useEffect(()=>{
    const key=(event:KeyboardEvent)=>{
      if(event.code!=='KeyE'||event.repeat||event.altKey||event.metaKey||event.ctrlKey||runtime.current.paused)return;
      event.preventDefault();
      const target=actionAt(runtime.current.state,runtime.current.position);
      if(target)apply(target);
      else if(runtime.current.state.index<ORDER.length)setFeedback('Dekati stasiun berikutnya untuk berinteraksi.');
    };
    window.addEventListener('keydown',key);return ()=>window.removeEventListener('keydown',key);
  });
  const restart=()=>{
    runtime.current.state=INITIAL_ENTRY;runtime.current.position.set(...spawn);
    motion.current=null;window.clearTimeout(unlock.current);
    setBusy(false);setState(INITIAL_ENTRY);setAction(undefined);setFeedback('');setReset(value=>value+1);
  };
  const world=<>
          <HygieneEntryXR shared={Boolean(renderWorld)} isBlocked={()=>runtime.current.paused||seated(runtime.current.state)||busyNow(motion.current)}/>
          <ReviewMotion key={reset} runtime={runtime} motion={motion} sample={setAction} step={()=>audio.cue('step')} probe={probe}/>
          <Suspense fallback={null}>
            <HygieneEntryWorld state={state} motion={motion} action={action} onAct={apply} onVira={openGuide} guiding={guide}/>
          </Suspense>
          <SceneSpatialPanel id={guide?'hygiene-guide':'hygiene'} title={guide?'Panduan Vira':STAGES[stage].title} text={guide?STAGES[guideStage].guide:feedback||(busy?'Gerakan berlangsung…':STAGES[stage].guide)} modal={guide||spatialOpen} onClose={guide?closeGuide:spatialOpen?closeSpatial:undefined}
            launcher={{label:'Menu',open:openSpatial,disabled:busy,controls:[
              {id:'pause',label:'Jeda',disabled:!devices?.controls,run:()=>devices?.controls?.pause()},
              {id:'exit',label:'Keluar',run:exitSpatial},
            ]}}
            actions={guide?[
              {id:'prev',label:'Sebelumnya',disabled:guideStage===0,run:()=>setGuideStage(x=>x-1)},
              {id:'next',label:'Berikutnya',disabled:guideStage===4,run:()=>setGuideStage(x=>x+1)},
            ]:[
              {id:'act',label:state.index===ORDER.length?(onContinue?'Masuk Gowning (review)':'Gowning perlu izin review'):action?ACTIONS[action].label:'Dekati stasiun berikutnya',disabled:busy||!action||(state.index===ORDER.length&&!onContinue),run:spatialAction(()=>{if(action)apply(action);})},
              {id:'vira',label:'Panduan Vira',disabled:busy,run:spatialAction(openGuide)},
              {id:'audio',label:audio.enabled?'Audio mati':'Aktifkan audio',run:spatialAction(audio.toggle)},
              {id:'return',label:'Factory Lobby',disabled:busy,run:spatialAction(onBack)},
            ]}/>
        </>;
  return <main className={active?"he-r02":undefined} style={active?undefined:{position:"absolute",inset:0}} aria-label="Review ruang Hygiene" data-review-step={state.index}>
    <div className="he-r02-canvas">
      {renderWorld?renderWorld(active?world:null):<Canvas dpr={[1,1.3]} camera={{position:spawn,fov:65,near:.045,far:32}} gl={{antialias:true,powerPreference:'high-performance'}}><XR>{active?world:null}</XR></Canvas>}
    </div>
    {active&&<div hidden={spatialViewing} data-hygiene-screen-ui><header className="he-r02-top" data-lobby-ui>
      <div className="he-r02-title"><span>PHARMVR / REVIEW R02</span><h1>Ruang Hygiene</h1><small>Latihan sementara · SOP belum disahkan</small></div>
      <nav aria-label="Kontrol review">
        <ReviewButton onAction={audio.toggle} aria-pressed={audio.enabled}>{audio.enabled?'Audio aktif':'Audio mati'}</ReviewButton>
        <ReviewButton ref={guideButton} onAction={openGuide} aria-haspopup="dialog" disabled={busy}>Vira</ReviewButton>
        <ReviewButton onAction={onBack}>Kembali ke Lobby</ReviewButton>
      </nav>
    </header>
    <section className="he-r02-progress" aria-label="Urutan latihan" data-lobby-ui>
      <label>Mode
        <select aria-label="Mode latihan" value={mode} disabled={busy} onChange={e=>setMode(e.currentTarget.value as EntryMode)}>
          <option value="training">Training</option>
          <option value="practice">Practice</option>
          <option value="assessment">Observasi (draf Assessment)</option>
        </select>
      </label>
      <ol>{STAGES.map((item,i)=><li key={item.title} data-done={done[i]} aria-current={!done[i]&&i===stage?'step':undefined}>
        <span>{done[i]?'✓':i+1}</span><b>{item.title}</b>
      </li>)}</ol>
      <p>{state.index===16?'Lima tahap review selesai. Tidak ada hasil resmi.':mode==='training'?STAGES[stage].guide:
        mode==='assessment'?'Observasi lokal tanpa nilai atau penyimpanan.':'Petunjuk tersedia lewat Vira bila diperlukan.'}</p>
    </section>
    {!renderWorld&&<HygieneEntryXRButtons/>}
    <MoveStick locked={busy||seated(state)||guide}/>
    <div className="he-r02-action" data-lobby-ui>
      <small>{state.index>=6?'ZONA BERSIH':seated(state)?'OVERBENCH · DUDUK':'ZONA KOTOR'}</small>
      <div className="he-r02-feedback" role="status">{feedback||(busy?'Gerakan contoh berlangsung · tidak ada pencatatan hasil resmi':audio.caption)}</div>
      {action&&state.index<16?<ReviewButton disabled={busy} onAction={()=>apply(action)}>
        {busy&&motion.current?ACTIONS[motion.current.action].label+'…':ACTIONS[action].label}<kbd>E</kbd>
      </ReviewButton>:state.index===16?<>{onContinue&&<ReviewButton disabled={busy||!reachableStation('exit',runtime.current.position,state)} onAction={()=>apply('inspectExit')}>Masuk Gowning (review)<kbd>E</kbd></ReviewButton>}<ReviewButton onAction={restart}>Ulangi latihan</ReviewButton></>:
        <p>Berjalan: WASD / joystick. Seret untuk melihat.</p>}
    </div>
    {guide&&<dialog ref={helpDialog} className="he-r02-guide" aria-labelledby="he-r02-guide-title"
      onCancel={event=>{event.preventDefault();closeGuide();}} data-lobby-ui>
      <div className="he-r02-guide-heading"><div><small>PHARMVR · ORIENTASI</small><h2 id="he-r02-guide-title">Panduan Vira</h2></div>
        <ReviewButton ref={guideClose} onAction={closeGuide} aria-label="Tutup panduan">Tutup</ReviewButton>
      </div>
      <p>Amati objek dan ikuti contoh langkah. Membuka panduan tidak mengubah latihan.</p>
      <div className="he-r02-guide-example">
        <small>CONTOH {guideStage+1} / 5</small><h3>{STAGES[guideStage].title}</h3><p>{STAGES[guideStage].guide}</p>
      </div>
      <div className="he-r02-guide-nav">
        <ReviewButton disabled={guideStage===0} onAction={()=>setGuideStage(x=>x-1)}>Sebelumnya</ReviewButton>
        <ReviewButton disabled={guideStage===4} onAction={()=>setGuideStage(x=>x+1)}>Berikutnya</ReviewButton>
      </div>
    </dialog>}
  </div> }</main>;
}

