import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CanvasTexture, MathUtils, SRGBColorSpace, type Group } from 'three';
import { HardnessTester, FriabilityTester, DisintegrationTester } from '../../components/qc/PhysicalTesters';
import { DissolutionTester } from '../../components/qc/AnalyticalInstruments';
import { RoomEquipmentPreview } from '../../components/production-kit/roomEquipmentPreview';
import GalleryHPLC from '../learning-gallery-r01/GalleryHPLC';
import GallerySpectrometer from '../learning-gallery-r01/GallerySpectrometer';
import { galleryRun } from '../learning-gallery-r01/galleryEquipment';
import { Bar, Round, Tube, Pane, type V3 } from './PremiumKit';
import { requiredLabs, teachingValue } from './domain';
import { qcInteractionAllowed } from './hostBoundary';
import type { Instrument } from './instrumentCatalog';
import { useQCComplexStore } from './store';
import QCInteractable from './QCInteractable';

const inertStores = new Map<object, unknown>();
const ink = '#153443', accent = '#167d79', steel = '#b4c8ce';

function Plaque({ at, width, height, title, body, light = false }: {
  at: V3; width: number; height: number; title: string; body: string; light?: boolean;
}) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 768;
    canvas.height = Math.max(128, Math.round(canvas.width * height / width));
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = light ? '#f4f1de' : '#102e3a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = light ? '#16766e' : '#8bdbca';
    ctx.fillRect(0, 0, 11, canvas.height);
    ctx.font = '600 ' + Math.round(canvas.height * .24) + 'px Arial';
    ctx.fillText(title, 32, canvas.height * .39, canvas.width - 60);
    ctx.fillStyle = light ? '#1a3241' : '#eef9ef';
    ctx.font = 'bold ' + Math.round(canvas.height * .31) + 'px Arial';
    ctx.fillText(body, 32, canvas.height * .81, canvas.width - 60);
    const map = new CanvasTexture(canvas);
    map.colorSpace = SRGBColorSpace;
    return map;
  }, [title, body, width, height, light]);
  useEffect(() => () => texture.dispose(), [texture]);
  return <mesh position={at}><planeGeometry args={[width, height]} /><meshBasicMaterial map={texture} toneMapped={false} /></mesh>;
}

function Vessel({ at, radius, height, liquid }: { at: V3; radius: number; height: number; liquid?: string }) {
  return <group position={at}>
    <mesh position={[0, height / 2, 0]}><cylinderGeometry args={[radius, radius * .94, height, 36, 1, true]} />
      <meshPhysicalMaterial color="#bee2e2" transparent opacity={.24} depthWrite={false} roughness={.12} /></mesh>
    <mesh position={[0,height,0]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[radius,.009,8,36]}/><meshStandardMaterial color="#91b9c0" metalness={.4} roughness={.22}/></mesh>
    {liquid && <mesh position={[0,height * .25,0]}><cylinderGeometry args={[radius*.93,radius*.9,height*.5,36]}/><meshStandardMaterial color={liquid} transparent opacity={.68} roughness={.25}/></mesh>}
  </group>;
}

function SampleBottle({ at, small=false }: {at: V3; small?:boolean}) {
  return <group position={at} scale={small ? .28 : 1}>
    <Tube at={[0,.18,0]} radius={.17} height={.35} color="#a56b35"/>
    <Tube at={[0,.38,0]} radius={.14} height={.10} color="#f1f2eb"/>
    {Array.from({length:18},(_,i)=>{const a=i*Math.PI/9;return <Bar key={i} at={[Math.sin(a)*.137,.38,Math.cos(a)*.137]} size={[.008,.084,.008]} color={steel}/>;})}
    <Bar at={[.058,.32,.148]} size={[.046,.16,.014]} color="#198b80"/>
    <Plaque at={[0,.18,.180]} width={.29} height={.15} title="SYN-QC-001" body="SIM-TAB-001" light/>
  </group>;
}

