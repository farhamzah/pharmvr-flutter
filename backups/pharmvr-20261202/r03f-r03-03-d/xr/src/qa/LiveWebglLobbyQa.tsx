import React, { Suspense, useEffect, useRef } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { XR, Controllers } from '@react-three/xr';
import * as THREE from 'three';
import ViraChatUI from '../features/vira/ViraChatUI';
import LobbyScene from '../scenes/LobbyScene';
import {factoryNode,LOBBY_CANONICAL_SCENES} from '../components/lobby/lobbyCatalog';
import PlayerController from '../components/navigation/PlayerController';
import { useSceneStore } from '../stores/useSceneStore';
import { useAppStore } from '../stores/useAppStore';

const POSES = {
  factory: {position:[0,1.65,2.8],target:[0,1.03,-.5]},
  viraStation: {position:[4.5,1.65,.6],target:[4.5,1.55,-3.2]},
  seatedMap: {position:[0,1.2,2.8],target:[0,1.08,-.5]},
  entrance: { position:[0,1.65,6.2], target:[0,1.8,-5] },
  reception: { position:[-2.8,1.65,-2.6], target:[0,2,-6.5] },
  map: { position:[-6.5,1.65,.2], target:[-9.8,1.9,.2] },
  vira: { position:[1.2,1.65,-.6], target:[3.55,1.65,-3.1] },
  overview: { position:[7.5,2.1,5.8], target:[-1.5,1.8,-3.5] },
};
function Probe() {
  const {camera,scene,gl}=useThree(); const cpu=useRef<number[]>([]);
  useEffect(()=>{const original=gl.render.bind(gl);gl.render=((...args:Parameters<typeof gl.render>)=>{const start=performance.now();original(...args);cpu.current.push(performance.now()-start);if(cpu.current.length>120)cpu.current.shift();}) as typeof gl.render;return()=>{gl.render=original;};},[gl]);
  const time=useRef(0); const frames=useRef<number[]>([]);
  useEffect(()=>{
    const pose=(e:Event)=>{const d=(e as CustomEvent).detail;
      if(d?.view && d.view in POSES){const p=POSES[d.view as keyof typeof POSES]; camera.position.set(...p.position as [number,number,number]);camera.lookAt(...p.target as [number,number,number]);}
      if(d?.platform)useAppStore.setState({platform:d.platform});
      if(d?.denied){useSceneStore.setState({sceneRegistrySource:'backend',backendScenes:[{slug:'hygiene',canonical_slug:'hygiene',title:'Hygiene Area',id:-1,is_locked:true} as any]});const label=document.querySelector('[data-qa-watermark]');if(label)label.textContent='OWNER QA · penolakan sintetis · tanpa backend';}
      if(d?.joystick)useAppStore.setState({joystickMove:d.joystick});
    }; window.addEventListener('phvr-lobby-qa',pose);
    camera.position.set(0,1.65,6.2);camera.lookAt(0,1.8,-5);
    return()=>window.removeEventListener('phvr-lobby-qa',pose);
  },[camera]);
  useFrame(({gl,clock},delta)=>{
    frames.current.push(delta*1000);if(frames.current.length>120)frames.current.shift();
    if(clock.elapsedTime-time.current<.3)return;time.current=clock.elapsedTime;
    const selectedFootprints:string[]=[];scene.traverse(o=>{if(o.userData.selected&&o.name.startsWith('factory-footprint-'))selectedFootprints.push(o.userData.sceneId);});
    let meshes=0,transparent=0,lights=0;const materials=new Set<THREE.Material>();
    scene.traverse(o=>{if(o instanceof THREE.Mesh){meshes++;const m=Array.isArray(o.material)?o.material:[o.material];m.forEach(v=>materials.add(v));if(m.some(v=>v.transparent))transparent++;}if(o instanceof THREE.Light)lights++;});
    const factoryTargets=LOBBY_CANONICAL_SCENES.map((r,i)=>{const p=new THREE.Vector3(...factoryNode(i));p.y+=.1;p.project(camera);return {slug:r.sceneId,x:(p.x+1)*gl.domElement.clientWidth/2,y:(1-p.y)*gl.domElement.clientHeight/2};});
    document.body.dataset.qaLobby=JSON.stringify({selectedFootprints,factoryTargets,fov:(camera as THREE.PerspectiveCamera).fov,elapsedMs:performance.now(),cpuRenderSubmissionMs:cpu.current.reduce((a,b)=>a+b,0)/Math.max(cpu.current.length,1),gpuFrameMs:null,gpuTimingNote:"GPU timer not instrumented; no GPU/FPS claim",textureCount:gl.info.memory.textures,pose:camera.position.toArray(),rotation:camera.rotation.toArray(),calls:gl.info.render.calls,triangles:gl.info.render.triangles,meshes,materials:materials.size,transparent,lights,frameMs:frames.current.reduce((a,b)=>a+b,0)/frames.current.length});
  });return null;
}
function ChatBridge(){const open=useAppStore(s=>s.isViraChatOpen);return <ViraChatUI isOpen={open} onClose={()=>useAppStore.getState().setViraChatOpen(false)}/>;}
export function LiveWebglLobbyQa(){
  // No synthetic unlocks or progress. Missing backend remains visibly unavailable.
  useEffect(()=>{useAppStore.setState({platform:new URLSearchParams(window.location.search).get('device')==='mobile'?'mobile':'desktop'});useSceneStore.setState({scenes:[],backendScenes:[],sceneRegistrySource:'fallback',sceneRegistryError:'Owner QA — akun dan backend tidak digunakan',isLoadingScenes:false});},[]);
  return <BrowserRouter><div style={{position:'fixed',inset:0,background:'#eef3f7'}}>
    <Canvas shadows dpr={[1,1.5]} camera={{position:[0,1.65,6.2],fov:60,near:.1,far:100}}>
      <XR><Controllers/><PlayerController initialPosition={[0,1.65,6.2]}/><Probe/>
        <Suspense fallback={null}><LobbyScene/></Suspense>
      </XR>
    </Canvas><ChatBridge/>
    <small data-qa-watermark style={{position:'fixed',bottom:4,left:'50%',transform:'translateX(-50%)',font:'10px sans-serif',padding:'3px 8px',background:'#132f37',color:'white',pointerEvents:'none',zIndex:9999,whiteSpace:'nowrap'}}>OWNER QA · akun tidak digunakan · tanpa evidence resmi</small>
  </div></BrowserRouter>;
}
