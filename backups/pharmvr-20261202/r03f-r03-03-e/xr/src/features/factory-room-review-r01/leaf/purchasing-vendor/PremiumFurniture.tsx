import {useMemo} from 'react';
import * as THREE from 'three';
import {Solid,ScreenFrame,Chair,Canister,Plate,CeilingRing} from './PremiumPrimitives.js';
import {Box,WorldLabel} from './WorldUI.js';

export function MaterialStationShell(){
  return <group name="PPIC-RM-PM-Integrated-Console">
    <Solid at={[0,.57,.05]} size={[3.82,1.10,.66]} color="#e6ebe6" radius={.055} roughness={.28}/>
    <Solid at={[0,.55,.386]} size={[3.65,.82,.035]} color="#1d3c50" radius={.025} metalness={.35}/>
    <Plate at={[0,1.12,.085]} size={[3.95,.085,.94]} color="#dfe7e5" radius={.15} metalness={.5} roughness={.2}/>
    <Solid at={[0,.09,.05]} size={[3.50,.12,.53]} color="#657c88" radius={.025} metalness={.8}/>
    <Box at={[0,.146,.40]} size={[3.53,.019,.012]} color="#ebddc2"/>
    {[-1.87,1.87].map(x=><Solid key={x} at={[x,1.91,.015]} size={[.075,2.22,.12]} color="#a7b8bc" metalness={.82} radius={.014}/>)}
    <ScreenFrame at={[0,1.91,.057]} size={[3.55,2.05]}/>
    <Solid at={[0,3.07,.015]} size={[3.84,.17,.13]} color="#123249" radius={.025} metalness={.45}/>
    <WorldLabel lines={['MATERIAL READINESS  /  RM + PM']} width={3.5} height={.12} at={[0,3.07,.09]} bg="transparent" color="#8cd6cd" align="center"/>
  </group>;
}

export function PlanningDeskShell(){
  return <group name="PPIC-Planning-Desk-Crafted">
    <Solid at={[0,.47,0]} size={[2.55,.79,1.29]} color="#edf0ea" radius={.075} roughness={.3}/>
    <Solid at={[0,.47,.66]} size={[2.31,.51,.025]} color="#1b394c" radius={.045} roughness={.38} metalness={.3}/>
    <Plate at={[0,.90,0]} size={[2.65,.10,1.40]} color="#b5c3c6" radius={.19} metalness={.7} roughness={.24}/>
    <Solid at={[0,.965,-.32]} size={[2.5,.035,.63]} color="#dee5e2" radius={.025}/>
    <Box at={[0,.13,.65]} size={[2.28,.018,.012]} color="#f1dfbf"/>
    {[-.80,0,.80].map(x=><group key={x}>
      <Solid at={[x,1.04,-.37]} size={[.12,.20,.045]} color="#758b97" metalness={.75}/>
      <Solid at={[x,.975,-.32]} size={[.40,.025,.20]} color="#415864" metalness={.65} radius={.015}/>
      <ScreenFrame at={[x,1.30,-.38]} size={[.68,.43]}/>
    </group>)}
    <Solid at={[-.1,.975,.10]} size={[.52,.025,.19]} color="#28404d" radius={.018} roughness={.5}/>
    {Array.from({length:3},(_,row)=>Array.from({length:11},(_,col)=><Box key={row+':'+col} at={[-.32+col*.044,.991,.045+row*.045]} size={[.032,.009,.029]} color="#9aaeb4" roughness={.8}/>))}
    <Solid at={[.33,.982,.11]} size={[.07,.035,.12]} color="#304b59" radius={.028} roughness={.5}/>
    <Chair at={[.85,0,-.30]} scale={.87}/>
  </group>;
}

