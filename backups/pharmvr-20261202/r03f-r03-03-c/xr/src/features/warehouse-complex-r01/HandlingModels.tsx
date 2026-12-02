import {memo,useEffect,useMemo,useRef} from 'react';
import {RoundedBox} from '@react-three/drei';
import {useFrame} from '@react-three/fiber';
import {WarehouseText as Text} from './WarehouseText';
import * as THREE from 'three';
import UnifiedInteractable from '../../components/navigation/UnifiedInteractable';
import {equipmentIds,equipmentTitles,bayNames,forkPoint,type Equipment,type EquipmentId,type HandlingState} from './handling';
import type {Lot,WmsState} from './wms';
import type {Room} from './layout';
import {warehouseSurface} from './warehouseSurfaces';

const font='/assets/fonts/Inter.woff';type V3=[number,number,number];
function Box({at,size,color='#344650',metal=.35,rough=.43}:{at:V3;size:V3;color?:string;metal?:number;rough?:number}){return <mesh position={at} castShadow receiveShadow><boxGeometry args={size}/><meshStandardMaterial color={color} metalness={metal} roughness={rough}/></mesh>;}
function Tube({a,b,r=.025,color='#5e737c'}:{a:V3;b:V3;r?:number;color?:string}){
 const {mid,q,length}=useMemo(()=>{const v=new THREE.Vector3(...a),to=new THREE.Vector3(...b),delta=to.clone().sub(v);return{mid:v.add(to).multiplyScalar(.5),q:new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),delta.clone().normalize()),length:delta.length()};},[...a,...b]);
 return <mesh position={mid} quaternion={q} castShadow><cylinderGeometry args={[r,r,length,8]}/><meshStandardMaterial color={color} metalness={.7} roughness={.3}/></mesh>;
}
function Wheel({at,r=.30,width=.19,travel}:{at:V3;r?:number;width?:number;travel:()=>number}){
 const spin=useRef<THREE.Group>(null);
 useFrame(()=>{if(spin.current)spin.current.rotation.x=travel()/r;});
 return <group position={at}>
 <group ref={spin} rotation={[0,0,Math.PI/2]}>
  <mesh castShadow><cylinderGeometry args={[r,r,width,24]}/><meshStandardMaterial color="#202b30" roughness={.85}/></mesh>
  {[-1,1].map(s=><group key={s} position={[0,s*(width/2+.003),0]}>
   <mesh><cylinderGeometry args={[r*.57,r*.57,.012,20]}/><meshStandardMaterial color="#9ba9ab" roughness={.28} metalness={.8}/></mesh>
   <mesh position={[0,s*.012,0]}><cylinderGeometry args={[r*.20,r*.20,.035,12]}/><meshStandardMaterial color="#4d606a" metalness={.65} roughness={.4}/></mesh>
   {Array.from({length:5},(_,i)=><mesh key={i} position={[Math.cos(i*1.256)*r*.37,s*.012,Math.sin(i*1.256)*r*.37]}><cylinderGeometry args={[.016,.016,.018,6]}/><meshStandardMaterial color="#d5dddd" metalness={.8} roughness={.3}/></mesh>)}
  </group>)}
 </group>
 </group>;}

