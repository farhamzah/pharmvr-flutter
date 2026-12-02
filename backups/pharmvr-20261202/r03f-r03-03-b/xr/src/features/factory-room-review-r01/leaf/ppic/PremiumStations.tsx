import {useHostAssets} from '../host/HostInteraction.js';
import {Suspense,useMemo,useState} from 'react';
import {useGLTF} from '@react-three/drei';
import {useXR} from '@react-three/xr';
import * as THREE from 'three';
import {labels,planningImpact} from './domain.js';
import {useStation} from './stationModel.js';
import {WorldButton,WorldLabel,Box} from './WorldUI.js';
import {XRKeyboard} from './WorldStation.js';
import {Solid,ScreenFrame} from './PremiumPrimitives.js';
import {TwinConsoleBody,ProcessMiniature,PlanningDeskShell} from './PremiumFurniture.js';

function PressMiniature({url}:{url:string}){
  const {dracoBase}=useHostAssets();const {scene}=useGLTF(url,dracoBase);
  const model=useMemo(()=>{const o=scene.clone(true),b=new THREE.Box3().setFromObject(o),s=b.getSize(new THREE.Vector3()),c=b.getCenter(new THREE.Vector3());const scale=.29/Math.max(s.x,s.y,s.z);o.scale.setScalar(scale);o.position.set(-c.x*scale,-b.min.y*scale,-c.z*scale);return o;},[scene]);
  return <primitive object={model}/>;
}

export function PremiumDigitalTwin({assetsBase}:{assetsBase:string}){
  const m=useStation(),s=m.snapshot;if(!s)return null;
  const impacts=planningImpact(s),blocked=impacts.some(p=>p.status!=='MATERIAL_READY');
  const stages=['Penimbangan','Granulasi','Final mixing','Tabletting','Coating','Primary','Secondary'];
  return <group name="PPIC-Factory-Digital-Twin">
    <TwinConsoleBody/>
    {stages.map((stage,i)=>{
      const x=-1.71+i*.57,hold=i===1||(i<5&&impacts[0].status!=='MATERIAL_READY')||(i===5&&impacts[1].status!=='MATERIAL_READY')||(i===6&&impacts[2].status!=='MATERIAL_READY');
      return <group key={stage} position={[x,.945,-.07]}>
        <Solid at={[0,.006,0]} size={[.49,.017,.54]} color="#184253" radius={.035} metalness={.5}/>
        <Box at={[0,.022,.25]} size={[.40,.008,.014]} color={hold?'#dfac70':'#41d4b7'}/>
        <group position={[0,.025,-.06]}>{i===3?<Suspense fallback={null}><PressMiniature url={assetsBase+'/assets/tabletting-hero/press-body.glb'}/></Suspense>:<ProcessMiniature stage={i}/>}</group>
        <group rotation={[-Math.PI/2+.17,0,0]}><WorldLabel lines={[stage]} width={.48} height={.10} at={[0,-.34,.065]} bg="#12374a" color="#d5f5ef" align="center"/></group>
        {i<6&&<WorldLabel lines={['›']} width={.07} height={.10} at={[.285,.04,.14]} bg="transparent" color="#53dac6" align="center"/>}
      </group>;
    })}
    <WorldLabel lines={['FACTORY DIGITAL TWIN','Alur produksi tablet']} width={2.55} height={.29} at={[0,.51,.945]} bg="transparent" color="#e6f6f2" align="center"/>
    <WorldLabel lines={[blocked?'Material tertahan · rencana bersyarat':'Material mencukupi · menunggu otorisasi']} width={3.1} height={.105} at={[0,.32,.939]} bg="transparent" color={blocked?'#e3c99f':'#9ee3cc'} align="center"/>
  </group>;
}

export function PremiumCapacityBoard(){
  const m=useStation();if(!m.snapshot)return null;
  const rows=[['HSG-01','Siap dijadwalkan'],['FBD-01','Maintenance 10–14 UTC'],['IBC-01','Siap dijadwalkan'],['PRESS-01','Siap dijadwalkan'],['COATER-01','Siap dijadwalkan'],['BLISTER-01','Siap dijadwalkan'],['SECONDARY-01','Area terpisah']];
  return <group name="PPIC-Machine-Capacity">
    <Solid at={[0,.48,.05]} size={[3.72,.92,.53]} color="#dce5e1" radius={.04} metalness={.16}/>
    <Solid at={[0,.96,.12]} size={[3.82,.065,.73]} color="#b6c6c9" metalness={.8} roughness={.22} radius={.025}/>
    {[-1.23,0,1.23].map(x=><Solid key={x} at={[x,.51,.325]} size={[1.18,.76,.018]} color="#cdd9d7" radius={.01} roughness={.38}/>)}
    <Box at={[0,.08,.34]} size={[3.47,.018,.012]} color="#ead7b7"/>
    <ScreenFrame at={[0,2.05,.055]} size={[3.46,1.90]}/>
    <WorldLabel lines={['MACHINE CAPACITY','Jendela operasi · data sintetis']} width={3.25} height={.32} at={[0,2.75,.163]} bg="#102738"/>
    {rows.map(([id,label],i)=><group key={id}>
      <WorldLabel lines={[id]} width={1.12} height={.15} at={[-.98,2.35-i*.16,.163]} bg="#102738" color={id==='FBD-01'?'#e0b680':'#d8e6e6'}/>
      <WorldLabel lines={[label]} width={1.95} height={.15} at={[.59,2.35-i*.16,.163]} bg="#102738" color={id==='FBD-01'?'#dfb581':'#91bbb8'}/>
    </group>)}
    <WorldLabel lines={['Sumber status: Engineering · PPIC merencanakan']} width={3.25} height={.15} at={[0,1.25,.163]} bg="#102738" color="#849fab"/>
  </group>;
}

