import { Component, Suspense, lazy, useEffect, useLayoutEffect, useMemo, useRef, type ReactNode, type RefObject } from 'react';
import { Html, Line } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { Color, CurvePath, LineCurve3, PerspectiveCamera, Vector3, type Group } from 'three';
import { CanvasSign } from '../../components/lobby/AtriumPrimitives';
import { ComponentLocator } from '../../components/scene-ui/ComponentLocator';
import PremiumTouchTarget from '../../components/navigation/PremiumTouchTarget';
import { useAppStore } from '../../stores/useAppStore';
import { TabletPress } from '../learning-gallery-r01/Machines';
import type { GalleryMachineControls, GalleryRun, MachineCommand } from '../learning-gallery-r01/galleryEquipment';
import { isMixingKind, type MixingReadings } from '../learning-gallery-r01/galleryMixing';
import { rdCanInput } from '../rd-complex-r01/store';
import type { Part, Station, XYZ } from './catalogue';
import {RotaryTooling} from '../rd-wave7-object-activities/DetailedWorkbench';
import type {PressDemonstration} from './pressLesson';
import { fluidBedMovingPart } from './privateFbd';

const lensLayer = 13;
const roomColour = new Color('#c4d3d5');
const leaveReady = () => undefined;
const ignoreRay = () => null;
const toolingOrigin:XYZ=[0,.89,.40];
const toolingScale=2.65;
const toolingPoints:XYZ[]=[[-.15,.49,.02],[-.153,.353,.12],[0,.23,.15],[.13,.27,.08],[.05,.16,.12],
  [.049,.40,.12],[.134,.405,.005],[.132,.31,.045],[.20,.185,.19],[.21,.48,.19]];
const CapsulePracticeModel=lazy(()=>import('../learning-gallery-r01/CapsulePracticeModel'));
const GalleryFinalMixingMachine=lazy(()=>import('../learning-gallery-r01/GalleryFinalMixingMachine'));
const LabRoomEquipment=lazy(()=>import('../learning-gallery-r01/LabRoomEquipment'));
const ProductionRoomEquipment=lazy(()=>import('../learning-gallery-r01/ProductionRoomEquipment'));
const PrivateFbdModel=lazy(()=>import('./PrivateFbdModel'));

function LoadedModel({children,onReady}:{children:ReactNode;onReady:(ready:boolean)=>void}){
  useLayoutEffect(()=>{
    onReady(true);
    return()=>onReady(false);
  },[onReady]);
  return <>{children}</>;
}

class ModelBoundary extends Component<{children: ReactNode}, {failed: boolean}> {
  state = {failed: false};
  static getDerivedStateFromError() { return {failed: true}; }
  render() {
    return this.state.failed
      ? <Html center><p role="alert" className="rd-w7-load">Model alat gagal dimuat. Tutup lalu buka kembali.</p></Html>
      : this.props.children;
  }
}

function Lens({machine,station,focus,angle}: {machine: RefObject<Group>; station: Station; focus: Part|null; angle: number}) {
  const { gl, events, setEvents, raycaster } = useThree();
  const lens = useMemo(() => new PerspectiveCamera(47,1,.025,50), []);
  const target = useMemo(() => new Vector3(), []);
  const position = useMemo(() => new Vector3(...station.at), [station]);
  useEffect(() => {
    const previous = events.compute;
    const mask = raycaster.layers.mask;
    raycaster.layers.set(lensLayer);
    setEvents({
      compute: (event, state) => {
        const rect = gl.domElement.getBoundingClientRect();
        const x = typeof event.clientX === 'number' ? event.clientX - rect.left : event.offsetX;
        const y = typeof event.clientY === 'number' ? event.clientY - rect.top : event.offsetY;
        state.pointer.set(x / Math.max(rect.width,1) * 2 - 1, 1 - y / Math.max(rect.height,1) * 2);
        state.raycaster.setFromCamera(state.pointer,lens);
      },
    });
    return () => {
      setEvents({compute: previous});
      raycaster.layers.mask = mask;
    };
  }, [gl, lens, raycaster, setEvents]); // The prior event handler is restored when the lens closes.

  useFrame(({scene,camera,size}) => {
    if (!machine.current || gl.xr.isPresenting) {
      gl.render(scene,camera);
      return;
    }
    // Detail meshes may mount lazily or appear as a result leaving the instrument.
    machine.current.traverse(node => { if (!node.layers.isEnabled(lensLayer)) node.layers.enable(lensLayer); });
    lens.layers.set(lensLayer);
    const portrait = size.width < 730 && size.height > size.width;
    const aspect = Math.max(.25,size.width / Math.max(1,size.height));
    target.set(...(focus?.point ?? [0, station.area==='testing'?1.53:1.36, .21] as XYZ));
    target.multiplyScalar(station.scale).add(position);
    const distance = (focus ? (station.area==='testing' ? 1.63 : 1.86) : station.area==='testing' ? 2.9 : 3.55) * Math.max(1,.87/aspect);
    lens.position.set(target.x + Math.sin(angle)*distance, target.y + .26*distance,
      target.z + Math.cos(angle)*distance);
    lens.lookAt(target);
    lens.aspect = aspect;
    lens.updateProjectionMatrix();
    if (portrait) lens.projectionMatrix.elements[9] = -.38;
    else lens.projectionMatrix.elements[8] = size.width >= 730 ? .30 : .24;
    lens.projectionMatrixInverse.copy(lens.projectionMatrix).invert();
    lens.updateMatrixWorld();
    const background = scene.background;
    scene.background = roomColour;
    try { gl.render(scene,lens); }
    finally { scene.background = background; }
  },1);
  return null;
}

