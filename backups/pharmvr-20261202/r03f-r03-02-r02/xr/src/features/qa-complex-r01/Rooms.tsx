import {Suspense,useMemo,useRef} from 'react';
import {useGLTF,RoundedBox} from '@react-three/drei';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {useQa} from './state';
import {rooms,areaAt,type Area} from './layout';
import {Box,Brand,Label} from './Architecture';
import {Plate,Plant,Chair,CeilingRing,ScreenFrame,Solid} from '../factory-room-review-r01/leaf/ppic/PremiumPrimitives';
import {TwinConsoleBody} from '../factory-room-review-r01/leaf/ppic/PremiumFurniture';
import JourneyTouchTarget from '../../components/navigation/PremiumTouchTarget';
import {EquipmentModel} from './EquipmentModel';
import {equipmentIn} from './reviewEquipment';
import {qaInteractionAllowed} from './hostBoundary';
export const stationPosition:Record<Area,[number,number]>={command:[-.1,6.1],documents:[9.75,4.5],deviation:[-.75,4.5],change:[-9.25,4.5],validation:[-9,-11.5],audit:[0,-11.5],batch:[9,-11.5],foyer:[12.5,9.8],corridor:[4.75,-2]};
export function Station({area,at,rotation=0,title,lines}:{area:Area;at:[number,number,number];rotation?:number;title:string;lines:string[]}){
 const busy=useQa(s=>s.busy);
 const {camera,gl}=useThree(),head=useMemo(()=>new THREE.Vector3(),[]);
 const anchor=useMemo(()=>new THREE.Vector3(),[]);
 const root=useRef<THREE.Group>(null);
 const reachable=()=>{if(!root.current)return false;(gl.xr.isPresenting?gl.xr.getCamera():camera).getWorldPosition(head);root.current.getWorldPosition(anchor);return qaInteractionAllowed()&&!useQa.getState().paused&&areaAt(head)===area&&Math.hypot(head.x-anchor.x,head.z-anchor.z)<3.2;};
 return <group ref={root} position={at} rotation={[0,rotation,0]}>
  <JourneyTouchTarget id={'qa-station-'+area} label={'Tinjau '+title} disabled={busy} canActivate={reachable} onSelect={()=>useQa.getState().open(area)}>
   <ScreenFrame at={[0,1.9,0]} size={[3.5,1.9]}>
    <Label lines={[title.toUpperCase()]} at={[0,2.55-1.9,.11]} w={3.2} h={.23} color="#81e4e7"/>
    <Label lines={lines} at={[0,-.03,.113]} w={3.18} h={.9} bg="#0f293e"/>
    <Label lines={['TINJAU BUKTI  →']} at={[0,-.68,.12]} w={2.5} h={.28} bg="#166479"/>
   </ScreenFrame>
  </JourneyTouchTarget>
  <Box p={[0,3.08,-.04]} s={[3.8,.04,.07]} c="#e9d5ad"/>
 </group>;
}
function Bookshelf({at,rotation=0}:{at:[number,number,number];rotation?:number}){
 const geometry=useMemo(()=>{
  const g=new THREE.BoxGeometry(.09,.31,.25),mat=new THREE.MeshStandardMaterial({color:'#19394d',roughness:.6});return {g,mat};
 },[]);
 return <group position={at} rotation={[0,rotation,0]}>
  <Box p={[0,1.35,0]} s={[1.65,2.7,.42]} c="#a6a18b" rough={.6}/><Box p={[0,1.4,.23]} s={[1.55,2.5,.03]} c="#17364b"/>
  {[.35,.85,1.35,1.85,2.35].map((y,i)=><group key={y}>
   <Box p={[0,y-.19,.41]} s={[1.56,.035,.37]} c="#d4d8cc"/>
   <Box p={[0,y-.15,.60]} s={[1.4,.01,.01]} c="#f1ddad"/>
   {Array.from({length:10},(_,j)=><group key={j} position={[-.64+j*.137,y,.44]}>
    <mesh geometry={geometry.g} material={geometry.mat}/><Box p={[0,-.065,.13]} s={[.052,.075,.005]} c={i===0?'#cce5e8':'#eff0e6'}/>
   </group>)}
  </group>)}
 </group>;
}
function Desk({at,rotation=0,wood=false}:{at:[number,number,number];rotation?:number;wood?:boolean}){return <group position={at} rotation={[0,rotation,0]}>
 <Plate at={[0,.79,0]} size={[3.1,.095,1.25]} color={wood?'#917454':'#e6e9e2'} radius={.19} roughness={.45}/>
 {[-1,1].map(s=><group key={s}><Box p={[s*1.25,.4,0]} s={[.08,.76,.9]} c="#667b83" metal={.7}/><Box p={[s*1.25,.05,0]} s={[.22,.05,1]} c="#a0aeb2" metal={.8}/></group>)}
 <Box p={[0,.94,-.20]} s={[.025,.3,.025]} c="#80939a" metal={.7}/><ScreenFrame at={[0,1.22,-.23]} size={[.85,.48]}/>
 <Plate at={[0,.86,.2]} size={[.75,.025,.24]} color="#102a3b" radius={.03}/>
 <Box p={[1,.86,.05]} s={[.32,.025,.38]} c="#eeeeea"/>
 <Chair at={[.5,0,.95]} rotation={[0,Math.PI,0]} scale={.9}/>
 <Chair at={[-.7,0,-1]} scale={.9}/>
 </group>;}
