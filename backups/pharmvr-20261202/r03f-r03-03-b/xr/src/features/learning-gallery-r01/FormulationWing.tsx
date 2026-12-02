import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import {Floor,LightRing} from './Architecture';

function Wall({at,size}:{at:[number,number,number];size:[number,number,number]}){
 return <mesh position={at}><boxGeometry args={size}/><meshStandardMaterial color="#e0e7e9" roughness={.44} metalness={.13}/></mesh>;
}

export function FormulationWing(){
 return <group name="LGTC.Formulation.Wing">
  <group position={[0,.006,0]}><Floor x={-19.55} z={-.11} width={17.51} depth={26.35} reflective={false}/></group>
  <Wall at={[-28.22,2.65,-.07]} size={[.35,5.30,26.55]}/>
  <Wall at={[-21.02,2.65,-13.25]} size={[14.6,5.30,.34]}/>
  <Wall at={[-21.02,2.65,13.11]} size={[14.6,5.30,.34]}/>
  <Wall at={[-13.85,2.65,-2.77]} size={[.29,5.30,20.78]}/>
  <Wall at={[-13.85,2.65,12.15]} size={[.29,5.30,1.88]}/>
  <Wall at={[-13.85,4.44,9.5]} size={[.29,1.72,3.6]}/>
  <Wall at={[-12.48,2.12,7.56]} size={[3.06,4.24,.24]}/>
  <Wall at={[-12.48,2.12,11.44]} size={[3.06,4.24,.24]}/>
  <Wall at={[-12.48,4.29,9.50]} size={[3.06,.18,4.08]}/>
  <Wall at={[-21.01,5.36,-.03]} size={[14.61,.18,26.6]}/>
  <LightRing at={[-19.7,5.21,6.9]} r={2.35}/>
  <LightRing at={[-19.7,5.21,-6.7]} r={2.35}/>
  <pointLight position={[-18,4.55,4]} distance={13} decay={2} intensity={33} color="#e5f8ff"/>
  <pointLight position={[-19,4.50,-7]} distance={12} decay={2} intensity={33} color="#e5f8ff"/>
  <CanvasSign text="GALERI FORMULASI" sub="Teknologi sediaan farmasi" width={5.15} height={.72} position={[-20.2,3.65,12.90]} rotation={[0,Math.PI,0]} bg="#104358"/>
  <CanvasSign text="KEMBALI KE GALERI UTAMA" width={3.28} height={.27} position={[-14.12,2.64,9.5]} rotation={[0,-Math.PI/2,0]} bg="#215e6d"/>
  <mesh position={[-19.55,.004,-.2]} rotation={[-Math.PI/2,0,0]}>
   <planeGeometry args={[.050,20]}/><meshBasicMaterial color="#25a6b3" toneMapped={false}/>
  </mesh>
 </group>;
}
