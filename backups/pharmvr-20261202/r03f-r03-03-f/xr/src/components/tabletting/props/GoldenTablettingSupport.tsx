import React,{useMemo} from 'react';
import {RoundedBox,Text} from '@react-three/drei';
import * as THREE from 'three';
import {PRESS_FINISH} from './GoldenPressVisual';
import {ProductionBins} from './TablettingMachines';

function Hose({points}:{points:[number,number,number][]}) {
  const curve=useMemo(()=>new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),[points]);
  return <mesh name="Connected extraction hose"><tubeGeometry args={[curve,20,.043,8,false]}/><meshStandardMaterial color="#394a52" roughness={.8}/></mesh>;
}
export function GoldenTablettingSupport() {
  return <group name="Purposeful Tabletting support equipment">
    <group name="Tooling trolley" position={[-2.5,0,.35]}>
      <RoundedBox position={[0,.8,0]} args={[.86,.055,.48]} radius={.022} smoothness={2} castShadow><meshStandardMaterial {...PRESS_FINISH.edge}/></RoundedBox>
      <mesh position={[0,.28,0]}><boxGeometry args={[.76,.025,.40]}/><meshStandardMaterial {...PRESS_FINISH.steel}/></mesh>
      {[-.36,.36].flatMap(x=>[-.17,.17].map(z=><group key={`${x}/${z}`} position={[x,0,z]}>
        <mesh position={[0,.44,0]}><cylinderGeometry args={[.018,.018,.71,12]}/><meshStandardMaterial {...PRESS_FINISH.steel}/></mesh>
        <mesh position={[0,.068,0]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.036,.036,.025,12]}/><meshStandardMaterial color="#384852" roughness={.9}/></mesh>
      </group>))}
      <group name="Tooling holder tray" position={[0,.845,-.02]}>
        <RoundedBox args={[.65,.025,.27]} radius={.012} smoothness={2}><meshStandardMaterial {...PRESS_FINISH.trim}/></RoundedBox>
        {[-.31,.31].map(x=><mesh key={x} position={[x,.034,0]}><boxGeometry args={[.016,.055,.27]}/><meshStandardMaterial {...PRESS_FINISH.steel}/></mesh>)}
        {[-.26,-.13,0,.13,.26].map(x=><group key={x} position={[x,.074,0]}>
          <mesh><cylinderGeometry args={[.016,.016,.13,10]}/><meshStandardMaterial {...PRESS_FINISH.punch}/></mesh>
          <mesh position={[0,.075,0]}><cylinderGeometry args={[.03,.03,.025,12]}/><meshStandardMaterial {...PRESS_FINISH.head}/></mesh>
        </group>)}
      </group>
      <Text position={[0,.72,.255]} fontSize={.027} color="#294450">PUNCH / DIE SET</Text>
    </group>
    <group name="Extraction wall connection" position={[-2.02,1.15,-3.88]}>
      <RoundedBox args={[.47,.56,.10]} radius={.025} smoothness={2}><meshStandardMaterial {...PRESS_FINISH.steel}/></RoundedBox>
      <mesh position={[0,0,.1]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.08,.08,.14,20]}/><meshStandardMaterial {...PRESS_FINISH.edge}/></mesh>
      <Text position={[0,.37,.06]} fontSize={.036} color="#36525d">DUST EXTRACTION</Text>
    </group>
    <Hose points={[[-1.45,1.03,-1.51],[-1.75,.75,-1.86],[-2.02,.68,-2.8],[-2.02,1.15,-3.72]]}/>
    <ProductionBins type="ACCEPTED" position={[3.55,0,-1.0]}/>
    <ProductionBins type="REJECT" position={[2.85,0,-.35]}/>
    <group name="Process waste container" position={[-5.2,0,2.9]}>
      <mesh position={[0,.35,0]} castShadow><cylinderGeometry args={[.23,.21,.62,24]}/><meshStandardMaterial {...PRESS_FINISH.steel}/></mesh>
      <mesh position={[0,.68,0]}><cylinderGeometry args={[.24,.24,.035,24]}/><meshStandardMaterial {...PRESS_FINISH.trim}/></mesh>
      <Text position={[0,.46,.234]} fontSize={.021} color="#294550">PROCESS WASTE</Text>
    </group>
  </group>;
}
