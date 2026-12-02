import type {ReactNode} from 'react';

/** Open carton with a visible interior for the shared production and inspection models. */
export function CartonInterior({color,children}:{color:string;children?:ReactNode}){
 return <group>
  <mesh position={[0,-.063,0]}><boxGeometry args={[.336,.014,.236]}/><meshStandardMaterial color={color} roughness={.81}/></mesh>
  {[-1,1].map(side=><mesh key={side} position={[side*.164,0,0]}>
   <boxGeometry args={[.013,.135,.236]}/><meshStandardMaterial color={color} roughness={.78}/>
  </mesh>)}
  <mesh position={[0,0,-.112]}><boxGeometry args={[.32,.135,.014]}/><meshStandardMaterial color={color} roughness={.80}/></mesh>
  <mesh position={[0,.077,-.166]} rotation={[.52,0,0]}>
   <boxGeometry args={[.33,.010,.115]}/><meshStandardMaterial color={color} roughness={.81}/>
  </mesh>
  <mesh position={[0,-.078,.158]} rotation={[-.15,0,0]}>
   <boxGeometry args={[.33,.01,.105]}/><meshStandardMaterial color={color} roughness={.81}/>
  </mesh>
  {children}
 </group>;
}

