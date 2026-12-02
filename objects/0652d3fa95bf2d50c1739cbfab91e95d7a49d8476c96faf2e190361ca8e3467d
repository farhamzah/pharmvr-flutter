import {useRef, useSyncExternalStore, type ComponentProps} from 'react';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import UnifiedInteractable from '../../components/navigation/UnifiedInteractable';
import {useLobbyInputMode} from '../../components/navigation/useLobbyInputMode';
import {useQCComplexStore} from './store';
import {qcInteractionAllowed} from './hostBoundary';
import {isPresentationPaused,subscribePresentationPause} from '../player-resume-r01/presentationPause';
export type {UnifiedInteractableState} from '../../components/navigation/UnifiedInteractable';
/** Reuse the existing mouse, touch, controller and gaze target. This is only a scene guard. */
export default function QCTarget(props: ComponentProps<typeof UnifiedInteractable>) {
 const group=useRef<THREE.Group>(null), {camera}=useThree(), paused=useQCComplexStore(s=>s.paused);
 const inputMode=useLobbyInputMode();
 const focus=useQCComplexStore(s=>s.focus!==null);
 const focusControl=props.id.startsWith('qc-inspection-')||props.id.startsWith('qc-world-')||props.id.startsWith('qc-key-');
 const presentation=useSyncExternalStore(subscribePresentationPause,isPresentationPaused);
 // Room targets stay visible during inspection, but must not intercept clicks on the instrument.
 if(focus&&!focusControl){
   const {children}=props;
   return <>{typeof children==='function'?children({hovered:false,gazeProgress:0,inputMode,disabled:true}):children}</>;
 }
 return <group ref={group}><UnifiedInteractable {...props} disabled={props.disabled||paused||presentation} onSelect={()=>{
   if(!qcInteractionAllowed()||useQCComplexStore.getState().paused||!group.current)return;
   const eye=camera.getWorldPosition(new THREE.Vector3()), target=group.current.getWorldPosition(new THREE.Vector3());
   // Door reach is checked against its real door centre; travel against a swept path.
   if(props.id.startsWith('qc-door-')||props.type==='teleport'||eye.distanceTo(target)<4.2)props.onSelect();
 }}>{props.children}</UnifiedInteractable></group>;
}
