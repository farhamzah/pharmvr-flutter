import {HostBoundary,useHostAssets} from '../host/HostInteraction.js';
import {Suspense,useEffect,useMemo,useRef,type MutableRefObject} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import {Environment,Lightformer,MeshReflectorMaterial,useGLTF} from '@react-three/drei';
import {useXR} from '@react-three/xr';
import * as THREE from 'three';
import {HostedMotion,type RoomProps} from '../purchasing-vendor/PPICRoom.js';
import {PPIC_FRAME} from '../purchasing-vendor/roomMovement.js';
import {useStation} from '../purchasing-vendor/stationModel.js';
import {WorldLabel,WorldButton,Box} from '../purchasing-vendor/WorldUI.js';
import {Solid,Plate,ScreenFrame,Plant,Chair} from '../purchasing-vendor/PremiumPrimitives.js';
import {PharmVRLogo} from '../purchasing-vendor/PremiumBrand.js';
import {usePurchasing,type Zone} from './PurchasingState.js';
import {projectPPIC} from './procurement.js';
import {planningImpact} from '../purchasing-vendor/domain.js';

function Architecture({door,assetsBase,doorNumber}:{door:MutableRefObject<number>;assetsBase:string;doorNumber:string}){
 const leaves=useRef<THREE.Group>(null),{gl,size}=useThree(),{isPresenting}=useXR(),frames=useRef(0);
 const compact=size.width<=900||matchMedia('(pointer:coarse)').matches;
 useFrame(()=>{if(leaves.current)leaves.current.children.forEach((v,i)=>v.position.x=(i===0?-1:1)*(.56+door.current*1.17));});
 return <group name="Purchasing-Office-Architecture">
  <directionalLight position={[-3,6,4]} color="#fff1de" intensity={1.6} castShadow shadow-mapSize={[1024,1024]} shadow-camera-left={-9} shadow-camera-right={9} shadow-camera-top={8} shadow-camera-bottom={-8} shadow-bias={-.00015} shadow-normalBias={.03}/>
  <pointLight position={[0,3.3,-.3]} intensity={18} distance={13} color="#e3f4ff" decay={2}/>
  <Box at={[0,-.14,0]} size={[11.1,.28,11.3]} color="#b4c0c3"/>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,.007,0]} receiveShadow><planeGeometry args={[10.9,11.1]}/>{!compact&&!isPresenting?<MeshReflectorMaterial resolution={128} blur={[80,30]} mixBlur={.8} mixStrength={.9} mirror={.24} color="#a7b7c1" roughness={.26} metalness={.23}/>:<meshStandardMaterial color="#a7b7c1" roughness={.3} metalness={.3}/>}</mesh>
  {[-4.6,-2.3,0,2.3,4.6].map(x=><Box key={x} at={[x,.01,0]} size={[.009,.003,11.1]} color="#d1d9d6"/>)}
  {[-4.3,-1.8,.7,3.2].map(z=><Box key={z} at={[0,.01,z]} size={[10.9,.003,.009]} color="#d1d9d6"/>)}
  <Box at={[0,3.96,0]} size={[11.1,.18,11.5]} color="#ede9df" roughness={.65}/>
  {Array.from({length:15},(_,i)=><Solid key={i} at={[-3.5+i*.5,3.83,-.6]} size={[.12,.13,8.2]} color={i%2?'#665649':'#7b6958'} roughness={.65} radius={.01}/>)}
  {[-1,1].flatMap(x=>[-1,1].map(z=><Solid key={x+':'+z} at={[x*2.15,3.74,z*.9-.5]} size={[.018,.4,.018]} color="#8298a7" metalness={.85}/>))}
  {[-1,1].map(side=><group key={side}>
   <Solid at={[side*5.13,3.72,0]} size={[.8,.26,11.2]} color="#f0eee5" radius={.09}/>
   <Box at={[side*4.7,3.78,0]} size={[.035,.04,10.7]} color="#ffebc8"/>
   <Box at={[side*5.5,1.9,0]} size={[.15,3.8,11.15]} color={side===1?'#e4e4dc':'#c4d6dd'} roughness={.42}/>
   <Solid at={[side*5.35,.28,0]} size={[.08,.45,11]} color="#798d9b" metalness={.78}/>
   <Box at={[side*5.3,.09,0]} size={[.018,.035,10.9]} color="#f7deaf"/>
   {[-4,-1.5,1,3.5].map(z=><group key={z} position={[side*5.08,3.57,z]} rotation={[Math.PI/2,0,0]}><mesh><ringGeometry args={[.065,.095,20]}/><meshStandardMaterial color="#87979b" metalness={.85}/></mesh><mesh position={[0,0,.003]}><circleGeometry args={[.065,20]}/><meshBasicMaterial color="#fff3d9"/></mesh></group>)}
   <Solid at={[side*1.2,1.37,5.5]} size={[.14,2.74,.24]} color="#91a9b8" metalness={.8}/>
   <Box at={[side*3.34,1.9,5.5]} size={[4.27,3.8,.14]} color="#dce4e3"/>
   <Box at={[side*1.18,1.33,6.34]} size={[.16,2.66,1.69]} color="#dce8e9"/>
  </group>)}
  <Box at={[0,1.9,-5.5]} size={[11.1,3.8,.16]} color="#eeeae0" roughness={.6}/>
  {[-1,1].map(side=><group key={side}>
   <Solid at={[side*4.62,2.0,-5.32]} size={[1.6,3.6,.25]} color="#143e60" metalness={.5} radius={.15}/>
   <Box at={[side*3.75,2.05,-5.12]} size={[.025,3.2,.028]} color="#80e6f2"/>
   <Plant at={[side*4.75,.38,-4.6]} scale={1.55}/>
  </group>)}
  <group position={[0,3.55,-.5]}>
   <mesh rotation={[Math.PI/2,0,0]} scale={[1.5,1,1]}><torusGeometry args={[1.8,.16,12,80]}/><meshStandardMaterial color="#0b3555" metalness={.75} roughness={.22}/></mesh>
   <mesh position={[0,-.14,0]} rotation={[Math.PI/2,0,0]} scale={[1.5,1,1]}><torusGeometry args={[1.8,.035,8,80]}/><meshBasicMaterial color="#dffbff" toneMapped={false}/></mesh>
   <mesh position={[0,.07,0]} rotation={[Math.PI/2,0,0]} scale={[1.5,1,1]}><torusGeometry args={[1.8,.017,6,80]}/><meshBasicMaterial color="#39bce8" toneMapped={false}/></mesh>
   <group rotation={[Math.PI/2,0,0]}><PharmVRLogo assetsBase={assetsBase} at={[-.7,0,.02]} size={.47}/><WorldLabel lines={['PharmVR']} at={[.5,0,.02]} width={1.8} height={.4} align="center" bg="transparent"/></group>
  </group>
  <Solid at={[0,3.65,-4.9]} size={[7.5,.55,.22]} color="#0d3554" radius={.18} metalness={.5}/>
  <WorldLabel lines={['Purchasing & Supplier Management Center']} width={7.05} height={.30} at={[0,3.72,-4.77]} bg="transparent" align="center"/><WorldLabel lines={['Pengadaan RM / PM · SIM-TAB-001']} width={6.6} height={.14} at={[0,3.50,-4.77]} bg="transparent" align="center"/>
  <group position={[-5.34,1.95,2.8]} rotation={[0,Math.PI/2,0]}>
   <mesh><planeGeometry args={[3.8,2.5]}/><meshPhysicalMaterial color="#93c7d6" transparent opacity={.18} roughness={.1} metalness={.18} side={THREE.DoubleSide}/></mesh>
   {[-1.9,-.95,0,.95,1.9].map(x=><Solid key={x} at={[x,0,0]} size={[.035,2.6,.07]} color="#7394a7" metalness={.85}/>)}
   <WorldLabel lines={['TERINTEGRASI ANTARBAGIAN','PPIC · Permintaan / PR','Gudang · Penerimaan','QC · Pemeriksaan','QA · Keputusan mutu']} at={[0,0,.055]} width={2.7} height={1.65} bg="#15364b"/>
  </group>
  <group position={[5.17,1.84,3.2]} rotation={[0,-Math.PI/2,0]}>
   <Solid size={[2.2,3.3,.3]} color="#c1ced3" metalness={.55}/>
   {[.55,-.35,-1.2].map(y=><Solid key={y} at={[0,y,.24]} size={[2.05,.045,.5]} color="#c7beb0" metalness={.3}/>)}
   {Array.from({length:8},(_,i)=><group key={i} position={[-.85+i*.235,-.02,.3]}><Solid size={[.16,.74,.32]} color={i%3===0?'#e8e9e2':'#183956'} radius={.008}/><WorldLabel lines={['SIM',String(i+1)]} at={[0,0,.166]} width={.13} height={.22} bg="transparent" color={i%3===0?'#244151':'#e6f5f2'} align="center"/></group>)}
   <Plant at={[.55,.58,.2]} scale={1.3}/>
  </group>
  <Box at={[0,-.09,6.3]} size={[2.32,.18,1.7]} color="#bacacf"/>
  <Solid at={[0,2.83,5.5]} size={[2.62,.18,.25]} color="#8ba4b3" metalness={.8}/>
  <WorldLabel lines={['FACTORY LOBBY · PINTU 07']} width={2.2} height={.25} at={[0,3.10,5.39]} bg="#133a57" align="center"/>
  <group ref={leaves}>{[-1,1].map(side=><group key={side} position={[side*.56,0,5.5]}><Solid at={[0,1.32,0]} size={[1.1,2.64,.07]} color="#7f9dad" metalness={.8}/><mesh position={[0,1.72,-.042]}><planeGeometry args={[.91,1.5]}/><meshPhysicalMaterial transparent opacity={.25} color="#82bdc9" roughness={.1} metalness={.2} side={THREE.DoubleSide}/></mesh><Solid at={[-side*.35,1.0,-.08]} size={[.035,.36,.06]} color="#d0dade" metalness={.9}/></group>)}</group>
 </group>;
}