function AttachLights() {
  const light = useRef<Group>(null);
  useLayoutEffect(() => { light.current?.traverse(node => node.layers.set(lensLayer)); }, []);
  return <group ref={light}>
    <ambientLight intensity={1.05} color="#e2f4f7"/>
    <directionalLight position={[2,4,4]} intensity={2.2} color="#eaf9ff"/>
  </group>;
}

function Instrument({station,run,active,send,read}: {
  station:Station; run:GalleryRun; active:boolean; send:GalleryMachineControls; read:(readings:MixingReadings)=>void;
}) {
  if (station.exhibit==='mixing' && isMixingKind(run.device)) {
    return <GalleryFinalMixingMachine kind={run.device} state={run} active={active} onOperate={send} onReady={leaveReady} onReadings={read}/>;
  }
  if (station.exhibit==='tabletting') {
    return <TabletPress running={run.running} detail guardClosed={run.guardClosed} active={active}/>;
  }
  if (station.exhibit==='capsule') {
    return <CapsulePracticeModel id="capsule" run={run} active={active} onOperate={send} onReady={leaveReady}/>;
  }
  if (station.area==='testing') return <LabRoomEquipment state={run} active={active} focused onOperate={send}/>;
  return <ProductionRoomEquipment state={run} active={active} onOperate={send}/>;
}

function ProcessTrace({station,run,paused}:{station:Station;run:GalleryRun;paused:boolean}){
  const pulses=useRef<Group>(null);
  const position=useMemo(()=>new Vector3(),[]);
  const clock=useRef(0);
  const {line,segments,signal}=useMemo(()=>{
    const indices=station.id==='hplc'?[1,0,2]:[0,1,2,3];
    const line=indices.map(i=>new Vector3(...station.parts[i].point));
    line.forEach(v=>{v.z=Math.max(.78,v.z+.12);});
    const segments=new CurvePath<Vector3>();
    for(let i=1;i<line.length;i++)segments.add(new LineCurve3(line[i-1],line[i]));
    const signal=station.id==='hplc'?[line[line.length-1],new Vector3(...station.parts[3].point).setZ(.78)]:null;
    return {line,segments,signal};
  },[station]);
  const flowing=run.running||station.id==='hplc'&&run.flowReady;
  useFrame((_,dt)=>{
    if(!pulses.current||!flowing||paused)return;
    clock.current=(clock.current+Math.min(dt,.05)*.45)%1;
    pulses.current.children.forEach((dot,i)=>{
      const t=(clock.current+i*.245)%1;
      segments.getPoint(t,position);
      dot.position.copy(position);
    });
  });
  return <group name={'rd-w8-process-trace-'+station.id} userData={{ignoreGaze:true}}>
    <Line points={line} color="#65e3be" lineWidth={2} depthTest={false} raycast={ignoreRay}/>
    {signal&&<Line points={signal} color="#ffd487" lineWidth={1.8} dashed dashSize={.06} gapSize={.045} depthTest={false} raycast={ignoreRay}/>}
    <group ref={pulses} visible={flowing}>
      {[0,1,2,3].map(i=><mesh key={i} raycast={ignoreRay} renderOrder={18}>
        <sphereGeometry args={[.029,10,6]}/><meshBasicMaterial color="#defbff" depthTest={false}/>
      </mesh>)}
    </group>
    <CanvasSign text={station.id==='hplc'?'Fase gerak · sinyal detektor':'Hopper · rotor · ayakan'} width={1.12} height={.13}
      position={[line[0].x,line[0].y-.19,line[0].z]} bg="#12576a"/>
  </group>;
}

