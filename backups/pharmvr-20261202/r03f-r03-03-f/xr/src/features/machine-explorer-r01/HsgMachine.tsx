import { useEffect, useLayoutEffect, useMemo, useRef, type ReactNode } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import {
  CatmullRomCurve3, Color, DoubleSide, LatheGeometry, MeshStandardMaterial,
  Object3D, Shape, ShapeGeometry, TubeGeometry, Vector2, Vector3, type Group, type InstancedMesh, type Light,
} from 'three';
import SharedTarget from '../../components/navigation/PremiumTouchTarget';
import UnifiedInteractable from '../../components/navigation/UnifiedInteractable';
import { useAppStore } from '../../stores/useAppStore';
import { WorldLabel } from '../factory-room-review-r01/leaf/ppic/WorldUI';
import { HSG_EXPLODED, HSG_GROUP, HSG_INSPECTION_LAYER, HSG_ORIENTATION, HSG_PARTS,
  hsgFocusAnchor, hsgResponse, newHsgState, type HsgPartId, type HsgState, type HsgView, type MachinePosition } from './hsgModel';
import {Castor,pilotMetal} from '../rd-complex-r01/PilotMetal';
import {ServiceFittings,type Fitting} from '../rd-complex-r01/ServiceFittings';
import { HSG_BINDER_LINE, HSG_BINDER_PARTICLES, HSG_MATERIAL_PARTICLES, HSG_NOZZLE_TIP, HSG_OUTLET_DROP,
  HSG_OUTLET_HEAD, HSG_OUTLET_RECEIVER, HSG_TRANSFER_DURATION, makeChopperHead, makeSweptImpellerBlade,
  moveHsgGranule } from './hsgGeometry';

type Props = {
  position: MachinePosition;
  view: HsgView;
  selectedPart: HsgPartId | null;
  controls: HsgState;
  paused: boolean;
  onSelect: (part: HsgPartId) => void;
  interactive?: boolean;
};
type Material = MeshStandardMaterial;

const makeMetal = pilotMetal;
const steel = makeMetal('#aebdc2', .28, .82);
const satin = makeMetal('#bdc8c8', .43, .65);
const polished = makeMetal('#dce8e8', .17, .85);
const seam = makeMetal('#485c64', .51, .49);
const gasket = makeMetal('#27363b', .83, .08);
const blue = makeMetal('#315b67', .41, .47);
const red = makeMetal('#b73e32', .39, .24);
const amber = makeMetal('#e1a13b', .36, .32);
const screen = makeMetal('#0a242c', .30, .18);
const sightGlass = new MeshStandardMaterial({ color: '#52787e', roughness: .2, metalness: .3, opacity: .36, transparent: true, depthWrite: false });
const transferGlass = new MeshStandardMaterial({ color: '#adc7cc', roughness: .24, metalness: .12, opacity: .22, transparent: true, depthWrite: false, side: DoubleSide });
const analyticWall = new MeshStandardMaterial({ color: '#9ec6ca', roughness: .35, metalness: .24, opacity: .24, transparent: true, depthWrite: false, side: DoubleSide });
const cutRim = new MeshStandardMaterial({ color: '#bf8a55', roughness: .52, metalness: .48, side: DoubleSide });
const selectedSteel = new MeshStandardMaterial({ color: '#a4eeea', roughness: .26, metalness: .65, emissive: '#317275', emissiveIntensity: .40 });

const names: Record<HsgPartId, string> = {
  mixing_bowl: 'Bejana pencampur', impeller: 'Impeller', chopper: 'Chopper',
  binder_inlet: 'Inlet cairan pengikat', discharge_valve: 'Katup pelepasan', motor: 'Motor penggerak',
  hmi: 'Panel kendali HMI', safety_interlock: 'Interlock keselamatan', lid_guard: 'Tutup dan pelindung', load_sensor: 'Sensor beban penggerak',
};
const emptyOffset: MachinePosition = [0, 0, 0];
const slowRotor = [0, Math.PI * 2 / 3, Math.PI * 4 / 3];
const feet: [number, number][] = [[-.52, -.46], [.52, -.46], [-.52, .46], [.52, .46]];

function Block({ at, size, m = steel, round = 0 }: { at: MachinePosition; size: MachinePosition; m?: Material; round?: number }) {
  return round > 0
    ? <RoundedBox position={at} args={size} radius={round} smoothness={2} material={m}/>
    : <mesh position={at} material={m}><boxGeometry args={size}/></mesh>;
}

function Cylinder({ at, r, height, m = steel, rotation, lower, faces = 28 }: {
  at: MachinePosition; r: number; height: number; m?: Material; rotation?: MachinePosition; lower?: number; faces?: number;
}) {
  return <mesh position={at} rotation={rotation} material={m}><cylinderGeometry args={[r, lower ?? r, height, faces]}/></mesh>;
}

