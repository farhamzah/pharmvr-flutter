import { useLayoutEffect, useRef, useSyncExternalStore } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useXR } from '@react-three/xr';
import * as THREE from 'three';
import { CanvasSign } from '../../components/lobby/AtriumPrimitives';
import { isPresentationPaused, subscribePresentationPause } from '../player-resume-r01/presentationPause';
import { ROOMS } from './layout';
import { inInstrumentReach, instrumentById, roomInstruments, type Instrument } from './instrumentCatalog';
import InspectionModel from './InspectionModels';
import { Bar, Round } from './PremiumKit';
import QCInteractable from './QCInteractable';
import { useQCComplexStore } from './store';
import { WorldPanel } from './Workstations';
import { qcInteractionAllowed } from './hostBoundary';
import { elapsedRun, LAB_PROTOCOLS } from './domain';

export function InstrumentTargets(){
  const room=useQCComplexStore(s=>s.room), panel=useQCComplexStore(s=>s.panel);
  const position=useQCComplexStore(s=>s.position), inspect=useQCComplexStore(s=>s.inspect);
  if(panel)return null;
  return <>{roomInstruments(room).filter(item=>inInstrumentReach(item,room,position)).map(item=>
    <group key={item.id} position={item.position}>
      <QCInteractable id={'qc-inspect-'+item.id} label={'Periksa '+item.name} type="hotspot" onSelect={()=>inspect(item.id)}>
        {({hovered})=><group>
          <mesh><sphereGeometry args={[.34,12,8]}/><meshBasicMaterial transparent opacity={0} depthWrite={false}/></mesh>
          <group position={[0,.36,0]}><mesh><sphereGeometry args={[hovered?.065:.043,16,12]}/><meshStandardMaterial color={hovered?'#ffe1a0':'#65d4c0'} emissive="#188d76" emissiveIntensity={.45}/></mesh></group>
        </group>}
      </QCInteractable>
    </group>)}</>;
}

function SpatialButton({id,text,y,x=0,width=.55,onSelect}:{id:string;text:string;y:number;x?:number;width?:number;onSelect:()=>void}){
  return <group position={[x,y,.02]}><QCInteractable ui id={'qc-inspection-'+id} label={text} onSelect={onSelect}>
    <CanvasSign text={text} width={width} height={.097} bg="#215865"/>
  </QCInteractable></group>;
}
function SpatialDesk({item}:{item:Instrument}){
  const s=useQCComplexStore(), part=s.focus?.part??null, step=s.benchSteps[item.id]??0;
  const room=ROOMS.find(r=>r.id===item.room)!;
  return <group position={[.43,.09,.16]}>
    <CanvasSign text={item.name} sub={part===null?item.tag:item.parts[part][0]} width={.69} height={.15} bg="#153b46"/>
    <SpatialButton id="part" text={part===null?'Periksa bagian':item.parts[(part+1)%3][0]} y={-.14} x={-.16} width={.32} onSelect={()=>s.adjustView(part===null?0:(part+1)%3)}/>
    <SpatialButton id="rotate" text="Putar alat" y={-.14} x={.18} width={.31} onSelect={()=>s.adjustView('turn')}/>
    {item.exercise?<group position={[0,-.31,0]}>
      <CanvasSign text={step===4?item.exercise.observation:item.task} width={.68} height={.19} bg="#183b43"/>
      {step<4&&<SpatialButton id="operate" text={!s.record.registered?'Perlu registrasi sampel':item.exercise.steps[step]} y={-.19} onSelect={()=>s.useAccessory(item.id,step)}/>}
    </group>:<group position={[0,-.43,0]} scale={.236}><Bar at={[0,-.25,-.02]} size={[2.94,3.0,.035]} color="#173843"/><WorldPanel key={item.id} room={room}/></group>}
    <SpatialButton id="close" text="Kembali ke ruang" y={-.87} onSelect={()=>s.openPanel(null)}/>
  </group>;
}

function BenchKey({item}:{item:Instrument}){
  const s=useQCComplexStore(), lab=item.lab, progress=lab&&s.record.labs[lab];
  const step=s.benchSteps[item.id]??0;
  if(!s.record.registered||s.record.report)return null;
  let label:string, operate:()=>void;
  if(item.exercise&&step<4){
    label=item.exercise.steps[step];operate=()=>s.useAccessory(item.id,step);
  }else if(lab&&progress&&!progress.result&&!progress.read){
    const type=!progress.calibrated?'check-equipment':!progress.clean?'check-clean':!progress.prepared?'prepare':
      progress.startedAt===undefined?'run':'read';
    if(item.id==='hardness'&&type==='run')return null;
    const titles={'check-equipment':'Periksa status alat','check-clean':'Periksa kebersihan',prepare:'Siapkan sampel',run:'Mulai simulasi',read:'Baca hasil'};
    label=titles[type];
    operate=()=>{
      if(type==='read'&&elapsedRun(progress)<LAB_PROTOCOLS[lab].seconds*1000)return;
      s.dispatch({type,lab});
    };
  }else return null;
  return <group position={[.19,-.083,.444]}>
    <QCInteractable ui id="qc-inspection-bench-key" label={label} onSelect={operate}>
      <CanvasSign text={label} width={.60} height={.088} bg="#1a615d"/>
    </QCInteractable>
  </group>;
}