function Reception({checked}:{checked:boolean}){
  return <group><Round at={[0,.026,0]} size={[1.15,.052,.54]} color={steel} metal={.65}/>
    <SampleBottle at={[-.25,.052,.01]}/>
    <group position={[.28,.18,.05]} rotation={[-1.02,0,-.08]}>
      <Round size={[.47,.37,.022]} color={ink}/><Plaque at={[0,-.01,.014]} width={.42} height={.30} title="SERAH TERIMA" body={checked?'Segel dicocokkan':'50 tablet · SIM'} light/>
      <Bar at={[0,.16,.026]} size={[.17,.035,.023]} color={steel}/>
    </group></group>;
}
function PHMeter({prepared,read,running,value}:{prepared:boolean;read:boolean;running:boolean;value:string}){
  const probe = useRef<Group>(null);
  useFrame((_,dt)=>{if(probe.current) probe.current.position.y=MathUtils.damp(probe.current.position.y,prepared?-.19:0,9,dt);});
  return <group><Round at={[-.22,.035,0]} size={[.55,.07,.43]} color={steel} metal={.55}/>
    <Tube at={[-.46,.40,-.13]} height={.74} radius={.017}/><Bar at={[-.35,.68,-.10]} size={[.23,.04,.05]} color={ink}/>
    <group ref={probe}><Tube at={[-.25,.48,-.02]} height={.32} radius={.028} color="#c0d6cb"/><Tube at={[-.25,.66,-.02]} height={.12} radius={.044} color={ink}/><Tube at={[-.25,.29,-.02]} height={.065} radius={.020} color="#67939b"/></group>
    <Vessel at={[-.25,.075,-.02]} radius={.145} height={.265} liquid="#71acbc"/>
    <Round at={[.28,.10,.06]} size={[.44,.18,.38]} color="#dde6e1"/>
    <group position={[.28,.27,.12]} rotation={[-.48,0,0]}><Round size={[.39,.21,.045]} color={ink}/>
      <Plaque at={[0,0,.026]} width={.35} height={.16} title="PH-01 · pH" body={read?value:running?'Stabilisasi…':'SIAGA'}/></group>
  </group>;
}

function Balance({step}:{step:number}){
  return <group><Round at={[0,.075,.035]} size={[.77,.15,.67]} color="#dce5df"/>
    <Round at={[0,.155,-.035]} size={[.61,.06,.46]} color={steel} metal={.76}/>
    <Tube at={[0,.202,-.045]} radius={.18} height={.024} color="#c0cdd0"/>
    {[-.31,.31].map(x=><group key={x}><Bar at={[x,.41,-.23]} size={[.022,.50,.023]}/><Pane at={[x,.42,-.02]} size={[.012,.46,.41]}/></group>)}
    <Round at={[0,.67,-.018]} size={[.65,.04,.47]} color="#6d8388"/>
    <Pane at={[0,.42,step===1?.01:.203]} size={[.60,.46,.012]}/>
    {step>=2&&<Vessel at={[0,.22,-.04]} radius={.12} height={.086}/>}
    {step>=3&&<mesh position={[0,.245,-.04]}><sphereGeometry args={[.035,20,12]}/><meshStandardMaterial color="#e9d9b4"/></mesh>}
    <Plaque at={[0,.085,.375]} width={.41} height={.10} title="BAL-01 · MASSA BERSIH" body={['SIAGA','Periksa nol','0,0000 g','Menstabilkan','0,5012 g'][step]}/>
  </group>;
}

export function ColonyCounter({ready,read}:{ready:boolean;read:boolean}){
  return <group><Round at={[0,.09,0]} size={[1.05,.18,.58]} color="#e0e7df"/>
    <group position={[-.18,.185,0]}><Tube at={[0,.02,0]} radius={.25} height={.035} color="#254956"/>
      <Tube at={[0,.046,0]} radius={.214} height={.012} color="#d6c99a"/>
      {[-.12,-.06,0,.06,.12].map(v=><group key={v}><Bar at={[v,.054,0]} size={[.002,.001,2*Math.sqrt(.04-v*v)]} color="#8c8c75"/><Bar at={[0,.054,v]} size={[2*Math.sqrt(.04-v*v),.001,.002]} color="#8c8c75"/></group>)}
      {ready&&[[-.085,.06],[.025,-.08],[.108,.04]].map(([x,z])=><mesh key={x} position={[x,.063,z]}><sphereGeometry args={[.019,15,8]}/><meshStandardMaterial color="#ad612d"/></mesh>)}
      <Vessel at={[0,.03,0]} radius={.216} height={.064}/>
    </group><group position={[.31,.20,.06]} rotation={[-.65,0,0]}><Round size={[.32,.21,.05]} color={ink}/><Plaque at={[0,0,.029]} width={.29} height={.16} title="MB-01 · CITRA" body={read?'3 titik':'Pengamatan'}/></group>
  </group>;
}

function StabilityChamber({pulled}:{pulled:boolean}){
  return <group><Round at={[0,.43,-.11]} size={[.89,.84,.36]} color="#c7d2ce" metal={.54}/>
    <Round at={[-.12,.43,.08]} size={[.58,.70,.035]} color={ink}/>
    {[.19,.39,.59].map(y=><group key={y}><Bar at={[-.12,y,.14]} size={[.52,.014,.20]} color={steel}/>{[-.26,-.09,.075].map(x=><SampleBottle key={x} at={[x,y+.012,.13]} small/>)}</group>)}
    <Pane at={[-.12,.43,.265]} size={[.58,.70,.016]}/>
    <Round at={[.195,.38,.26]} size={[.025,.19,.033]} color={steel} metal={.85}/>
    <Plaque at={[.318,.59,.083]} width={.19} height={.18} title="ST-01" body="30°C · 75%"/>
    <Plaque at={[.318,.33,.083]} width={.19} height={.13} title="REKAMAN" body={pulled?'T3 dipilih':'Log T3'} light/>
  </group>;
}

