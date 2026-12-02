import {type ReactNode} from 'react';
import {RoundedBox} from '@react-three/drei';
import {WarehouseText as Text} from './WarehouseText';
import UnifiedInteractable from '../../components/navigation/UnifiedInteractable';
import {CubeMark,HubDashboard,MapConsole,PortalStock,Trim} from './WarehouseVisuals';
import {warehouseSurface} from './warehouseSurfaces';
import type {WmsState} from './wms';

const navy='#082b45',font='/assets/fonts/Inter.woff';
type V3=[number,number,number];
function Box({at,size,color,metal=.08,rough=.52}:{at:V3;size:V3;color:string;metal?:number;rough?:number}){
 return <mesh position={at} castShadow receiveShadow><boxGeometry args={size}/><meshStandardMaterial color={color} metalness={metal} roughness={rough}/></mesh>;
}
function Downlight({at}:{at:V3}){return <group position={at}>
 <mesh rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.14,.14,.025,20]}/><meshStandardMaterial color="#c7d3d5" roughness={.3} metalness={.6}/></mesh>
 <mesh position={[0,-.02,0]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[.10,20]}/><meshBasicMaterial color="#ffefcb" toneMapped={false}/></mesh>
 </group>;}

/** Visual replacement only. The accepted layout still owns all obstacles and portal positions. */
export function WarehouseOperationsHub({state,openWms,children}:{state:WmsState;openWms:()=>void;children?:ReactNode}){
 return <group name="WarehouseOperationsHub">
  <mesh position={[0,-.10,0]} receiveShadow><boxGeometry args={[18,.2,16]}/><meshStandardMaterial color="#c5d1d1" roughness={.33} metalness={.17} {...warehouseSurface('epoxy',9,8)} bumpScale={.002}/></mesh>
  {/* Inlaid floor joints and a stone perimeter remain flat, walkable surfaces. */}
  {[-7.2,-3.6,0,3.6,7.2].map(x=><Box key={'floor-x'+x} at={[x,.001,0]} size={[.009,.002,15.7]} color="#a0b4ba" rough={.45}/>)}
  {[-5.4,-1.8,1.8,5.4].map(z=><Box key={'floor-z'+z} at={[0,.001,z]} size={[17.7,.002,.009]} color="#a0b4ba" rough={.45}/>)}
  <Box at={[0,4.67,0]} size={[18,.16,16]} color="#f0f1ec"/>
  {[-9,9].map(x=><group key={x}>
   <Box at={[x,2.3,0]} size={[.20,4.6,16]} color="#d5dfdf" rough={.48}/>
   <Box at={[x<0?-8.87:8.87,.14,0]} size={[.06,.28,15.7]} color="#a2b2b7" metal={.55}/>
   <Box at={[x<0?-8.86:8.86,4.10,0]} size={[.05,.30,15.7]} color="#e7e8de"/>
   {[-4,-1,2,5].map(z=><Box key={z} at={[x<0?-8.88:8.88,2.25,z]} size={[.035,4.1,.025]} color="#b0bfc2" metal={.5}/>)}
  </group>)}
  {[[-8.1,1.8],[-3.7,.35],[0,7.3],[3.7,.35],[8.1,1.8]].map(([x,w])=><Box key={'back'+x} at={[x,2.3,-6.42]} size={[w,4.6,.22]} color={x===0?navy:'#e0e6e3'} rough={x===0?.35:.55}/>)}
  {[-5.3,5.3].map(x=><Box key={'rear'+x} at={[x,2.3,6.42]} size={[7.3,4.6,.22]} color="#e2e7e3"/>)}
  {[-7.55,-3.55,3.55,7.55].map(x=><group key={'pillar'+x}>
   <Box at={[x,2.26,-6.22]} size={[.20,4.52,.16]} color="#aebdc2" metal={.65} rough={.24}/>
   <Trim at={[x+(x<0?.12:-.12),2.6,-6.1]} size={[.022,3.5,.025]} color="#9edbe2"/>
  </group>)}
  {/* Warm slatted side soffits frame a restrained navy inset, following reference 01. */}
  {[-6.65,6.65].map(x=><group key={'soffit'+x}>
   <Box at={[x,4.43,0]} size={[3.6,.19,12.7]} color="#b8a17e" rough={.78}/>
   {Array.from({length:11},(_,i)=><Box key={i} at={[x-1.53+i*.30,4.30,0]} size={[.115,.18,12.5]} color={i%3?'#8f7657':'#b29b7c'} rough={.72}/>)}
   <Trim at={[x+(x<0?1.8:-1.8),4.25,0]} size={[.055,.025,12.5]} color="#ffdfac"/>
  </group>)}
  <Box at={[0,4.43,0]} size={[8.9,.14,11.7]} color="#d9e3e1" rough={.38}/>
  <Box at={[0,4.34,-.2]} size={[7.1,.10,9.65]} color={navy} metal={.3} rough={.29}/>
  {[-3.59,3.59].map(x=><Trim key={'inset-x'+x} at={[x,4.27,-.2]} size={[.055,.04,9.8]} color="#57d2dc"/>)}
  {[-5.12,4.72].map(z=><Trim key={'inset-z'+z} at={[0,4.27,z]} size={[7.20,.04,.055]} color="#57d2dc"/>)}
  {[-4.2,4.2].map(x=>[-4,-.5,3].map(z=><Downlight key={x+':'+z} at={[x,4.29,z]}/>))}
  <Box at={[0,4.32,-5.82]} size={[16.7,.18,.65]} color="#e0e6e0" rough={.38}/>
  <Trim at={[0,4.22,-5.72]} size={[15.5,.025,.055]} color="#ffe9c0"/>
  <CubeMark at={[-1.03,4.0,-6.15]} scale={.26}/>
  <Text font={font} position={[.28,4.0,-6.12]} fontSize={.30} color="#f1fbff">PharmVR</Text>
  <Text font={font} position={[0,3.78,-6.09]} fontSize={.255} color="#edfaff" maxWidth={6.9}>WAREHOUSE OPERATIONS HUB</Text>
  <HubDashboard state={state}/>
  {/* Reception counter occupies the exact existing obstacle footprint. */}
  <RoundedBox position={[0,.57,-4.6]} args={[5,1.1,1.18]} radius={.08} smoothness={3} castShadow receiveShadow><meshStandardMaterial color="#e6ebe6" metalness={.18} roughness={.3}/></RoundedBox>
  <RoundedBox position={[0,.64,-3.99]} args={[4.32,.72,.04]} radius={.03} smoothness={2}><meshStandardMaterial color={navy} metalness={.23} roughness={.3}/></RoundedBox>
  <Trim at={[0,.235,-3.95]} size={[4.35,.022,.023]} color="#62ced0"/>
  <Text font={font} position={[.12,.68,-3.95]} fontSize={.17} color="#e2f5f8">PharmVR  /  MATERIAL OPERATIONS</Text>
  <Box at={[-.18,1.14,-4.54]} size={[.85,.035,.56]} color="#839da7" metal={.7} rough={.3}/>
  <group position={[-.18,1.40,-4.77]} rotation={[-.1,0,0]}>
   <RoundedBox args={[.83,.49,.045]} radius={.025} smoothness={2}><meshStandardMaterial color="#1f3946" metalness={.4} roughness={.28}/></RoundedBox>
   <Text font={font} position={[0,.025,.03]} fontSize={.10} color="#86e5e2">PharmVR</Text>
  </group>
  {[0,1,2,3,4].map(i=><group key={'binder'+i} position={[1.47+i*.12,1.37,-4.69]}>
   <Box at={[0,0,0]} size={[.10,.44,.27]} color={i%2?'#1d4967':'#edf0e5'}/>
   <Box at={[0,.05,.14]} size={[.06,.13,.007]} color={i%2?'#e6ece4':'#48738c'}/>
  </group>)}
  <UnifiedInteractable id="warehouse-wms-map" label="Buka peta dan WMS" onSelect={openWms}><MapConsole onSelect={openWms}/></UnifiedInteractable>
  {[-5.5,5.5].map(x=><group key={'route'+x}>
   {[-.38,.38].map(dx=><Trim key={dx} at={[x+dx,.008,-.3]} size={[.045,.012,10.8]} color="#dec45c"/>)}
   {[-2.7,-.5,1.7].map(z=><group key={z} position={[x,.016,z]}>
    {[-1,1].map(side=><mesh key={side} rotation={[0,side*.6,0]} position={[side*.12,0,.03]}><boxGeometry args={[.05,.008,.35]}/><meshBasicMaterial color="#e3c65c"/></mesh>)}
   </group>)}
   <group position={[x,.025,3.1]} rotation={[-Math.PI/2,0,0]}>
    <RoundedBox args={[1.85,.67,.012]} radius={.07} smoothness={2}><meshStandardMaterial color={navy} roughness={.45}/></RoundedBox>
    <Text font={font} position={[0,0,.015]} fontSize={.21} color="#ecf5f4">{x<0?'RM & PM':'FG'}</Text>
   </group>
  </group>)}
  <group position={[-5.5,0,-6.55]}><PortalStock/></group>
  <group position={[5.5,0,-6.55]}><PortalStock fg/></group>
  <group position={[3.25,0,-3.6]}>
   <mesh position={[0,.065,0]}><cylinderGeometry args={[.57,.62,.13,32]}/><meshStandardMaterial color="#79949d" roughness={.28} metalness={.6}/></mesh>
   <mesh position={[0,.14,0]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[.50,.54,32]}/><meshBasicMaterial color="#54d7d9" toneMapped={false}/></mesh>
   <RoundedBox position={[0,.4,.48]} args={[1.1,.45,.07]} radius={.04} smoothness={2}><meshStandardMaterial color={navy} roughness={.35}/></RoundedBox>
   <Text font={font} position={[0,.46,.522]} fontSize={.16} color="#83e7e3">Vira</Text>
   <Text font={font} position={[0,.30,.522]} fontSize={.065} color="#c8e5e9">Asisten pembelajaran</Text>
  </group>
  {children}
 </group>;
}
