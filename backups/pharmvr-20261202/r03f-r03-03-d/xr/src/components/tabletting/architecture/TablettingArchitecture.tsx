import React, {useEffect,useMemo} from 'react';
import {RoundedBox,Text} from '@react-three/drei';
import {CleanroomShell,ProductionDoor,CleanroomPressureMonitorSetV2} from '../../production-kit';
import Thermohygrometer from '../../equipment/Thermohygrometer';
import {createEpoxyFinish} from './goldenRoomFinish';

// Spatial visual layout, not a certified room specification.
export const GOLDEN_ROOM = Object.freeze({width:12,length:8,height:3.35});
const FRONT=3.965, BACK=-3.965;
function FloorFinish() {
  const texture=useMemo(createEpoxyFinish,[]); useEffect(()=>()=>texture.dispose(),[texture]);
  return <mesh rotation={[-Math.PI/2,0,0]} position={[0,.012,0]} receiveShadow>
    <planeGeometry args={[11.97,7.97]}/><meshStandardMaterial map={texture} roughness={.78} metalness={.02}/>
  </mesh>;
}
function CeilingServices() {
  return <group name="Flush ceiling lights and air services">
    {[-3.5,0,3.5].flatMap(x=>[-1.5,1.8].map(z=><group key={`${x}/${z}`} position={[x,3.28,z]}>
      <RoundedBox args={[1.45,.034,.48]} radius={.013} smoothness={2}><meshStandardMaterial color="#bac7cc" roughness={.48}/></RoundedBox>
      <mesh position={[0,-.023,0]}><boxGeometry args={[1.30,.015,.34]}/>
        <meshStandardMaterial color="#f4f6f3" emissive="#f4f6f3" emissiveIntensity={.75} roughness={.5}/></mesh>
    </group>))}
    {[-2,2].map(x=><group key={x} position={[x,3.29,-2.65]} name="Supply diffuser">
      <mesh><boxGeometry args={[.8,.04,.65]}/><meshStandardMaterial color="#d4dcdd" roughness={.65}/></mesh>
      {[-.24,-.16,-.08,0,.08,.16,.24].map(z=><mesh key={z} position={[0,-.023,z]}>
        <boxGeometry args={[.65,.007,.013]}/><meshStandardMaterial color="#607582" roughness={.7}/>
      </mesh>)}
    </group>)}
    {[-4.8,4.8].map(x=><group key={x} position={[x,.46,BACK+.028]} name="Low return grille">
      <RoundedBox args={[.74,.42,.035]} radius={.015} smoothness={2}><meshStandardMaterial color="#aab8bf" metalness={.3} roughness={.5}/></RoundedBox>
      {[-.14,-.07,0,.07,.14].map(y=><mesh key={y} position={[0,y,.025]}><boxGeometry args={[.62,.011,.008]}/><meshStandardMaterial color="#627985" roughness={.7}/></mesh>)}
    </group>)}
  </group>;
}
function PanelJoints() {
  return <group name="Flush wall panel joints">
    {[-4.5,-3,-1.5,0,1.5,3,4.5].flatMap(x=>[-3.944,3.944].map(z=><mesh key={`${x}/${z}`} position={[x,1.75,z]}>
      <boxGeometry args={[.009,2.9,.008]}/><meshStandardMaterial color="#bcc9cb" roughness={.8}/>
    </mesh>))}
    {[-2.5,-1, .5,2].flatMap(z=>[-5.944,5.944].map(x=><mesh key={`${x}/${z}`} position={[x,1.75,z]}>
      <boxGeometry args={[.008,2.9,.009]}/><meshStandardMaterial color="#bcc9cb" roughness={.8}/>
    </mesh>))}
  </group>;
}
export const TablettingArchitecture:React.FC=()=> <group name="Golden Tabletting Room">
  <CleanroomShell width={GOLDEN_ROOM.width} depth={GOLDEN_ROOM.length} height={GOLDEN_ROOM.height}
    roomName="TABLETTING" roomClass="RUANG KOMPRESI TABLET" showLights={false}
    covedCornerRadius={.14} wallCeilingCoveRadius={.10} wallWallCoveRadius={.10}
    covedCornerColor="#d9e3e4" showSolidEnvelope solidEnvelopeColor="#d7dfdd"
    doorOpenings={[{wall:'front',center:-3.5,width:1.25,padding:.08},
      {wall:'front',center:3.5,width:1.25,padding:.08},{wall:'back',center:-4.75,width:1.25,padding:.08}]}>
    <FloorFinish/><CeilingServices/><PanelJoints/>
    <ProductionDoor label="TABLETTING ROOM" subtitle="AUTHORIZED PERSONNEL ONLY" statusLabel="INTERLOCK"
      status="locked" position={[-3.5,1.05,FRONT+.02]} rotation={[0,Math.PI,0]}/>
    <ProductionDoor label="MATERIAL / EXIT" subtitle="CONTROLLED FLOW" statusLabel="READY"
      status="ready" position={[3.5,1.05,FRONT+.02]} rotation={[0,Math.PI,0]}/>
    <ProductionDoor label="TABLETTING ROOM" subtitle="AUTHORIZED PERSONNEL ONLY" statusLabel="INTERLOCK"
      status="locked" position={[-4.75,1.05,BACK-.02]} rotation={[0,0,0]}/>
    {/* Historical display fixtures are preserved; these values are not acceptance criteria. */}
    <CleanroomPressureMonitorSetV2 roomName="TABLETTING" pressurePa={15} targetMin={10} targetMax={25}
      position={[-2.45,1.5,FRONT+.02]} rotation={[0,Math.PI,0]} showHotspot={false}/>
    <Thermohygrometer position={[-2.45,1.05,FRONT+.02]} rotation={[0,Math.PI,0]}
      temperature={22.5} humidity={45} status="normal"/>
    <group position={[5.936,1.6,.45]} rotation={[0,-Math.PI/2,0]} name="Observation panel">
      <RoundedBox args={[1.35,.78,.05]} radius={.016} smoothness={2}><meshStandardMaterial color="#a4b7c0" roughness={.45} metalness={.4}/></RoundedBox>
      <mesh position={[0,0,.031]}><planeGeometry args={[1.19,.62]}/><meshStandardMaterial color="#93acb3" roughness={.18} metalness={.18}/></mesh>
    </group>
  </CleanroomShell>
</group>;
export default TablettingArchitecture;