function Monitor({title,lines,at,rotation=[0,0,0],size=[2.6,1.65],zone}:{title:string;lines:string[];at:[number,number,number];rotation?:[number,number,number];size?:[number,number];zone:Zone}){
 const {open}=usePurchasing();
 return <group position={at} rotation={rotation}><ScreenFrame at={[0,0,0]} size={size}><WorldLabel lines={[title]} at={[0,size[1]/2-.18,.101]} width={size[0]-.16} height={.22} bg="#154a6c"/><WorldLabel lines={lines} at={[0,-.02,.102]} width={size[0]-.18} height={size[1]-.72} bg="#102b42"/><WorldButton text="Buka & tinjau" at={[0,-size[1]/2+.18,.115]} width={size[0]-.2} height={.24} onActivate={()=>open(zone)} accent/></ScreenFrame></group>;
}
function Table({assetsBase}:{assetsBase:string}){
 const {state:s,open}=usePurchasing(),pr=s.prs.find(p=>p.id===s.selectedPrId)!;
 const steps:[string,Zone][]=[['PR dari PPIC','inbox'],['Evaluasi','suppliers'],['Penawaran','quotes'],['Draf PO','decision'],['Pengiriman','delivery'],['Status PPIC','ppic']];
 return <group position={[0,0,-.8]} name="Interactive-Procurement-Decision-Table">
  <Plate at={[0,.1,0]} size={[4.55,.13,2.03]} radius={.32} color="#778f9f" metalness={.8}/>
  <Solid at={[0,.59,0]} size={[3.7,.91,1.4]} radius={.17} color="#17384e" metalness={.5}/>
  {[-1,1].map(side=><Solid key={side} at={[side*1.9,.61,0]} size={[.18,.99,1.38]} rotation={[0,0,side*.26]} color="#b9c7cb" metalness={.86} radius={.06}/>)}
  <Solid at={[0,.19,.73]} size={[3.5,.04,.04]} color="#ffdfa4" emissive="#ffdfa4"/>
  
  <group position={[0,1.18,0]} rotation={[-Math.PI/2+.25,0,0]}><Solid size={[4.45,1.94,.16]} radius={.14} color="#b4c5cc" metalness={.82}/>
   <Solid at={[0,0,.09]} size={[4.15,1.7,.025]} radius={.13} color="#0b2e4a" roughness={.2}/>
   <WorldLabel lines={['ALUR PENGADAAN RM & PM']} at={[0,.59,.111]} width={3.7} height={.23} bg="transparent" align="center" color="#8be4ec"/>
   {steps.map(([text,z],i)=><group key={z}><WorldButton text={text} width={.59} height={.49} at={[-1.69+i*.675,0,.125]} onActivate={()=>open(z)} accent={i===0}/>{i<5&&<WorldLabel lines={['›']} at={[-1.35+i*.675,0,.15]} width={.1} height={.19} bg="transparent" align="center"/>}</group>)}
   <WorldLabel lines={[pr.reference+' · '+pr.quantity+' '+pr.uom,pr.name]} at={[0,-.55,.111]} width={3.7} height={.31} bg="transparent" align="center"/>
  </group>
  <PharmVRLogo assetsBase={assetsBase} at={[-.66,.6,.731]} size={.38}/><WorldLabel lines={['PharmVR']} at={[.36,.6,.734]} width={1.5} height={.3} bg="transparent" align="center"/>
  {[-1.45,1.45].map(x=><Chair key={x} at={[x,0,1.45]} rotation={[0,Math.PI,0]}/>)}
 </group>;
}
function Vira({assetsBase}:{assetsBase:string}){const {dracoBase}=useHostAssets();const {scene}=useGLTF(assetsBase+'/assets/models/vira_hologram.glb',dracoBase);const model=useMemo(()=>{const o=scene.clone(true),b=new THREE.Box3().setFromObject(o),size=b.getSize(new THREE.Vector3()),center=b.getCenter(new THREE.Vector3()),scale=1.58/size.y;o.scale.setScalar(scale);o.position.set(-center.x*scale,.15-b.min.y*scale,-center.z*scale);return o;},[scene]);return <primitive object={model}/>;}
export function PurchasingRoom(props:RoomProps){
 const {assetsBase='',frame,ownsEnvironment=false}=props;const MotionAdapter=props.motionAdapter??HostedMotion;
 const {state:s,open}=usePurchasing(),m=useStation(),internalDoor=useRef(0),door=props.doorRef??internalDoor,pr=s.prs.find(p=>p.id===s.selectedPrId)!,po=s.pos.find(p=>p.prId===pr.id),supplier=s.quotes.find(q=>q.id===s.selectedQuoteId),impacts=planningImpact(projectPPIC(s));
 return <HostBoundary onGestureLock={props.onGestureLock} dracoBase={props.dracoBase}><MotionAdapter {...props} door={door} frozen={m.panel}/>{ownsEnvironment&&<Suspense fallback={null}><Environment files={assetsBase+'/assets/environment/potsdamer_platz_1k.hdr'} frames={1} resolution={128}><Lightformer form="rect" position={[0,4,0]} rotation={[Math.PI/2,0,0]} scale={[7,4,1]} intensity={2.6} color="#f7f3e8"/></Environment></Suspense>}
  <group position={[frame.x,0,frame.z]} rotation={[0,frame.yaw,0]}>
   <Architecture door={door} assetsBase={assetsBase} doorNumber={props.doorNumber}/>
   <group position={[0,2.45,-5.18]}><ScreenFrame at={[0,0,0]} size={[5.8,1.7]}>
    <WorldLabel lines={['PROCUREMENT COMMAND WALL']} at={[0,.65,.102]} width={5.4} height={.27} bg="#104a70"/>
    <WorldLabel lines={['PR MASUK',s.prs.filter(p=>p.approval==='APPROVED').length+' approved','RM & PM']} at={[-2.05,.17,.103]} width={1.35} height={.46} bg="#143b5d" color="#a8f0f2" align="center"/>
    <WorldLabel lines={['PURCHASE ORDER',s.pos.length+' PO',po?.status??'Belum dibuat']} at={[-.52,.17,.103]} width={1.45} height={.46} bg="#143b5d" align="center"/>
    <WorldLabel lines={['ETA / STATUS',po?.eta??'Belum ditetapkan',po?.quality??'NOT_RECEIVED']} at={[1.22,.17,.103]} width={1.85} height={.46} bg="#143b5d" align="center" color="#e7d9ae"/>
    <WorldLabel lines={['SIM-TAB-001 / DAMPAK RENCANA',...impacts.map(p=>(p.operation==='WEIGHING'?'Penimbangan':p.operation==='PRIMARY_PACKAGING'?'Primary packing':'Secondary packing')+'  ·  '+p.status+(p.delayed?' / ETA TERLAMBAT':''))]} at={[0,-.47,.105]} width={5.3} height={.49} bg="#102b42"/>
   </ScreenFrame></group>
   <Monitor title="PR INBOX · PPIC R02" lines={s.prs.map(p=>p.reference+' · '+p.approval)} at={[-4.35,2.4,-4.95]} size={[2.1,1.9]} zone="inbox"/>
   <Monitor title="SUPPLIER EVALUATION" lines={s.suppliers.map(p=>p.name+' · OTD '+p.onTime+'%')} at={[4.35,2.4,-4.95]} size={[2.1,1.9]} zone="suppliers"/>
   <group position={[-4.35,0,-4.9]}><Solid at={[0,.43,0]} size={[2.15,.85,.45]} color="#edf0e9"/></group>
   <group position={[4.35,0,-4.9]}><Solid at={[0,.43,0]} size={[2.15,.85,.45]} color="#edf0e9"/></group>
   <group position={[3.65,0,.1]} rotation={[0,-.12,0]}><Plate at={[0,.91,0]} size={[2.9,.12,1.6]} radius={.2} color="#e1e6df" metalness={.3}/><Solid at={[0,.46,0]} size={[2.7,.85,1.4]} color="#edf0e9"/><Solid at={[0,.12,.72]} size={[2.45,.035,.035]} color="#ffe1b0" emissive="#ffe1b0"/><Solid at={[0,1.15,-.36]} size={[.09,.44,.08]} color="#a3b5bf" metalness={.8}/><Monitor title="DELIVERY TRACKING" lines={[po?.reference??'Belum ada PO',po?.status??'Menunggu keputusan',po?'ETA '+po.eta:'Pilih PR yang approved','Receiving / mutu: baca saja']} at={[0,1.55,-.41]} size={[2.46,1.0]} zone="delivery"/></group>
   <group position={[-3.7,0,-1.6]} rotation={[0,.25,0]}><Monitor title="QUOTATION COMPARISON" lines={s.quotes.filter(q=>q.prId===pr.id).slice(0,3).map(q=>(s.suppliers.find(p=>p.id===q.supplierId)?.name??'')+' · '+new Intl.NumberFormat('id-ID').format(q.unitPrice)+' / '+q.uom+' · '+q.eta)} at={[0,1.35,0]} size={[2.38,1.36]} zone="quotes"/><Solid at={[0,.63,0]} size={[.14,1.2,.12]} color="#90a9b7" metalness={.8}/><Plate at={[0,.11,0]} size={[1.5,.1,.65]} radius={.17} color="#e4e8e4"/></group>
   <Table assetsBase={assetsBase}/>
   <group position={[-4.55,0,3.55]} rotation={[0,.45,0]}><mesh position={[0,.08,0]}><cylinderGeometry args={[.55,.61,.16,36]}/><meshStandardMaterial color="#8ba3b4" metalness={.8}/></mesh><Suspense fallback={null}><Vira assetsBase={assetsBase}/></Suspense><WorldButton text={s.context.mode==='ASSESSMENT'?'Instruksi tugas':'Panduan Vira'} at={[0,.5,.6]} width={1.55} onActivate={()=>open('learning')}/></group>
  </group></HostBoundary>;
}
