import {RoundedBox} from '@react-three/drei';

export function SteelTable(){
 return <group>
 <RoundedBox args={[3.7,.15,1.7]} position={[0,1.03,0]} radius={.06} smoothness={4}><meshStandardMaterial color="#c6d3d7" metalness={.86} roughness={.29}/></RoundedBox>
 {[-1.62,1.62].map(x=>[-.62,.62].map(z=><mesh key={x+':'+z} position={[x,.5,z]}><cylinderGeometry args={[.045,.045,1,12]}/><meshStandardMaterial color="#c6d1d4" metalness={.85} roughness={.3}/></mesh>))}
 <mesh position={[0,.2,0]}><boxGeometry args={[3.3,.05,1.25]}/><meshStandardMaterial color="#9eb3be" metalness={.75} roughness={.4}/></mesh>
 </group>;
}