const ForkliftChassis=memo(function ForkliftChassis(){return <group>
 <RoundedBox args={[1.16,.51,1.90]} radius={.10} smoothness={3} position={[0,.55,.12]} castShadow receiveShadow><meshStandardMaterial color="#dfa326" roughness={.34} metalness={.3}/></RoundedBox>
 <RoundedBox args={[1.14,.43,.66]} radius={.16} smoothness={3} position={[0,.84,.78]} castShadow><meshStandardMaterial color="#e6b13d" roughness={.31} metalness={.32}/></RoundedBox>
 <Box at={[0,.34,.09]} size={[1.22,.17,1.97]} color="#2a3940"/>
 <Box at={[0,.89,-.49]} size={[1.05,.60,.29]} color="#dca32a"/>
 <Box at={[0,.83,.08]} size={[.88,.08,.90]} color="#34434a"/>
 <RoundedBox position={[0,1.03,.19]} args={[.60,.16,.53]} radius={.06} smoothness={3}><meshStandardMaterial color="#25343b" roughness={.8}/></RoundedBox>
 <RoundedBox position={[0,1.30,.43]} args={[.60,.52,.13]} radius={.06} smoothness={3}><meshStandardMaterial color="#24323a" roughness={.8}/></RoundedBox>
 <Box at={[.25,1.10,.15]} size={[.035,.018,.45]} color="#dfac4b" metal={0}/>
 <Tube a={[0,.91,-.38]} b={[0,1.29,-.61]} r={.035} color="#30434c"/>
 <mesh position={[0,1.31,-.63]} rotation={[.55,0,0]}><torusGeometry args={[.20,.025,8,24]}/><meshStandardMaterial color="#1c2e38" roughness={.7}/></mesh>
 <Tube a={[-.18,1.31,-.63]} b={[.18,1.31,-.63]} r={.012}/>
 {[-.51,.51].map(x=><group key={x}>
  <Tube a={[x,.69,.73]} b={[x,2.06,.73]} r={.035} color="#263d49"/>
  <Tube a={[x,.76,-.61]} b={[x,2.06,-.61]} r={.035} color="#263d49"/>
  <Box at={[x,2.09,.06]} size={[.075,.095,1.49]} color="#263d49"/>
  <Box at={[x,.57,.61]} size={[.10,.12,.48]} color="#dfa326"/>
 </group>)}
 {[-.62,-.28,.06,.40,.74].map(z=><Box key={z} at={[0,2.08,z]} size={[1.12,.055,.045]} color="#344954"/>)}
 <Box at={[0,2.11,-.65]} size={[1.12,.10,.12]} color="#263d49"/>
 {[-.41,.41].map(x=><mesh key={x} position={[x,1.01,-.67]}><boxGeometry args={[.18,.11,.04]}/><meshBasicMaterial color="#fff4cd"/></mesh>)}
 <mesh position={[.37,2.20,.65]}><cylinderGeometry args={[.06,.07,.12,16]}/><meshStandardMaterial color="#ef9d27" emissive="#a56105" emissiveIntensity={.25} roughness={.24}/></mesh>
 <Box at={[0,.58,1.11]} size={[.74,.13,.025]} color="#253b48"/>
 {[-.40,.40].map(x=><Box key={x} at={[x,.65,1.12]} size={[.12,.075,.025]} color="#b74c3e" metal={.2}/>)}
 <Text font={font} position={[0,.88,1.125]} fontSize={.105} color="#173746">PHARMVR</Text>
 <Text font={font} position={[.596,.65,.13]} rotation={[0,Math.PI/2,0]} fontSize={.09} color="#18374b">FL-RM-01</Text>
 <Text font={font} position={[-.596,.65,.13]} rotation={[0,-Math.PI/2,0]} fontSize={.09} color="#18374b">FL-RM-01</Text>
 <Box at={[0,.46,-.96]} size={[1.15,.42,.19]} color="#354b56"/>
 {[-.43,.43].map(x=><group key={x}>
  <Box at={[x,1.39,-.97]} size={[.13,2.52,.15]} color="#334955"/>
  <Box at={[x*.83,1.37,-1.055]} size={[.055,2.36,.055]} color="#87999e" metal={.7}/>
 </group>)}
 <Box at={[0,2.62,-.97]} size={[.98,.12,.18]} color="#334955"/>
 <Tube a={[0,.52,-.98]} b={[0,2.30,-.98]} r={.046} color="#859b9f"/>
 {[-.27,.27].map(x=><Tube key={x} a={[x,.51,-1.08]} b={[x,2.42,-1.08]} r={.014} color="#1a303c"/>)}
 </group>;});
export function ForkliftModel({equipment:e,travel}:{equipment:Equipment;travel:()=>number}){return <group name="Electric forklift with mast hydraulics forks and operator compartment">
 <ForkliftChassis/>
 {[-.57,.57].map(x=><group key={x}><Wheel at={[x,.32,-.64]} travel={travel}/><Wheel at={[x,.27,.81]} r={.25} width={.17} travel={travel}/></group>)}
 <group position={[0,e.lift,-1.07]}>
  <Box at={[0,.42,0]} size={[1.05,.78,.12]} color="#354c56"/>
  {[-.43,-.22,0,.22,.43].map(x=><Box key={x} at={[x,.78,-.03]} size={[.026,.88,.04]} color="#344c57"/>)}
  <Box at={[0,1.22,-.03]} size={[1.05,.055,.05]} color="#344c57"/>
  {[-.32,.32].map(x=><group key={x}><Box at={[x,.25,-.10]} size={[.13,.55,.09]} color="#6e858e" metal={.75}/><Box at={[x,0,-.69]} size={[.13,.055,1.2]} color="#6e858e" metal={.75}/><mesh position={[x,-.015,-1.33]} rotation={[0,0,0]}><boxGeometry args={[.13,.025,.16]}/><meshStandardMaterial color="#9eafb3" metalness={.8} roughness={.3}/></mesh></group>)}
 </group>
 </group>;}

