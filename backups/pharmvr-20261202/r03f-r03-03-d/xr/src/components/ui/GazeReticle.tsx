import {gazeTarget} from '../xr/gazeTarget';
import React, { useRef,useEffect,useLayoutEffect,useSyncExternalStore } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import { useLobbyInputMode, LobbyInputMode } from '../navigation/useLobbyInputMode';
import {advanceDwell,cancelDwell,newDwellState,gazeCanReacquire,type GazeTargetIdentity} from '../scene-ui/dwellState';
import {readSceneInputScope,subscribeSceneInputScope} from '../scene-ui/sceneInputScope';

/**
 * GazeReticle — renders a fixed reticle at the center of the camera view.
 *
 * Implementation note: createPortal(content, camera) is NOT valid in R3F
 * because the camera is not a Scene. Instead, we attach the reticle to a
 * group that is manually positioned in front of the camera every frame.
 * This works correctly in both desktop/mobile and WebXR immersive mode.
 */
export default function GazeReticle({scoped:requestedScope=false}:{scoped?:boolean}) {
  const { camera, scene,gl } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const fillRef = useRef<THREE.Mesh>(null);
  const raycasterRef = useRef(new THREE.Raycaster());
  const inputMode = useLobbyInputMode();
  const headPosition=useRef(new THREE.Vector3()),headQuaternion=useRef(new THREE.Quaternion()),forward=useRef(new THREE.Vector3());

  const dwell=useRef(newDwellState()),blurred=useRef(false);
  const acquisitionDirection=useRef(new THREE.Vector3());
  const blockedTarget=useRef<GazeTargetIdentity|null>(null),hoveredIdentity=useRef<GazeTargetIdentity|null>(null),wasGazeMode=useRef(false);
  const scope=useSyncExternalStore(subscribeSceneInputScope,readSceneInputScope);
  const scoped=requestedScope||Boolean(scope);
  const hoveredObject = useRef<THREE.Object3D | null>(null);
  const isGazeMode = inputMode === 'headset-gaze' || inputMode === 'cardboard-gaze';
  useLayoutEffect(()=>{
    const fill=fillRef.current;if(!fill)return;
    fill.scale.set(scoped?1:.001,scoped?1:.001,1);
    fill.geometry.setDrawRange(0,scoped?0:Infinity);
  },[scoped,isGazeMode]);

  const resetGaze = (requireLeave=false) => {
    if(requireLeave){
      // Snapshot from the last gaze frame, before React can reuse the Group for
      // another page/action and change its userData.interactableId in place.
      blockedTarget.current=hoveredIdentity.current??blockedTarget.current;
      camera.getWorldDirection(acquisitionDirection.current);
    }else blockedTarget.current=null;
    if (hoveredObject.current?.userData?.onGazeLeave) {
      hoveredObject.current.userData.onGazeLeave();
    }
    hoveredObject.current = null;
    hoveredIdentity.current=null;
    cancelDwell(dwell.current,requireLeave);
    if(fillRef.current){if(scoped)fillRef.current.geometry.setDrawRange(0,0);else fillRef.current.scale.set(.001,.001,1);}
  };
  useEffect(()=>{
    // Entering gaze is itself an explicit mode choice. Its first target gets a
    // fresh dwell; subsequent panel/scope changes still require a deliberate leave.
    const entering=isGazeMode&&!wasGazeMode.current;
    if(scoped)resetGaze(isGazeMode&&!entering);
    wasGazeMode.current=isGazeMode;
  },[scoped,scope?.revision,inputMode,scene.uuid]);
  useEffect(()=>{
    if(!scoped)return;
    // presentationPause intentionally emits an untrusted blur to release held input.
    // Reset dwell for that event; block gaze only when focus/visibility is really lost.
    const blur=()=>{blurred.current=document.hidden||!document.hasFocus();resetGaze(true);};
    const focus=()=>{blurred.current=false;resetGaze(true);};
    const visibility=()=>{if(document.hidden)blur();else focus();};
    window.addEventListener('blur',blur);window.addEventListener('focus',focus);document.addEventListener('visibilitychange',visibility);
    return()=>{window.removeEventListener('blur',blur);window.removeEventListener('focus',focus);document.removeEventListener('visibilitychange',visibility);resetGaze();};
  },[scoped]);

  const modeAllowed = (obj: THREE.Object3D, mode: LobbyInputMode) => {
    const allowedModes = obj.userData?.allowedModes as LobbyInputMode[] | undefined;
    return !allowedModes || allowedModes.includes(mode);
  };

  useFrame((_, delta) => {
    // Keep reticle fixed in front of camera
    if (groupRef.current) {
      camera.getWorldPosition(headPosition.current);camera.getWorldQuaternion(headQuaternion.current);
      forward.current.set(0,0,-1).applyQuaternion(headQuaternion.current);
      groupRef.current.position.copy(headPosition.current).addScaledVector(forward.current,1);
      groupRef.current.quaternion.copy(headQuaternion.current);
      if(groupRef.current.parent){groupRef.current.parent.worldToLocal(groupRef.current.position);groupRef.current.quaternion.premultiply(groupRef.current.parent.getWorldQuaternion(new THREE.Quaternion()).invert());}
    }

    const headsetVisible=inputMode==='headset-gaze'&&!document.hidden&&gl.xr.getSession()?.visibilityState==='visible';
    if (!isGazeMode || !ringRef.current || !fillRef.current || scoped&&(document.hidden||blurred.current&&!headsetVisible)) {
      resetGaze();
      return;
    }

    // Gaze raycaster from camera center
    const raycaster = raycasterRef.current;
    raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);

    const intersects = raycaster.intersectObjects(scene.children, true);

    const activeObj=gazeTarget(intersects,scene,inputMode);
    if(scoped&&dwell.current.reacquire){
      camera.getWorldDirection(forward.current);
      // Preserve one-shot/modal protection while allowing target-to-target gaze.
      // Roll alone cannot rearm, and a rebuilt object with the same action ID is
      // still the same blocked target. Temporary empty React frames cannot rearm.
      if(!gazeCanReacquire(activeObj,blockedTarget.current,acquisitionDirection.current.angleTo(forward.current)>=.06)){
        fillRef.current.geometry.setDrawRange(0,0);return;
      }
      cancelDwell(dwell.current);
      blockedTarget.current=null;
    }
    if(activeObj){
      if (hoveredObject.current !== activeObj || hoveredIdentity.current?.id !== activeObj.userData.interactableId) {
        if (hoveredObject.current?.userData?.onGazeLeave) {
          hoveredObject.current.userData.onGazeLeave();
        }
        hoveredObject.current = activeObj;
        hoveredIdentity.current={object:activeObj,id:activeObj.userData.interactableId};
        if (hoveredObject.current.userData?.onGazeEnter) {
          hoveredObject.current.userData.onGazeEnter();
        }
      }

      const milliseconds=hoveredObject.current?.userData?.gazeDwellMs??3000;
      const {progress,activate}=advanceDwell(dwell.current,activeObj,delta,milliseconds,scoped);
      if(scoped)fillRef.current.geometry.setDrawRange(0,Math.floor(progress*64)*6);else fillRef.current.scale.set(Math.max(.001,progress),Math.max(.001,progress),1);
      if (hoveredObject.current?.userData?.onGazeProgress) {
        hoveredObject.current.userData.onGazeProgress(progress);
      }

      if (activate) {
        if (typeof hoveredObject.current?.userData.onClick === 'function') {
          hoveredObject.current.userData.onClick();
        }
        if(scoped)fillRef.current.geometry.setDrawRange(0,0);else fillRef.current.scale.set(.001,.001,1);
        if (hoveredObject.current?.userData?.onGazeProgress) {
          hoveredObject.current.userData.onGazeProgress(0);
        }
      }
    } else {
      resetGaze();
    }
  });

  if (!isGazeMode) return null;

  return (
    <group ref={groupRef} userData={{ignoreGaze:true}}>
      {/* Outer ring */}
      <mesh ref={ringRef}>
        <ringGeometry args={[0.018, 0.022, 32]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.55} depthTest={false} />
      </mesh>
      {/* Inner fill — expands as user gazes at interactive object */}
      <mesh ref={fillRef} rotation={[0,0,Math.PI/2]}>
        {scoped?<ringGeometry args={[0.014,0.018,64]}/>:<circleGeometry args={[.018,32]}/>}
        <meshBasicMaterial color="#0ea5e9" transparent opacity={0.85} depthTest={false} />
      </mesh>
      <Text position={[0, -0.095, 0]} fontSize={0.011} color="#e0f2fe" anchorX="center" anchorY="middle">
        {`Gaze ${(scoped?scope?.dwellMs??1200:3000)/1000}s`}
      </Text>
    </group>
  );
}
