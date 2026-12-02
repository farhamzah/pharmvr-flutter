import {SceneSpatialPanel} from '../scene-ui/SceneSpatialPanel';
import {useSceneDevices} from '../scene-ui/SceneDeviceControls';
import {QuestEnterVRButton} from './XRSessionEntry';
import {CardboardModeButton,CardboardPresentation,LocalControllerRays,useXRSnapTurn} from './XRComfort';
import {alignSceneRig} from './sceneTravel';
import {NativeRigTracking,nativeRigReady} from './NativeRigTracking';
import {worldInputAllowed} from '../../interaction/legacyBridge';
import React, { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { CanvasSign } from '../lobby/AtriumPrimitives';
import UnifiedInteractable from '../navigation/UnifiedInteractable';
import { XR, Hands, useXR, Interactive, stopSession } from '@react-three/xr';
import type {PresentationControlsValue} from '../../features/player-resume-r01/PresentationControls';
import { Text } from '@react-three/drei';
import { useAppStore } from '../../stores/useAppStore';
import PlayerController from '../navigation/PlayerController';
import {useQCComplexStore} from '../../features/qc-complex-r02/store';
import SceneRouter from '../navigation/SceneRouter';
import GazeReticle from '../ui/GazeReticle';
import {SceneXRPresenter} from '../scene-ui/SceneXRPresenter';
import type {SceneUIModel} from '../scene-ui/sceneUI';

interface PharmVRXRCanvasProps {
  children?: React.ReactNode;
  sceneReturn?:{title:string;label:string;run:()=>void};
  arrival?: React.ReactNode;
  factoryLobby?: boolean;
  onReturnPremium?: () => void;
  arrivalFade?: boolean;
  presentationControls?:PresentationControlsValue;
  sceneManagedMovement?:boolean;
  hostedDepartment?:'qa';
  sceneUI?:SceneUIModel;
  roomUI?:SceneUIModel;
  sceneOwnsUI?:boolean;
  compactSpatial?:boolean;
}

/** Only the small menu follows the headset. Scene pause never stops XR rendering or head tracking. */
function PresentationPauseXR({controls,compact=false}:{controls?:PresentationControlsValue;compact?:boolean}) {
  const {isPresenting}=useXR();
  const devices=useSceneDevices();
  const panel=useRef<THREE.Group>(null),head=useRef(new THREE.Vector3()),orientation=useRef(new THREE.Quaternion());
  useFrame(({camera})=>{
    if(!panel.current||!isPresenting)return;
    camera.getWorldPosition(head.current);camera.getWorldQuaternion(orientation.current);
    panel.current.position.copy(head.current).add(new THREE.Vector3(controls?.paused?0:.47,controls?.paused?-.04:-.37,-1.05).applyQuaternion(orientation.current));
    panel.current.quaternion.copy(orientation.current);
  });
  if(compact){
    if(!controls?.paused)return null;
    return <SceneSpatialPanel id="hygiene-pause" title="Simulasi dijeda" text={devices?.presentationError||'Gerak dan proses dijeda. Lanjutkan memeriksa kembali akses akun. Waktu sesi resmi mengikuti server.'} modal showWhilePaused actionTop={-.24} actions={[
      {id:'resume',label:controls.checking?'Memeriksa akses…':'Lanjutkan',disabled:controls.checking,run:controls.resume},
      {id:'exit',label:'Keluar VR / Cardboard',run:()=>{if(isPresenting)void stopSession();else devices?.stereo.exit();}},
    ]}/>;
  }
  if(!isPresenting||!controls)return null;
  const action=()=>{if(controls.checking)return;if(controls.paused)controls.resume();else controls.pause();};
  return <group ref={panel}>
    {controls.paused&&<><mesh position={[0,.12,-.02]}><planeGeometry args={[1.06,.58]}/><meshBasicMaterial color="#103348" depthTest={false}/></mesh>
      <Text position={[0,.27,0]} fontSize={.055} color="#edf8ff">Simulasi dijeda</Text>
      <Text position={[0,.15,0]} fontSize={.025} color="#c7e3ec" maxWidth={.9} textAlign="center">Waktu sesi resmi tetap dihitung oleh server.</Text></>}
    <Interactive onSelect={action}><group onClick={event=>{event.stopPropagation();action();}} position={[0,controls.paused?-.03:0,.01]}>
      <mesh><planeGeometry args={[controls.paused?.72:.27,.12]}/><meshBasicMaterial color="#176b7c" depthTest={false}/></mesh>
      <Text position={[0,0,.01]} fontSize={.039} color="white">{controls.checking?'Memeriksa akses…':controls.paused?'Lanjutkan':'Jeda'}</Text>
    </group></Interactive>
  </group>;
}

/**
 * Sinkronisasi status XR (isPresenting) ke global store,
 * dan atur posisi player saat masuk VR.
 */
function XRSessionSync({ arrival, factoryLobby }: { arrival: boolean; factoryLobby: boolean }) {
  const { isPresenting, player,referenceSpace } = useXR(),{camera}=useThree();
  const aligned=useRef(false);

  useEffect(() => {
    console.log('[PharmVR] XR isPresenting:', isPresenting);
    useAppStore.setState({ isVRActive: isPresenting });

  }, [isPresenting]);
  useFrame(()=>{
    if(!isPresenting){aligned.current=false;return;}
    if (player && !arrival && !aligned.current && nativeRigReady(player)) {
      const path = window.location.pathname.toLowerCase();
      const z=factoryLobby||path.includes('lobby')||path.includes('corridor')?4:2;
      const facing=camera.getWorldDirection(new THREE.Vector3());
      alignSceneRig(player,camera,{x:0,z,yaw:Math.atan2(-facing.x,-facing.z)},referenceSpace);
      aligned.current=true;
      console.log('[PharmVR] VR Player position:', player.position.toArray());
    }
  },-4);

  // No debug geometry in production — XRSessionSync is purely a side-effect component
  return null;
}

/** Hosted movers already own turning; only legacy SceneRouter rooms use this adapter. */
function LegacySceneTurn(){useXRSnapTurn(()=>!worldInputAllowed());return null;}

// Covers the shared Canvas only during lobby navigation. The headset keeps its XR session.
function ArrivalXRFade({ covered }: { covered: boolean }) {
  const { isPresenting } = useXR();
  const screen = useRef<THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>>(null);
  const forward = useRef(new THREE.Vector3());
  useFrame(({ camera }, dt) => {
    const mesh = screen.current;
    if (!mesh || !isPresenting) return;
    mesh.material.opacity = THREE.MathUtils.damp(mesh.material.opacity, covered ? 1 : 0, 26, dt);
    mesh.visible = mesh.material.opacity > .005;
    if (mesh.visible) {
      camera.getWorldPosition(mesh.position);
      camera.getWorldQuaternion(mesh.quaternion);
      mesh.position.addScaledVector(camera.getWorldDirection(forward.current), .18);
    }
  });
  if (!isPresenting) return null;
  return <mesh name="ArrivalXRFade" ref={screen} visible={false} frustumCulled={false} renderOrder={30000} raycast={() => {}}>
    <planeGeometry args={[2, 2]}/>
    <meshBasicMaterial color="#101b25" transparent opacity={0} depthTest={false} depthWrite={false}/>
  </mesh>;
}

function VRLoadingIndicator() {
  return (
    <group position={[0, 1.5, -2]}>
      <mesh>
        <boxGeometry args={[0.15, 0.15, 0.15]} />
        <meshBasicMaterial color="#0ea5e9" />
      </mesh>
      <Text position={[0, -0.2, 0]} fontSize={0.08} color="white" anchorX="center">
        LOADING...
      </Text>
    </group>
  );
}

/**
 * PharmVRXRCanvas — Satu-satunya Canvas + XR provider untuk SELURUH aplikasi.
 *
 * PENTING: Komponen ini harus di-render SATU KALI di App level.
 * Jangan pernah unmount/remount komponen ini saat pindah scene.
 *
 * Arsitektur:
 *   App
 *     ├─ <VRButton />           ← tombol DOM (di luar Canvas)
 *     ├─ <Canvas>
 *     │    └─ <XR>              ← XR provider (satu instance)
 *     │         ├─ <Controllers />
 *     │         ├─ <Hands />
 *     │         ├─ {!sceneManagedMovement && <PlayerController />}
 *     │         ├─ <XRSessionSync />
 *     │         └─ <SceneRouter />  ← membaca URL → render scene yang sesuai
 *     ├─ <EnterVRPanel />       ← warning HTTPS (jika perlu)
 *     └─ DOM overlays
 *
 * Saat user pindah scene (navigasi URL berubah):
 *   - Canvas dan XR TETAP hidup → VR session tidak putus
 *   - Hanya SceneRouter yang re-render scene baru
 *   - Perpindahan instan tanpa keluar dari headset
 */
export default function PharmVRXRCanvas({
  children, arrival, factoryLobby = false, onReturnPremium, arrivalFade = false, presentationControls, sceneReturn, sceneManagedMovement = false, hostedDepartment,sceneUI,roomUI,sceneOwnsUI=false,compactSpatial=false,
}: PharmVRXRCanvasProps) {
  const premium = Boolean(arrival);
  const devices=useSceneDevices();
  const sessionOwner=useRef(sceneUI?.session);if(sceneUI?.session)sessionOwner.current=sceneUI.session;
  if(devices?.active)sessionOwner.current=devices.session;
  const qcPanel = useQCComplexStore(state => state.panel);
  const [hostedPanelOpen,setHostedPanelOpen]=useState(false);
  const presenting=useAppStore(s=>s.isVRActive);
  // Base local works on local-only runtimes. NativeRigTracking selects an actual
  // granted local-floor reference before movement, independent of active scene UI.
  const referenceSpace:XRReferenceSpaceType='local';
  return (
    <>
      {/* Tombol "Enter VR" — pojok kanan bawah, tidak menimpa InteractionHints */}
      {!sceneUI&&!devices?.active&&<div className={hostedDepartment==='qa'?'qa-session-entry':sceneManagedMovement ? 'qc-session-entry' : premium ? 'arrival-vr' : undefined} style={premium ? { zIndex: 1000000 } : {
        position: 'absolute',
        bottom: 'clamp(10px, 2vw, 20px)',
        right: 'clamp(10px, 2vw, 24px)',
        zIndex: 1000000,
        visibility: sceneManagedMovement && (qcPanel !== null || hostedPanelOpen) ? 'hidden' : undefined,
      }}>
        <QuestEnterVRButton premium={premium || sceneManagedMovement}/><CardboardModeButton/>
      </div>}
      {factoryLobby && onReturnPremium && <div className="arrival-factory-return">
        <span>Lobby Pabrik</span><button onClick={onReturnPremium}>Kembali ke Lobby Premium</button>
      </div>}

      <Canvas
        shadows={!premium && !sceneManagedMovement}
        dpr={premium || sceneManagedMovement ? [1, 1.35] : undefined}
        camera={{ position: [0, 1.65, 6.2], fov: 60, near: 0.1, far: 1000 }}
        onCreated={({ gl }) => {
          gl.xr.enabled = true;
          gl.setClearColor('#1e293b');
          console.log('[PharmVR] Canvas created, gl.xr.enabled =', gl.xr.enabled);
        }}
        style={{ width: '100%', height: '100%', display: 'block' }}
      >
        <XR referenceSpace={referenceSpace} onSessionStart={event=>sessionOwner.current?.presented(event.target)} onSessionEnd={()=>sessionOwner.current?.ended()}>
          {/* Pencahayaan dasar — selalu ada */}
          {!premium && !sceneManagedMovement && <>
            <ambientLight intensity={1.5} />
            <directionalLight position={[3, 8, 5]} intensity={0.8} />
            <pointLight position={[0, 5, 0]} intensity={0.5} />
          </>}

          <NativeRigTracking/><LocalControllerRays/>
          <Hands />
          {!premium&&!sceneManagedMovement&&<LegacySceneTurn/>}
          <XRSessionSync arrival={premium || sceneManagedMovement} factoryLobby={factoryLobby}/>
          <ArrivalXRFade covered={arrivalFade}/><CardboardPresentation/><GazeReticle scoped={Boolean(sceneUI)}/>
          {!sceneOwnsUI&&(sceneUI?<SceneXRPresenter model={sceneUI}/>:roomUI?<SceneXRPresenter model={roomUI} deviceOnly/>:<PresentationPauseXR controls={presentationControls} compact={compactSpatial}/>)}
          {premium ? <Suspense fallback={<VRLoadingIndicator/>}>{arrival}</Suspense> : <>
            {!sceneManagedMovement && <PlayerController />}
            <SceneRouter factoryLobby={factoryLobby} onUiBusy={setHostedPanelOpen}/>
            {factoryLobby && onReturnPremium && <group position={[-1.95, 1.95, 3.53]}>
              <UnifiedInteractable id="factory-return-premium" label="Kembali ke Lobby Premium" onSelect={onReturnPremium}>
                <CanvasSign text="←  LOBBY PREMIUM" sub="Kembali ke atrium" width={1.86} height={.38} bg="#23475c"/>
              </UnifiedInteractable>
            </group>}
          </>}

          {sceneReturn&&<SceneSpatialPanel id="scene-return" title={sceneReturn.title} actions={[{id:'return',label:sceneReturn.label,run:sceneReturn.run}]}/>}
          {/* Extra children jika diperlukan */}
          {children && (
            <Suspense fallback={<VRLoadingIndicator />}>
              {children}
            </Suspense>
          )}
        </XR>
      </Canvas>
      <div aria-hidden="true" data-scene-transition={Boolean(arrivalFade)} style={{position:'absolute',inset:0,zIndex:99999,background:'#101b25',opacity:arrivalFade?1:0,pointerEvents:arrivalFade?'auto':'none',transition:'opacity 180ms ease'}}/>
    </>
  );
}