export function TwinConsoleBody(){
  const body=useMemo(()=>{const s=new THREE.Shape();s.moveTo(-2.08,.78);s.lineTo(2.08,.78);s.lineTo(1.93,.22);s.quadraticCurveTo(1.90,.14,1.79,.14);s.lineTo(-1.79,.14);s.quadraticCurveTo(-1.90,.14,-1.93,.22);s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:1.63,steps:1,bevelEnabled:true,bevelSize:.045,bevelThickness:.04,bevelSegments:3});g.translate(0,0,-.815);return g;},[]);
  const fascia=useMemo(()=>{const s=new THREE.Shape();s.moveTo(-1.85,.71);s.lineTo(1.85,.71);s.lineTo(1.73,.29);s.quadraticCurveTo(1.70,.23,1.61,.23);s.lineTo(-1.61,.23);s.quadraticCurveTo(-1.7,.23,-1.73,.29);s.closePath();return new THREE.ExtrudeGeometry(s,{depth:.025,steps:1,bevelEnabled:true,bevelSize:.018,bevelThickness:.01,bevelSegments:2});},[]);
  return <group name="PPIC-Digital-Twin-Display-Case">
    <Solid at={[0,.11,0]} size={[3.92,.16,1.62]} color="#8c9ea5" radius={.075} metalness={.82} roughness={.25}/>
    <mesh geometry={body} castShadow receiveShadow><meshStandardMaterial color="#e7ece5" roughness={.30} metalness={.16}/></mesh>
    <mesh geometry={fascia} position={[0,0,.865]}><meshStandardMaterial color="#17364b" roughness={.31} metalness={.28}/></mesh>
    {[-1,1].map(side=><Solid key={side} at={[side*1.95,.46,.88]} size={[.20,.57,.12]} color="#79919e" radius={.065} metalness={.7} roughness={.24}/>)}
    <Plate at={[0,.83,0]} size={[4.34,.12,1.94]} color="#a9b9be" radius={.25} metalness={.8} roughness={.21}/>
    <Plate at={[0,.907,0]} size={[4.17,.055,1.78]} color="#0b2638" radius={.20} metalness={.45} roughness={.24}/>
    <Box at={[0,.155,.86]} size={[3.79,.018,.015]} color="#e5d8be"/>
    <Box at={[0,.936,.87]} size={[3.99,.012,.015]} color="#31c2b5"/>
    <CeilingRing at={[0,.943,0]} size={[4.10,1.73]} inset={.015} radius={.18} color="#43cbbc"/>
    <CeilingRing at={[0,.145,0]} size={[3.91,1.63]} inset={.021} radius={.15} color="#f1dfc1"/>
    {[-1,1].map(side=><group key={side}>
      <mesh position={[side*2.04,1.11,0]} castShadow><boxGeometry args={[.018,.35,1.70]}/><meshPhysicalMaterial color="#b9edf0" transparent opacity={.12} roughness={.13} metalness={.12} side={THREE.DoubleSide} depthWrite={false}/></mesh>
      <Solid at={[side*2.045,1.29,0]} size={[.025,.025,1.71]} color="#a1bdc3" metalness={.7} radius={.01}/>
    </group>)}
    <mesh position={[0,1.29,0]}><boxGeometry args={[4.07,.012,1.70]}/><meshPhysicalMaterial color="#c7f3f4" transparent opacity={.055} roughness={.11} metalness={.05} side={THREE.DoubleSide} depthWrite={false}/></mesh>
    <Solid at={[0,1.29,-.86]} size={[4.10,.024,.025]} color="#a6bdc4" metalness={.75} radius={.01}/>
  </group>;
}

export function ProcessMiniature({stage}:{stage:number}){
  const steel=<meshPhysicalMaterial color="#b5c4c9" metalness={.85} roughness={.25} clearcoat={.2} envMapIntensity={.8}/>;
  if(stage===0)return <group><Solid at={[0,.02,0]} size={[.25,.035,.23]} color="#78929e" metalness={.7}/><Solid at={[0,.04,0]} size={[.19,.018,.17]} color="#dce5e5" metalness={.8}/><Canister at={[0,.052,0]} scale={.6}/><Solid at={[.105,.13,-.08]} size={[.028,.24,.018]} color="#abbcc1" metalness={.9}/><Solid at={[.105,.25,-.07]} size={[.11,.07,.025]} color="#183c51" radius={.005}/></group>;
  if(stage===1)return <group><Solid at={[0,.04,0]} size={[.26,.055,.23]} color="#8298a1" metalness={.8}/><mesh position={[0,.19,0]} castShadow><cylinderGeometry args={[.125,.11,.17,24]}/>{steel}</mesh><mesh position={[0,.283,0]}><cylinderGeometry args={[.13,.13,.017,24]}/>{steel}</mesh><Solid at={[0,.34,-.08]} size={[.08,.11,.08]} color="#526d7a" metalness={.7}/><Solid at={[.13,.17,.03]} size={[.10,.055,.045]} color="#bdc9cc" metalness={.8}/></group>;
  if(stage===4)return <group>
    {[-1,1].map(side=><Solid key={side} at={[side*.105,.10,0]} size={[.025,.20,.025]} color="#93aab3" metalness={.9}/>)}
    <mesh position={[0,.22,0]} rotation={[Math.PI/2,0,0]} castShadow><cylinderGeometry args={[.135,.135,.20,24]}/>{steel}</mesh>
    <mesh position={[0,.22,.105]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.075,.075,.015,24]}/><meshPhysicalMaterial color="#44717e" metalness={.4} roughness={.13}/></mesh>
    <Solid at={[.13,.32,0]} size={[.06,.08,.08]} color="#425b69" metalness={.6}/>
  </group>;
  if(stage===2)return <group><Solid at={[0,.03,0]} size={[.25,.04,.23]} color="#839aa3" metalness={.8}/><mesh position={[0,.20,0]}><cylinderGeometry args={[.11,.06,.23,4]}/>{steel}</mesh><mesh position={[0,.325,0]}><cylinderGeometry args={[.06,.06,.025,16]}/>{steel}</mesh>{[-1,1].map(x=><Solid key={x} at={[x*.115,.16,0]} size={[.018,.29,.018]} color="#9aafb6" metalness={.9}/>)}</group>;
  return <group>
    <Solid at={[0,.045,0]} size={[.30,.09,.20]} color="#a1b4bc" metalness={.8}/>
    <Solid at={[0,.14,-.035]} size={[.25,.13,.12]} color="#b9c8cd" metalness={.7}/>
    <Solid at={[0,.15,.041]} size={[.19,.065,.012]} color="#21475d" radius={.003}/>
    <Solid at={[-.01,.24,-.03]} size={[.095,.065,.10]} color="#d5dedd" radius={.006}/>
    {[-1,1].map(x=><mesh key={x} position={[x*.095,.27,-.04]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.043,.043,.019,16]}/>{steel}</mesh>)}
    <Solid at={[.16,.115,.02]} size={[.18,.025,.065]} color="#2a5d6a" radius={.006}/>
  </group>;
}
