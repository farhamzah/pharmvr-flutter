import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createPortal, useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { CanvasSign } from '../../components/lobby/AtriumPrimitives';
import { Euler, Quaternion, Raycaster, Vector2, Vector3, type Group, type Mesh, type PerspectiveCamera } from 'three';
import { useXR, useXREvent, type XRController } from '@react-three/xr';
import UnifiedInteractable from '../../components/navigation/UnifiedInteractable';
import {fitSpatialPanel} from '../../components/scene-ui/spatialPanelPlacement';
import { useAppStore } from '../../stores/useAppStore';
import { activityCatalog, type ActivityId } from '../rd-wave6-activities/catalog';
import type { PracticeRun } from '../rd-wave6-activities/practiceRun';
import type { DeviceInputMethod, Selection, WorkbenchPick } from './gestures';
import { scenePlans, type Motion, type Procedure, type Tool, type Workbench } from './scenePlans';
import { Round, Solid, ToolModel, ToolTag, type Point } from './ToolModels';
import {BenchTool} from './DetailedWorkbench';
import {FocusedDoeRun, FocusedMold, FocusedVessel} from './LabWorkbench';
import {mechanismInspections, observedPartReadings, type MachineInspection} from './mechanismInspection';

const workX = [-.88, 0, .88];
const toolPosition = (index: number): Point => [workX[index % 3], index < 3 ? .24 : -.51, index < 3 ? -.16 : .12];
const visibleRange = 1.48;

type ScreenPick = {
  id: string;
  source: boolean;
  needsContacts: boolean;
  activate: (method: DeviceInputMethod, intent?: 'hold') => void;
};

const inputMethods = {desktop:'pointer',mobile:'touch','cardboard-gaze':'orientation_gaze','headset-controller':'xr_ray','headset-gaze':'xr_gaze'} as const;

