import {useEffect,useMemo,useRef,type MutableRefObject} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import {MeshReflectorMaterial} from '@react-three/drei';
import {useXR} from '@react-three/xr';
import * as THREE from 'three';
import {Box,WorldLabel} from './WorldUI.js';
import {Solid,CeilingRing,Canister,Plant,Plate,Coffer} from './PremiumPrimitives.js';
import {PharmVRLogo} from './PremiumBrand.js';

function DisplayCabinet({side}:{side:number}){
  return <group position={[side*4.35,0,-5.2]}>
    <Solid at={[0,1.75,0]} size={[1.57,3.38,.22]} color="#bec8c8" metalness={.75} radius={.035}/>
    <Box at={[0,1.95,.123]} size={[1.40,2.90,.012]} color="#e0e6e2" roughness={.5}/>
    <Solid at={[0,.48,.16]} size={[1.45,.91,.30]} color="#e7eae5" radius={.02}/>
    {[-.36,.36].map(x=><group key={x}><Box at={[x,.48,.318]} size={[.703,.83,.01]} color="#dce3e0" roughness={.4}/><Solid at={[x+.17,.63,.332]} size={[.018,.15,.018]} color="#83999e" metalness={.9} radius={.005}/></group>)}
    {[1.05,1.82,2.57].map(y=><group key={y}>
      <Solid at={[0,y,.15]} size={[1.43,.045,.29]} color="#9aaeb4" metalness={.8} radius={.009}/>
      <Box at={[0,y+.05,.115]} size={[1.35,.016,.025]} color="#fff1d8" roughness={.2}/>
    </group>)}
    {[-.4,-.13,.14,.41].map((x,i)=><group key={x} position={[x,1.075,.18]}><Solid at={[0,.2,0]} size={[.16,.40,.16]} color={i%2?'#142c42':'#243e51'} radius={.005}/><WorldLabel lines={['SIM',String(i+1).padStart(2,'0')]} width={.13} height={.16} at={[0,.20,.09]} bg="#f0f3ed" color="#223c4a" align="center"/></group>)}
    {[-.38,0,.38].map((x,i)=><Canister key={x} at={[x,1.845,.16]} scale={1+i*.12}/>)}
    <Plant at={[-.36,2.59,.15]} scale={.65}/><Canister at={[.31,2.59,.17]} scale={1.1}/>
    {[-.735,.735].map(x=><Box key={x} at={[x,2.1,.14]} size={[.014,2.44,.025]} color="#eaf5ed"/>)}
  </group>;
}

