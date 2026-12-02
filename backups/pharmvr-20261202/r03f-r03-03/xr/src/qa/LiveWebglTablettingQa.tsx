import {TablettingQaControls} from './TablettingQaControls';
/** LIVE_WEBGL_QA_FIXTURE: real scene and engine with synthetic, non-official transport. */
import React, { Suspense, useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { XR, Controllers, Hands } from '@react-three/xr';
import * as THREE from 'three';
import PlayerController from '../components/navigation/PlayerController';
import TablettingRoomScene from '../scenes/TablettingRoomScene';
import './liveWebglQa.css';

/** Read-only camera coordinates for QA automation; never a learner/progress fact. */
function QaCameraProbe() {
  const {camera,scene,gl,size}=useThree();
  const [topMode,setTopMode]=React.useState(false);
  const topView=React.useRef<{position:number[];target:number[]}|null>(null);
  useEffect(()=>{
    const frame=(event:Event)=>{
      const detail=(event as CustomEvent).detail;
      if(!detail || !Array.isArray(detail.position) || !Array.isArray(detail.target)
        || ![...detail.position,...detail.target].every(Number.isFinite))return;
      topView.current=detail.topView?detail:null;setTopMode(!!detail.topView);
      camera.up.set(0,detail.topView?0:1,detail.topView?-1:0);
      camera.position.set(...detail.position as [number,number,number]);
      camera.lookAt(new THREE.Vector3(...detail.target));
    };
    // QA-only section view of the SAME production meshes, never a replacement asset.
    const covered=new Map<THREE.Object3D,boolean>();
    const cutaway=(event:Event)=>{
      if((event as CustomEvent).detail===true){
        for(const rootName of ['Press top cover','Feed assembly','Front safety door','Front safety door.001'])scene.traverse(node=>{
          if(node.userData?.semanticName===rootName||node.name===rootName||node.name===rootName.replace(/ /g,'_')){
            if(!covered.has(node))covered.set(node,node.visible);node.visible=false;
          }
        });
        scene.traverse(node=>{if(node.userData?.semanticName==='Golden press body'||node.name==='Golden press body'){
          for(const child of node.children)if(child instanceof THREE.Mesh){if(!covered.has(child))covered.set(child,child.visible);child.visible=false;}
        }});
      }else{covered.forEach((visible,node)=>{node.visible=visible;});covered.clear();}
    };
    window.addEventListener('phvr-qa-cutaway',cutaway);
    window.addEventListener('phvr-qa-camera',frame);
    return ()=>{window.removeEventListener('phvr-qa-camera',frame);window.removeEventListener('phvr-qa-cutaway',cutaway);covered.forEach((visible,node)=>{node.visible=visible;});};
  },[camera,scene]);
  let last = 0, inventoryAt = -10;
  let inventory: Record<string,number> = {};

  useFrame(({camera,clock}) => {
    if(topView.current){camera.position.set(...topView.current.position as [number,number,number]);camera.lookAt(new THREE.Vector3(...topView.current.target));}
    // Only the QA overhead capture owns a late render; ordinary views retain baseline automatic R3F rendering.
    if(topMode)gl.render(scene,camera);
    if (clock.elapsedTime - last < 0.15) return;
    last = clock.elapsedTime;
    // Sample after all frame callbacks and render, not one frame ahead of the Turret update.
    queueMicrotask(()=> {
    document.body.dataset.qaCamera = [camera.position.x,camera.position.y,camera.position.z]
      .map(value => value.toFixed(2)).join(',');
    document.body.dataset.qaCameraOrientation = [camera.rotation.x,camera.rotation.y,camera.rotation.z]
      .map(value => value.toFixed(3)).join(',');
    const press=scene.getObjectByName('Rotary Tablet Press');
    const turret=press?.getObjectByName('Turret');
    const samples=scene.getObjectByName('Visual process tablet samples') as THREE.InstancedMesh|undefined;
    const sampleMatrix=new THREE.Matrix4();samples?.getMatrixAt(15,sampleMatrix);
    const output=press?.getObjectByName('Animated tablet output');
    // Read-only inspection draw diagnostics for asset integration QA.
    const draws=gl.renderLists.get(scene,0).transparent.filter(item=>item.renderOrder>=1000);
    document.body.dataset.qaInspection=JSON.stringify(draws.map(item=>({name:item.object.name,
      groupOrder:item.groupOrder,renderOrder:item.renderOrder,depthTest:item.material.depthTest,
      depthWrite:item.material.depthWrite,color:(item.material as THREE.MeshStandardMaterial).color?.getHexString(),
      position:item.object.getWorldPosition(new THREE.Vector3()).toArray(),
      scale:item.object.getWorldScale(new THREE.Vector3()).toArray(),
      inspection:item.object.userData.inspectionReadOnly===true})));
    if(clock.elapsedTime-inventoryAt>5){
      inventoryAt=clock.elapsedTime;
      const buffers=new Set(),materials=new Set();let meshes=0,transparentMeshes=0,lights=0;
      scene.traverse(node=>{
        if(node instanceof THREE.Light)lights++;
        if(node instanceof THREE.Mesh){meshes++;buffers.add(node.geometry);
          const list=Array.isArray(node.material)?node.material:[node.material];
          list.forEach(m=>materials.add(m));if(list.some(m=>m.transparent))transparentMeshes++;
        }
      });
      const count=(root:THREE.Object3D|undefined)=>{let total=0,glass=0;root?.traverse(n=>{if(n instanceof THREE.Mesh){total++;const ms=Array.isArray(n.material)?n.material:[n.material];if(ms.some(m=>m.transparent))glass++;}});return {total,glass};};
      const train=count(scene.getObjectByName('Golden process train'));const t=count(turret);
      let heroTexturedMeshes=0;
      for(const root of [press,scene.getObjectByName('Golden process train')])root?.traverse(n=>{
        if(!(n instanceof THREE.Mesh))return;
        const ms=Array.isArray(n.material)?n.material:[n.material];
        if(ms.some(m=>m instanceof THREE.MeshStandardMaterial&&m.normalMap&&m.roughnessMap))heroTexturedMeshes++;
      });
      inventory={meshes,transparentMeshes,lights,uniqueGeometries:buffers.size,uniqueMaterials:materials.size,
        turretMeshes:t.total,processTrainMeshes:train.total,processTrainTransparent:train.glass,heroTexturedMeshes};
    }
    document.body.dataset.qaVisual=JSON.stringify({
      inventory, dedusterTablet: sampleMatrix.elements.slice(12,15),
      timestamp:clock.elapsedTime, turretRotation:turret?.rotation.y, punchY:turret?.userData.visualUpperY ?? turret?.getObjectByName('Upper punch')?.position.y,
      outputX:output?.children[0]?.position.x, calls:gl.info.render.calls,
      triangles:gl.info.render.triangles, geometries:gl.info.memory.geometries,
      projectedControls:['HMI START','HMI STOP'].map(name=>{
        const mesh=scene.getObjectByName(name); const point=new THREE.Vector3();
        if(mesh){new THREE.Box3().setFromObject(mesh).getCenter(point);} point.project(camera);
        return {name,x:(point.x+1)*size.width/2,y:(1-point.y)*size.height/2};
      }),
    });
    });
  },topMode?1:0);
  return null;
}

export function LiveWebglTablettingQa() {
  return <BrowserRouter>
    <TablettingQaControls/>
    <div data-live-webgl-qa="true" style={{position:'fixed',inset:0,background:'#e4ecf0'}}>
      <Canvas shadows camera={{position:[-3.55,1.72,3.35],fov:60,near:0.1,far:1000}}
        style={{width:'100%',height:'100%',display:'block'}}>
        <XR referenceSpace="local-floor">
          <Controllers/><Hands/><PlayerController/>
          <Suspense fallback={null}><TablettingRoomScene/></Suspense><QaCameraProbe/>
        </XR>
      </Canvas>
      <aside data-qa-marker="LIVE_WEBGL_QA_FIXTURE" aria-label="Demo lokal tidak resmi"
        className="phvr-live-qa-marker">
        DEV / QA DEMO<br/>LIVE_WEBGL_QA_FIXTURE<br/>TABLET_PRESS_INSPECTION_QA_FIXTURE<br/>GOLDEN_TABLETTING_QA_FIXTURE<br/>Tidak menyimpan bukti, nilai, atau progres
      </aside>
    </div>
  </BrowserRouter>;
}