function ViewportWorkbench({ children, picking }: { children: ReactNode; picking: boolean }) {
  const root = useRef<Group>(null);
  const offset = useMemo(() => new Vector3(), []);
  const cameraRotation = useMemo(() => new Quaternion(), []);
  const gazeDirection = useMemo(() => new Euler(), []);
  const { gl, camera } = useThree();
  const { isPresenting } = useXR();
  const stereo = useAppStore(s => s.platform === 'cardboard');
  const spatial = stereo || isPresenting;
  const anchored = useRef(false);
  useEffect(() => { anchored.current = false; }, [spatial, stereo]);
  useFrame(({ camera, size, scene }) => {
    if (!root.current) return;
    if (spatial) {
      if (anchored.current) return;
      const origin = isPresenting ? gl.xr.getCamera() : camera;
      const head=origin.getWorldPosition(root.current.position);
      origin.getWorldQuaternion(cameraRotation);
      gazeDirection.setFromQuaternion(cameraRotation, 'YXZ');
      root.current.rotation.set(0, gazeDirection.y, 0, 'YXZ');
      offset.set(-.39, -.10, -1.67).applyQuaternion(root.current.quaternion);
      root.current.position.copy(head).add(offset);
      const anchorOrigin=origin.getWorldPosition(offset);
      fitSpatialPanel(root.current,anchorOrigin,scene,{left:-1.43,right:1.43,bottom:-.82,top:.94},.42);
      anchored.current = true;
      return;
    }
    const portrait = size.width <= 650 && size.height >= size.width;
    const panelWidth = portrait ? 0 : size.height <= 460
      ? Math.min(size.width * .48, 390) + 14
      : Math.min(415, size.width * .47) + 19;
    const benchWidth = size.width - panelWidth;
    const scaleY = 2 * visibleRange * Math.tan(((camera as PerspectiveCamera).fov || 55) * Math.PI / 360);
    const unitsPerPixel = scaleY / Math.max(size.height, 1);
    const benchHeight = size.height * (portrait ? .52 : .82);
    const fit = Math.min(benchWidth * .885 / 2.76, benchHeight / 1.55) * unitsPerPixel;
    camera.getWorldQuaternion(cameraRotation);
    camera.getWorldPosition(root.current.position);
    offset.set(-panelWidth * .5 * unitsPerPixel, portrait ? scaleY * .230 : -scaleY * .025, -visibleRange);
    root.current.position.add(offset.applyQuaternion(cameraRotation));
    root.current.quaternion.copy(cameraRotation);
    root.current.scale.setScalar(fit);
  });
  useEffect(() => {
    if (!picking || spatial) return;
    const canvas = gl.domElement;
    const ray = new Raycaster();
    const pointer = new Vector2();
    let press: { id: number; x: number; y: number; hit: ScreenPick } | null = null;
    let consumeClick = false;
    function pickAt(event: PointerEvent) {
      if (!root.current || gl.xr.isPresenting) return undefined;
      const rect = canvas.getBoundingClientRect();
      root.current.updateMatrixWorld(true);
      camera.updateMatrixWorld();
      pointer.set((event.clientX-rect.left)*2/rect.width-1,1-(event.clientY-rect.top)*2/rect.height);
      ray.setFromCamera(pointer,camera);
      const targets: Mesh[] = [];
      root.current.traverse(item => {
        if (item.userData.workbenchPick) targets.push(item as Mesh);
      });
      return ray.intersectObjects(targets,false)[0]?.object.userData.workbenchPick as ScreenPick|undefined;
    }
    function down(event: PointerEvent) {
      consumeClick = false;
      if (event.button!==0 || press) return;
      const hit=pickAt(event);
      if (!hit) return;
      press={id:event.pointerId,x:event.clientX,y:event.clientY,hit};
      event.stopImmediatePropagation();
    }
    function up(event: PointerEvent) {
      const previous=press;
      if(!previous||previous.id!==event.pointerId)return;
      press=null;
      consumeClick=true;
      event.stopImmediatePropagation();
      const hit=pickAt(event);
      const method=event.pointerType==='touch'||event.pointerType==='pen'?'touch':'pointer';
      if(Math.hypot(event.clientX-previous.x,event.clientY-previous.y)<11) {
        if (hit?.id===previous.hit.id) hit.activate(method);
      } else if (method==='touch' && previous.hit.source && hit && hit.id!==previous.hit.id) {
        previous.hit.activate(method,'hold');
        if (!previous.hit.needsContacts) hit.activate(method);
      }
    }
    function click(event: MouseEvent) {
      if(consumeClick){consumeClick=false;event.stopImmediatePropagation();}
    }
    function clear() {press=null;consumeClick=false;}
    canvas.addEventListener('pointerdown',down,true);
    canvas.addEventListener('pointerup',up,true);
    canvas.addEventListener('click',click,true);
    canvas.addEventListener('pointercancel',clear,true);
    window.addEventListener('blur',clear);
    return () => {
      canvas.removeEventListener('pointerdown',down,true);
      canvas.removeEventListener('pointerup',up,true);
      canvas.removeEventListener('click',click,true);
      canvas.removeEventListener('pointercancel',clear,true);
      window.removeEventListener('blur',clear);
    };
  }, [picking,gl,camera,spatial]);
  return <group ref={root} name="RD.ObjectWorkbench" position={[0, -100, 0]} userData={{sceneUI:true}}>{children}</group>;
}