export function PremiumArchitecture({door,assetsBase='',doorNumber}:{door:MutableRefObject<number>;assetsBase?:string;doorNumber:string}){
  const leaves=useRef<THREE.Group>(null),{isPresenting}=useXR(),{gl,size}=useThree(),shadowFrames=useRef(0);
  const compact=size.width<=900||window.matchMedia('(pointer: coarse)').matches;
  const lightTarget=useMemo(()=>new THREE.Object3D(),[]);
  const grain=useMemo(()=>{const c=document.createElement('canvas');c.width=c.height=256;const p=c.getContext('2d')!;p.fillStyle='#d5dbda';p.fillRect(0,0,256,256);let seed=31;const rand=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};for(let i=0;i<7000;i++){const v=Math.floor(150+rand()*75);p.fillStyle='rgba('+v+','+v+','+v+',.10)';p.fillRect(rand()*256,rand()*256,rand()*3+.2,.5);}for(let i=0;i<5;i++){p.strokeStyle='rgba(250,255,250,.10)';p.lineWidth=.8;p.beginPath();p.moveTo(0,rand()*256);p.bezierCurveTo(80,rand()*256,150,rand()*256,256,rand()*256);p.stroke();}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(7,6);return t;},[]);
  useEffect(()=>()=>grain.dispose(),[grain]);
  useFrame(()=>{if(leaves.current){leaves.current.children[0].position.x=-.56-door.current*1.17;leaves.current.children[1].position.x=.56+door.current*1.17;}});
  return <group name="PPIC-Premium-Architecture-R03">
    <primitive object={lightTarget}/>
    <directionalLight position={[-2,5,3]} target={lightTarget} color="#fff3e4" intensity={1.10} castShadow shadow-mapSize={[1024,1024]} shadow-camera-left={-9} shadow-camera-right={9} shadow-camera-top={8} shadow-camera-bottom={-8} shadow-camera-near={.5} shadow-camera-far={20} shadow-bias={-.00018} shadow-normalBias={.025} shadow-radius={4}/>
    <pointLight position={[0,3.2,1.4]} intensity={14} color="#eaf3f8" distance={14} decay={2}/>
    <Box at={[0,-.13,0]} size={[11.1,.25,11.4]} color="#b7c4c7" metalness={.18}/>
    <mesh position={[0,.003,0]} rotation={[-Math.PI/2,0,0]} receiveShadow><planeGeometry args={[10.84,11.12]}/>
      {!isPresenting&&!compact?<MeshReflectorMaterial map={grain} color="#8c9b9f" resolution={256} blur={[150,40]} mixBlur={.8} mixStrength={1.1} mirror={.25} roughness={.20} metalness={.18} depthScale={.08} minDepthThreshold={.8} maxDepthThreshold={1.2}/>:<meshStandardMaterial map={grain} color="#8c9b9f" roughness={.28} metalness={.25} envMapIntensity={.8}/>}
    </mesh>
    {[-4.8,-2.4,0,2.4,4.8].map(x=><Box key={x} at={[x,.008,0]} size={[.008,.003,11.12]} color="#a7b7bc" roughness={.65}/>)}
    {[-4.2,-1.4,1.4,4.2].map(z=><Box key={z} at={[0,.008,z]} size={[10.84,.003,.008]} color="#a7b7bc" roughness={.65}/>)}
    <Box at={[0,-.10,6.28]} size={[2.32,.20,1.7]} color="#c8d1d0" metalness={.2}/>
    <Box at={[0,3.7,0]} size={[11.1,.2,11.5]} color="#edf0e9" roughness={.7}/>
    <Plate at={[0,3.59,-.15]} size={[9.1,.12,8.9]} color="#293d50" radius={.65} roughness={.55}/>
    <Coffer at={[0,3.40,-.15]} size={[9.65,9.4]} inset={.26} thickness={.18}/>
    <CeilingRing at={[0,3.525,-.15]} size={[9.91,9.66]} inset={.12} color="#fff1d6" radius={.7}/>
    <CeilingRing at={[0,3.297,-.15]} size={[9.16,8.91]} inset={.072} color="#f5ffff" radius={.60}/>
    <CeilingRing at={[0,3.515,-.15]} size={[7.75,6.55]} inset={.024} color="#5ccac4" radius={.42}/>
    <group position={[0,3.512,.10]} rotation={[Math.PI/2,0,0]}>
      <WorldLabel lines={['PharmVR']} width={2.20} height={.40} at={[.20,0,.008]} bg="transparent" color="#eff8f2" align="center"/>
      <PharmVRLogo at={[-1.18,0,.015]} size={.43} assetsBase={assetsBase}/>
    </group>
    {[-1,1].map(side=><group key={side}>
      <Solid at={[side*5.04,3.47,0]} size={[.90,.23,11.25]} color="#e6e9e3" radius={.075} roughness={.6}/>
      <Box at={[side*4.57,3.51,0]} size={[.025,.065,10.6]} color="#d9c7a8" metalness={.72} roughness={.23}/>
      {[-4.1,-1.5,1.2,3.8].map(z=><group key={z} position={[side*5.08,3.335,z]} rotation={[Math.PI/2,0,0]}>
        <mesh><ringGeometry args={[.075,.105,24]}/><meshStandardMaterial color="#758a91" metalness={.8} side={THREE.DoubleSide}/></mesh><mesh position={[0,0,.002]}><circleGeometry args={[.072,24]}/><meshBasicMaterial color="#ffefd7" toneMapped={false} side={THREE.DoubleSide}/></mesh>
      </group>)}
    </group>)}
    <Box at={[0,1.8,-5.48]} size={[11.1,3.6,.18]} color="#dce2de" roughness={.62}/>
    <Solid at={[0,1.88,-5.31]} size={[7.05,3.35,.21]} color="#273f50" metalness={.32} radius={.06} roughness={.42}/>
    <Solid at={[0,.32,-5.17]} size={[7.05,.49,.3]} color="#b6c3c6" metalness={.72} radius={.03}/>
    <Solid at={[0,.59,-5.1]} size={[7.18,.055,.36]} color="#e7ebe5" radius={.022} roughness={.25}/>
    {[-3,-2,-1,0,1,2,3].map(x=><Box key={x} at={[x,.32,-5.006]} size={[.008,.41,.005]} color="#798f99"/>)}
    <Box at={[0,.075,-4.99]} size={[6.90,.025,.03]} color="#ebd6b6"/>
    <Solid at={[0,3.025,-5.05]} size={[7.15,.46,.12]} color="#10283e" metalness={.38} radius={.07}/>
    <PharmVRLogo at={[-2.9,3.025,-4.97]} size={.34} assetsBase={assetsBase}/>
    <WorldLabel lines={['PPIC']} width={1.7} height={.38} at={[-1.65,3.025,-4.98]} bg="transparent" color="#f6faf6"/>
    <Box at={[-.47,3.025,-4.969]} size={[.016,.30,.009]} color="#2db9b3"/>
    <WorldLabel lines={['Production Planning &','Inventory Control']} width={3.85} height={.30} at={[1.62,3.025,-4.969]} bg="transparent" color="#e3edeb"/>
    <DisplayCabinet side={-1}/><DisplayCabinet side={1}/>
    {[-1,1].map(side=><group key={side}>
      <Box at={[side*5.50,1.8,0]} size={[.16,3.6,11]} color="#dce3e0" roughness={.58}/>
      <Solid at={[side*5.38,.42,0]} size={[.10,.74,10.9]} color="#b5c3c5" radius={.012} metalness={.67}/>
      <Box at={[side*5.32,.10,0]} size={[.018,.025,10.9]} color="#e8d9bd"/>
      <Box at={[side*5.36,3.20,0]} size={[.14,.25,10.9]} color="#a7b6ba" metalness={.75} roughness={.22}/>
      <Solid at={[side*3.35,1.8,5.5]} size={[4.3,3.6,.18]} color="#d8e1df" radius={.02} roughness={.55}/>
      <Solid at={[side*1.20,1.37,5.5]} size={[.14,2.74,.24]} color="#91a6ae" metalness={.8} radius={.02}/>
      <Box at={[side*1.18,1.33,6.34]} size={[.16,2.66,1.69]} color="#e0e9e9"/>
      <group position={[side*5.37,1.90,2.45]} rotation={[0,-side*Math.PI/2,0]}>
        <Solid size={[2.38,2.15,.065]} color="#c7d5d5" radius={.025} metalness={.18} roughness={.22}/>
        {[-.9,-.45,0,.45,.9].map(x=><Solid key={x} at={[x,0,.043]} size={[.023,2.12,.025]} color="#a8b7bc" radius={.005} metalness={.75}/>)}
        <WorldLabel lines={['PHARMVR / 06','OFFICE & CONTROL']} width={1.65} height={.32} at={[0,.54,.061]} bg="#e9efec" color="#36505a" align="center"/>
      </group>
    </group>)}
    <Solid at={[0,3.17,5.5]} size={[2.5,.85,.20]} color="#c7d3d2" radius={.035}/>
    <Solid at={[0,2.74,5.5]} size={[2.6,.16,.24]} color="#94aab1" metalness={.8} radius={.025}/>
    <WorldLabel lines={['FACTORY LOBBY','PINTU '+doorNumber]} width={1.8} height={.33} at={[0,3.04,5.38]} bg="#102c40" align="center"/>
    <group ref={leaves}>{[-1,1].map(side=><group key={side} position={[side*.56,0,5.5]}>
      <Solid at={[0,1.32,0]} size={[1.1,2.64,.07]} color="#a4b8bf" metalness={.7} radius={.018}/>
      <mesh position={[0,1.71,-.045]}><planeGeometry args={[.85,1.25]}/><meshPhysicalMaterial color="#719aa5" transparent opacity={.38} roughness={.18} metalness={.15} side={THREE.DoubleSide}/></mesh>
      <Solid at={[-side*.36,1.04,-.08]} size={[.035,.4,.075]} color="#d1dadb" metalness={.9} radius={.015}/>
    </group>)}</group>
    <group rotation={[0,Math.PI,0]} position={[0,0,7.05]}><WorldLabel lines={['FACTORY LOBBY','Kembali melalui pintu '+doorNumber]} width={2.1} height={.43} at={[0,1.65,0]}/></group>
  </group>;
}