const HandPalletFrame=memo(function HandPalletFrame(){return <group>
 <RoundedBox position={[0,.23,0]} args={[.58,.29,.38]} radius={.06} smoothness={3} castShadow><meshStandardMaterial color="#dca530" metalness={.25} roughness={.38}/></RoundedBox>
 <Tube a={[0,.27,0]} b={[0,.64,.1]} r={.055} color="#91a3aa"/>
 <Tube a={[0,.64,.1]} b={[0,1.08,.44]} r={.025} color="#2c4350"/>
 <Tube a={[0,1.08,.44]} b={[-.21,1.23,.49]} r={.023} color="#263c48"/>
 <Tube a={[0,1.08,.44]} b={[.21,1.23,.49]} r={.023} color="#263c48"/>
 <Tube a={[-.21,1.23,.49]} b={[.21,1.23,.49]} r={.028} color="#1d3542"/>
 <Tube a={[-.21,1.23,.49]} b={[-.21,1.06,.45]} r={.023} color="#263c48"/>
 <Tube a={[.21,1.23,.49]} b={[.21,1.06,.45]} r={.023} color="#263c48"/>
 <Box at={[.06,.91,.33]} size={[.035,.12,.035]} color="#c0ccd0"/>
 <Text font={font} position={[0,.37,.201]} fontSize={.06} color="#173b4f">PHARMVR</Text>
 </group>;});
export function HandPalletModel({equipment:e,travel}:{equipment:Equipment;travel:()=>number}){return <group name="Manual hydraulic pallet truck with steering and tandem load rollers">
 <HandPalletFrame/>
 <group position={[.20,.18,.10]} rotation={[e.brake?-.25:.25,0,0]}><Box at={[0,0,0]} size={[.10,.025,.22]} color="#556c77"/><Box at={[0,0,.14]} size={[.13,.035,.09]} color="#7d3330"/></group>
 <Wheel at={[-.11,.10,.05]} r={.10} width={.065} travel={travel}/><Wheel at={[.11,.10,.05]} r={.10} width={.065} travel={travel}/>
 <group position={[0,e.lift,0]}>
  {[-.22,.22].map(x=><group key={x}>
   <RoundedBox position={[x,.018,-.91]} args={[.17,.065,1.48]} radius={.025} smoothness={2} castShadow><meshStandardMaterial color="#e6b13d" roughness={.38} metalness={.32}/></RoundedBox>
   <Tube a={[x,.02,-.18]} b={[x,-.01,-1.35]} r={.014} color="#4a5e67"/>
   {[-1.28,-1.43].map(z=><Wheel key={z} at={[x,.01-e.lift,z]} r={.04} width={.13} travel={travel}/>)}
  </group>)}
 </group>
 </group>;}

