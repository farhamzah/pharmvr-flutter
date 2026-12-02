import { useLayoutEffect, useRef, useSyncExternalStore } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useXR } from '@react-three/xr';
import * as THREE from 'three';
import { SensorFaucet } from '../components/hygiene/architecture/SensorFaucet';
import { useDeviceModeStore } from '../stores/useDeviceModeStore';
import type { ComponentInspectionEngine } from './ComponentInspectionEngine';
import { HYGIENE_FAUCET_ID } from './pilotComponents';
import { TABLET_PRESS_TURRET_ID } from './tabletPressTurret';
import { computeInspectionFraming, measureLocalComponentBounds } from './inspectionFraming';
import { clearInspectionDepth } from './inspectionRendering';

const STAGE = Object.freeze({width:1.55,height:1.45,distance:1.7});

/** Screen-mode pilot: stage follows the existing camera; it never writes camera/world state. */
export function InspectionStage({ engine, turret, asset }: { engine: ComponentInspectionEngine; turret?: THREE.Group | null;asset?:THREE.Group|null }) {
  useSyncExternalStore(engine.subscribe,engine.getRevision,() => 0);
  const group = useRef<THREE.Group>(null);
  const model = useRef<THREE.Group>(null);
  const { isPresenting } = useXR();
  const deviceMode = useDeviceModeStore(state => state.deviceMode);
  const {camera,size} = useThree();
  const forward = useRef(new THREE.Vector3());
  useFrame(() => {
    if (!group.current) return;
    camera.getWorldDirection(forward.current);
    group.current.position.copy(camera.position).addScaledVector(forward.current,STAGE.distance);
    group.current.quaternion.copy(camera.quaternion);
  });
  const component = engine.component;
  const captured=asset??(component?.componentId===TABLET_PRESS_TURRET_ID?turret:null);
  useLayoutEffect(() => {
    if (!component || !model.current || isPresenting || deviceMode === 'cardboard'
      || !(camera instanceof THREE.PerspectiveCamera) || size.height<=0) return;
    // Screen-stage ordering is independent of the world depth. Turret materials are private clones.
    model.current.traverse(child => {
      if (!(child instanceof THREE.Mesh)) return;
      child.renderOrder = 1001;
      const materials = Array.isArray(child.material) ? child.material : [child.material];
      materials.forEach(material => { material.transparent = true; material.depthTest = !!captured;
        material.depthWrite = !!captured; material.needsUpdate = true; });
    });
    const bounds = measureLocalComponentBounds(model.current);
    engine.setFraming(component,computeInspectionFraming(bounds,{
      stageWidth:STAGE.width,stageHeight:STAGE.height,distance:STAGE.distance,
      verticalFovDegrees:camera.fov,viewportAspect:size.width/size.height,
      preference:component.inspectionScale,
    }));
  },[component,engine,camera,size.width,size.height,isPresenting,deviceMode,captured]);
  if (!component || isPresenting || deviceMode === 'cardboard'
    || (component.componentId !== HYGIENE_FAUCET_ID && !captured)) return null;
  const view = engine.viewState;
  const center = engine.framing?.bounds.center;
  return <group ref={group}>
    <mesh position={[0,0,-0.22]} renderOrder={1000}
      onBeforeRender={renderer=>{ if(!!captured) clearInspectionDepth(renderer); }}>
      <planeGeometry args={[STAGE.width,STAGE.height]} />
      <meshBasicMaterial color="#263b49" transparent opacity={1} depthTest={false} depthWrite={false} />
    </mesh>
    <group rotation={[view.pitch,view.yaw+(component.componentId===HYGIENE_FAUCET_ID?0.45:0),0]} scale={view.zoom}>
      <group position={center ? [-center.x,-center.y,-center.z] : [0,0,0]}>
        <group ref={model}>{!!captured
          ? <primitive object={captured!} dispose={null} /> : <SensorFaucet inspection />}</group>
      </group>
    </group>
  </group>;
}