function LimsTerminal(){
  const record=useQCComplexStore(s=>s.record), saved=requiredLabs(record).filter(l=>record.labs[l].result).length;
  return <group><Round at={[0,.043,.01]} size={[.56,.068,.30]} color={steel}/>
    <Bar at={[0,.24,-.04]} size={[.07,.42,.07]}/>
    <Round at={[0,.50,0]} size={[.94,.56,.08]} color={ink}/>
    <Plaque at={[0,.50,.043]} width={.87} height={.47} title="LIMS · SYN-QC-001" body={record.report?'Review diajukan':saved+' / '+requiredLabs(record).length+' hasil'}/>
    <Round at={[0,.033,.28]} size={[.70,.04,.19]} color="#435e69"/>
    {Array.from({length:12},(_,i)=><Bar key={i} at={[-.29+i*.053,.055,.27]} size={[.039,.009,.09]} color="#9badb1"/>)}</group>;
}

export default function InspectionModel({item,active}:{item:Instrument;active:boolean}){
  const record=useQCComplexStore(s=>s.record), step=useQCComplexStore(s=>s.benchSteps[item.id]??0);
  const lab=item.lab ? record.labs[item.lab] : undefined;
  const sample=lab?.prepared ?? step>=2, powered=lab?.calibrated ?? step>0, running=lab?.running ?? step===3;
  function command(action:'load'|'start'|'stop'){
    const s=useQCComplexStore.getState();
    if(!qcInteractionAllowed()||s.paused||s.room!==item.room||s.focus?.id!==item.id)return;
    if(item.lab){
      if(action==='load'&&!s.record.labs[item.lab].prepared)s.dispatch({type:'prepare',lab:item.lab});
      if(action==='start'&&s.record.labs[item.lab].startedAt===undefined)s.dispatch({type:'run',lab:item.lab});
    }else{
      const expected={load:1,start:2,stop:3}[action];
      s.useAccessory(item.id,expected);
    }
  }
  const demo={powered,sample,sampleUsed:lab?lab.startedAt!==undefined:step>=3,running:running&&active,paused:!active,onCommand:command};
  const id=item.id;
  if(id==='receiving')return <Reception checked={record.sealChecked}/>;
  if(id==='ph')return <PHMeter prepared={sample} read={!!lab?.read} running={running} value={teachingValue(record,'chemistry').toFixed(2)}/>;
  if(id==='balance')return <Balance step={step}/>;
  if(id==='counter')return <ColonyCounter ready={sample} read={!!lab?.read}/>;
  if(id==='chamber')return <StabilityChamber pulled={sample}/>;
  if(id==='lims')return <LimsTerminal/>;
  const galleryId=id==='hplc'?'hplc':id==='uvvis'?'uv-vis':id==='dissolution'?'dissolution':'physical-testing';
  const visual={...galleryRun(galleryId,id),powered,sample,running:running&&active,sampleUsed:demo.sampleUsed,guardClosed:id==='uvvis'?step>=2:sample,tared:step>=2,blank:step===2,flowReady:powered};
  let body;
  if(id==='hplc')body=<group scale={.46} position={[0,-.50,0]}><GalleryHPLC state={visual} active={active} focused completed={!!lab?.read}/></group>;
  else if(id==='uvvis')body=<group scale={1.45}><GallerySpectrometer state={visual} active={active}/></group>;
  else if(id==='dissolution')body=<group scale={1.2}><DissolutionTester position={[0,0,0]} demo={demo}/></group>;
  else if(id==='hardness'){
    const reading=lab?.read?teachingValue(record,'physics').toLocaleString('id-ID')+' N':running?'Mengukur…':sample?'Tablet siap':'Siaga';
    const startReady=active&&record.registered&&!!lab?.calibrated&&lab.clean&&lab.prepared&&lab.startedAt===undefined&&!record.report;
    body=<group scale={1.72} position={[0,.19,0]}>
      <HardnessTester position={[0,0,0]} demo={demo} demoPanel={{
        title:'HT-01 · GAYA PECAH',reading,startReady,
        startControl:face=><QCInteractable ui id="qc-inspection-hardness-start" label="Mulai penguji kekerasan"
          disabled={!startReady} onSelect={()=>command('start')}>{face}</QCInteractable>,
      }}/>
    </group>;
  }else {
    const Tester=id==='friability'?FriabilityTester:DisintegrationTester;
    const scale=id==='disintegration'?1.53:1.72;
    body=<group scale={scale} position={[0,id==='disintegration'?0:.19,0]}><Tester position={[0,0,0]} demo={demo}/></group>;
  }
  return <RoomEquipmentPreview.Provider value={{visual,stores:inertStores}}>{body}</RoomEquipmentPreview.Provider>;
}

