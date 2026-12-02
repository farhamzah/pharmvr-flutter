import {useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import {RoundedBox} from '@react-three/drei';
import * as THREE from 'three';
import UnifiedInteractable from '../../components/navigation/UnifiedInteractable';
import {Blocks,CanvasSign} from '../../components/lobby/AtriumPrimitives';
import {rdDoorHeight as height,rdDoorWidth as width} from './rdConnection';

/** The same actual 3D door is used on both sides of this one connector. */
export default function ConnectionDoor({id,phase,canActivate,onActivate,authorized=true}:{id:string;phase:()=>number;canActivate:()=>boolean;onActivate:()=>void;authorized?:boolean}){
 const left=useRef<THREE.Group>(null),right=useRef<THREE.Group>(null),hit=useRef<THREE.Mesh>(null);
 useFrame(()=>{const p=phase(),offset=width/4+p*(width/2+.04);if(left.current)left.current.position.x=-offset;if(right.current)right.current.position.x=offset;if(hit.current)hit.current.raycast=p<.94?THREE.Mesh.prototype.raycast:()=>{};});
 const metal=<meshStandardMaterial color="#b6bec1" metalness={.82} roughness={.25}/>;
 return <group name={'RD-Connection-Door:'+id} userData={{rdConnectorDoor:true}}>
  <Blocks items={[{p:[-width/2-.055,1.25,0],s:[.14,2.5,.23]},{p:[width/2+.055,1.25,0],s:[.14,2.5,.23]},{p:[0,2.48,0],s:[width+.25,.18,.25]},{p:[0,.018,0],s:[width,.036,.26]}]} color="#b6bec1" metalness={.82} roughness={.25}/>
  <RoundedBox args={[width+.30,.46,.44]} radius={.06} position={[0,2.77,0]}><meshStandardMaterial color="#17394f" metalness={.45} roughness={.3}/></RoundedBox>
  {[-1,1].map(side=><group key={side} rotation={[0,side<0?Math.PI:0,0]}>
   <CanvasSign text={side<0?'FACTORY LOBBY':'RESEARCH & DEVELOPMENT'} sub={side<0?'PINTU 09 · JALUR KEMBALI':'PINTU 09 · REVIEW OWNER'} width={width+.22} height={.38} position={[0,2.77,.225]} bg="#143a54"/>
   <RoundedBox args={[.28,.075,.085]} radius={.025} position={[0,2.44,.16]}><meshStandardMaterial color="#263c4a" metalness={.5} roughness={.35}/></RoundedBox>
   <mesh position={[0,2.44,.207]}><planeGeometry args={[.09,.016]}/><meshBasicMaterial color={authorized?'#87dbce':'#e8c18a'} toneMapped={false}/></mesh>
  </group>)}
  <UnifiedInteractable id={id} label="Pintu penghubung R&D / Factory" onSelect={()=>{if(canActivate())onActivate();}}>
   <mesh ref={hit} position={[0,height/2+.038,0]}><planeGeometry args={[width,height]}/><meshBasicMaterial transparent opacity={0} depthWrite={false} side={THREE.DoubleSide}/></mesh>
   {[-1,1].map(side=><group key={side} name={side<0?'RD-Connection-LeafLeft':'RD-Connection-LeafRight'} ref={side<0?left:right} position={[side*width/4,0,0]}>
    <Blocks items={[{p:[-width/4+.032,1.21,0],s:[.064,height,.094]},{p:[width/4-.032,1.21,0],s:[.064,height,.094]},{p:[0,.45,0],s:[width/2,.9,.094]},{p:[0,2.12,0],s:[width/2,.56,.094]},{p:[0,.965,0],s:[width/2,.05,.094]}]} color="#b5bec1" metalness={.78} roughness={.29}/>
    <mesh position={[0,1.47,0]}><boxGeometry args={[width/2-.128,.96,.033]}/><meshPhysicalMaterial color="#c0dce2" metalness={.08} roughness={.12} transparent opacity={.20} depthWrite={false} side={THREE.DoubleSide} clearcoat={.8}/></mesh>
    {[-1,1].map(face=><group key={face} position={[0,0,face*.075]}>
     <RoundedBox args={[.068,.39,.065]} radius={.025} position={[-side*.32,1.17,0]}>{metal}</RoundedBox>
     <mesh position={[0,.23,0]}><boxGeometry args={[width/2-.08,.24,.012]}/><meshStandardMaterial color="#99a6ae" metalness={.8} roughness={.28}/></mesh>
    </group>)}
   </group>)}
   {[-1,1].map(face=><group key={face} rotation={[0,face<0?Math.PI:0,0]}>
    <RoundedBox args={[.15,.25,.09]} position={[width/2+.23,1.18,.1]} radius={.025}><meshStandardMaterial color="#234658" metalness={.5} roughness={.32}/></RoundedBox>
    <CanvasSign text="E" width={.08} height={.08} position={[width/2+.23,1.18,.15]} bg="#234658"/>
   </group>)}
  </UnifiedInteractable>
 </group>;
}
