import {RoundedBox} from '@react-three/drei';
import type * as THREE from 'three';
import {Blocks,CanvasSign,type Block} from '../AtriumPrimitives';
import {AtriumFinish} from './AtriumFinish';
import {AtriumArrivalWall} from './AtriumPortals';
import {AtriumPlant} from './AtriumPlant';
import {DosageForm} from '../../../features/learning-gallery-r01/DosageForms';
import {entryDoors} from './arrivalLayout';
const enclosure:Block[]=[
  {p:[-7.79,1.5,-5.22],s:[2.42,3,.29]},
  {p:[-2.51,1.5,-5.22],s:[1.86,3,.29]},
  {p:[2.51,1.5,-5.22],s:[1.86,3,.29]},
  {p:[7.79,1.5,-5.22],s:[2.42,3,.29]},
  {p:[0,4.42,-5.22],s:[18,2.9,.29]},
  {p:[-7.65,2.25,-8.85],s:[.2,4.5,7.5]},{p:[-2.35,2.25,-8.85],s:[.2,4.5,7.5]},
  {p:[-7.045,2.25,-12.5],s:[1.41,4.5,.22]},{p:[-2.955,2.25,-12.5],s:[1.41,4.5,.22]},
  {p:[-5,3.8,-12.5],s:[2.68,1.4,.22]},{p:[-5,4.52,-8.8],s:[5.5,.16,7.5]},
];
function TabletArtifact({position,size}:{position:[number,number,number];size:number}){
  return <group name="Dosage specimen TABLET" userData={{dosageForm:'TABLET',visualOnly:true}} position={position} scale={size}>
    <mesh><cylinderGeometry args={[.225,.225,.071,48]}/><meshPhysicalMaterial color="#f4f0df" roughness={.43} clearcoat={.13}/></mesh>
    <mesh position={[0,.036,0]}><boxGeometry args={[.28,.003,.019]}/><meshStandardMaterial color="#a3a498" roughness={.61}/></mesh>
  </group>;
}
export function ArrivalRoomShell({logo,environment=true}:{logo:THREE.Texture;environment?:boolean}){
 return <group name="Arrival.RoomShell"><Blocks items={enclosure} color="#d8d2c7" roughness={.54}/><AtriumFinish logo={logo} environment={environment}/><AtriumArrivalWall/></group>;
}
export function LearningVestibule({logo}:{logo:THREE.Texture}){
 return <group name="LearningVestibule.Shared3D">
    <mesh position={[-5,-.11,-8.8]}><boxGeometry args={[5.5,.22,7.8]}/><meshPhysicalMaterial color="#738e96" metalness={.22} roughness={.37} clearcoat={.36}/></mesh>
    {[-7.52,-10.25].map(z=><mesh key={z} position={[-5,4.37,z]}><boxGeometry args={[4.05,.07,.14]}/><meshBasicMaterial color="#fff0d9" toneMapped={false}/></mesh>)}
    <CanvasSign text="KEMBALI KE LOBBY PREMIUM" width={2.65} height={.27} position={[-5,2.77,-5.34]}
      rotation={[0,Math.PI,0]} bg="#39515c"/>
    <CanvasSign text="GALERI MESIN PRODUKSI" sub="Learning Gallery · amati proses dan mesin" width={4.2} height={.59}
      position={[-5,3.54,entryDoors.trainingEntry.z + .16]} bg="#224963"/>
    <RoundedBox name="LearningVestibule.SpecimenDesk" args={[.96,1.04,3.67]} position={[-6.61,.52,-9.37]} radius={.14} smoothness={4}>
      <meshPhysicalMaterial color="#3c6479" metalness={.34} roughness={.36} clearcoat={.35}/>
    </RoundedBox>
    {[0,1,2].map(i=><group key={i} position={[-6.61,1.1,-8.24-i*1.12]}>
      <mesh position={[0,.017,0]}><cylinderGeometry args={[.32,.34,.09,40]}/><meshStandardMaterial color="#90a6ae" metalness={.6} roughness={.35}/></mesh>
      {i>0?<DosageForm kind={i===1?'capsule':'syrup'} logo={logo}/>:<TabletArtifact position={[0,.116,0]} size={1+i*.12}/>}
      {<CanvasSign text={['TABLET','KAPSUL','SIRUP'][i]} width={.64} height={.17} position={[.365,.13,0]} rotation={[0,Math.PI/2,0]} bg="#224963"/>}
    </group>)}
    <CanvasSign text="Pertanyaan observasi" sub="Apa perbedaan bentuk tablet, kapsul, dan sirup?" width={3.2} height={.53}
      position={[-7.53,2.15,-9.35]} rotation={[0,Math.PI/2,0]} bg="#3c6071"/>
    <AtriumPlant at={[-6.64,1.042,-10.98]} scale={.73} turn={.7}/>
 </group>;
}