function WoodWall({at,width}:{at:[number,number,number];width:number}){return <group position={at}>
 <Box p={[0,1.8,0]} s={[width,3.55,.07]} c="#736044" rough={.6}/>
 {Array.from({length:Math.ceil(width/.16)},(_,i)=><Box key={i} p={[-width/2+.08+i*.16,1.8,.06]} s={[.075,3.55,.07]} c="#a08c66" rough={.56}/>)}
 <Box p={[0,3.5,.09]} s={[width,.025,.05]} c="#f4dfb9"/>
 </group>;}
function MiniAsset({file,at,max=1}:{file:string;at:[number,number,number];max?:number}){
 const {scene}=useGLTF(file,'/assets/draco/');
 const model=useMemo(()=>{const g=scene.clone(true);g.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(g),v=b.getSize(new THREE.Vector3()),center=b.getCenter(new THREE.Vector3());const s=max/Math.max(v.x,v.y,v.z);g.scale.setScalar(s);g.position.set(-center.x*s,-b.min.y*s,-center.z*s);return g;},[scene,max]);
 return <group position={at}><primitive object={model}/></group>;
}
function Command(){
 const s=useQa(x=>x.case);const stages=s?.modules??[];
 return <group>
  <Box p={[-5,1.78,5.67]} s={[15.7,3.56,.12]} c="#65818a" metal={.28} rough={.43}/>
  <Box p={[-5,2,5.78]} s={[11.5,2.47,.12]} c="#0b243d" rough={.33}/>
  <Brand at={[-5,3.22,5.90]} scale={.84}/>
  <Label at={[-5,2.78,5.89]} lines={['QA COMMAND CENTER']} w={8.8} h={.38}/>
  <Box p={[-5,2.46,5.90]} s={[10.7,.022,.02]} c="#3fced8"/>
  {stages.map((m,i)=><group key={m.id} position={[-9.25+i*2.12,1.85,5.93]}>
   <Label at={[0,.34,0]} lines={[m.id.toUpperCase()]} w={1.9} h={.25} color="#b1e9ed"/>
   <Label at={[0,-.03,0]} lines={m.status.split('_').reduce((a:string[],v:string,i:number)=>{if(i%2===0)a.push(v);else a[a.length-1]+=' '+v;return a;},[])} w={1.9} h={.38} color={m.status==='HOLD'?'#f5bc6d':m.id==='QC'?'#7bdec1':'#edf7fa'}/>
   <Box p={[0,-.45,0]} s={[1.8,.07,.01]} c={m.status==='HOLD'?'#dfa96b':m.id==='QC'?'#4eab99':'#288ea5'}/>
  </group>)}
  <Label at={[-5,.93,5.92]} lines={['QA-001  /  SIM-TAB-001  •  '+(s?.status??'QUARANTINE'),'DATA SIMULASI LOKAL • '+(s?.case_version??'QA-001.1')]} w={9.9} h={.35}/>
  <group position={[-5.4,0,8.65]}><TwinConsoleBody/>
   <Suspense fallback={<Label at={[0,1,0]} lines={['Memuat model proses…']} w={2} h={.2}/>}>
    <MiniAsset file="/assets/learning-gallery-r01/fbd.glb" at={[-1, .96,0]} max={.65}/>
    <MiniAsset file="/assets/learning-gallery-r01/blister.glb" at={[.86,.96,0]} max={.90}/>
   </Suspense>
   <Box p={[0,.96,0]} s={[1.4,.015,.025]} c="#4dcdd6"/>
   <Label at={[0,.55,.91]} lines={['QUALITY DIGITAL TWIN  •  SIM-TAB-001']} w={3.2} h={.22}/>
  </group>
  <group position={[-12.7,0,10]} rotation={[0,Math.PI/2,0]}><Desk at={[0,0,0]}/><Label at={[0,1.22,-.17]} lines={['QA / REVIEW']} w={.78} h={.25}/></group>
  <Bookshelf at={[-11.9,0,5.95]}/><Plant at={[-12.5,0,12.5]} scale={1.8}/><Plant at={[2.4,0,6.5]} scale={1.6}/>
  <Station area="command" at={[.1,0,5.88]} title="Panel telaah bets" lines={['SIM-TAB-001  /  '+(s?.status==='HOLD'?'DITAHAN':'DALAM KAJIAN'),String(s?.revision??0)+' aktivitas pada latihan','Buka status lintas bagian']}/>
  <CeilingRing at={[-5.4,3.75,8.65]} size={[6.4,3.8]} color="#3cd6dc" inset={.05}/>
 </group>;
}
function Foyer(){return <group>
 <Box p={[9.75,1.78,5.65]} s={[7.15,3.56,.12]} c="#36596b" metal={.24} rough={.47}/>
 <Box p={[9.75,3.45,5.75]} s={[7.1,.028,.038]} c="#84d3ce"/>
 <Brand at={[9.5,2.96,5.79]} scale={.9}/>
 <Label at={[9.5,2.20,5.79]} lines={['QUALITY ASSURANCE','ORIENTASI KASUS QA-001']} w={5.1} h={.54}/>
 <group position={[9.7,0,6.9]}>
  <RoundedBox args={[3.5,1.05,1.18]} radius={.24} smoothness={3} position={[0,.56,0]}><meshStandardMaterial color="#f0eee5" roughness={.48}/></RoundedBox>
  <Plate at={[0,1.12,0]} size={[3.65,.08,1.28]} color="#c5d0d0" radius={.3}/>
  <Box p={[0,.3,.60]} s={[3.1,.025,.025]} c="#e5ce9c"/>
  <Label at={[0,.68,.61]} lines={['PENERIMAAN QA']} w={2.55} h={.31}/><ScreenFrame at={[.5,1.43,0]} size={[.76,.48]}><Label at={[0,.02,.075]} lines={['QA-001','SIM-TAB-001']} w={.66} h={.27}/></ScreenFrame>
 </group>
 <Plant at={[12.7,0,6.5]} scale={1.7}/><Plant at={[6.5,0,12.6]} scale={1.9}/>
 <Station area="foyer" at={[12.5,0,9.8]} rotation={-Math.PI/2} title="Mulai orientasi" lines={['Kenali peran QA dan QC','Tujuh ruang kerja terhubung','Kasus latihan SIM-TAB-001']}/>
 <Chair at={[12.6,0,12.4]} rotation={[0,-Math.PI/2,0]}/><Chair at={[11.4,0,12.4]} rotation={[0,Math.PI,0]}/>
 </group>;}
