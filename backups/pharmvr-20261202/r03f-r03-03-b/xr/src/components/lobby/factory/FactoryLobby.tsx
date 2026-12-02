import {usePresentationFrame as useFrame} from '../../../features/player-resume-r01/usePresentationFrame';
import {XRTravelStop,useXRSnapTurn} from '../../xr/XRComfort';
import {alignSceneRig,controllerTravel} from '../../xr/sceneTravel';
import {nativeRigReady} from '../../xr/NativeRigTracking';
import {SceneSpatialPanel} from '../../scene-ui/SceneSpatialPanel';
import {useAppStore} from '../../../stores/useAppStore';
import {mayTeleportFactory,canStand} from './factoryLayout';
import {useCallback, useEffect, useLayoutEffect, useRef, useState, type MutableRefObject,
  type PointerEvent as Pointer, type ReactNode} from 'react';
import { useThree} from '@react-three/fiber';
import {useXR} from '@react-three/xr';
import * as THREE from 'three';
import {useArrivalAudio} from '../prototype/ArrivalPrototype';
import ViraChatUI from '../../../features/vira/ViraChatUI';
import type {ViraRuntimeState} from '../ViraGLB';
import {factoryQuestions, getFactoryViraAnswer} from './factoryGuide';
import {FactoryWorld} from './FactoryWorld';
import {FacilityPanel, type DoorDecision} from './FactoryHud';
import type {SceneUIModel} from '../../scene-ui/sceneUI';
import {SceneScreenPresenter} from '../../scene-ui/SceneScreenPresenter';
import {SceneDeviceBoundary} from '../../scene-ui/SceneDeviceControls';
import {useRoomUIAdapter,isHudPanel} from '../../scene-ui/useRoomUIAdapter';
import {PremiumMoveStick} from '../../navigation/PremiumTouchControls';
import {atRoomEntry, closedFactoryDoors, factoryDestinations, factorySpawn, factoryTransferZ, mapDesk, moveFactory, nearDepartment,
  portals, updateDoor, viraPosition, type DepartmentId, type DoorFrames, type DoorPermit, type FactoryScene,
  type LobbyPose, type Portal, type Point} from './factoryLayout';
import {premiumControls,premiumFrame,premiumStick} from '../../navigation/premiumControlProfile';
import './factoryLobby.css';
import {closedRdDoor,rdFactoryBefore,rdFactoryCrossed,rdFactoryInside,rdFactoryPathAllowed,rdInnerV,rdPortal,tickRdDoor,type RdFactoryConnector} from '../../../features/rd-complex-r01/rdConnection';
import {localPoint} from './factoryLayout';
import RdFlatView from '../../../features/rd-complex-r01/RdFlatView';
import {REVIEW_RECHECK_MS} from '../../../features/factory-room-review-r01/reviewAccess';

import {isPresentationPaused,presentationTimeout} from '../../../features/player-resume-r01/presentationPause';

type Controls = {keys: Set<string>; stick: Point; yaw: number; pitch: number};
type Origin = {id: number; x: number; y: number};
export type FactoryProbe = LobbyPose & {
  nearest: string | null;
  doors: Partial<Record<Portal['id'], number>>;
  calls: number;
  triangles: number;
};
type Props = {
  active: boolean;
  initialPose?: LobbyPose;
  preview?: boolean;
  authorityContext: string;
  checkAccess: (portal: Portal) => Promise<DoorDecision>;
  onReturn: (pose: LobbyPose) => void;
  onEnter: (scene: FactoryScene, portal: DepartmentId, pose?: LobbyPose) => void;
  onEnterReview?: (room: 'rnd', pose: LobbyPose) => void;
  returningFromReview?: 'rnd';
  onPretest?: (moduleSlug: string) => void;
  reviewHygiene?: ReactNode;
  renderPractice?: (portal: Portal, close: () => void) => ReactNode;
  renderWorld: (world: ReactNode, covered: boolean,ui?:SceneUIModel) => ReactNode;
  probe?: (sample: FactoryProbe) => void;
  onSound?: (sound: 'step' | 'door') => void;
};
type MotionProps = {
  controls: MutableRefObject<Controls>;
  position: MutableRefObject<Point>;
  frames: MutableRefObject<DoorFrames>;
  permit: DoorPermit;
  frozen: boolean;
  locate: (point: Point) => void;
  transfer: (pose: LobbyPose) => void;
  sound: (sound: 'step' | 'door') => void;
  probe?: Props['probe'];
  rdConnection?: RdFactoryConnector;
  children: ReactNode;
};
const emptyStick = {x: 0, z: 0};
const openFloorFrames=Object.fromEntries(portals.map(p=>[p.id,{phase:1,hold:0,driving:0}])) as DoorFrames;
const directions = ['w', 'a', 's', 'd', 'arrowleft', 'arrowright', 'arrowup', 'arrowdown'];
const unavailable: DoorDecision = {state: 'unavailable', reason: 'Belum tersedia untuk kunjungan.'};
const unverified: DoorDecision = {state: 'checking', reason: 'Dekati pintu untuk memeriksa akses.'};
const clampPitch = (value: number) => THREE.MathUtils.clamp(value, -1.25, 1.25);