export function PremiumPlanningDesk(){
  const m=useStation(),{isPresenting}=useXR();const [keyboard,setKeyboard]=useState(false),[worldStatus,setWorldStatus]=useState(false);const s=m.snapshot;
  return <group name="PPIC-Planning-Decision-Desk">
    <PlanningDeskShell/>
    <WorldLabel lines={['RENCANA',s?'Versi '+s.plan.version:'—',s?.plan.status==='PLAN_SUBMITTED_FOR_REVIEW'?'Dalam review':'Draf rencana']} width={.62} height={.35} at={[-.8,1.30,-.28]} bg="#102b3d" color="#cbe6e3" align="center"/>
    <WorldLabel lines={['PURCHASE',s?s.requisitions.length+' PR':'—','SIM-TAB-001']} width={.62} height={.35} at={[0,1.30,-.28]} bg="#102b3d" color="#cbe6e3" align="center"/>
    <WorldLabel lines={['KEPUTUSAN','Tinjau konflik','& alasan']} width={.62} height={.35} at={[.8,1.30,-.28]} bg="#102b3d" color="#cbe6e3" align="center"/>
    <WorldLabel lines={['PLANNING DECISION DESK']} width={1.97} height={.17} at={[0,.49,.68]} bg="transparent" color="#d9eeec" align="center"/>
    <Solid at={[0,1.035,.58]} size={[2.48,.18,.05]} color="#173b4d" radius={.025} roughness={.4}/>
    <WorldButton text="Riwayat PR" width={.56} height={.125} at={[-.93,1.035,.615]} onActivate={()=>{if(isPresenting){setWorldStatus(v=>!v);if(m.pr)void m.workspace.viewStatus(m.pr.pr_id);}else{m.setSection('timeline');m.setPanel(true);}}}/>
    <WorldButton text="Bukti belajar" width={.56} height={.125} at={[-.31,1.035,.615]} onActivate={()=>{if(isPresenting)setKeyboard(true);else{m.setSection('learning');m.setPanel(true);}}}/>
    <WorldButton text="Refleksi XR" width={.56} height={.125} at={[.31,1.035,.615]} onActivate={()=>setKeyboard(true)}/>
    <WorldButton text="Simpan" width={.56} height={.125} at={[.93,1.035,.615]} disabled={m.state.busy} onActivate={()=>void m.workspace.reflect(m.reflection)}/>
    {keyboard&&<XRKeyboard target="reflection" onClose={()=>setKeyboard(false)}/>}
    {worldStatus&&<WorldLabel lines={m.pr?[m.pr.pr_number,'PR: '+labels[m.pr.approval_state],'Purchasing: '+labels[m.pr.procurement_state],'Gudang: '+labels[m.pr.receipt.status],'QC: '+m.pr.qc_state+' / QA: '+labels[m.pr.quality_status]]:['Belum ada PR untuk material terpilih.','Pilih material pada stasiun RM / PM.']} width={2.5} height={1.0} at={[0,2.2,-.29]}/>}
  </group>;
}

function ViraModel({url}:{url:string}){
  const {dracoBase}=useHostAssets();const {scene}=useGLTF(url,dracoBase);const model=useMemo(()=>{const o=scene.clone(true),b=new THREE.Box3().setFromObject(o),s=b.getSize(new THREE.Vector3()),c=b.getCenter(new THREE.Vector3());const scale=1.65/s.y;o.scale.setScalar(scale);o.position.set(-c.x*scale,.18-b.min.y*scale,-c.z*scale);return o;},[scene]);return <primitive object={model}/>;
}
export function PremiumViraStation({assetsBase}:{assetsBase:string}){
  const m=useStation(),{isPresenting}=useXR();
  return <group position={[-4.55,0,3.55]} rotation={[0,.45,0]} name="PPIC-Vira-Coaching">
    <mesh position={[0,.09,0]} castShadow><cylinderGeometry args={[.58,.64,.18,48]}/><meshPhysicalMaterial color="#748f9c" metalness={.75} roughness={.23} clearcoat={.25}/></mesh>
    <mesh position={[0,.186,0]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[.49,.51,48]}/><meshBasicMaterial color="#62d8cd" toneMapped={false}/></mesh>
    <Suspense fallback={null}><ViraModel url={assetsBase+'/assets/models/vira_hologram.glb'}/></Suspense>
    <WorldLabel lines={['VIRA · PENDAMPING',m.snapshot?.context.mode==='ASSESSMENT'?'Instruksi tugas tersedia.':'Modeling · coaching · refleksi']} width={1.7} height={.35} at={[0,2.15,.22]}/>
    {m.snapshot?.context.mode!=='ASSESSMENT'&&<WorldButton text="Panduan Vira" width={1.35} at={[0,.6,.65]} onActivate={()=>{void m.showHint();if(!isPresenting)m.setPanel(true);}}/>}
    {m.hint&&isPresenting&&<WorldLabel lines={['Periksa BOM dan lot boleh pakai.','Bedakan stok fisik dan released.','Cek PR yang sudah terbuka.','Ajukan jumlah dan alasan yang sesuai.','Peran lain memperbarui statusnya.']} width={2.6} height={.85} at={[0,2.85,.65]}/>}
  </group>;
}
