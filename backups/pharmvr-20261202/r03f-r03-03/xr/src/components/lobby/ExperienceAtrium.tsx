import React,{useEffect,useMemo} from 'react';
import {RoundedBox,useTexture,Environment,Lightformer} from '@react-three/drei';
import * as THREE from 'three';
import {Blocks,CanvasSign,Block} from './AtriumPrimitives';
import UnifiedInteractable from '../navigation/UnifiedInteractable';

/** Original PharmVR atrium inside the accepted 20 × 16 × 5 m shell. */
export function ExperienceAtrium({onWelcome,onMap,onResources}:{onWelcome:()=>void;onMap:()=>void;onResources:()=>void}){
 const logo=useTexture('/assets/logo.png');
 const floor=useMemo(()=>{const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d')!;x.fillStyle='#c5c5b8';x.fillRect(0,0,512,512);let n=23417;for(let i=0;i<12000;i++){n=(n*1664525+1013904223)>>>0;const a=n%512;n=(n*1664525+1013904223)>>>0;const b=n%512;x.fillStyle=i%3===0?'#a4aaa0':i%3===1?'#e0ded2':'#b9c0b7';x.fillRect(a,b,i%4+1,i%3+1);}x.strokeStyle='#b4b7aa';x.lineWidth=1;x.strokeRect(0,0,512,512);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(8,6.4);t.anisotropy=4;return t;},[]);
 useEffect(()=>()=>floor.dispose(),[floor]);
 const piers:Block[]=[],joints:Block[]=[],fins:Block[]=[],trim:Block[]=[];
 for(const side of [-1,1]){for(let z=-6;z<=6;z+=3){piers.push({p:[side*9.6,2.5,z],s:[.65,5,.25]});joints.push({p:[side*9.8,2.5,z+1.5],s:[.025,4.7,.022]});}trim.push({p:[side*9.75,.15,0],s:[.25,.3,16]});}
 for(let i=-7;i<=7;i++){fins.push({p:[i*.52,4.68,-.55],s:[.065,.34,7.6]});}
 for(let x=-8;x<=8;x+=2){joints.push({p:[x,2.5,-7.93],s:[.018,4.7,.025]});}
 return <group name="PharmVR.ExperienceAtrium">
   <color attach="background" args={['#dadbd2']}/><fog attach="fog" args={['#e4e4db',22,47]}/>
   <hemisphereLight args={['#fcf8eb','#688178',1.3]}/><ambientLight intensity={.3}/>
   <directionalLight position={[-4,8,3]} intensity={2.1} color="#fff3d6" castShadow shadow-mapSize={[1024,1024]} shadow-bias={-.0003} shadow-normalBias={.025} shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={12} shadow-camera-bottom={-12}/>
   <Environment resolution={128} frames={1} background={false}><Lightformer intensity={2} color="#ffeed3" position={[0,5,0]} rotation={[Math.PI/2,0,0]} scale={[8,12,1]}/><Lightformer intensity={1} position={[-8,2,0]} rotation={[0,Math.PI/2,0]} scale={[12,4,1]}/></Environment>
   <mesh rotation={[-Math.PI/2,0,0]} receiveShadow><planeGeometry args={[20,16]}/><meshStandardMaterial map={floor} roughness={.63} metalness={.07}/></mesh>
   <Blocks color="#eeeade" items={[{p:[0,2.5,-8],s:[20,5,.16]},{p:[-10,2.5,0],s:[.16,5,16]},{p:[10,2.5,0],s:[.16,5,16]},{p:[-6,2.5,8],s:[8,5,.18]},{p:[6,2.5,8],s:[8,5,.18]},{p:[0,4.6,8],s:[4, .8,.18]},{p:[-6.9,4.95,0],s:[6.2,.14,16]},{p:[6.9,4.95,0],s:[6.2,.14,16]},{p:[0,4.95,-6.65],s:[7.6,.14,2.7]},{p:[0,4.95,6.25],s:[7.6,.14,3.5]}]}/>
   <Blocks color="#c7cec5" items={piers}/><Blocks color="#a0b0a5" items={joints}/><Blocks color="#244e50" items={trim}/>
   <Blocks color="#bdad8f" metalness={.35} roughness={.45} items={fins}/>
   <mesh position={[0,4.99,-.55]} rotation={[Math.PI/2,0,0]}><planeGeometry args={[7.5,7.7]}/><meshBasicMaterial color="#fff7df" toneMapped={false}/></mesh>
   <Blocks color="#d7ded5" items={[{p:[0,4.44,-4.5],s:[8.1,.2,.2]},{p:[0,4.44,3.45],s:[8.1,.2,.2]},{p:[-4,4.44,-.5],s:[.2,.2,8]},{p:[4,4.44,-.5],s:[.2,.2,8]}]}/>
   {/* Reception: continuous curved casework, inset plinth and a readable brand wall. */}
   <RoundedBox position={[0,2.3,-7.77]} args={[7.1,4.4,.25]} radius={.16} smoothness={2}><meshStandardMaterial color="#17474b" roughness={.75}/></RoundedBox>
   <mesh position={[0,3.46,-7.6]}><planeGeometry args={[.88,.88]}/><meshBasicMaterial map={logo} toneMapped={false}/></mesh>
   <CanvasSign text="PharmVR" sub="EXPERIENCE ATRIUM" width={4.3} height={.92} position={[0,2.62,-7.6]} bg="#17474b"/>
   <RoundedBox position={[0,.54,-6.65]} args={[5.2,1.08,1.12]} radius={.28} smoothness={4} castShadow receiveShadow><meshStandardMaterial color="#ded9c7" roughness={.46}/></RoundedBox>
   <RoundedBox position={[0,1.1,-6.65]} args={[5.36,.12,1.23]} radius={.055} smoothness={2} castShadow><meshStandardMaterial color="#23484a" roughness={.32} metalness={.15}/></RoundedBox>
   <Blocks color="#385454" items={[{p:[0,.08,-6.65],s:[4.65,.16,.84]}]}/>
   <CanvasSign text="Mulai orientasi" sub="Kenali 13 ruang dan cara menjelajah" width={2.5} height={.4} position={[0,.68,-6.076]} bg="#ded9c7" fg="#24494b"/>
   <UnifiedInteractable id="atrium-reception" label="Mulai orientasi" onSelect={onWelcome}><RoundedBox args={[.8,.12,.48]} position={[1.2,1.21,-6.5]} radius={.04} smoothness={2}><meshStandardMaterial color="#254e50"/></RoundedBox><CanvasSign text="ORIENTASI" width={.62} height={.25} position={[1.2,1.28,-6.5]} rotation={[-Math.PI/2,0,0]}/></UnifiedInteractable>
   {/* Left wall visual wayfinding and a quiet, usable briefing lounge. */}
   <group position={[-9.86,2.1,.2]} rotation={[0,Math.PI/2,0]}><CanvasSign text="01 / JELAJAHI PABRIK" sub="13 ruang • bahan baku hingga produk jadi" width={5.8} height={1.1} bg="#eeeade" fg="#245457"/>
    <UnifiedInteractable id="atrium-wall-map" label="Buka peta pabrik" onSelect={onMap}><RoundedBox position={[0,-.82,.12]} args={[5.5,.6,.18]} radius={.08} smoothness={2}><meshStandardMaterial color="#28575a"/></RoundedBox><CanvasSign text="PILIH RUANG PADA MAKET DI TENGAH ATRIUM" width={5} height={.38} position={[0,-.82,.22]}/></UnifiedInteractable>
   </group>
   <RoundedBox args={[2.05,.42,2.5]} position={[-7.7,.37,3.7]} radius={.18} smoothness={3} castShadow><meshStandardMaterial color="#254e50" roughness={.93}/></RoundedBox>
   <RoundedBox args={[.35,.95,2.5]} position={[-8.65,.64,3.7]} radius={.15} smoothness={3} castShadow><meshStandardMaterial color="#406968" roughness={.95}/></RoundedBox>
   <CanvasSign text="RUANG UNTUK BELAJAR" sub="Amati • coba • tinjau kembali" width={3} height={.65} position={[-9.83,2.5,4]} rotation={[0,Math.PI/2,0]} bg="#eeeade" fg="#34585a"/>
   {/* Right wing retains standards/learning resources on demand, without a wall of tiny HUDs. */}
   <group position={[9.82,2,0]} rotation={[0,-Math.PI/2,0]}><CanvasSign text="03 / SUMBER BELAJAR" sub="Materi • CPOB / GMP • laporan" width={5.2} height={1} bg="#eeeade" fg="#245457"/>
    <UnifiedInteractable id="atrium-resources" label="Buka sumber belajar" onSelect={onResources}><RoundedBox position={[0,-.9,.25]} args={[3,.65,.6]} radius={.1} smoothness={2}><meshStandardMaterial color="#28575a"/></RoundedBox><CanvasSign text="LIHAT SUMBER BELAJAR" width={2.5} height={.3} position={[0,-.85,.56]}/></UnifiedInteractable>
   </group>
   {/* Existing entry and side exits retained as architectural openings, no fake access indicator. */}
   <Blocks color="#50706b" metalness={.25} items={[{p:[-2.1,1.75,7.85],s:[.14,3.5,.3]},{p:[2.1,1.75,7.85],s:[.14,3.5,.3]},{p:[0,3.5,7.85],s:[4.34,.14,.3]},{p:[0,1.75,7.93],s:[.045,3.3,.1]}]}/>
   <CanvasSign text="KEMBALI KE APLIKASI" width={3.4} height={.42} position={[0,3.95,7.82]} rotation={[0,Math.PI,0]} bg="#eeeade" fg="#34585a"/>
 </group>;
}
