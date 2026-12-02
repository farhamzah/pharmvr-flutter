import {RoundedBox} from '@react-three/drei';
import PremiumTouchTarget from '../../components/navigation/PremiumTouchTarget';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import {FORMULATION,type FormulationId} from './formulation';

export function FormulationDisplay({id,active,open}:{id:FormulationId;active:boolean;open:()=>void}){
 return <group position={[0,.80,-.20]} name={'LGTC.Formulation.Mini.'+id}>
  <RoundedBox args={[3.45,.10,1.48]} position={[0,-.105,.20]} radius={.04} smoothness={2}><meshStandardMaterial color="#aabfc8" metalness={.73} roughness={.37}/></RoundedBox>
  {[-1.43,1.43].map(x=><mesh key={x} position={[x,-.44,.20]}><boxGeometry args={[.11,.62,.97]}/><meshStandardMaterial color="#718d99" metalness={.58} roughness={.42}/></mesh>)}
  <PremiumTouchTarget id={'gallery-formulation-'+id} label={'Coba '+FORMULATION[id].title} disabled={!active} onSelect={open}>
   <group>
    <RoundedBox args={[1.9,.065,.85]} radius={.025} smoothness={2}><meshStandardMaterial color="#314f5d" metalness={.49} roughness={.48}/></RoundedBox>
    {id==='capsule'?<group position={[0,.482,0]}>
     <RoundedBox position={[-.10,-.25,0]} args={[1.18,.44,.62]} radius={.025} smoothness={2}><meshStandardMaterial color="#a9bac2" metalness={.73} roughness={.32}/></RoundedBox>
     <RoundedBox position={[-.10,.19,0]} args={[1.18,.43,.63]} radius={.025} smoothness={2}><meshPhysicalMaterial color="#87b6c7" metalness={.10} roughness={.27} opacity={.35} transparent depthWrite={false}/></RoundedBox>
     <mesh position={[-.16,.06,.11]}><cylinderGeometry args={[.29,.30,.09,21]}/><meshStandardMaterial color="#cedbe1" metalness={.75} roughness={.36}/></mesh>
     {[-.41,.18].map(x=><mesh key={x} position={[x,.52,-.075]}><cylinderGeometry args={[.116,.046,.21,15]}/><meshStandardMaterial color="#c1d2d9" metalness={.74} roughness={.36}/></mesh>)}
     <RoundedBox args={[.23,.19,.044]} position={[.57,.13,.31]} radius={.015} smoothness={2}><meshStandardMaterial color="#16516a" roughness={.45}/></RoundedBox>
    </group>:<group position={[0,.27,0]}>
     <mesh position={[-.19,.25,0]}><cylinderGeometry args={[.33,.33,.64,22]}/><meshStandardMaterial color="#bbcbd1" metalness={.76} roughness={.31}/></mesh>
     <mesh position={[-.19,.59,0]}><cylinderGeometry args={[.27,.34,.078,22]}/><meshStandardMaterial color="#d0e0e4" metalness={.64} roughness={.28}/></mesh>
     <mesh position={[-.19,.725,0]}><cylinderGeometry args={[.076,.076,.20,13]}/><meshStandardMaterial color={id==='vacuum'?'#445e83':'#367184'} metalness={.54} roughness={.39}/></mesh>
     {id==='vacuum'?<RoundedBox position={[.47,.065,.08]} args={[.39,.24,.32]} radius={.03} smoothness={2}>
      <meshStandardMaterial color="#405f7a" metalness={.66} roughness={.40}/>
     </RoundedBox>:<mesh position={[.44,.146,.026]}><cylinderGeometry args={[.15,.15,.42,18]}/><meshStandardMaterial color="#a0b8c2" metalness={.70} roughness={.38}/></mesh>}
     <mesh position={[.14,-.008,.12]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.039,.039,.36,14]}/><meshStandardMaterial color="#6b8c9b" metalness={.60} roughness={.47}/></mesh>
     <RoundedBox args={[.23,.19,.044]} position={[.61,.32,.38]} radius={.015} smoothness={2}><meshStandardMaterial color="#16516a" roughness={.45}/></RoundedBox>
    </group>}
    <CanvasSign text="COBA MESIN" sub={FORMULATION[id].machine} width={1.63} height={.29} position={[0,.119,.487]} rotation={[-.15,0,0]} bg="#10475c"/>
   </group>
  </PremiumTouchTarget>
 </group>;
}
