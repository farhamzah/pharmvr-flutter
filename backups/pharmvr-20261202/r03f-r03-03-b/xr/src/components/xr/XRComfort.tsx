import {isPresentationPaused} from '../../features/player-resume-r01/presentationPause';
import {Fragment,useEffect,useLayoutEffect,useMemo,useRef,useState} from 'react';
import {createPortal,useFrame,useThree} from '@react-three/fiber';
import {useXR,type XRController} from '@react-three/xr';
import {StereoEffect} from 'three/examples/jsm/effects/StereoEffect.js';
import * as THREE from 'three';
import UnifiedInteractable from '../navigation/UnifiedInteractable';
import {useAppStore} from '../../stores/useAppStore';
import {useDeviceModeStore} from '../../stores/useDeviceModeStore';
import {readCardboardOrientationSeed} from '../scene-ui/useCardboardPreview';

import {raycastTravelDisc,snapIntent,snapRig} from './comfortMath';
import {nativeRigReady} from './NativeRigTracking';
/** Geometry follows the native ray every frame; selection remains owned by XR5. */
function ControllerRay({target}:{target:XRController}){
 const hover=useXR(s=>s.hoverState),beam=useRef<THREE.Group>(null),tip=useRef<THREE.Mesh<THREE.SphereGeometry,THREE.MeshBasicMaterial>>(null);
 useFrame(()=>{
  const source=target.inputSource,group=beam.current,dot=tip.current;if(!group||!dot)return;
  group.visible=source?.targetRayMode==='tracked-pointer'&&!source.hand;dot.visible=false;if(!group.visible||!source)return;
  const hit=hover[source.handedness].values().next().value as THREE.Intersection|undefined;
  const length=Math.max(.02,Math.min(24,hit?.distance??8));group.scale.z=length;
  if(hit){let object:THREE.Object3D|null=hit.object,disabled=false;while(object){if(object.userData.disabled===true)disabled=true;object=object.parent;}
   dot.position.z=-length;dot.visible=true;dot.material.color.set(disabled?'#ffc874':'#d0ffff');
  }
 });
 return <group userData={{ignoreGaze:true}}>
  <group ref={beam} name="QuestControllerRay" visible={false}>
   <mesh position={[0,0,-.5]} rotation={[Math.PI/2,0,0]} raycast={()=>{}}><cylinderGeometry args={[.008,.008,1,8]}/><meshBasicMaterial color="#38dbff" transparent opacity={.24} depthWrite={false}/></mesh>
   <mesh position={[0,0,-.5]} rotation={[Math.PI/2,0,0]} raycast={()=>{}}><cylinderGeometry args={[.0035,.0035,1,8]}/><meshBasicMaterial color="#b9f8ff" toneMapped={false}/></mesh>
  </group>
  <mesh ref={tip} name="QuestControllerHit" visible={false} raycast={()=>{}}><sphereGeometry args={[.024,10,8]}/><meshBasicMaterial color="#d0ffff" toneMapped={false}/></mesh>
 </group>;
}
/** Local geometry avoids a remote controller-profile/model dependency. */
export function LocalControllerRays(){
 const controllers=useXR(s=>s.controllers);
 return <>{controllers.map(target=><Fragment key={target.controller.uuid}>{createPortal(<ControllerRay target={target}/>,target.controller)}</Fragment>)}</>;
}
export function useXRSnapTurn(blocked:boolean|(()=>boolean)){
 const {isPresenting,player}=useXR(),{camera,gl}=useThree(),held=useRef(false),point=useRef(new THREE.Vector3());
 useFrame(()=>{if(!isPresenting||!nativeRigReady(player)||((typeof blocked==='function'?blocked():blocked)||isPresentationPaused())){held.current=true;return;}const axes=Array.from(gl.xr.getSession()?.inputSources??[]).find(s=>s.handedness==='right'&&s.targetRayMode==='tracked-pointer')?.gamepad?.axes;
  const next=snapIntent(axes?.[2]??axes?.[0]??0,held.current);held.current=next.held;
  if(next.angle)snapRig(player,camera.getWorldPosition(point.current),next.angle);
 },-3);
}
/** Same Premium ring and selection contract, available to controller and gaze. */
export function XRTravelStop({id,at,canActivate,activate,label='Teleport'}:{id:string;at:readonly[number,number];canActivate:()=>boolean;activate:()=>void;label?:string}){
 const {isPresenting}=useXR(),platform=useAppStore(s=>s.platform),latest=useRef({canActivate,activate}),[enabled,setEnabled]=useState(false),prior=useRef(false);
 latest.current={canActivate,activate};
 useFrame(()=>{const next=!isPresentationPaused()&&latest.current.canActivate();if(next!==prior.current){prior.current=next;setEnabled(next);}});
 if(!isPresenting&&platform!=='cardboard')return null;
 return <UnifiedInteractable id={id} label={label} type="teleport" disabled={!enabled} onSelect={()=>{if(!isPresentationPaused()&&latest.current.canActivate())latest.current.activate();}} dwellMs={3000}>
  {({hovered,gazeProgress})=><group position={[at[0],.055,at[1]]} rotation={[-Math.PI/2,0,0]}>
   <mesh><ringGeometry args={[.23,.39,24]}/><meshBasicMaterial color={enabled?(hovered||gazeProgress>0?'#9dffff':'#e1b674'):'#667986'} transparent opacity={enabled?.9:.24} side={THREE.DoubleSide}/></mesh>
   <mesh name="XRTravelHitDisc" raycast={raycastTravelDisc}><circleGeometry args={[.4,24]}/><meshBasicMaterial transparent opacity={0} depthWrite={false} side={THREE.DoubleSide}/></mesh>
  </group>}
 </UnifiedInteractable>;
}
function InlineCardboard(){
 const {gl,scene,camera,size,get,set}=useThree(),stereo=useMemo(()=>new StereoEffect(gl),[gl]);
 const sensor=useMemo(()=>Object.assign(new THREE.EventDispatcher(),{enabled:true,deviceOrientation:readCardboardOrientationSeed()}),[]);
 const rotation=useMemo(()=>({
  euler:new THREE.Euler(0,0,0,'YXZ'),
  neutral:new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),-Math.PI/2),
  screen:new THREE.Quaternion(),screenAxis:new THREE.Vector3(0,0,1),
 }),[]);
 useLayoutEffect(()=>{
  const old=get().controls;
  const update=(event:DeviceOrientationEvent)=>{
   if([event.alpha,event.beta,event.gamma].every(v=>typeof v==='number'&&Number.isFinite(v)))sensor.deviceOrientation=event;
  };
  window.addEventListener('deviceorientation',update);
  set({controls:sensor});
  return()=>{
   window.removeEventListener('deviceorientation',update);
   if(get().controls===sensor)set({controls:old});
  };
 },[get,sensor,set]);
 useFrame(()=>{
  const event=sensor.deviceOrientation;
  if(!event||gl.xr.isPresenting)return;
  const radians=THREE.MathUtils.degToRad;
  const screenAngle=screen.orientation?.angle??window.orientation??0;
  // The permission gate is already complete. Transform the single sensor sample
  // from device coordinates onto the same camera used by the stereo renderer.
  rotation.euler.set(radians(event.beta??0),radians(event.alpha??0),-radians(event.gamma??0),'YXZ');
  camera.quaternion.setFromEuler(rotation.euler).multiply(rotation.neutral)
   .multiply(rotation.screen.setFromAxisAngle(rotation.screenAxis,-radians(screenAngle)));
 },-1);
 useEffect(()=>{stereo.setSize(size.width,size.height);return()=>{if(!gl.xr.isPresenting){gl.setSize(size.width,size.height,false);gl.setViewport(0,0,size.width,size.height);}};},[gl,stereo,size.width,size.height]);
 useFrame(()=>stereo.render(scene,camera),1);
 return null;
}
/** Explicit inline Android viewer fallback; native Quest continues to use WebXR. */
export function CardboardPresentation(){const {isPresenting}=useXR(),platform=useAppStore(s=>s.platform);return platform==='cardboard'&&!isPresenting?<InlineCardboard/>:null;}
export function CardboardModeButton(){
 const platform=useAppStore(s=>s.platform),active=useAppStore(s=>s.isVRActive),[error,setError]=useState('');
 if(active||platform!=='cardboard'&&(!/Android/i.test(navigator.userAgent)||/Quest|Oculus/i.test(navigator.userAgent)))return null;
 const select=async()=>{if(platform==='cardboard'){useAppStore.getState().setPlatform('mobile');useDeviceModeStore.getState().setDeviceMode('mobile');return;}
  try{const orientation=DeviceOrientationEvent as typeof DeviceOrientationEvent&{requestPermission?:()=>Promise<string>};if(orientation.requestPermission&&await orientation.requestPermission()!=='granted'){setError('Izin sensor diperlukan untuk Cardboard.');return;}
   useAppStore.getState().setPlatform('cardboard');useDeviceModeStore.getState().setDeviceMode('cardboard');setError('');
  }catch{setError('Sensor orientasi belum tersedia.');}
 };
 return <div><button type="button" onClick={select} style={{minHeight:44,padding:'8px 14px',borderRadius:9,border:'1px solid #a8cbd9',background:'#17445c',color:'white'}}>{platform==='cardboard'?'Keluar Cardboard':'Cardboard Android'}</button>{error&&<small role="status">{error}</small>}</div>;
}