function Tube({ points, radius, m = polished, seeThrough = false }: { points: MachinePosition[]; radius: number; m?: Material; seeThrough?: boolean }) {
  const geometry = useMemo(() => new TubeGeometry(
    new CatmullRomCurve3(points.map(point => new Vector3(...point))), 24, radius, 10, false,
  ), [points, radius]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh geometry={geometry} material={m} userData={{ hsgPassThrough: seeThrough }}/>;
}

function Ring({ at, radius, size, m = polished, vertical = false }: {
  at: MachinePosition; radius: number; size: number; m?: Material; vertical?: boolean;
}) {
  return <mesh position={at} rotation={vertical ? [0, 0, 0] : [Math.PI / 2, 0, 0]} material={m}>
    <torusGeometry args={[radius, size, 8, 36]}/>
  </mesh>;
}

function Part({ id, view, interactive, spatial, onSelect, children, visible = true }: {
  id: HsgPartId; view: HsgView; interactive: boolean; spatial: boolean; onSelect: (part: HsgPartId) => void; children: ReactNode; visible?: boolean;
}) {
  if (!visible) return null;
  const section = <group name={'PHVR-HSG-PART-' + id} position={view === 'exploded' ? HSG_EXPLODED[id] : emptyOffset}
    userData={{ hsgPart: id }}>{children}</group>;
  if (spatial) return <UnifiedInteractable id={'machine-hsg-' + id} label={names[id]}
    allowedModes={['headset-controller', 'headset-gaze', 'cardboard-gaze']} disabled={!interactive} ui
    onSelect={() => onSelect(id)}>{section}</UnifiedInteractable>;
  return <SharedTarget id={'machine-hsg-' + id} label={names[id]} disabled={!interactive} onSelect={() => onSelect(id)}>
    {section}
  </SharedTarget>;
}

function Cabinet({ cut }: { cut: boolean }) {
  return <group name="HSG-frame">
    <Block at={[0, .15, 0]} size={[1.51, .11, 1.19]} m={seam} round={.024}/>
    <Block at={[0, 1.00, 0]} size={[1.58, .11, 1.22]} m={satin} round={.025}/>
    {feet.map(([x, z]) => <group key={x + ':' + z}>
      <Cylinder at={[x, .065, z]} r={.060} height={.054} m={gasket} faces={12}/>
      <Cylinder at={[x, .104, z]} r={.024} height={.074} m={polished} faces={12}/>
      <Block at={[x, .555, z]} size={[.065, .79, .073]} m={satin} round={.01}/>
    </group>)}
    <Block at={[0, .55, -.54]} size={[1.47, .79, .064]} m={satin} round={.025}/>
    <Block at={[.71, .55, -.02]} size={[.06, .79, 1.04]} m={satin} round={.022}/>
    <Block at={[-.71, .55, -.02]} size={[.06, .79, 1.04]} m={satin} round={.022}/>
    {!cut && <>
      <Block at={[-.36, .558, .55]} size={[.67, .76, .07]} m={satin} round={.02}/>
      <Block at={[.36, .558, .55]} size={[.67, .76, .07]} m={satin} round={.02}/>
      <Block at={[-.11, .57, .593]} size={[.033, .16, .024]} m={seam} round={.009}/>
      <Block at={[.11, .57, .593]} size={[.033, .16, .024]} m={seam} round={.009}/>
      <WorldLabel lines={['PHVR · PILOT 04', 'HSG · BOTTOM DRIVE']} width={.33} height={.095} at={[-.43, .78, .595]} align="center"/>
    </>}
  </group>;
}

const supportRails:MachinePosition[][]=[-.42,.42].map(x=>[
  [x,.13,.46],[x,.74,.46],[x,.96,.443],[x,.992,.388],[x,.992,-.34],[x,.957,-.396],[x,.77,-.41],[x,.14,-.41],
]);
const services:MachinePosition[]=[[-.30,1.19,-.17],[-.43,1.18,-.25],[-.45,.94,-.28],[.00,.57,-.37],[.51,.64,-.32],[.69,.74,-.23]];
const binderPickup:MachinePosition[]=[[-.77,1.61,-.783],[-.76,1.70,-.75],[-.70,1.71,-.632],[-.68,1.56,-.54],[-.71,1.446,-.43]];
const pumpUnions:Fitting[]=[{at:[-.77,1.62,-.783],radius:.035,length:.036},{at:[-.71,1.447,-.43],radius:.035,length:.028}];
const driveFasteners:Fitting[]=Array.from({length:6},(_,i)=>({at:[Math.sin(i*Math.PI/3)*.15,.83,Math.cos(i*Math.PI/3)*.15],radius:.016,length:.025}));
const doorHardware:Fitting[]=[
  ...[-.105,.105].flatMap(x=>[.27,.83].map(y=>({at:[.87+x,y,.135] as MachinePosition,radius:.011,length:.011,axis:'z' as const}))),
  ...[.26,.96].map(y=>({at:[1.17,y,.125] as MachinePosition,radius:.015,length:.09})),
];
function DockedModule({cut}:{cut:boolean}){
  return <group name="B01.HSG.RollingProcessModule">
    {[-.42,.42].map(x=>[-.41,.46].map(z=><Castor at={[x,.033,z]} key={x+':'+z}/>))}
    {supportRails.map((path,i)=><Tube key={i} points={path} radius={.023}/>)}
    <Block at={[0,.70,0]} size={[.88,.045,.845]} m={steel} round={.015}/>
    <Block at={[0,.24,-.054]} size={[.825,.036,.61]} m={satin} round={.013}/>
    <Block at={[-.35,.455,-.04]} size={[.03,.4,.62]} m={satin} round={.01}/>
    {!cut&&<><Block at={[0,.455,-.04]} size={[.68,.402,.62]} m={satin} round={.024}/>
      <Block at={[-.24,.47,.278]} size={[.026,.12,.021]} m={gasket} round={.006}/>
      <WorldLabel at={[.074,.55,.276]} lines={['R&D 04   /   HSG','MODUL GRANULASI']} width={.248} height={.066} align="center"/></>}
    <Tube points={services} radius={.017} m={gasket}/>
    <Block at={[.87,.19,-.15]} size={[.72,.065,.57]} m={seam} round={.012}/>
    <Block at={[.87,.67,-.15]} size={[.69,.94,.54]} m={satin} round={.025}/>
    <Block at={[.87,1.33,-.14]} size={[.73,.44,.52]} m={steel} round={.018}/>
    <Block at={[.87,1.54,-.135]} size={[.75,.035,.55]} m={polished} round={.012}/>
    <Block at={[.87,.651,.127]} size={[.637,.839,.012]} m={seam}/>
    <Block at={[.87,.651,.137]} size={[.623,.827,.011]} m={satin}/>
    <Block at={[.62,.702,.158]} size={[.023,.096,.035]} m={gasket} round={.004}/>
    <ServiceFittings items={doorHardware} material={polished} sides={10}/>
    {[-.20,.20].map(x=><Cylinder key={x} at={[.87+x,.115,-.12]} r={.033} height={.13} m={seam}/>)}
    {[-.18,-.10,-.02,.06,.14].map(y=><Block key={y} at={[.82,.68+y,.146]} size={[.29,.009,.005]} m={gasket}/>)}
  </group>;
}
const restingControls=newHsgState();
const noSelection=()=>{};
export function WetBayHsgIdle({position}:{position:MachinePosition}){
  return <HsgMachine position={position} view="exterior" selectedPart={null} controls={restingControls} paused={false} interactive={false} onSelect={noSelection}/>;
}

const vesselProfile = [
  [.22, 1.04], [.36, 1.045], [.48, 1.10], [.55, 1.19], [.60, 1.33],
  [.655, 1.57], [.685, 1.64], [.71, 1.663], [.71, 1.69], [.635, 1.69],
  [.620, 1.58], [.56, 1.34], [.51, 1.22], [.43, 1.15], [.32, 1.125], [.22, 1.125], [.22, 1.04],
].map(([radius, elevation]) => new Vector2(radius, elevation));

function Vessel({ cut, transparent, emphasis }: { cut: boolean; transparent: boolean; emphasis: boolean }) {
  const geometry = useMemo(() => new LatheGeometry(vesselProfile, 52, cut ? 1.06 : 0, cut ? Math.PI * 2 - 2.12 : Math.PI * 2), [cut]);
  const section = useMemo(() => cut ? new ShapeGeometry(new Shape(vesselProfile.slice(0, -1))) : null, [cut]);
  useEffect(() => () => { geometry.dispose(); section?.dispose(); }, [geometry, section]);
  const rim = emphasis ? selectedSteel : polished;
  return <>
    <mesh geometry={geometry} material={transparent ? analyticWall : emphasis ? selectedSteel : steel} userData={{ hsgPassThrough: transparent }}/>
    {section && [1.06, -1.06].map(angle => <mesh key={angle} geometry={section} rotation={[0, angle - Math.PI / 2, 0]} material={cutRim}/>)}
    <Ring at={[0, 1.684, 0]} radius={.681} size={.024} m={rim}/>
    <Ring at={[0, 1.645, 0]} radius={.675} size={.012} m={cut ? cutRim : gasket}/>
    <Cylinder at={[0, 1.064, 0]} r={.285} height={.055} m={seam}/>
    <Ring at={[0, 1.092, 0]} radius={.284} size={.013} m={rim}/>
    <Block at={[-.18, 1.56, .658]} size={[.19, .058, .02]} m={seam} round={.01}/>
    <WorldLabel lines={['PRODUCT VESSEL']} width={.177} height={.04} at={[-.18, 1.56, .67]} align="center"/>
  </>;
}

const exhaustTube: MachinePosition[] = [[.32, 1.77, -.32], [.32, 1.96, -.32], [.38, 2.04, -.44], [.61, 2.04, -.52]];
const guardCable: MachinePosition[] = [[.64, 1.663, .39], [.72, 1.56, .39], [.79, 1.21, .39], [.73, 1.08, .39], [.66, .96, .41]];
const sensorCable: MachinePosition[] = [[.10, .944, .06], [.19, .93, .15], [.31, .94, .28], [.285, .955, .50]];
const verticalGear: MachinePosition = [0, 0, Math.PI / 2];
const axialGear: MachinePosition = [Math.PI / 2, 0, 0];
const totalParticles = HSG_MATERIAL_PARTICLES + HSG_BINDER_PARTICLES;

function MaterialBed({ controls, paused, visible }: { controls: HsgState; paused: boolean; visible: boolean }) {
  const batch = useRef<InstancedMesh>(null);
  const clock = useRef({ mix: 0, transfer: 0, sinceUpload: 0, lastState: '' });
  const scratch = useMemo(() => new Object3D(), []);
  const start = useMemo(() => new Vector3(), []);
  const colors = useMemo(() => [new Color('#f3e9d3'), new Color('#aa7849'), new Color('#62cdea')], []);
  const color = useMemo(() => new Color(), []);
  const response = hsgResponse(controls);
  useFrame((_, delta) => {
    if (!batch.current) return;
    const { active, dosing, visual, dischargeOpen } = response;
    const state = clock.current;
    const frozen = paused || controls.paused;
    if (frozen && state.lastState) return;
    if (!dischargeOpen) state.transfer = 0;
    const transferring = dischargeOpen && state.transfer < HSG_TRANSFER_DURATION;
    const dt = Math.min(delta, .06);
    if (!frozen) {
      if (active) state.mix += dt;
      if (transferring) state.transfer = Math.min(HSG_TRANSFER_DURATION, state.transfer + dt);
      state.sinceUpload += dt;
    }
    if (!visible) { state.lastState = ''; return; }
    const key = [dosing, visual.loading, visual.clustering.toFixed(2), visual.wetness.toFixed(2), dischargeOpen].join('/');
    const finishedTransfer = transferring && state.transfer === HSG_TRANSFER_DURATION;
    if (key === state.lastState && !finishedTransfer && (frozen || !active && !transferring || state.sinceUpload < 1 / 30)) return;
    state.lastState = key;
    state.sinceUpload = 0;
    const t = state.mix;
    for (let index = 0; index < totalParticles; index++) {
      const seed = (index * .437) % 1;
      const angle = index * 2.399 + t * (2.1 + visual.impeller * 3.5) * (.7 + seed * .4);
      if (index >= HSG_MATERIAL_PARTICLES) {
        const fall = (t * (1.6 + visual.binderFlow * 2) + index * .27) % 1;
        const spread = .022 + .108 * fall;
        scratch.position.set(HSG_NOZZLE_TIP[0] + Math.cos(index * 2.399) * spread, HSG_NOZZLE_TIP[1] - fall * .37,
          HSG_NOZZLE_TIP[2] + Math.sin(index * 2.399) * spread);
        scratch.scale.set(.008 + visual.binderFlow * .005, dosing ? .017 - fall * .009 : 0, .008 + visual.binderFlow * .005);
        if (!dosing) scratch.scale.setScalar(0);
        color.copy(colors[2]);
      } else {
        const radius = (.055 + Math.sqrt(seed) * .45) * (.79 + visual.loading * .21);
        start.set(Math.sin(angle) * radius, 1.17 + visual.loading * .16 + Math.sin(angle * 1.9) * (.018 + visual.impeller * .047), Math.cos(angle) * radius);
        if (dischargeOpen) moveHsgGranule(index, state.transfer, start, scratch.position);
        else scratch.position.copy(start);
        const grain = .016 + seed * .014 + visual.clustering * (.017 + seed * .027);
        scratch.scale.set(grain * (.91 + .18 * seed), grain * (.71 + .24 * seed), grain);
        color.copy(colors[0]).lerp(colors[1], visual.wetness * (.7 + seed * .3));
      }
      scratch.updateMatrix();
      batch.current.setMatrixAt(index, scratch.matrix);
      batch.current.setColorAt(index, color);
    }
    batch.current.instanceMatrix.needsUpdate = true;
    if (batch.current.instanceColor) batch.current.instanceColor.needsUpdate = true;
  });
  return <instancedMesh ref={batch} name="HSG-material-instances" args={[undefined, undefined, totalParticles]}
    visible={visible} frustumCulled={false} userData={{ hsgPassThrough: true }}>
    <icosahedronGeometry args={[1, 0]}/><meshStandardMaterial color="white" roughness={.72}/>
  </instancedMesh>;
}

function FlowPath({ active, dosing, discharged }: { active: boolean; dosing: boolean; discharged: boolean }) {
  const material = useMemo(() => new MeshStandardMaterial({
    color: '#3ebbc4', emissive: '#327c80', emissiveIntensity: active ? .45 : .17, roughness: .42,
  }), [active]);
  useEffect(() => () => material.dispose(), [material]);
  return <group name="HSG-educational-flow" userData={{ hsgPassThrough: true }}>
    {Array.from({ length: 6 }, (_, index) => {
      const angle = index * Math.PI / 3;
      const at: MachinePosition = [Math.sin(angle) * .39, 1.43 + (index % 2) * .046, Math.cos(angle) * .39];
      return <group key={index} position={at} rotation={[0, angle, -Math.PI / 2]}>
        <Cylinder at={[0, -.055, 0]} r={.012} height={.095} m={material} faces={8}/>
        <Cylinder at={[0, .025, 0]} r={0} lower={.038} height={.072} m={material} faces={8}/>
      </group>;
    })}
    {dosing && <Cylinder at={[-.38, 1.57, .13]} r={.036} lower={0} height={.108} m={material} faces={8}/>}
    {discharged && <Cylinder at={[-.94, .76, .27]} r={.048} lower={0} height={.12} m={material} faces={8}/>}
  </group>;
}

export function HsgMachine({ position, view, selectedPart, controls, paused, onSelect, interactive = true }: Props) {
  const root = useRef<Group>(null);
  const impeller = useRef<Group>(null);
  const chopper = useRef<Group>(null);
  const driveCoupling = useRef<Group>(null);
  const angles = useRef({ impeller: 0, chopper: 0 });
  const impellerBlade = useMemo(makeSweptImpellerBlade, []);
  const chopperHead = useMemo(makeChopperHead, []);
  const spatial = useAppStore(state => state.isVRActive || state.platform === 'cardboard');
  const response = hsgResponse(controls);
  const internal = view !== 'exterior';
  const cut = view === 'cutaway' || view === 'flow';
  const transparent = view === 'transparent';
  const style = (part: HsgPartId, fallback = steel) => selectedPart === part ? selectedSteel : fallback;
  const partProps = { view, interactive: interactive && !paused, spatial, onSelect };

  useEffect(() => () => { impellerBlade.dispose(); chopperHead.dispose(); }, [impellerBlade, chopperHead]);
  useLayoutEffect(() => {
    root.current?.traverse(child => {
      if ((child as Light).isLight) child.layers.set(HSG_INSPECTION_LAYER);
      else child.layers.enable(HSG_INSPECTION_LAYER);
    });
    if (impeller.current) impeller.current.rotation.y = angles.current.impeller;
    if (driveCoupling.current) driveCoupling.current.rotation.y = angles.current.impeller;
    if (chopper.current) chopper.current.rotation.x = angles.current.chopper;
  }, [view, response.dischargeOpen, spatial]);

  useFrame((_, delta) => {
    if (paused || !response.active) return;
    const step = Math.min(delta, .05);
    angles.current.impeller = (angles.current.impeller - step * (1.2 + response.visual.impeller * 7.4)) % (Math.PI * 2);
    angles.current.chopper = (angles.current.chopper + step * (3 + response.visual.chopper * 12)) % (Math.PI * 2);
    if (impeller.current) impeller.current.rotation.y = angles.current.impeller;
    if (driveCoupling.current) driveCoupling.current.rotation.y = angles.current.impeller;
    if (chopper.current) chopper.current.rotation.x = angles.current.chopper;
  });

  return <group ref={root} position={position} rotation={[0, HSG_ORIENTATION, 0]} name={HSG_GROUP} userData={{ machineId: 'hsg' }}>
    <ambientLight intensity={1.02} color="#eff7f9"/>
    <directionalLight position={[1.6, 3.3, 2.5]} intensity={2.15} color="#ebf8ff"/>
    <directionalLight position={[-2.4, 2.8, -.8]} intensity={1.7} color="#9de0db"/>
    <DockedModule cut={internal}/>
    <group name="B01.HSG.CompactGranulatorHead" position={[0,.70,0]} scale={.405}>
    <Cabinet cut={internal}/>
    <Part id="mixing_bowl" {...partProps}>
      <Vessel cut={cut} transparent={transparent} emphasis={selectedPart === 'mixing_bowl'}/>
      {[-1.32,1.32,2.65].map(a=><group key={a} rotation={[0,a,0]}>
        <Block at={[0,1.621,.697]} size={[.088,.116,.046]} m={polished} round={.009}/>
        <Block at={[0,1.552,.735]} size={[.036,.15,.039]} m={seam} round={.008}/>
      </group>)}
    </Part>
    <Part id="lid_guard" {...partProps}>
      <group position={[0, 1.72, -.54]} rotation={[controls.guardClosed ? 0 : -1.10, 0, 0]}>
        <Cylinder at={[0, .031, .54]} r={.704} height={.070} m={style('lid_guard', satin)}/>
        <Cylinder at={[0, .073, .54]} r={.621} lower={.672} height={.056} m={style('lid_guard', steel)}/>
        <Ring at={[0, .014, .54]} radius={.665} size={.015} m={gasket}/>
        <Ring at={[.18, .109, .72]} radius={.112} size={.014}/>
        <Cylinder at={[.18, .104, .72]} r={.103} height={.018} m={sightGlass}/>
        <Block at={[.02, .137, 1.05]} size={[.25, .055, .033]} m={style('lid_guard', polished)} round={.012}/>
        <Block at={[.57, .034, .944]} size={[.080, .055, .120]} m={style('lid_guard', polished)} round={.010}/>
        <group name="PHVR-HSG-ANCHOR-lid_guard" position={[.02, .09, 1.04]}/>
      </group>
      <Cylinder at={[0, 1.73, -.57]} r={.055} height={.37} m={polished} rotation={verticalGear}/>
      {[-.16,.16].map(x => <Block key={x} at={[x, 1.67, -.548]} size={[.098, .116, .102]} m={steel} round={.018}/>)}
      <Tube points={exhaustTube} radius={.043}/>
      <Cylinder at={[.61, 2.04, -.52]} r={.067} height={.12} m={satin}/>
      <Cylinder at={[.335,1.975,-.175]} r={.078} lower={.045} height={.32} m={satin}/>
      <Ring at={[.335,2.135,-.175]} radius={.086} size={.013} m={polished}/>
    </Part>
    <Part id="impeller" {...partProps} visible={internal}>
      <group position={[0, 1.19, 0]} ref={impeller} name="HSG-impeller-rotor">
        <Cylinder at={[0, -.030, 0]} r={.099} height={.092} m={style('impeller', polished)}/>
        <Cylinder at={[0, .032, 0]} r={.074} lower={.099} height={.047} m={style('impeller', satin)}/>
        {slowRotor.map((angle, index) => <mesh key={angle} rotation={[0, angle, 0]} geometry={impellerBlade}
          name={'HSG-swept-blade-' + (index + 1)} material={style('impeller', polished)}/>)}
        <Ring at={[0, .055, 0]} radius={.054} size={.008} m={style('impeller', steel)}/>
        <Cylinder at={[0, .066, 0]} r={.042} height={.024} m={seam} faces={6}/>
      </group>
    </Part>
    <Part id="chopper" {...partProps}>
      <Cylinder at={[.651, 1.42, -.11]} r={.144} height={.085} rotation={verticalGear} m={style('chopper', polished)}/>
      <Cylinder at={[.8, 1.42, -.11]} r={.116} height={.25} rotation={verticalGear} m={style('chopper', blue)}/>
      {[.74, .80, .86].map(x => <Cylinder key={x} at={[x, 1.42, -.11]} r={.124} height={.017} rotation={verticalGear} m={seam}/>)}
      <Cylinder at={[.924, 1.42, -.11]} r={.079} height={.045} rotation={verticalGear} m={satin}/>
      {internal && <>
        <group name="HSG-chopper-wall-seal" position={[.585, 1.42, -.11]}>
          <Cylinder at={[0, 0, 0]} r={.092} height={.046} rotation={verticalGear} m={style('chopper', satin)}/>
          <Cylinder at={[-.031, 0, 0]} r={.056} height={.018} rotation={verticalGear} m={gasket}/>
        </group>
        <group position={[.39, 1.42, -.11]} ref={chopper} name="HSG-chopper-rotor">
          <Cylinder at={[.105, 0, 0]} r={.033} height={.302} rotation={verticalGear} m={style('chopper', polished)}/>
          <Cylinder at={[-.066, 0, 0]} r={.051} height={.024} rotation={verticalGear} m={style('chopper', steel)} faces={6}/>
          <mesh geometry={chopperHead} position={[-.005, 0, 0]} material={style('chopper', polished)} name="HSG-U-chopper-head-1"/>
          <mesh geometry={chopperHead} position={[.105, 0, 0]} rotation={[Math.PI / 2, 0, 0]}
            material={style('chopper', steel)} name="HSG-U-chopper-head-2"/>
        </group>
      </>}
    </Part>
    <Part id="binder_inlet" {...partProps}>
      <group name="HSG-binder-metering-pump">
        <Block at={[-.72, 1.298, -.43]} size={[.18, .23, .18]} m={style('binder_inlet', steel)} round={.027}/>
        <Cylinder at={[-.71, 1.32, -.325]} r={.065} height={.030} rotation={axialGear} m={sightGlass}/>
        <Cylinder at={[-.71, 1.427, -.43]} r={.039} height={.035} m={polished} faces={12}/>
      </group>
      <group name="HSG-binder-reservoir-and-pickup">
        <Block at={[-.77,1.00,-.780]} size={[.42,.031,.415]} m={satin}/>
        <Block at={[-.77,.944,-.620]} size={[.24,.124,.031]} m={steel}/>
        <Cylinder at={[-.77,1.25,-.783]} r={.160} height={.46} m={sightGlass}/>
        <Ring at={[-.77,1.043,-.783]} radius={.164} size={.019} m={steel}/>
        <Ring at={[-.77,1.417,-.783]} radius={.167} size={.018} m={satin}/>
        <Cylinder at={[-.77,1.505,-.783]} r={.119} lower={.159} height={.051} m={satin}/>
        <Cylinder at={[-.77,1.558,-.783]} r={.100} height={.061} m={seam}/>
        <Cylinder at={[-.77,1.40,-.783]} r={.014} height={.43} m={polished} faces={12}/>
        <Tube points={binderPickup} radius={.020} m={satin}/>
        <ServiceFittings items={pumpUnions} material={polished}/>
      </group>
      <Tube points={HSG_BINDER_LINE} radius={.023} m={style('binder_inlet', polished)}/>
      <Cylinder at={[-.38, 1.805, .13]} r={.064} height={.049} m={style('binder_inlet', satin)}/>
      <Cylinder at={[-.38, 1.750, .13]} r={.027} lower={.034} height={.068} m={style('binder_inlet', polished)}/>
      <Cylinder at={[-.566, 2.04, -.32]} r={.038} height={.045} m={seam} faces={6}/>
    </Part>
    <Part id="discharge_valve" {...partProps}>
      <group name="HSG-chute">
        <Tube points={HSG_OUTLET_HEAD} radius={.077} m={style('discharge_valve', polished)}/>
        <Tube points={HSG_OUTLET_DROP} radius={.070} m={internal ? transferGlass : style('discharge_valve', satin)} seeThrough={internal}/>
      </group>
      <Cylinder at={[-.66, 1.17, .14]} r={.116} height={.049} rotation={verticalGear} m={style('discharge_valve', satin)}/>
      <Block at={[-.77, 1.285, .205]} size={[.114, .205, .123]} m={seam} round={.025}/>
      <group position={[-.77, response.dischargeOpen ? 1.464 : 1.392, .205]} name="HSG-discharge-valve-stem">
        <Cylinder at={[0, -.048, 0]} r={.030} height={.106} m={polished}/>
        <Cylinder at={[0, .014, 0]} r={.071} height={.032} m={response.dischargeOpen ? selectedSteel : amber}/>
      </group>
      {[.975, .567].map(y => <Ring key={y} at={[-.94, y, .27]} radius={.084} size={.012} m={style('discharge_valve', polished)}/>)}
    </Part>
    {internal && <Part id="motor" {...partProps}>
      <Cylinder at={[0, .53, 0]} r={.226} height={.46} m={style('motor', blue)}/>
      {[.34, .40, .46, .52, .58, .64, .70].map(y =>
        <Cylinder key={y} at={[0, y, 0]} r={.245} height={.020} m={style('motor', seam)}/>)}
      <Cylinder at={[0, .79, 0]} r={.179} height={.075} m={satin}/>
      <ServiceFittings items={driveFasteners} material={polished} sides={6}/>
      <Cylinder at={[0, .854, 0]} r={.120} height={.061} m={steel}/>
      <group ref={driveCoupling} name="HSG-coaxial-drive-shaft">
        <Cylinder at={[0, .979, 0]} r={.046} height={.274} m={style('motor', polished)}/>
        <Cylinder at={[0, .912, 0]} r={.079} height={.077} m={polished} faces={18}/>
        <Ring at={[0, .912, 0]} radius={.078} size={.008} m={amber}/>
        <Block at={[.036, 1.085, 0]} size={[.028, .052, .023]} m={polished}/>
      </group>
      <Block at={[.18, .56, .08]} size={[.19, .21, .12]} m={gasket} round={.019}/>
    </Part>}
    <Part id="load_sensor" {...partProps}>
      {internal && <group name="HSG-drive-bearing-and-sensor">
        <Ring at={[0, .946, 0]} radius={.095} size={.026} m={style('load_sensor', satin)}/>
        <Ring at={[0, 1.061, 0]} radius={.076} size={.018} m={gasket}/>
        <Block at={[.10, .946, .051]} size={[.095, .064, .069]} m={style('load_sensor', seam)} round={.010}/>
        <Tube points={sensorCable} radius={.012} m={gasket}/>
      </group>}
      <Block at={[.285, .956, .502]} size={[.19, .071, .040]} m={style('load_sensor', blue)} round={.012}/>
      <WorldLabel lines={['LOAD · TQ']} width={.158} height={.040} at={[.285, .956, .526]} align="center"/>
    </Part>
    <Part id="safety_interlock" {...partProps}>
      <Block at={[.59, 1.65, .381]} size={[.18, .098, .116]} m={style('safety_interlock', seam)} round={.02}/>
      <Block at={[.59, response.guardLocked ? 1.741 : 1.704, .40]} size={[.11, .075, .105]}
        m={style('safety_interlock', polished)} round={.013}/>
      <Tube points={guardCable} radius={.011} m={gasket}/>
      <Cylinder at={[.59, 1.665, .45]} r={.020} height={.018} rotation={axialGear}
        m={response.guardLocked ? amber : controls.guardClosed ? selectedSteel : red} faces={12}/>
    </Part>
    </group>
    <Part id="hmi" {...partProps}>
      <Block at={[.92,1.125,.215]} size={[.106,.07,.324]} m={satin} round={.015}/>
      <Cylinder at={[.92,1.205,.36]} r={.045} height={.20} m={polished}/>
      <Cylinder at={[.96, 1.279, .41]} r={.063} height={.17} m={satin}/>
      <group position={[1.03, 1.54, .435]} rotation={[-.12, -.14, 0]}>
        <Block at={[0, 0, 0]} size={[.53, .405, .120]} m={style('hmi', satin)} round={.034}/>
        <Block at={[0, .05, .064]} size={[.45, .23, .027]} m={screen} round={.016}/>
        <WorldLabel lines={[
          (controls.paused || paused ? 'JEDA' : controls.phase.toUpperCase()) + '  |  SIMULASI',
          'IMP ' + response.actual.impeller_rpm + ' rpm   CHP ' + response.actual.chopper_rpm + ' rpm',
          'AKTUAL · BINDER ' + Math.round(response.actual.binder_added_ml) + ' mL',
        ]} width={.416} height={.185} at={[0, .05, .079]} bg="#0b252b" color="#9ef4e9"/>
        <Cylinder at={[.153, -.121, .077]} r={.049} height={.039} rotation={axialGear} m={amber}/>
        <Cylinder at={[.153, -.121, .105]} r={.060} height={.037} rotation={axialGear} m={red}/>
        <Cylinder at={[-.132, -.117, .077]} r={.023} height={.022} rotation={axialGear} m={selectedSteel}/>
        <Cylinder at={[-.078, -.117, .077]} r={.023} height={.022} rotation={axialGear} m={gasket}/>
      </group>
    </Part>
    <group name="PHVR-HSG-ANCHOR-hmi" position={hsgFocusAnchor('hmi', view)}/>
    <group position={[0,.70,0]} scale={.405}>
    <group position={[HSG_OUTLET_RECEIVER[0], 0, HSG_OUTLET_RECEIVER[2]]} name="HSG-contained-receiver" userData={{ hsgPassThrough: true }}>
      <Cylinder at={[0, .30, 0]} r={.237} lower={.210} height={.47} m={internal ? transferGlass : satin}/>
      <Ring at={[0, .535, 0]} radius={.237} size={.016}/>
      <Ring at={[0, .091, 0]} radius={.210} size={.014} m={seam}/>
      <Block at={[0, .27, .232]} size={[.21, .077, .023]} m={seam} round={.01}/>
      <WorldLabel lines={['PENERIMA']} width={.183} height={.047} at={[0, .27, .25]} align="center"/>
    </group>
    <MaterialBed controls={controls} paused={paused} visible={internal || response.dischargeOpen}/>
    {view === 'flow' && <FlowPath active={response.active && !paused} dosing={response.dosing} discharged={response.dischargeOpen}/>}
    {HSG_PARTS.filter(part => part !== 'lid_guard'&&part!=='hmi').map(part =>
      <group key={part} name={'PHVR-HSG-ANCHOR-' + part} position={hsgFocusAnchor(part, view)}/>)}
    </group>
  </group>;
}
