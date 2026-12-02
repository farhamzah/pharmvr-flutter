import React,{Suspense} from 'react';
import {RoundedBox} from '@react-three/drei';
import {ViraGLBInner} from './ViraGLB';
import {CanvasSign,Blocks} from './AtriumPrimitives';
import UnifiedInteractable from '../navigation/UnifiedInteractable';
export function ViraAtriumStation({onGuide}:{onGuide:()=>void}){return <group position={[4.5,0,-3.2]}>
 <RoundedBox args={[2.1,.16,2.1]} position={[0,.08,0]} radius={.22} smoothness={3} receiveShadow><meshStandardMaterial color="#dadacb" roughness={.54}/></RoundedBox>
 <RoundedBox args={[2.8,3.45,.2]} position={[0,1.72,-.9]} radius={.2} smoothness={3}><meshStandardMaterial color="#375f60" roughness={.82}/></RoundedBox>
 <Blocks color="#b9ab8e" metalness={.3} items={[{p:[-1.24,1.72,-.765],s:[.04,3.05,.06]},{p:[1.24,1.72,-.765],s:[.04,3.05,.06]}]}/>
 <CanvasSign text="02 / VIRA" sub="Pemandu orientasi virtual" width={2.15} height={.52} position={[0,2.96,-.777]} bg="#375f60"/>
 <UnifiedInteractable id="vira-avatar-open-chat" label="Temui VIRA: panduan atau percakapan" onSelect={onGuide} dwellMs={2200}>
  <group position={[0,1.12,0]}><Suspense fallback={null}><ViraGLBInner scale={1} runtimeState="idle"/></Suspense></group>
 </UnifiedInteractable>
 <UnifiedInteractable id="vira-station-help" label="Buka panduan VIRA" onSelect={onGuide} dwellMs={2200}><CanvasSign text="TEMUI VIRA" sub="Panduan skrip • percakapan tersedia" width={1.85} height={.36} position={[0,.38,1.058]} bg="#375f60"/></UnifiedInteractable>
 </group>;}