export default function RoomDetails({id}:{id:Area}){
 const c=useQa(s=>s.case);if(id==='command')return <Command/>;if(id==='foyer')return <Foyer/>;
 const r=rooms.find(x=>x.id===id);if(!r)return null;
 const x=(r.bounds.x0+r.bounds.x1)/2,z=(r.bounds.z0+r.bounds.z1)/2,north=r.bounds.z0< -1;
 const wallZ=north?r.bounds.z0+.16:r.bounds.z1-.16;const yaw=north?0:Math.PI,tool=equipmentIn(id);
 const descriptions:Record<string,string[]>={documents:['Dokumen aktif dan historis','BMR / BPR • SOP • QC • Log alat','Versi dan kewenangan tercatat'],deviation:['Investigasi FBD & bahan kemas','Containment → root cause → CAPA','Status investigasi: OPEN'],change:['Quality Risk Management','Kajian dampak perubahan sistem','Persetujuan tidak otomatis'],validation:['URS → DQ → IQ → OQ → PQ','Tinjau gap kalibrasi FBD','Requalification: kajian diperlukan'],audit:['Audit trail & supplier quality','Telusuri rekonsiliasi bahan cetak','Temuan belum dapat ditutup'],batch:['SIM-TAB-001  /  '+(c?.status??'QA REVIEW'),'Review bukti dan rekomendasi','Release nyata tidak tersedia']};
 return <group name={'QA-detail-'+id}>
  {id==='batch'&&<group position={[x,0,wallZ]}><WoodWall at={[0,0,.04]} width={r.bounds.x1-r.bounds.x0-.4}/></group>}
  <Station area={id} at={[x,0,wallZ+(north?.12:-.12)]} rotation={yaw} title={r.name} lines={descriptions[id]}/>
  <group position={[x,0,z]} rotation={[0,yaw,0]}>
   <Desk at={[0,0,0]} wood={['deviation','batch'].includes(id)}/>
   <Label at={[0,1.22,-.162]} lines={['QA-001','TELAAH BUKTI']} w={.70} h={.23}/>
   {tool&&<EquipmentModel id={tool} at={[.94,.85,.062]}/>}
  </group>
  <Bookshelf at={[r.bounds.x0+1.15,0,north?r.bounds.z0+.5:r.bounds.z1-.5]} rotation={north?0:Math.PI}/>
  <Plant at={[r.bounds.x1-.7,0,north?r.bounds.z0+.7:r.bounds.z1-.7]} scale={1.8}/>
  <group position={[r.bounds.x1-.13,0,z]} rotation={[0,-Math.PI/2,0]}>
   <Label at={[0,2,.01]} lines={id==='deviation'?['INVESTIGATION BOARD','FAKTA ≠ HIPOTESIS','FBD • REKONSILIASI KEMASAN']:id==='validation'?['QUALIFICATION MAP','URS / DQ / IQ / OQ / PQ','STATUS BUKTI → KAJIAN QA']:['CONTROLLED RECORDS','QA-001 • SIM-TAB-001','DOKUMEN LATIHAN TERVERSI']} w={3.4} h={1.5} bg="#eff1e9" color="#17374a"/>
  </group>
 </group>;
}