function FactoryMotion({controls, position, frames, permit, frozen, locate, transfer, sound, probe, rdConnection, children}: MotionProps) {
  const platform=useAppStore(state=>state.platform);useXRSnapTurn(frozen);
  const {isPresenting, player,referenceSpace} = useXR();
  const {camera} = useThree();
  const xrHead = useRef(new THREE.Vector3());
  const direction = useRef(new THREE.Vector3());
  const enteredXR = useRef(false);
  const stride = useRef(0);
  const probeAt = useRef(0);

  useLayoutEffect(() => {
    if (!(camera instanceof THREE.PerspectiveCamera)) return;
    const settings = {fov: camera.fov, near: camera.near, far: camera.far};
    Object.assign(camera, {fov: 62, near: .08, far: 56});
    camera.updateProjectionMatrix();
    return () => {
      Object.assign(camera, settings);
      camera.updateProjectionMatrix();
    };
  }, [camera]);

  useFrame(({gl, clock}, delta) => {
    if(isPresenting&&!nativeRigReady(player))return;
    const dt = Math.min(delta, .045);
    const input = controls.current;
    const before = position.current;
    for (const portal of portals) {
      const old = frames.current[portal.id];
      const next = updateDoor(portal, old, before, permit(portal.id), dt);
      frames.current[portal.id] = next;
      if (next.driving !== 0 && next.driving !== old.driving) sound('door');
    }

    rdConnection?.tick(dt,before);
    let next = before;
    if (isPresenting) {
      const head = camera.getWorldPosition(xrHead.current);
      if (!enteredXR.current) {
        enteredXR.current = true;
        alignSceneRig(player,camera,{...before,yaw:input.yaw},referenceSpace);
      } else {
        camera.getWorldDirection(direction.current);
        const stick=controllerTravel(gl.xr.getSession(),Math.atan2(-direction.current.x,-direction.current.z),dt,frozen);
        next = moveFactory(before, head.x - before.x+stick.dx, head.z - before.z+stick.dz, frames.current, permit);
        if(rdConnection&&!rdConnection.canStep(before,next))next=before;
        player.position.x += next.x - head.x;
        player.position.z += next.z - head.z;
        player.updateWorldMatrix(true,true);
        const forward = camera.getWorldDirection(direction.current);
        input.yaw = Math.atan2(-forward.x, -forward.z);
        input.pitch = Math.asin(THREE.MathUtils.clamp(forward.y, -1, 1));
      }
    } else {
      if(enteredXR.current){player.position.set(0,0,0);player.quaternion.identity();}enteredXR.current = false;
      if(platform==='cardboard'){camera.getWorldDirection(direction.current);input.yaw=Math.atan2(-direction.current.x,-direction.current.z);input.pitch=Math.asin(THREE.MathUtils.clamp(direction.current.y,-1,1));camera.position.set(next.x,camera.position.y,next.z);}else{
      const step = premiumFrame({...input,stick:{x:input.stick.x,y:input.stick.z}},dt);
      input.yaw = step.yaw; input.pitch = step.pitch;
      if (!frozen) next = moveFactory(before,step.dx,step.dz,frames.current,permit);
      if(rdConnection&&!rdConnection.canStep(before,next))next=before;
      camera.position.set(next.x, 1.65, next.z);
      camera.rotation.set(input.pitch, input.yaw, 0, 'YXZ');
      }
    }
    position.current = next;
    stride.current += Math.hypot(next.x - before.x, next.z - before.z);
    if (stride.current >= .67) { stride.current = 0; sound('step'); }
    locate(next);
    const pose = {...next, yaw: input.yaw, pitch: input.pitch};
    if(!frozen)rdConnection?.cross(before,next,pose);
    if (!frozen && permit('premium') && Math.abs(next.x) <= 1.17 &&
        next.z >= factoryTransferZ && next.z > before.z) transfer(pose);
    if (probe && clock.elapsedTime - probeAt.current > .18) {
      probeAt.current = clock.elapsedTime;
      probe({...pose, nearest: nearDepartment(next)?.id ?? null,
        doors: Object.fromEntries(portals.map(portal => [portal.id, frames.current[portal.id].phase])),
        calls: gl.info.render.calls, triangles: gl.info.render.triangles});
    }
  }, -2);
  const stops=([[0,9.2],[0,10.6],[0,12.02],[0,6.4],[0,3],[0,-1],[0,-4.7],[0,-6.6],[-6.5,6],[-6.5,2],[-6.5,-2],[-6.5,-6],[6.5,6],[6.5,2],[6.5,-2],[6.5,-6],...(rdConnection?[[rdFactoryBefore.x,rdFactoryBefore.z] as [number,number],[rdFactoryInside.x,rdFactoryInside.z] as [number,number]]:[]),...portals.flatMap(p=>[1.65,-p.depth+1.3].map(v=>[p.x+Math.sin(p.yaw)*v,p.z+Math.cos(p.yaw)*v] as [number,number]))] satisfies [number,number][]).filter((p,i,all)=>all.slice(0,i).every(q=>Math.hypot(p[0]-q[0],p[1]-q[1])>.8));
  const allowed=(x:number,z:number)=>!frozen&&(isPresenting||platform==='cardboard')&&mayTeleportFactory(position.current,{x,z},frames.current,permit)&&(!rdConnection||rdConnection.canStep(position.current,{x,z}));
  const teleport=(x:number,z:number)=>{if(!allowed(x,z))return;const before=position.current;if(isPresenting){camera.getWorldPosition(xrHead.current);player.position.x+=x-xrHead.current.x;player.position.z+=z-xrHead.current.z;}else camera.position.set(x,camera.position.y,z);position.current={x,z};locate({x,z});rdConnection?.cross(before,{x,z},{x,z,yaw:controls.current.yaw,pitch:controls.current.pitch});if(permit('premium')&&Math.abs(x)<=1.17&&z>=factoryTransferZ&&z>before.z)transfer({x,z,yaw:controls.current.yaw,pitch:controls.current.pitch});};
  return <>{children}{stops.filter(([x,z])=>canStand({x,z},{x,z},openFloorFrames,()=>true)).map(([x,z])=><XRTravelStop key={x+':'+z} id={'factory-travel-'+x+':'+z} at={[x,z]} canActivate={()=>allowed(x,z)} activate={()=>teleport(x,z)}/>)}</>;
}

