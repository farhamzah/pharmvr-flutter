import {ContactShadows} from '@react-three/drei';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import {AutomaticDoor,LightRing,PortalFrame} from './Architecture';
function Wall({at,size}:{at:[number,number,number];size:[number,number,number]}){return <mesh position={at}><boxGeometry args={size}/><meshStandardMaterial color="#dce5e7" roughness={.43} metalness={.13}/></mesh>;}
export default function LabWing({openings,sound}:{openings:{current:Record<string,number>};sound:()=>void}){
 return <group name="LGTC.Laboratory-Wing">
 <Wall at={[35.2,2.7,.5]} size={[.35,5.4,27.4]}/><Wall at={[24.5,2.7,-13.2]} size={[21.7,5.4,.35]}/><Wall at={[24.5,2.7,14.2]} size={[21.7,5.4,.35]}/>
 <Wall at={[13.85,2.7,-2.8]} size={[.3,5.4,21.0]}/><Wall at={[13.85,2.7,12.8]} size={[.3,5.4,2.6]}/><Wall at={[13.85,4.5,9.5]} size={[.3,1.9,3.6]}/>
 <Wall at={[12.4,2,7.45]} size={[3.2,4,.22]}/><Wall at={[12.4,2,11.55]} size={[3.2,4,.22]}/>
 <Wall at={[24.5,5.6,-9.5]} size={[21.7,.25,7]}/><LightRing at={[24.3,5.1,-9]} r={3}/><Wall at={[24.5,5.6,4]} size={[21.7,.25,20.6]}/>
 <LightRing at={[24.5,5.15,3.6]} r={4.1}/><LightRing at={[24.5,5.35,3.6]} r={5.4} color="#a4e6f1"/>
 <CanvasSign text="LABORATORY & PREMISES" sub="Kenali alat. Pahami batas pengukuran." width={7.2} height={.8} position={[24.4,3.9,-12.98]} bg="#0c435e"/>
 <CanvasSign text="GALERI ALAT LAB & FASILITAS" sub="HPLC • Disolusi • UV-Vis • Uji fisik • Pemantauan lingkungan" width={6.5} height={.6} position={[24.5,3.9,13.98]} rotation={[0,Math.PI,0]} bg="#144b61"/>
 {[19.3,29.4].map(x=><mesh key={x} position={[x,.005,4]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[.035,19]}/><meshBasicMaterial color="#1ab6c7" toneMapped={false}/></mesh>)}
 <pointLight position={[24,4.6,7]} intensity={38} distance={15} color="#e3f3ff"/>
 <ContactShadows position={[24.5,.004,4]} scale={22} far={6} opacity={.25} blur={2.7} resolution={512} frames={1} color="#375664"/>
 </group>;
}