const code128=['212222','222122','222221','121223','121322','131222','122213','122312','132212','221213','221312','231212','112232','122132','122231','113222','123122','123221','223211','221132','221231','213212','223112','312131','311222','321122','321221','312212','322112','322211','212123','212321','232121','111323','131123','131321','112313','132113','132311','211313','231113','231311','112133','112331','132131','113123','113321','133121','313121','211331','231131','213113','213311','213131','311123','311321','331121','312113','312311','332111','314111','221411','431111','111224','111422','121124','121421','141122','141221','112214','112412','122114','122411','142112','142211','241211','221114','413111','241112','134111','111242','121142','121241','114212','124112','124211','411212','421112','421211','212141','214121','412121','111143','111341','131141','114113','114311','411113','411311','113141','114131','311141','411131','211412','211214','211232','2331112'];
export function barcodeModules(value:string):number[]{const data=[104,...Array.from(value,c=>c.charCodeAt(0)-32)];if(data.slice(1).some(x=>x<0||x>94))throw Error('CODE128_B_ASCII_REQUIRED');const checksum=data.reduce((s,v,i)=>s+v*(i||1),0)%103;return [...data,checksum,106].flatMap(i=>Array.from(code128[i],Number));}
function makeLabel(lot:Lot){
 const c=document.createElement('canvas');c.width=1024;c.height=768;const x=c.getContext('2d')!;
 const expired=lot.expiry<=new Date().toISOString().slice(0,10);
 const dark='#173343',statusColor=expired?'#a43e38':lot.status==='RELEASED'||lot.status==='FG_RELEASED'?'#087562':lot.status==='HOLD'||lot.status==='REJECTED'?'#a43e38':'#b68f2c';
 const text=(s:string,xx:number,y:number,size=28,bold=false,color=dark)=>{x.fillStyle=color;x.font=`${bold?700:500} ${size}px Arial`;x.fillText(s,xx,y);};
 x.fillStyle='#f7f7ee';x.fillRect(0,0,1024,768);x.fillStyle=dark;x.fillRect(0,0,1024,76);text('PHARMVR  /  LABEL LATIHAN SINTETIS',35,49,29,true,'#ffffff');
 x.fillStyle=statusColor;x.fillRect(26,102,972,89);text(expired?'KEDALUWARSA / '+lot.status:lot.status,50,161,expired?37:44,true,'#ffffff');
 text(lot.name,38,242,34,true);text('KODE BAHAN',38,301,23);text(lot.material,310,301,30,true);text('LOT / KONTROL',38,352,23);text(lot.id,310,352,34,true);
 text('BATCH LATIHAN',38,401,23);text(lot.batch,310,401,29);text('JUMLAH / SATUAN',38,450,23);text(lot.qty+' '+lot.unit,310,450,29,true);
 text('EXP / UJI ULANG',38,499,23);text(lot.expiry,310,499,29);text('LOKASI',38,548,23);text(lot.location+(lot.artwork?' / Artwork '+lot.artwork:''),310,548,29);
 const modules=barcodeModules(lot.barcode),unit=840/modules.reduce((n,v)=>n+v,0);let cursor=90;
 modules.forEach((n,i)=>{if(i%2===0){x.fillStyle='#101c24';x.fillRect(cursor,589,n*unit,93);}cursor+=n*unit;});
 text(lot.barcode,270,722,30,true);text('Status mutu mengikuti sumber berwenang; warna bukan izin.',40,756,21);
 const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;return texture;
}
export function LotLabel({lot,at=[0,0,0],rotation=0,width=1.1,onSelect}:{lot:Lot;at?:V3;rotation?:number;width?:number;onSelect?:()=>void}){
 const texture=useMemo(()=>makeLabel(lot),[lot]);useEffect(()=>()=>texture.dispose(),[texture]);
 const label=<group position={at} rotation={[0,rotation,0]} name={'Lot label '+lot.id}>
  <Box at={[0,0,0]} size={[width+.03,width*.75+.03,.025]} color="#879fa5"/>
  <mesh position={[0,0,.015]}><planeGeometry args={[width,width*.75]}/><meshBasicMaterial map={texture} toneMapped={false}/></mesh>
 </group>;
 return onSelect?<UnifiedInteractable id={'warehouse-label-'+lot.id} label={'Baca label '+lot.id} onSelect={onSelect}>{label}</UnifiedInteractable>:label;
}
export function TrainingPalletModel({lot,at,yaw=0,onSelect,quantity,location}:{lot:Lot;at:V3;yaw?:number;onSelect?:()=>void;quantity?:number;location?:string}){const physicalLot=useMemo(()=>({...lot,qty:quantity??lot.qty,location:location??lot.location}),[lot,quantity,location]);return <group position={at} rotation={[0,yaw,0]} name={'Training load '+lot.id}>
 {/* Open fork entries remain visible: separate top deck, stringers and runners. */}
 <Box at={[0,.16,0]} size={[1.2,.055,1.02]} color="#8f7658" rough={.78} metal={0}/>
 {[-.5,0,.5].map(x=><Box key={x} at={[x,.075,0]} size={[.14,.14,1.02]} color="#7a644c" rough={.8} metal={0}/>)}
 {[-.43,.43].map(z=><Box key={z} at={[0,.018,z]} size={[1.2,.035,.14]} color="#7a644c" rough={.8} metal={0}/>)}
 {lot.kind==='RM'?[0].map(x=>[0].map(z=><group key={x+':'+z} position={[x,.67,z]}>
  <mesh castShadow><cylinderGeometry args={[.24,.235,.92,24]}/><meshStandardMaterial color="#d4e1df" roughness={.35} metalness={.25}/></mesh>
  {[-.35,.35,.47].map(y=><mesh key={y} position={[0,y,0]}><cylinderGeometry args={[.246,.246,.025,24]}/><meshStandardMaterial color="#8ea4aa" roughness={.3} metalness={.65}/></mesh>)}
 </group>)):[0,1].map(y=>[-.29,.29].map(x=><group key={y+':'+x} position={[x,.43+y*.48,0]}>
  <mesh castShadow receiveShadow><boxGeometry args={[.56,.46,.86]}/><meshStandardMaterial color="#b99c76" roughness={.88} {...warehouseSurface('kraft')}/></mesh>
  <Box at={[0,.232,0]} size={[.09,.005,.86]} color="#c6b18d" metal={0}/><Box at={[0,0,.432]} size={[.09,.46,.004]} color="#c6b18d" metal={0}/>
 </group>))}
 <LotLabel lot={physicalLot} at={[0,.75,.53]} width={.78} onSelect={onSelect}/>
 </group>;}

