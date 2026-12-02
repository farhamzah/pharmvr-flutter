import {RoundedBox} from '@react-three/drei';
import PremiumTouchTarget from '../../components/navigation/PremiumTouchTarget';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import {mixingKinds,mixingStations,type MixingKind} from './galleryMixing';
import type {GalleryMachineControls} from './galleryEquipment';

function MiniMotor({x}:{x:number}){
 return <mesh position={[x,.40,0]}><boxGeometry args={[.14,.45,.23]}/><meshStandardMaterial color="#657d88" metalness={.44} roughness={.48}/></mesh>;
}
function MiniV(){
 return <>
  {[-1,1].map(side=><mesh key={side} position={[side*.21,.49,0]} rotation={[0,0,-side*.53]}>
   <cylinderGeometry args={[.139,.139,.58,15]}/><meshStandardMaterial color="#c5d4db" metalness={.68} roughness={.31}/>
  </mesh>)}
  <mesh position={[0,.203,0]}><cylinderGeometry args={[.14,.066,.145,15]}/><meshStandardMaterial color="#a5b9c3" metalness={.68} roughness={.37}/></mesh>
 </>;
}
function Miniature({kind}:{kind:MixingKind}){
 return <group>
  <MiniMotor x={kind==='drum'?-.40:-.49}/>
  {kind!=='drum'&&<MiniMotor x={.49}/>}
  <mesh position={[0,.42,0]} rotation={[0,0,Math.PI/2]}>
   <cylinderGeometry args={[.046,.046,kind==='drum'?.50:.94,12]}/><meshStandardMaterial color="#a7bac2" metalness={.70} roughness={.37}/>
  </mesh>
  {kind==='v-blender'?<MiniV/>:kind==='drum'?<group position={[0,.43,0]} rotation={[0,0,-.19]}>
   <mesh><cylinderGeometry args={[.247,.247,.59,21]}/><meshStandardMaterial color="#becbd2" metalness={.72} roughness={.31}/></mesh>
   {[-.22,.22].map(y=><mesh key={y} position={[0,y,0]}><cylinderGeometry args={[.257,.257,.045,21]}/><meshStandardMaterial color="#8299a3" metalness={.65} roughness={.40}/></mesh>)}
   <mesh position={[0,.315,0]}><cylinderGeometry args={[.256,.251,.04,21]}/><meshStandardMaterial color="#e5edf0" metalness={.57} roughness={.28}/></mesh>
  </group>:<group position={[0,.46,0]}>
   <RoundedBox args={[.58,.39,.51]} radius={.049} smoothness={2}>
    <meshStandardMaterial color="#cad8dd" metalness={.71} roughness={.31}/>
   </RoundedBox>
   <mesh position={[0,-.279,0]} rotation={[0,Math.PI/4,0]}><cylinderGeometry args={[.35,.083,.173,4]}/><meshStandardMaterial color="#aebfc7" metalness={.71} roughness={.38}/></mesh>
   <mesh position={[0,.21,0]}><cylinderGeometry args={[.103,.103,.032,16]}/><meshStandardMaterial color="#e4edf0" metalness={.71} roughness={.30}/></mesh>
  </group>}
 </group>;
}

export function GalleryMixingDisplay({active,onOperate}:{active:boolean;onOperate:GalleryMachineControls}){
 return <group name="LGTC.Mixing.Display" position={[0,.61,-.16]}>
  <RoundedBox args={[4.62,.11,1.13]} position={[0,-.058,.19]} radius={.036} smoothness={3} receiveShadow>
   <meshStandardMaterial color="#aebec7" metalness={.77} roughness={.38}/>
  </RoundedBox>
  {[-1.98,1.98].map(x=><mesh key={x} position={[x,-.30,.20]}><boxGeometry args={[.11,.51,.92]}/><meshStandardMaterial color="#8397a0" metalness={.66} roughness={.43}/></mesh>)}
  {mixingKinds.map((kind,index)=><group key={kind} position={[(index-1)*1.49,0,0]}>
   <PremiumTouchTarget id={'gallery-mixer-'+kind} label={'Coba '+mixingStations[kind].name} disabled={!active}
    onSelect={()=>onOperate('mixing',mixingStations[kind].select)}>
    <group name={'LGTC.Mixing.Mini.'+kind}>
     <RoundedBox args={[1.25,.035,.87]} position={[0,.024,.015]} radius={.015} smoothness={2}>
      <meshStandardMaterial color="#344f5a" metalness={.35} roughness={.52}/>
     </RoundedBox>
     <Miniature kind={kind}/>
     <CanvasSign text={mixingStations[kind].short} sub="COBA MESIN" width={1.25} height={.255} position={[0,.085,.574]} rotation={[-.14,0,0]} bg="#123d52"/>
    </group>
   </PremiumTouchTarget>
  </group>)}
 </group>;
}
