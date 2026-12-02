import {useState} from 'react';
import {Text} from '@react-three/drei';
import {InteractiveObject} from '../common/interaction/InteractiveObject';
import {cartonerFocus,packingViews,type PackingView} from './packingFocus';

export function CartonerInspection({position=[2.75,2.30,1.03],enabled=true}:{
 position?:[number,number,number];enabled?:boolean;
}){
 const [view,setView]=useState<PackingView>('overview');
 const area=cartonerFocus[view];
 return <group name="Packing.Secondary.RoomFocus">
  <group position={position}>
   {packingViews.map((key,index)=><group key={key} position={[(index-1.5)*.73,0,0]}>
    <InteractiveObject enabled={enabled} onSelect={()=>setView(key)}>
     <mesh><boxGeometry args={[.69,.157,.036]}/><meshStandardMaterial color={view===key?'#247b89':'#305365'} roughness={.58}/></mesh>
     <Text color="#ffffff" fontSize={.045} position={[0,0,.020]}>{cartonerFocus[key].label}</Text>
    </InteractiveObject>
   </group>)}
  </group>
  {view!=='overview'&&<group name={'Packing.Secondary.Inspection.'+view} position={[area.center,1.018,.76]}>
   <mesh><boxGeometry args={[area.width-.24,.033,.029]}/><meshBasicMaterial color="#71dbea" toneMapped={false}/></mesh>
   <Text position={[0,.178,.025]} color="#dbf6fc" fontSize={.096} fontWeight="bold">{area.label}</Text>
  </group>}
 </group>;
}