export default function StationView({station,run,paused,inputLock,focus,angle,select,send,read,onReady,showTrace=false,pressLesson}: {
  station: Station; run: GalleryRun; paused: boolean; inputLock: boolean; focus: number|null; angle: number;
  select: (index: number|null) => void; send: GalleryMachineControls; read: (readings: MixingReadings) => void;
  onReady:(ready:boolean)=>void;
  showTrace?:boolean;
  pressLesson?:{pressure:number;example:PressDemonstration};
}) {
  const machine = useRef<Group>(null);
  const spatial = useAppStore(s=>s.platform==='cardboard'||s.isVRActive);
  const viewParts=pressLesson?station.parts.map((part,index)=>{
    const point=toolingPoints[index];
    return point?{...part,point:point.map((value,axis)=>value*toolingScale+toolingOrigin[axis]) as XYZ}:part;
  }):station.id==='fbd'&&!run.guardClosed
    ? station.parts.map((part,index)=>({...part,point:fluidBedMovingPart(part.point,index)}))
    : station.parts;
  const selected = focus===null ? null : viewParts[focus];
  const interactive = () => !paused && rdCanInput();
  const command = (name: MachineCommand) => () => send(station.exhibit,name);
  return <>
    <group ref={machine} name={'rd-w7-machine-'+station.id} position={station.at} scale={station.scale}
      userData={{stationId:station.id,running:run.running,focus,phase:run.granulation?.phase,wetLoad:run.granulation?.loadKg}}>
      {!spatial&&<AttachLights/>}
      <group name={'rd-w7-body-'+station.id}>
        <ModelBoundary><Suspense fallback={<CanvasSign text="Menyiapkan alat" position={[0,1.7,.9]} width={1.8} height={.3}/>}>
          <LoadedModel onReady={onReady}>
            {pressLesson?<group position={toolingOrigin} scale={toolingScale}>
              <RotaryTooling step={0} pressure={pressLesson.pressure} example={pressLesson.example} running={run.running} paused={paused}/>
            </group>:station.id==='fbd'
              ? <PrivateFbdModel run={run} active={!paused&&!inputLock} paused={paused} focus={focus} showTrace={showTrace} send={send}/>
              : <Instrument station={station} run={run} active={!paused&&!inputLock} send={send} read={read}/>}
          </LoadedModel>
        </Suspense></ModelBoundary>
      </group>
      {showTrace&&['hplc','dry-mill','wet-screen'].includes(station.id)&&<ProcessTrace station={station} run={run} paused={paused}/>}
      {!run.running&&viewParts.map((part,index) => {
        const [x,y,z] = part.point;
        const position: XYZ = [x,y,Math.max(z+.12,.74)];
        const highlighted=focus===index;
        return <group key={part.name} name={'rd-w7-part-'+station.id+'-'+index}>
          {(!selected||highlighted)&&<PremiumTouchTarget ui id={'rd-w7-part-'+station.id+'-'+index}
            label={'Fokus '+part.name} canActivate={interactive} onSelect={()=>select(highlighted?null:index)}>
            <mesh position={position}>
              <sphereGeometry args={[.084,12,8]}/>
              <meshBasicMaterial transparent opacity={0} depthWrite={false}/>
            </mesh>
            <ComponentLocator point={part.point} anchor={position} selected={highlighted}/>
          </PremiumTouchTarget>}
        </group>;
      })}
      {station.exhibit==='tabletting'&&
        <group position={[1.25,1.03,.94]}>
          {([
            ['power',run.powered?'DAYA AKTIF':'DAYA','#19546c'],
            ['guard',run.guardClosed?'BUKA GUARD':'TUTUP GUARD','#674f32'],
            [run.running?'stop':'start',run.running?'STOP':'START',run.running?'#9c4135':'#177962'],
          ] as [MachineCommand,string,string][]).map(([action,label,color],i)=>
            <PremiumTouchTarget ui key={action} id={'rd-w7-press-'+action} label={label} canActivate={interactive} onSelect={command(action)}>
              <group position={[0,-.19*i,0]}>
                <mesh><boxGeometry args={[.49,.15,.04]}/><meshStandardMaterial color={color}/></mesh>
                <CanvasSign text={label} position={[0,0,.028]} width={.46} height={.12} bg={color}/>
              </group>
            </PremiumTouchTarget>)}
        </group>}
    </group>
    {!spatial&&<Lens machine={machine} station={station} focus={selected} angle={angle}/>}
  </>;
}
