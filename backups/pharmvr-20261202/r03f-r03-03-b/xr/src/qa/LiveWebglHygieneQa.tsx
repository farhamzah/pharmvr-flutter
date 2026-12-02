/** LIVE_WEBGL_QA_FIXTURE: real scene and engine with synthetic, non-official transport. */
import React, { Suspense, useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { XR, Controllers, Hands } from '@react-three/xr';
import * as THREE from 'three';
import { useAppStore } from '../stores/useAppStore';
import { useHygieneStore } from '../stores/useHygieneStore';
import PlayerController from '../components/navigation/PlayerController';
import { HygieneBoundaryPreview, BoundaryReviewControls, BoundaryMobileControls } from './HygieneBoundaryPreview';
import { OverbenchTransferPreview, TransferPanel } from './OverbenchTransferPreview';
import HygieneScene from '../scenes/HygieneScene';
import './liveWebglQa.css';
import type { LearningMode, LearningStage } from '../learning/runtime/learningPresentation';
import type { HygieneStep } from '../stores/useHygieneStore';

function qaAction(detail: { view?: 'entrance' | 'wide' | 'architecture' | 'station' | 'approach' | 'near'
    | 'basin' | 'faucet' | 'soap' | 'dryer' | 'threeQuarter' | 'exit';
  stage?: LearningStage; mode?: LearningMode; step?: HygieneStep;
  focus?: boolean; focusExit?: boolean; inspect?: boolean; inspectExit?: boolean; rinse?: boolean }) {
  window.dispatchEvent(new CustomEvent('phvr-hygiene-qa', { detail }));
}

function HygieneQaControls() {
  return <nav className="phvr-hygiene-qa-controls" aria-label="Owner QA controls">
    <strong>OWNER QA · LOKAL</strong>
    <div>{(['entrance', 'wide', 'architecture', 'station', 'approach', 'near', 'basin',
      'faucet', 'soap', 'dryer', 'threeQuarter', 'exit'] as const).map(view =>
      <button key={view} type="button" onClick={() => qaAction({ view })}>{view}</button>)}</div>
    <div>{(['OBJECTIVE', 'BRIEFING', 'MODELING', 'GUIDED_PRACTICE', 'INDEPENDENT_PRACTICE',
      'DECISION', 'DEBRIEF', 'REFLECTION', 'RESULT'] as const).map(stage =>
      <button key={stage} type="button" onClick={() => qaAction({ stage })}>{stage}</button>)}</div>
    <div>{(['GUIDED', 'PRACTICE', 'CHALLENGE'] as const).map(mode =>
      <button key={mode} type="button" onClick={() => qaAction({ mode })}>{mode}</button>)}
      <button type="button" onClick={() => qaAction({ focus: true })}>Focus</button>
      <button type="button" onClick={() => qaAction({ focusExit: true })}>Exit Focus</button>
      <button type="button" onClick={() => qaAction({ inspect: true })}>Keran</button>
      <button type="button" onClick={() => qaAction({ inspectExit: true })}>Return from Inspection</button>
      <button type="button" onClick={() => qaAction({ rinse: true })}>Rinse action</button>
      <button type="button" onClick={() => qaAction({ step: 'READY' })}>Readiness fixture</button>
    </div>
  </nav>;
}

/** Read-only camera coordinates for QA automation; never a learner/progress fact. */
function QaCameraProbe() {
  const { scene } = useThree();
  useEffect(() => {
    const hidden = new Map<THREE.Object3D, boolean>();
    const cutaway = (event: Event) => {
      const detail=(event as CustomEvent).detail;
      if(detail?.teleport) useAppStore.setState({teleportTarget:detail.teleport,teleportFacingDirection:detail.facing??null});
      if(detail?.joystick) useAppStore.setState({joystickMove:detail.joystick,platform:'mobile'});
      const enabled = detail?.cutaway;
      if (enabled === undefined) return;
      if (!enabled) { hidden.forEach((visible, object) => { object.visible = visible; }); hidden.clear(); return; }
      scene.updateMatrixWorld(true);
      scene.traverse(object => {
        if (!(object instanceof THREE.Mesh)) return;
        const bounds = new THREE.Box3().setFromObject(object);
        if (bounds.min.y > 2.8) { hidden.set(object, object.visible); object.visible = false; }
      });
    };
    window.addEventListener('phvr-facility-qa', cutaway);
    return () => { window.removeEventListener('phvr-facility-qa', cutaway); hidden.forEach((visible, object) => { object.visible = visible; }); };
  }, [scene]);
  const timings: number[] = [];
  let last = 0;
  useFrame(({camera,clock,gl,scene}, delta) => {
    timings.push(delta * 1000); if (timings.length > 120) timings.shift();
    if (clock.elapsedTime - last < 0.15) return;
    last = clock.elapsedTime;
    document.body.dataset.qaHygieneState=JSON.stringify({step:useHygieneStore.getState().currentStep,water:useHygieneStore.getState().waterRunning});
    document.body.dataset.qaCamera = [camera.position.x,camera.position.y,camera.position.z]
      .map(value => value.toFixed(2)).join(',');
    document.body.dataset.qaCameraOrientation = [camera.rotation.x,camera.rotation.y,camera.rotation.z]
      .map(value => value.toFixed(3)).join(',');
    let meshes = 0, transparentMeshes = 0, lights = 0;
    const uniqueMaterials = new Set<THREE.Material>();
    scene.traverse(object => {
      if (object instanceof THREE.Mesh) {
        meshes++;
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        materials.forEach(material => uniqueMaterials.add(material));
        if (materials.some(material => material.transparent)) transparentMeshes++;
      }
      if (object instanceof THREE.Light) lights++;
    });
    document.body.dataset.qaPerformance = JSON.stringify({
      drawCalls: gl.info.render.calls, triangles: gl.info.render.triangles,
      meshes, transparentMeshes, lights, materials: uniqueMaterials.size,
      frameMsMean: timings.reduce((a,b)=>a+b,0)/timings.length,
      frameSamples: timings.length,
    });
    const station = scene.getObjectByName('HygieneStation.DesignB');
    if (station) {
      const project = (name: string) => {
        const object = station.getObjectByName(name);
        if (!object) return null;
        const box = new THREE.Box3().setFromObject(object);
        const points: THREE.Vector3[] = [];
        for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y])
          for (const z of [box.min.z, box.max.z]) points.push(new THREE.Vector3(x,y,z).project(camera));
        return { min: [Math.min(...points.map(p=>p.x)),Math.min(...points.map(p=>p.y))],
          max: [Math.max(...points.map(p=>p.x)),Math.max(...points.map(p=>p.y))] };
      };
      document.body.dataset.qaStationProjection = JSON.stringify({basin:project('Basin'),
        faucet:project('SensorFaucet'),drain:project('Drain')});
    }
  });
  return null;
}