function PickTarget({ id, label, at, enabled, activate, children, source=false, needsContacts=false, onGrip, onRelease,
  hitWidth = .68, hitHeight = .56, compact = false }: {
  id: string; label: string; at: Point; enabled: boolean; activate: ScreenPick['activate'];
  source?:boolean; needsContacts?:boolean;
  onGrip?: (controller:XRController)=>void; onRelease?: (controller:XRController)=>void;
  children: ReactNode; hitWidth?: number; hitHeight?: number; compact?: boolean;
}) {
  return <group position={at}>
    <UnifiedInteractable id={'w7-object-' + id} label={label} type="hotspot" ui disabled={!enabled}
      onGrip={onGrip} onRelease={onRelease}
      onSelect={input=>{if(input)activate(inputMethods[input.mode]);}}>
      <group onClick={event => {
        if (event.delta > 8 || !enabled) event.stopPropagation();
      }}>
        <mesh name={'w7-object-hit-' + id} userData={{workbenchPick:enabled?{id,source,needsContacts,activate}:null}}
          position={compact ? [0, 0, .021] : [0, hitHeight * .28, .215]}>
          <boxGeometry args={[hitWidth, hitHeight, compact ? .033 : .10]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
        {children}
      </group>
    </UnifiedInteractable>
  </group>;
}

type InspectedTool = {tool: Tool; definition: MachineInspection};

function InspectionButton({ id, text, at, action, width = .61, disabled = false }: {
  id: string; text: string; at: Point; action: () => void; width?: number; disabled?: boolean;
}) {
  return <PickTarget id={id} label={text} at={at} enabled={!disabled} activate={action} hitWidth={width} hitHeight={.128} compact>
    <CanvasSign text={text} width={width} height={.112} bg="#244f60" />
  </PickTarget>;
}

function MechanismInspection({ id, entry, run, paused, close }: {
  id: ActivityId; entry: InspectedTool; run?: PracticeRun; paused: boolean; close: () => void;
}) {
  const presenting = useXR(state => state.isPresenting);
  const cardboard = useAppStore(state => state.platform === 'cardboard');
  const portrait = useThree(({size}) => size.width <= 650 && size.height >= size.width);
  const narrow = useThree(({size}) => size.width <= 900 && size.height <= 460);
  const screenReadout = !presenting && !cardboard && (portrait || narrow);
  const [partId, setPartId] = useState('');
  const [angle, setAngle] = useState(0);
  const [replay, setReplay] = useState(0);
  const [key, , kind] = entry.tool;
  const { title, parts, replay: replayLabel } = entry.definition;
  const selected = parts.find(part => part.id === partId);
  const readout = observedPartReadings(selected, run?.facts ?? {});
  const prefix = `${id}-inspect-${key}`;
  const turnModel = (direction: number) => setAngle(current => Math.max(-.49, Math.min(.49, current + direction * .245)));
  return <group name={'W11.Inspection.' + key}>
    <Solid at={[0, .064, -.248]} size={[2.66, 1.44, .098]} color="#acc2c6" />
    <Solid at={[-.511, -.534, .005]} size={[1.60, .073, .65]} color="#687e88" />
    <CanvasSign text={title} width={1.55} height={.144} position={[-.530, .688, .164]} bg="#173f50" />
    <group position={[-.565, -.498, .035]} rotation={[0, angle, 0]} scale={1.95} name="W11.Inspection.Orientation">
      <BenchTool id={id} tool={key} kind={kind} run={run} filled={false} ovula={id === 'S13-OVU'} paused={paused} sequence={replay} />
      {parts.map(part => {
        const active = part.id === partId;
        return <PickTarget key={part.id} id={`${prefix}-part-${part.id}`} label={part.title} at={part.at} enabled={!paused}
          activate={() => setPartId(part.id)} hitWidth={.066} hitHeight={.062} compact>
          <mesh name={`W11.Inspection.Hotspot.${part.id}`} renderOrder={54}>
            <ringGeometry args={[.021, .029, 16]} />
            <meshBasicMaterial color={active ? '#f7c77c' : '#75e0d8'} side={2} depthTest={false} depthWrite={false} toneMapped={false} />
          </mesh>
          <mesh renderOrder={54} position={[0, 0, .001]}>
            <circleGeometry args={[.010, 12]} />
            <meshBasicMaterial color={active ? '#f7c77c' : '#32535e'} side={2} depthTest={false} depthWrite={false} toneMapped={false} />
          </mesh>
        </PickTarget>;
      })}
    </group>
    <Solid at={[.731, .183, .133]} size={[1.087, .802, .066]} color="#dbe5e4" />
    <CanvasSign text={selected?.title ?? 'Pilih komponen pada model'} width={1.03} height={.122} position={[.732, .511, .175]} bg="#234f60" />
    {selected && <group name={`W11.Inspection.Selected.${selected.id}`}>
      {screenReadout ? !paused && <Html center position={portrait ? [0,-1.29,.18] : [.732,.287,.19]} zIndexRange={[9,1]} style={{pointerEvents:'none'}}>
        <div role="status" aria-label="Keterangan komponen" style={{width:portrait?'min(88vw, 360px)':'min(20vw, 172px)',
          padding:portrait?'7px 10px':'6px',background:'#e8efec',color:'#173f50',border:'1px solid #b4cbca',
          borderRadius:6,font:`${portrait?13:11}px/1.3 system-ui,sans-serif`,boxSizing:'border-box'}}>
          {portrait && <strong>{selected.title}</strong>}
          <div>{selected.mechanism}</div>
          {readout && <div style={{fontWeight:600,marginTop:4}}>{readout}</div>}
        </div>
      </Html> : <>
        <CanvasSign text={selected.mechanism} wrap width={1.034} height={.294} position={[.732, .282, .178]} bg="#e8efec" fg="#173f50" />
        {readout && <CanvasSign text={readout} wrap width={1.034} height={.169} position={[.732, .035, .178]} bg="#d1e5e2" fg="#173f50" />}
      </>}
    </group>}
    <InspectionButton id={`${prefix}-close`} text="Kembali ke meja" at={[.752, -.475, .216]} width={1.006} action={close} disabled={paused} />
    <InspectionButton id={`${prefix}-left`} text="Putar kiri" at={[-.993, -.648, .242]} width={.47} action={() => turnModel(-1)} disabled={paused || angle <= -.49} />
    <InspectionButton id={`${prefix}-right`} text="Putar kanan" at={[-.196, -.648, .242]} width={.47} action={() => turnModel(1)} disabled={paused || angle >= .49} />
    {replayLabel && <InspectionButton id={`${prefix}-replay`} text={replayLabel} at={[.732, -.171, .207]} width={.95}
      action={() => setReplay(current => current + 1)} disabled={paused} />}
  </group>;
}

function MotionWitness({ from, to, motion, paused, supply }: {
  from: Point; to: Point; motion: Motion; paused: boolean; supply?: number | string | null;
}) {
  const layer = useRef<Group>(null);
  const elapsed = useRef(0);
  const amount = typeof supply === 'number' ? Math.max(.75, Math.min(1.55, 1 + Math.log10(Math.max(1, supply)) * .24)) : 1;
  useFrame((_, dt) => {
    const group = layer.current;
    if (!group || paused) return;
    const time = elapsed.current += Math.min(dt, .045);
    group.visible = time <= .75;
    if (!group.visible) return;
    group.children.forEach((dot, index) => {
      const phase = Math.max(0, Math.min(1, time * amount * 2.1 - index * .077));
      const angle = phase * Math.PI * 4 + index;
      const spin = motion === 'spin' ? .18 : 0;
      const press = motion === 'press' ? .23 * Math.max(0, Math.sin(phase * Math.PI)) : 0;
      dot.position.set(
        from[0] + phase * (to[0] - from[0]) + spin * Math.sin(angle),
        from[1] + phase * (to[1] - from[1]) + .27 + Math.sin(phase * Math.PI) * (motion === 'flow' ? .27 : .105) + press,
        from[2] + phase * (to[2] - from[2]) + .25 + spin * Math.cos(angle),
      );
      dot.scale.setScalar(.76 + .24 * Math.sin(phase * Math.PI));
    });
  });
  const color = motion === 'warm' ? '#e5a25f' : motion === 'cool' ? '#83d0e8'
    : motion === 'scan' || motion === 'draw' ? '#54d7c0' : '#e6c17b';
  return <group ref={layer} name={'RD.ProcessMotion.' + motion}>
    {Array.from({ length: motion === 'flow' ? 9 : 6 }, (_, index) => <mesh key={index} raycast={() => {}}>
      <sphereGeometry args={[motion === 'flow' ? .038 : .027, 8, 6]} />
      <meshBasicMaterial color={color} />
    </mesh>)}
  </group>;
}

function Stations({ id, tool, count, visited, paused, ovula, hideGuidance, loadedVessels, doeFirstRun, onPick,onRelease }: {
  id: string; tool: Tool; count: number; visited: readonly number[];
  paused: boolean; ovula: boolean; hideGuidance: boolean; loadedVessels: boolean; doeFirstRun: number; onPick: WorkbenchPick;
  onRelease:(controller:XRController,key:string,point?:number)=>void;
}) {
  const [toolId, label, kind] = tool;
  const columns = count >= 10 ? 5 : count;
  const size = count >= 10 ? .428 : .67;
  const baseY = count >= 10 ? .11 : -.09;
  return <group name="RD.Workbench.Stations">
    <Solid at={[0, .077, -.25]} size={[2.64, 1.17, .22]} color={kind === 'mold' ? '#a7bcc5' : '#55757d'} />
    <ToolTag text={label} at={[0, .541, -.084]} width={1.18} />
    {Array.from({ length: count }, (_, i) => {
      const point = i + 1;
      const done = visited.includes(point);
      const at: Point = [(i % columns - (columns - 1) / 2) * (size + .071),
        baseY - Math.floor(i / columns) * .455, .04];
      return <PickTarget key={point} id={id + '-' + toolId + '-' + point}
        label={label + ' ' + point} at={at} hitWidth={size} hitHeight={.42}
        enabled={!paused && !done} activate={method => onPick(toolId, point, method)}
        onRelease={controller=>onRelease(controller,toolId,point)}>
        {kind === 'vessels' ? <FocusedVessel index={i} loaded={loadedVessels} collected={done && !hideGuidance} />
          : kind === 'mold' ? <FocusedMold ovula={ovula} done={done && !hideGuidance} />
          : kind === 'study' ? <FocusedDoeRun run={doeFirstRun + i} collected={done && !hideGuidance} />
          : <mesh position={[0, .13, .035]} scale={[.69, 1, .38]}>
          <sphereGeometry args={[.125, 16, 10]} />
          <meshStandardMaterial color={done && !hideGuidance ? '#d9b479' : '#274957'} roughness={.51} />
        </mesh>}
        <ToolTag text={String(point)} at={[0, -.083, .127]} width={.265} active={done && !hideGuidance} />
      </PickTarget>;
    })}
  </group>;
}

export function ObjectWorkbench({ id, run, procedure, selection, paused, onPick, hideGuidance=false, layout }: {
  id: ActivityId; run?: PracticeRun; procedure?: Procedure; selection: Selection;
  paused: boolean; onPick: WorkbenchPick; hideGuidance?:boolean; layout?:Workbench;
}) {
  const {isPresenting}=useXR();
  const activeGrip=useRef<{controller:XRController;kind:Tool[2]}|null>(null);
  const [ghost,setGhost]=useState<typeof activeGrip.current>(null);
  const [comparisonReplay,setComparisonReplay]=useState(0);
  const [openMachine,setOpenMachine]=useState<string>();
  function clearGrip(){activeGrip.current=null;setGhost(null);}
  useEffect(()=>{
    if(activeGrip.current&&(!isPresenting||paused||!procedure))clearGrip();
  },[isPresenting,paused,procedure]);
  useXREvent('squeezeend',({target})=>{
    if(activeGrip.current?.controller!==target)return;
    // XR5's hovered target may handle this release in the same event.
    queueMicrotask(()=>{if(activeGrip.current?.controller===target)clearGrip();});
  });
  const plan = layout ?? scenePlans[id];
  const inspectionOptions = hideGuidance ? undefined : mechanismInspections[id];
  const inspectable = inspectionOptions ? plan.tools.flatMap(tool => {
    const definition = inspectionOptions[tool[0]];
    return definition ? [{tool, definition}] : [];
  }) : [];
  const inspected = inspectable.find(({tool}) => tool[0] === openMachine);
  const [source, destination, , count] = procedure ?? [];
  const focused = !!count && !!source && selection.held === source;
  const target = focused ? plan.tools.find(tool => tool[0] === destination) : undefined;
  const last = run?.observations[run.observations.length - 1];
  const lastGesture = last?.outcome === 'recorded' || last?.outcome === 'corrected' ? last.object_gesture : undefined;
  const motion = last?.outcome === 'corrected' ? plan.correction[2] : last ? plan.operations[last.operation]?.[2] : undefined;
  const at = (key: string | null) => toolPosition(Math.max(0, plan.tools.findIndex(tool => tool[0] === key)));
  const ovula = id === 'S13-OVU';
  const activeOperation = id === 'S14-QBD' && run ? activityCatalog[id].operations[run.progress]?.id : undefined;
  const doeFirstRun = activeOperation === 'centre' ? 5 : activeOperation === 'factorial_high' ? 3 : 1;
  const comparisonAvailable = id === 'S08-CAPSULE' && !hideGuidance;
  const release=(controller:XRController,key:string,point?:number)=>{
    if(activeGrip.current?.controller!==controller)return;
    clearGrip();
    if(!paused&&key!==source)onPick(key,point,'xr_ray');
  };
  const filled = new Set(run?.observations.filter(item =>
    item.outcome === 'recorded' && item.object_gesture).map(item => item.object_gesture!.destination));
  return <><ViewportWorkbench picking={Boolean((procedure || comparisonAvailable || inspectable.length) && !paused)}>
    <group name={'RD.Workbench.' + id}>
      <Solid at={[0, .12, -.44]} size={[2.75, 1.56, .08]} color="#d7e3e1" />
      <Solid at={[0, .865, -.352]} size={[2.75, .075, .109]} color="#4e8a8e" />
      <Solid at={[0, -.697, -.16]} size={[2.76, .09, .80]} />
      <Solid at={[0, -.786, .224]} size={[2.76, .14, .048]} color="#496770" />
      {inspected ? <MechanismInspection key={id + '-' + inspected.tool[0]} id={id} entry={inspected} run={run} paused={paused}
        close={() => setOpenMachine(undefined)} /> : target && count
        ? <Stations id={id} tool={target} count={count} visited={selection.visited} paused={paused} ovula={ovula}
          hideGuidance={hideGuidance} loadedVessels={Boolean(run?.facts['Volume tiap bejana (mL)'])} doeFirstRun={doeFirstRun}
          onPick={onPick} onRelease={release} />
        : <>
          {inspectable.map(({tool, definition}, index) => <InspectionButton key={tool[0]}
            id={`${id}-inspect-${tool[0]}-open`} text={definition.tab} width={.73}
            at={[(index - (inspectable.length - 1) / 2) * .82, .824, .173]}
            action={() => setOpenMachine(tool[0])} disabled={paused || Boolean(selection.held)} />)}
          <Solid at={[0, .171, -.23]} size={[2.63, .103, .63]} color="#90aab0" />
          {plan.tools.map(([key, label, kind], index) => {
            const held = selection.held === key;
            const location = toolPosition(index);
            const comparator = key === 'filler-auto';
            const comparison = comparator && comparisonAvailable;
            const observe=()=>setComparisonReplay(value=>value+1);
            return <PickTarget key={key} id={id + '-' + key} label={label} at={location}
              enabled={Boolean((comparator ? comparison : procedure) && !paused)} source={key===source} needsContacts={Boolean(count)}
              onGrip={controller=>{
                if(!isPresenting||paused||key!==source||activeGrip.current)return;
                const grab={controller,kind};activeGrip.current=grab;setGhost(grab);
                onPick(key,undefined,'xr_ray','hold');
              }} onRelease={controller=>release(controller,key)}
              activate={(method,intent) => { if(comparison)observe(); else onPick(key,undefined,method,intent); }}>
              <group position={[0, held ? .10 : 0, held ? .16 : 0]}
                rotation={[0, 0, held ? -.12 : 0]}>
                <BenchTool id={id} tool={key} kind={kind} run={run} filled={filled.has(key)}
                  ovula={ovula} paused={paused} sequence={comparison?comparisonReplay:lastGesture?.destination===key?last?.sequence??0:0}/>
              </group>
              <ToolTag text={label} at={[0, -.091, index < 3 ? .4 : .3]} active={held && !hideGuidance} />
            </PickTarget>;
          })}
          {last && lastGesture && motion && <MotionWitness key={last.sequence} from={at(lastGesture.picked ?? lastGesture.destination)}
            to={at(lastGesture.destination)} motion={motion} paused={paused} supply={last.supplied} />}
        </>}
    </group>
  </ViewportWorkbench>
  {ghost&&isPresenting&&!paused&&createPortal(<group name="RD.Workbench.Grip" position={[0,.03,-.16]} scale={.19}
    userData={{ignoreGaze:true}}><ToolModel kind={ghost.kind} filled={false} ovula={ovula}/></group>,ghost.controller.grip)}
  </>;
}