export function FactoryLobby(props:Props){return <SceneDeviceBoundary active={props.active}><FactoryLobbyWorld {...props}/></SceneDeviceBoundary>;}
function FactoryLobbyWorld({active, initialPose = factorySpawn, preview = false, authorityContext, checkAccess,
  onReturn, onEnter, onEnterReview, returningFromReview, onPretest, reviewHygiene, renderPractice, renderWorld, probe, onSound}: Props) {
  const [near, setNear] = useState<Portal>();
  const [inside, setInside] = useState(false);
  const [atKiosk, setAtKiosk] = useState<'map' | 'vira'>();
  const [panel, setPanel] = useState<'map' | 'vira' | 'practice' | 'menu' | 'task' | 'help' | 'settings'>();
  const [immersiveVira, setImmersiveVira] = useState(false);
  const [viraState, setViraState] = useState<ViraRuntimeState>('idle');
  const [launch, setLaunch] = useState<{scene: FactoryScene; id: DepartmentId; context: string} | {review: 'rnd'; id: 'rnd'; context: string}>();
  const [covered, setCovered] = useState(false);
  const [rdCrossing,setRdCrossing]=useState(false);
  const rdFrame=useRef(closedRdDoor()),rdArm=useRef<{context:string;expiresAt:number}>(),rdTimer=useRef<number>(),rdCrossingRef=useRef(false);
  const rdLatest=useRef({active,authorityContext,panel,launch,authorized:false,onEnterReview});
  const [stick, setStick] = useState<Point>(emptyStick);
  const [decision, setDecision] = useState<{context: string; id: Portal['id']; value: DoorDecision}>();
  const position = useRef<Point>(initialPose);
  const controls = useRef<Controls>({keys: new Set(), stick: emptyStick, yaw: initialPose.yaw, pitch: initialPose.pitch});
  const frames = useRef(closedFactoryDoors());
  const drag = useRef<Origin>();
  const finger = useRef<Origin>();
  const transfer = useRef<LobbyPose>();
  const entering = useRef(false);
  const entryCheck = useRef<symbol>();
  const focusReturn = useRef<HTMLElement | null>(null);
  const audio = useArrivalAudio(onSound, '[Mekanisme pintu bergerak]');

  const clear = useCallback(() => {
    controls.current.keys.clear();
    controls.current.stick = emptyStick;
    drag.current = undefined;
    finger.current = undefined;
    setStick(emptyStick);
  }, []);
  const cancelRd=useCallback(()=>{window.clearTimeout(rdTimer.current);rdTimer.current=undefined;rdArm.current=undefined;rdFrame.current.target=false;rdCrossingRef.current=false;setRdCrossing(false);setLaunch(current=>current&&'review'in current?undefined:current);entering.current=false;clear();},[clear]);
  useEffect(()=>{const cancel=()=>{if((document.hidden||isPresentationPaused()||!document.hasFocus())&&(rdArm.current||rdCrossingRef.current))cancelRd();};window.addEventListener('blur',cancel);document.addEventListener('visibilitychange',cancel);return()=>{window.clearTimeout(rdTimer.current);window.removeEventListener('blur',cancel);document.removeEventListener('visibilitychange',cancel);};},[cancelRd]);
  useLayoutEffect(() => {
    window.clearTimeout(rdTimer.current);rdTimer.current=undefined;rdArm.current=undefined;rdCrossingRef.current=false;setRdCrossing(false);Object.assign(rdFrame.current,closedRdDoor(),returningFromReview==='rnd'?{phase:1,hold:.9}:{});
    clear();
    entryCheck.current = undefined;
    if (!active) { audio.pause(); return; }
    audio.resume();
    position.current = initialPose;
    controls.current.yaw = initialPose.yaw;
    controls.current.pitch = initialPose.pitch;
    frames.current = closedFactoryDoors();
    if(returningFromReview==='rnd')frames.current.rnd={phase:1,hold:.9,driving:0};
    entering.current = false;
    transfer.current = undefined;
    setCovered(false); setNear(undefined); setInside(false); setAtKiosk(undefined);
    setPanel(undefined); setImmersiveVira(false); setDecision(undefined); setLaunch(undefined);
    return () => { entryCheck.current = undefined; };
  }, [active, authorityContext, initialPose, clear, audio.pause, audio.resume]);

  const status = (portal: Portal) => {
    if (!portal.scene && !(portal.id==='rnd'&&onEnterReview) && !(preview && renderPractice)) return unavailable;
    return decision?.id === portal.id && decision.context === authorityContext ? decision.value : unverified;
  };
  // The glass door serves the lobby vestibule. Only the separate inner door can launch a scene.
  const permit: DoorPermit = () => Boolean(authorityContext);
  const canActivate = (portal: Portal) => !isPresentationPaused() && portal.id !== 'premium'
    && Boolean(authorityContext && (portal.scene || portal.id==='rnd'&&onEnterReview || (preview && renderPractice)));

  const inReach = (target: Point, distance: number) =>
    Math.hypot(position.current.x - target.x, position.current.z - target.z) <= distance;
  const locate = (point: Point) => {
    const nearest = nearDepartment(point);
    setNear(nearest);
    setInside(Boolean(nearest && atRoomEntry(nearest, point)));
    setAtKiosk(inReach(mapDesk, 2.66) ? 'map' : inReach(viraPosition, 2.46) ? 'vira' : undefined);
  };

  const open = (target: 'map' | 'vira' | 'practice', immersive = false) => {
    if (entering.current || transfer.current) return;
    if (immersive) { setImmersiveVira(current => !current); return; }
    focusReturn.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    clear();
    setPanel(target);
  };
  const dismiss = () => {
    setPanel(undefined);
    clear();
    focusReturn.current?.focus();
  };
  const activate = async (portal?: Portal, menuIntent=false) => {
    // The shared menu closes in the same event. Only that explicit contextual intent may
    // pass its still-current menu/task state; all door/access/position guards remain below.
    const fromMenu=menuIntent&&(panel==='menu'||panel==='task');
    if (!active || panel&&!fromMenu || !portal || portal.id === 'premium' || !canActivate(portal) ||
        !atRoomEntry(portal, position.current) || entering.current || transfer.current) return;
    if(portal.id==='rnd'&&rdArm.current){const fresh=performance.now()<rdArm.current.expiresAt;cancelRd();if(fresh){audio.play('door');return;}}
    const {id, scene} = portal;
    const request = Symbol(id);
    entryCheck.current = request;
    entering.current = true;
    clear();
    setDecision({context: authorityContext, id, value: {state: 'checking', reason: 'Memeriksa akses dan pretest…'}});
    let value: DoorDecision;
    try {
      value = await checkAccess(portal);
    } catch {
      value = {state: 'locked', reason: 'Akses belum dapat dipastikan. Coba periksa kembali.'};
    }
    if (entryCheck.current !== request) return;
    entryCheck.current = undefined;
    entering.current = false;
    if (!atRoomEntry(portal, position.current)) return;
    setDecision({context: authorityContext, id, value});
    if (value.state === 'pretest') {
      if (preview && renderPractice) open('practice');
      else onPretest?.(value.moduleSlug);
      return;
    }
    if (value.state !== 'ready' || !scene&&!(id==='rnd'&&onEnterReview)) return;
    entering.current = true;
    audio.play('door');
    if(scene)setLaunch({scene, id, context: authorityContext});
    else if(id==='rnd'&&onEnterReview){rdArm.current={context:authorityContext,expiresAt:performance.now()+REVIEW_RECHECK_MS};rdFrame.current.target=true;rdFrame.current.hold=.9;entering.current=false;setLaunch({review:'rnd',id,context:authorityContext});}
  };

  const launchAuthorized = Boolean(launch && launch.context === authorityContext && near?.id === launch.id
    && inside && status(near).state === 'ready');
  rdLatest.current={active,authorityContext,panel,launch,authorized:launchAuthorized,onEnterReview};
  const rdAllowed=()=>{const now=rdLatest.current,arm=rdArm.current;return now.active&&!!now.authorityContext&&arm?.context===now.authorityContext&&performance.now()<arm.expiresAt&&now.authorized&&!!now.launch&&'review'in now.launch&&!now.panel&&!document.hidden&&!isPresentationPaused();};
  const rdConnection:RdFactoryConnector|undefined=onEnterReview?{
    phase:()=>rdFrame.current.phase,
    tick:(dt,point)=>{const now=rdLatest.current;if(!now.active||now.panel||document.hidden||isPresentationPaused()){if(rdArm.current||rdCrossingRef.current)cancelRd();return;}if(rdCrossingRef.current)return;if(rdArm.current&&!rdAllowed())cancelRd();rdFrame.current.target=rdAllowed();const p=localPoint(rdPortal,point),occupied=Math.abs(p.v-rdInnerV)<.38&&Math.abs(p.u)<1.3;tickRdDoor(rdFrame.current,occupied,dt);},
    canStep:(a,b)=>rdFactoryPathAllowed(a,b,rdFrame.current.phase,rdAllowed()&&!rdCrossingRef.current),
    cross:(a,b,pose)=>{if(!rdAllowed()||rdCrossingRef.current||!rdFactoryCrossed(a,b)||rdFrame.current.phase<.94)return;rdCrossingRef.current=true;setRdCrossing(true);entering.current=true;clear();rdTimer.current=presentationTimeout(()=>{rdTimer.current=undefined;if(!rdAllowed()||!rdCrossingRef.current){cancelRd();return;}const enter=rdLatest.current.onEnterReview;rdCrossingRef.current=false;enter?.('rnd',pose);},185);}
  }:undefined;
  useEffect(()=>{if(panel&&(rdArm.current||rdCrossingRef.current))cancelRd();},[panel,cancelRd]);
  useEffect(() => {
    if (!active || !launch) return;
    if('review'in launch){if(!launchAuthorized)cancelRd();return;}
    if (!launchAuthorized) {
      entering.current = false;
      setLaunch(undefined);
      return;
    }
    const timer = presentationTimeout(() => {
      const pose={...position.current,yaw:controls.current.yaw,pitch:controls.current.pitch};
      if('scene'in launch)onEnter(launch.scene, launch.id, pose);
      entering.current = false;
      setLaunch(undefined);
    }, 555);
    return () => window.clearTimeout(timer);
  }, [active, launch, launchAuthorized, onEnter, onEnterReview,cancelRd]);

  useEffect(() => {
    if (!active || panel !== 'vira') { setViraState('idle'); return; }
    setViraState('listening');
    const events = {
      'vira-listening-start': 'listening', 'vira-listening-end': 'listening',
      'vira-thinking-start': 'thinking', 'vira-thinking-end': 'listening',
      'vira-speak-start': 'speaking', 'vira-speak-end': 'listening',
    } satisfies Record<string, ViraRuntimeState>;
    const listeners = Object.entries(events).map(([event, state]) => {
      const listener = () => setViraState(state);
      window.addEventListener(event, listener);
      return () => window.removeEventListener(event, listener);
    });
    return () => listeners.forEach(remove => remove());
  }, [active, panel]);

  useEffect(() => {
    if (!active) return;
    const down = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if (key === 'escape' && panel) { dismiss(); return; }
      if (panel || transfer.current || entering.current || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.target instanceof Element && event.target.closest('input,textarea,select,a,[contenteditable=true]')) return;
      if (directions.includes(key)) { event.preventDefault(); controls.current.keys.add(key); }
      if (key === 'e' && !event.repeat) {
        if (inside) void activate(near);
        else if (atKiosk) open(atKiosk);
      }
    };
    const up = (event: KeyboardEvent) => controls.current.keys.delete(event.key.toLowerCase());
    const visibility = () => { if (document.hidden) clear(); };
    window.addEventListener('keydown', down); window.addEventListener('keyup', up);
    const focus = (event: FocusEvent) => { if (event.target instanceof Element && event.target.closest('input,textarea,select,button,a,[contenteditable=true]')) clear(); };
    window.addEventListener('blur', clear); document.addEventListener('visibilitychange', visibility);document.addEventListener('focusin',focus);
    return () => {
      window.removeEventListener('keydown', down); window.removeEventListener('keyup', up);
      window.removeEventListener('blur', clear); document.removeEventListener('visibilitychange', visibility);document.removeEventListener('focusin',focus);
    };
  });

  useEffect(() => {
    if (!covered || !active) return;
    const timer = window.setTimeout(() => {
      if (transfer.current && authorityContext) onReturn(transfer.current);
    }, 205);
    return () => window.clearTimeout(timer);
  }, [covered, active, authorityContext, onReturn]);

  function setJoystick(event: Pointer<HTMLDivElement>) {
    const start = finger.current;
    if (start?.id !== event.pointerId) return;
    const next = premiumStick(event.clientX-start.x,event.clientY-start.y);
    controls.current.stick = {x:next.x,z:next.y};
    setStick(controls.current.stick);
  }

  const info = near ? status(near) : undefined;
  const showAction = near && inside && canActivate(near);
  const contextAction=showAction?{id:'enter',label:info?.state==='pretest'?'Kerjakan pretest':info?.state==='ready'?near!.id==='rnd'?(rdArm.current?'Tutup pintu R&D':'Buka pintu R&D'):'Masuk '+near!.title:'Periksa akses',disabled:entering.current,run:()=>{void activate(near,isHudPanel(panel));}}:atKiosk&&!near?{id:'kiosk',label:atKiosk==='map'?'Buka peta':'Tanya Vira',run:()=>open(atKiosk)}:undefined;
  const hud=useRoomUIAdapter({active,id:'factory-lobby',title:'Factory Lobby',mode:preview?'Pratinjau lokal · tanpa backend':'Orientasi fasilitas · akses dari server',
    task:near?near.title+' · '+(!inside?'Pintu luar otomatis; lanjutkan ke pintu dalam.':info?.reason??'Periksa akses pintu dalam.'):'Jelajahi R&D, Bagian Mutu & Gudang, Bagian Penunjang, atau jalur Produksi.',
    caption:audio.caption,panel,setPanel:next=>setPanel((next??undefined) as typeof panel),clearInput:clear,busy:covered||entering.current&&!rdCrossing,context:contextAction,onVira:()=>open('vira'),
    compactSpatial:true,actions:[...(contextAction?[contextAction]:[]),{id:'map',label:'Peta fasilitas',run:()=>open('map')},{id:'audio',label:audio.muted?'Aktifkan audio':'Bisukan audio',run:eventlessAudio},
      {id:'return',label:'Kembali ke Lobby Premium',disabled:covered||entering.current,run:()=>onReturn({...position.current,yaw:controls.current.yaw,pitch:controls.current.pitch})}]});
  return <>
    <div className={active ? "r06-world" : undefined} style={active ? undefined : {position:"absolute", inset:0}} onPointerDown={event => {
      if (active && !panel && !covered && !drag.current && event.target instanceof HTMLCanvasElement) {
        drag.current = {id: event.pointerId, x: event.clientX, y: event.clientY};
        event.target.setPointerCapture(event.pointerId);
      }
    }} onPointerMove={event => {
      const start = drag.current;
      if (start?.id !== event.pointerId) return;
      controls.current.yaw -= (event.clientX - start.x) * premiumControls.look;
      controls.current.pitch = clampPitch(controls.current.pitch - (event.clientY - start.y) * premiumControls.look);
      start.x = event.clientX; start.y = event.clientY;
    }} onPointerUp={() => { drag.current = undefined; }}
      onPointerCancel={clear} onLostPointerCapture={() => { drag.current = undefined; }}>
      {renderWorld(active ? <FactoryMotion controls={controls} position={position} frames={frames} permit={permit}
        frozen={Boolean(panel || covered || entering.current)} rdConnection={rdConnection} locate={locate} sound={audio.play} probe={probe}
        transfer={pose => { if (!transfer.current) { transfer.current = pose; clear(); setCovered(true); } }}>
        {returningFromReview==='rnd'&&<RdFlatView yaw={initialPose.yaw} seed={authorityContext+JSON.stringify(initialPose)}/>}
        <FactoryWorld frames={frames} position={position} permit={permit} opening={launchAuthorized ? launch?.id : undefined} rdPhase={rdConnection?.phase}
          screenReachable={() => !panel && inReach(mapDesk, 2.66)}
          viraReachable={() => !panel && inReach(viraPosition, 2.46)}
          openVira={immersive => open('vira', immersive)} activateScene={portal => { void activate(portal); }}
          canActivate={canActivate} viraState={viraState} immersiveVira={immersiveVira}/>
        {Boolean(panel)&&!isHudPanel(panel)&&<SceneSpatialPanel id="factory" title={panel==='map'?'Peta fasilitas':'Factory Lobby'} modal={Boolean(panel)} onClose={panel?dismiss:undefined}
          text={info?.reason??'Arahkan ray lalu tekan trigger. Joystick kiri bergerak; kanan memutar bertahap.'}
          actions={panel?[]:[
            {id:'enter',label:showAction?`Masuk ${near!.title}`:'Dekati pintu dalam',disabled:!showAction||entering.current,run:()=>{void activate(near);}},
            {id:'map',label:'Peta fasilitas',run:()=>open('map')},
            {id:'vira',label:'Tanya Vira',run:()=>open('vira',true)},
            {id:'return',label:'Lobby Premium',disabled:covered||entering.current,run:()=>onReturn({...position.current,yaw:controls.current.yaw,pitch:controls.current.pitch})},
          ]}/>}
      </FactoryMotion> : null, active&&(covered||rdCrossing),active?hud:undefined)}
    </div>
    {active && <>
      <div className="r06-fade" data-covered={covered} data-entering={rdCrossing||launchAuthorized&&launch&&'scene'in launch}/>
      <SceneScreenPresenter model={hud}/>
      {!hud.immersive&&!hud.stereo&&!panel&&!hud.paused&&<div className="scene-ui-movement"><PremiumMoveStick locked={covered||entering.current} onMove={value=>{controls.current.stick={x:value.x,z:value.y};}}/></div>}
      <div className="r06-overlay" style={{display:hud.paused?'none':undefined}} aria-hidden={hud.paused||undefined}>
        {inside && near?.id === 'production' && reviewHygiene}

        {panel === 'map' && <FacilityPanel onClose={dismiss} getStatus={status}/>}
        {panel === 'practice' && near && preview && renderPractice?.(near, dismiss)}
        <div className="r06-panel-scrim r06-vira-scrim" hidden={panel !== 'vira'}
          role="dialog" aria-label="Tanya Vira" aria-modal="true"
          onPointerDown={event => { if (event.target === event.currentTarget) dismiss(); }}>
          <ViraChatUI embedded isOpen={panel === 'vira'&&!hud.paused} onClose={dismiss}
            answerQuestion={getFactoryViraAnswer} suggestions={factoryQuestions}/>
        </div>
      </div>
    </>}
  </>;

  function eventlessAudio() {
    audio.toggle();
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  }
}