export function LiveWebglHygieneQa() {
  return <BrowserRouter>
    <div data-live-webgl-qa="true" style={{position:'fixed',inset:0,background:'#e4ecf0'}}>
      <Canvas shadows camera={{position:[0,1.65,6.2],fov:60,near:0.1,far:1000}}
        style={{width:'100%',height:'100%',display:'block'}}>
        <XR referenceSpace="local-floor">
          <ambientLight intensity={1.5}/><directionalLight position={[3,8,5]} intensity={0.8}/>
          <Controllers/><Hands/><PlayerController/><QaCameraProbe/>
          <Suspense fallback={null}><HygieneScene/><HygieneBoundaryPreview/><OverbenchTransferPreview/></Suspense>
        </XR>
      </Canvas>
      <aside data-qa-marker="LIVE_WEBGL_QA_FIXTURE" aria-label="Demo lokal tidak resmi"
        className="phvr-live-qa-marker">
        DEV / QA DEMO<br/>LIVE_WEBGL_QA_FIXTURE<br/>COMPONENT_INSPECTION_QA_FIXTURE<br/>Tidak menyimpan bukti, nilai, atau progres
      </aside>
      <HygieneQaControls />
      <BoundaryReviewControls /><BoundaryMobileControls /><TransferPanel/>
    </div>
  </BrowserRouter>;
}