function InspectionStage({item}:{item:Instrument}){
  const rig=useRef<THREE.Group>(null), direction=useRef(new THREE.Vector3());
  const { camera,size }=useThree(), {isPresenting}=useXR();
  const stereo=useQCComplexStore(s=>s.cardboard)||isPresenting, focus=useQCComplexStore(s=>s.focus)!;
  const paused=useSyncExternalStore(subscribePresentationPause,isPresentationPaused);
  const panelCompact=size.width<=720 && size.height>size.width;
  // The inspection surface moves to the viewer. The shared player and tracked headset pose stay untouched.
  function place(){
    if(!rig.current)return;
    camera.getWorldPosition(rig.current.position);
    camera.getWorldQuaternion(rig.current.quaternion);
    if(stereo){
      camera.getWorldDirection(direction.current);
      rig.current.rotation.set(0,Math.atan2(-direction.current.x,-direction.current.z),0,'YXZ');
    }
    rig.current.translateZ(stereo?-1.48:-1.72);
  }
  useLayoutEffect(place,[camera,stereo]);
  useFrame(()=>{if(!stereo)place();});
  const halfH=1.72*Math.tan(THREE.MathUtils.degToRad((camera as THREE.PerspectiveCamera).fov||60)/2);
  const halfW=halfH*size.width/Math.max(1,size.height);
  const sheetWidth=Math.min(410,size.width*.42);
  const x=stereo?-.37:panelCompact?0:-halfW*sheetWidth/size.width;
  const y=stereo?.10:panelCompact?halfH*.47:0;
  const fit=stereo?.65:panelCompact?Math.min(halfW*1.20,halfH*.56):Math.min(halfW*(1-sheetWidth/size.width)*1.40,halfH*1.08);
  const target=focus.part===null?[0,.36,0]:item.parts[focus.part][2];
  const zoom=focus.part===null?1:panelCompact?1.29:1.56;
  const visuallyActive=!paused&&qcInteractionAllowed();
  return <group ref={rig} name="QC.Inspection">
    {!stereo&&<mesh position={[0,0,-1.48]}><planeGeometry args={[22,9]}/><shaderMaterial toneMapped={false}
      vertexShader={'varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}'}
      fragmentShader={'varying vec2 vUv; void main(){float h=smoothstep(.31,.72,vUv.y);float light=exp(-18.0*distance(vUv,vec2(.48,.56)));vec3 c=mix(vec3(.48,.61,.62),vec3(.79,.85,.82),h)+light*.09;gl_FragColor=vec4(c,1.0);}'}/></mesh>}
    <group position={[x,y,0]} scale={fit}>
      <group rotation={[.22,focus.angle*Math.PI/4-.13,0]} scale={zoom}>
        <group position={[-target[0],-target[1],-target[2]]}>
          <Round at={[0,-.061,0]} size={[1.47,.105,.86]} color="#728c90" metal={.37} rough={.40}/>
          <Bar at={[0,-.065,.436]} size={[1.40,.015,.009]} color="#c3d8cd" metal={.65}/>
          <InspectionModel item={item} active={visuallyActive}/>
          {(focus.part===null||stereo)&&<BenchKey item={item}/>}
          {item.parts.map(([label,,point],i)=><group key={label} position={point}>
            <QCInteractable ui id={'qc-inspection-detail-'+i} label={label} onSelect={()=>useQCComplexStore.getState().adjustView(i)}>
              {({hovered})=><mesh><sphereGeometry args={[.059,12,8]}/><meshBasicMaterial color="#e3ab55" transparent opacity={hovered?.48:0} depthWrite={false}/></mesh>}
            </QCInteractable>
          </group>)}
          {focus.part!==null&&<mesh position={[target[0],target[1],target[2]+.045]} rotation={[0,0,0]}>
            <torusGeometry args={[.054,.004,8,32]}/><meshBasicMaterial color="#e7ae48" depthTest={false} toneMapped={false}/>
          </mesh>}
        </group>
      </group>
      <pointLight position={[-1.3,1.6,1.2]} color="#fff1d6" intensity={3.0} distance={6}/>
      <pointLight position={[1.1,.9,.7]} color="#e6f9ff" intensity={2} distance={5}/>
    </group>
    {stereo&&!paused&&<SpatialDesk item={item}/>}
  </group>;
}
export default function InstrumentWorld(){
  const focus=useQCComplexStore(s=>s.focus);
  return focus?<InspectionStage item={instrumentById[focus.id]}/>:<InstrumentTargets/>;
}