type EquipmentProps={state:HandlingState;read:()=>HandlingState;wms:WmsState;onSelect:(id:EquipmentId)=>void};
const equipmentSigns:Record<EquipmentId,V3>={'FL-RM-01':[-6.8,0,-10.8],'HP-PM-01':[24.15,0,8.8],'HP-FG-01':[8.55,0,7.75]};
export function WarehouseEquipment({room,...props}:EquipmentProps&{room:Room}){return <group name="Operable warehouse handling equipment">
 {equipmentIds.filter(id=>props.state.equipment[id].room===room).map(id=><HandlingEquipment key={id} id={id} {...props}/>)}
 </group>;}

function HandlingEquipment({id,state,read,wms,onSelect}:EquipmentProps&{id:EquipmentId}){
  const e=state.equipment[id],p=state.pallets[id],lot=wms.lots.find(l=>l.id===p.lot)!,cargo=e.carrying?forkPoint(e):p;
  const vehicle=useRef<THREE.Group>(null),load=useRef<THREE.Group>(null);
  const travel=()=>read().equipment[id].travel;
  useFrame(()=>{
   const current=read(),moving=current.equipment[id];
   if(vehicle.current){
    vehicle.current.position.set(moving.x,0,moving.z);
    vehicle.current.rotation.y=moving.yaw;
   }
   if(load.current){
    const point=moving.carrying?forkPoint(moving):current.pallets[id];
    load.current.position.set(point.x,moving.carrying?moving.lift-.03:0,point.z);
    load.current.rotation.y=moving.carrying?moving.yaw:0;
   }
  });
  return <group>
   <UnifiedInteractable id={'warehouse-equipment-'+id} label={'Operasikan '+equipmentTitles[id]} onSelect={()=>onSelect(id)}>
    <group ref={vehicle} name={id} position={[e.x,0,e.z]} rotation={[0,e.yaw,0]}>{e.kind==='forklift'?<ForkliftModel equipment={e} travel={travel}/>:<HandPalletModel equipment={e} travel={travel}/>}</group>
   </UnifiedInteractable>
   {!e.handover&&<group ref={load} position={[cargo.x,e.carrying?e.lift-.03:0,cargo.z]} rotation={[0,e.carrying?e.yaw:0,0]}>
    <TrainingPalletModel lot={lot} at={[0,0,0]} quantity={id==='FL-RM-01'?25:id==='HP-PM-01'?50:10} location={e.carrying?'DALAM ANGKUT':e.delivered?p.location:lot.location} onSelect={()=>onSelect(id)}/>
   </group>}
   <group position={[p.destination.x,.012,p.destination.z]}>
    {[-.78,.78].map(x=><Box key={x} at={[x,0,0]} size={[.06,.012,1.65]} color={id==='FL-RM-01'?'#d8b346':'#299782'}/>)}
    {[-.8,.8].map(z=><Box key={z} at={[0,0,z]} size={[1.6,.012,.06]} color={id==='FL-RM-01'?'#d8b346':'#299782'}/>)}
    <Text font={font} rotation={[-Math.PI/2,0,0]} position={[0,.02,1.25]} fontSize={.17} color="#154354" maxWidth={3.0} textAlign="center">{bayNames[id]}</Text>
   </group>
   <group position={equipmentSigns[id]} rotation={[0,id==='HP-FG-01'?Math.PI:0,0]}>
    <Box at={[0,.86,0]} size={[.045,1.72,.045]} color="#5b7582"/>
    <RoundedBox args={[1.62,.58,.065]} position={[0,1.65,0]} radius={.04} smoothness={2}><meshStandardMaterial color="#123e59" roughness={.4}/></RoundedBox>
    <Text font={font} position={[0,1.80,.04]} fontSize={.13} color="white">{id}</Text>
    <Text font={font} position={[0,1.62,.04]} fontSize={.087} color="#bfe8e5">{e.kind==='forklift'?'FORKLIFT LISTRIK':'HAND PALLET / REM RODA'}</Text>
    <Text font={font} position={[0,1.47,.04]} fontSize={.06} color="#c1d2da">LATIHAN 1.000 kg · BRUTO {p.mass} kg</Text>
   </group>
  </group>;
}
