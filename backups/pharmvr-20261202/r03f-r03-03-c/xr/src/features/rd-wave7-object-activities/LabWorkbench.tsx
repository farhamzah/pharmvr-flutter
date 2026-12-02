import { useRef } from 'react';
import { Line } from '@react-three/drei';
import { Vector2, type Group } from 'three';
import type { PracticeRun } from '../rd-wave6-activities/practiceRun';
import { centreKeys, dissolutionPercentKey, dissolutionSamples, factorialKeys } from '../rd-wave6-activities/industrialReadings';
import { Round, Solid, ToolTag, type Point } from './ToolModels';
import { across, CapsulePiece, Conduit, Cutaway, Cycle, Fastener, Flange, frame, front, glass, machineState, metalShadow, numberReading, Panel, seal, steel, teal, warm } from './IndustrialParts';

const ivory = '#eed9a7';
const paired = [-.148, .148] as const;
const vesselPositions = [-.191, 0, .191] as const;
const profileColors = ['#75e2cf', '#f5cb83', '#92c4ef'];

function Footing({ size = .57 }: { size?: number }) {
  return <>
    <Solid at={[0, .053, -.019]} size={[size, .072, .338]} color={frame} />
    {[-1, 1].map(side => <Fastener key={side} at={[side * (size / 2 - .04), .062, .154]} />)}
  </>;
}

export function HardnessThicknessBench({ run, paused }: { run?: PracticeRun; paused: boolean }) {
  const { facts, operation, sequence, held } = machineState(run);
  const moving = useRef<Group>(null);
  const probe = useRef<Group>(null);
  const solid = useRef<Group>(null);
  const pieces = useRef<Group>(null);
  const testing = operation === 'hardness';
  const measured = facts['Tablet · gaya pecah (N)'] !== undefined;
  return <group name="W10.QC.ThicknessMicrometer.AndBreakingForce">
    <Footing />
    <Solid at={[0, .251, -.105]} size={[.538, .284, .131]} />
    <Solid at={[-.129, .145, .042]} size={[.238, .036, .198]} color={metalShadow} />
    <Solid at={[-.219, .21, .039]} size={[.029, .118, .138]} />
    <Round at={[-.204, .203, .053]} radius={.032} height={.030} rotation={across} color={metalShadow} />
    <group ref={moving} position={[-.026, .203, .053]} name="W10.QC.BreakingForce.MovingJaw">
      <Round at={[.064, 0, 0]} radius={.047} height={.124} rotation={across} />
      <Solid at={[.001, 0, 0]} size={[.024, .089, .118]} color={metalShadow} />
    </group>
    <group ref={solid} position={[-.127, .195, .053]}>
      <Round at={[0, 0, 0]} radius={.044} height={.027} color={ivory} />
    </group>
    <group ref={pieces} name="W10.QC.BreakingForce.Fracture" position={[-.127, .185, .053]} visible={false}>
      <Solid at={[-.031, .009, -.013]} size={[.043, .024, .062]} color={ivory} />
      <Solid at={[.029, .004, .018]} size={[.033, .024, .042]} color="#d8bf8a" />
    </group>
    <group name="W10.QC.ThicknessMicrometer" position={[.161, .151, .052]}>
      <Round at={[0, .035, 0]} radius={.049} height={.023} color={metalShadow} />
      <Round at={[0, .054, 0]} radius={.039} height={.014} color={ivory} />
      <Solid at={[.070, .094, -.040]} size={[.027, .196, .048]} color={frame} />
      <Solid at={[.029, .187, -.035]} size={[.100, .034, .059]} />
      <group ref={probe} position={[0, .125, 0]}><Round at={[0, 0, 0]} radius={.020} height={.058} /></group>
    </group>
    <Panel at={[-.129, .379, .044]} status={measured ? `${facts['Tablet · gaya pecah (N)']} N` : 'GAYA PECAH'} active={testing && !held} />
    <Panel at={[.153, .369, .043]} status={measured ? `${facts['Tablet · ketebalan (mm)']} mm` : 'KETEBALAN'} active={testing && !held} />
    <Cycle step={sequence} paused={paused || Boolean(held) || !testing} paint={phase => {
      if (probe.current) probe.current.position.y = .125 - .046 * Math.min(1, phase * 2.6);
      if (moving.current) moving.current.position.x = -.026 - .075 * Math.max(0, Math.sin(Math.PI * Math.max(0, (phase - .35) / .65)));
      if (solid.current) solid.current.visible = phase < .71;
      if (pieces.current) pieces.current.visible = phase >= .71;
    }} />
  </group>;
}

export function FriabilityBench({ run, paused }: { run?: PracticeRun; paused: boolean }) {
  const { facts, operation, sequence, held } = machineState(run);
  const roll = useRef<Group>(null);
  const units = useRef<Array<Group | null>>([]);
  const finished = facts['Susut massa model (%)'] !== undefined;
  const testing = operation === 'friability';
  return <group name="W10.QC.Friabilator.LiftingBaffle">
    <Footing />
    <Solid at={[.168, .239, -.084]} size={[.207, .257, .153]} />
    <Round at={[-.066, .289, -.052]} radius={.06} height={.151} rotation={front} color={metalShadow} />
    <group position={[-.066, .276, .043]}>
      <group ref={roll}>
        <Round at={[0, 0, -.033]} radius={.165} height={.140} rotation={front} color={glass} glass />
        <Flange at={[0, 0, .039]} radius={.163} vertical tube={.012} />
        <Flange at={[0, 0, -.101]} radius={.164} vertical tube={.008} />
        <Round at={[0, 0, .045]} radius={.055} height={.024} rotation={front} color={metalShadow} />
        <Solid at={[.068, -.092, -.009]} size={[.024, .095, .123]} color={steel} />
        <Solid at={[.039, -.131, -.008]} size={[.080, .018, .123]} color={steel} />
      </group>
      {Array.from({ length: 9 }, (_, i) => <group key={i} ref={value => { units.current[i] = value; }}>
        <Round at={[0, 0, 0]} radius={.022} height={.011} color={ivory} />
      </group>)}
    </group>
    <Panel at={[.185, .321, .07]} status={finished ? `${facts['Susut massa model (%)']}%` : 'DRUM'} active={testing && !held} />
    <Cycle step={sequence || 1} paused={paused || Boolean(held) || !testing} paint={phase => {
      if (roll.current) roll.current.rotation.z = phase * Math.PI * 5;
      units.current.forEach((unit, i) => {
        if (!unit) return;
        const t = testing ? (phase * 2.5 + i * .033) % 1 : 0;
        const rise = Math.sin(t * Math.PI) * .146;
        unit.position.set(-.09 + i * .019 + t * .06, -.119 + rise, -.083 + (i % 3) * .027);
        unit.rotation.set(i * .33 + phase * 7, i * .14, phase * 2);
      });
    }} />
  </group>;
}

export function DisintegrationBench({ run, paused }: { run?: PracticeRun; paused: boolean }) {
  const { facts, operation, sequence, held } = machineState(run);
  const rack = useRef<Group>(null);
  const tablets = useRef<Array<Group | null>>([]);
  const testing = operation === 'disintegration';
  const completed = facts['Tablet · waktu model (menit)'] !== undefined;
  return <group name="W10.QC.Disintegration.ReciprocatingBaskets">
    <Footing />
    <Solid at={[0, .211, -.127]} size={[.53, .281, .057]} />
    <Solid at={[0, .44, -.040]} size={[.488, .074, .214]} color={metalShadow} />
    <Solid at={[0, .131, -.014]} size={[.52, .104, .29]} color="#669aa2" />
    {paired.map(x => <group key={x} position={[x, .085, .018]}>
      <Round at={[0, .114, 0]} radius={.101} height={.194} color={glass} glass />
      <Round at={[0, .063, 0]} radius={.097} height={.098} color="#59a4a9" glass />
      <Flange at={[0, .207, 0]} radius={.096} tube={.006} />
    </group>)}
    <group ref={rack}>
      {paired.map((x, index) => <group key={x} position={[x, .169, .025]}>
        <Round at={[0, .188, -.016]} radius={.013} height={.16} />
        <Round at={[0, .115, 0]} radius={.077} height={.022} color={metalShadow} />
        <Round at={[0, -.006, 0]} radius={.077} height={.018} color={metalShadow} />
        {[-.043, 0, .043].map(tube => <Round key={tube} at={[tube, .054, .021]} radius={.018} height={.111} color={glass} glass />)}
        <group ref={value => { tablets.current[index] = value; }}>
          {[-.043, 0, .043].map(tube => <Round key={tube} at={[tube, .013, .021]} radius={.013} height={index ? .026 : .009} color={ivory} />)}
        </group>
      </group>)}
    </group>
    {paired.map((x, index) => <Panel key={x} at={[x, .439, .075]} status={completed ? `${index ? 8 : 13} MENIT` : index ? 'KAPSUL' : 'TABLET'} active={testing && !held} />)}
    <Cycle step={sequence} paused={paused || Boolean(held) || !testing} paint={phase => {
      if (rack.current) rack.current.position.y = .052 * Math.abs(Math.sin(phase * Math.PI * 7));
      tablets.current.forEach((unit, index) => {
        if (!unit) return;
        const shrink = 1 - Math.min(.86, phase * (index ? 1.7 : 1.08));
        unit.scale.setScalar(shrink);
      });
    }} />
  </group>;
}

function DissolutionVessel({ sample, loaded, collected, scale = 1, progress = 0 }: {
  sample: number; loaded: boolean; collected: boolean; scale?: number; progress?: number;
}) {
  const name = dissolutionSamples[sample].name;
  return <group name={'W10.Dissolution.Vessel.' + name} scale={scale}>
    <Round at={[0, .151, 0]} radius={.086} height={.207} color={glass} glass />
    <Flange at={[0, .257, 0]} radius={.083} tube={.006} />
    <Round at={[0, .104, 0]} radius={.081} height={.118} color={collected ? '#ae9f78' : '#5aafb8'} glass />
    <mesh position={[0, .055, 0]} rotation={[Math.PI, 0, 0]}>
      <sphereGeometry args={[.082, 15, 8, 0, Math.PI * 2, 0, .64]} />
      <meshStandardMaterial color={glass} opacity={.30} transparent depthWrite={false} />
    </mesh>
    <Round at={[0, .244, -.012]} radius={.008} height={.161} color={metalShadow} />
    <Solid at={[0, .164, -.012]} size={[.055, .017, .009]} color={steel} />
    <Conduit from={[.039, .285, .021]} to={[.039, .148, .021]} radius={.005} color={collected ? warm : metalShadow} />
    {loaded && <group position={[0, .069, .036]} scale={Math.max(.30, 1 - progress)}>
      {sample === 0 ? <Round at={[0, 0, 0]} radius={.032} height={.010} color={ivory} /> : sample === 1 ?
        <group rotation={[Math.PI / 2, 0, 1.1]} scale={.86}>
          <CapsulePiece part="body" color="#e1d2a2" /><CapsulePiece part="cap" color="#479aa5" />
        </group> : [-.025, -.011, .006, .025].map((x, index) => <Round key={x} at={[x, 0, (index % 2) * .015]}
          radius={.010} height={.010} color={ivory} />)}
    </group>}
  </group>;
}

export function FocusedVessel({ index, loaded, collected }: { index: number; loaded: boolean; collected: boolean }) {
  return <group position={[0, -.077, 0]}>
    <DissolutionVessel sample={index} loaded={loaded || collected} collected={collected} scale={1.41} />
    <group position={[0, -.009, .144]} scale={[1, .56, 1]}>
      <ToolTag text={dissolutionSamples[index].name} width={.30} at={[0, 0, 0]} />
    </group>
  </group>;
}

export function DissolutionBench({ run, paused }: { run?: PracticeRun; paused: boolean }) {
  const { facts, operation, sequence, held } = machineState(run);
  const head = useRef<Group>(null);
  const agitate = useRef<Group>(null);
  const sampleHead = useRef<Group>(null);
  const selected = facts['Perangkat latihan'] !== undefined;
  const loaded = facts['Volume tiap bejana (mL)'] !== undefined;
  const measured = facts['Waktu awal (menit)'] !== undefined;
  const sampling = operation === 'first' || operation === 'second';
  return <group name="W10.Dissolution.ThreeVesselPaddleDrive">
    <Footing size={.626} />
    <Solid at={[0, .107, -.009]} size={[.577, .082, .30]} color="#588994" />
    <Solid at={[-.276, .256, -.094]} size={[.044, .314, .080]} />
    <Solid at={[.276, .256, -.094]} size={[.044, .314, .080]} />
    <group ref={head} position={[0, .362, -.037]}>
      <Solid at={[0, 0, 0]} size={[.578, .09, .220]} color={steel} />
      <Solid at={[0, .032, -.016]} size={[.412, .045, .128]} color={metalShadow} />
      {vesselPositions.map(x => <Round key={x} at={[x, -.059, .053]} radius={.030} height={.042} color={metalShadow} />)}
    </group>
    <group ref={sampleHead} name="W11.Dissolution.SamplingManifold">
      <Solid at={[.063,.341,.079]} size={[.482,.023,.039]} color={metalShadow}/>
      {vesselPositions.map(x=><group key={x} position={[x+.041,.33,.09]}>
        <Conduit from={[0,0,0]} to={[0,-.109,-.016]} radius={.007} color={steel}/>
        <Round at={[0,.007,0]} radius={.014} height={.019} color={teal}/>
      </group>)}
      <Conduit from={[.306,.340,.079]} to={[.306,.230,.079]} radius={.011} color={teal}/>
      <Round at={[.306,.208,.079]} radius={.016} height={.036} color={glass} glass/>
    </group>
    {vesselPositions.map((x, index) => <group key={x} position={[x, .106, .011]}>
      <DissolutionVessel sample={index} loaded={loaded} collected={measured} progress={numberReading(facts, dissolutionPercentKey(2, dissolutionSamples[index])) / 100} />
    </group>)}
    <group ref={agitate} position={[0, .23, .010]} visible={loaded} name="W10.Dissolution.PaddleRotation">
      {vesselPositions.map(x => <Solid key={x} at={[x, 0, -.012]} size={[.056, .012, .010]} color={metalShadow} />)}
    </group>
    <Panel at={[0, .433, .094]} status={loaded ? `37 °C / ${facts['Putaran dayung model (rpm)']} RPM` : selected ? 'DAYUNG' : 'SIAGA'} active={loaded && !held} />
    <Cycle step={sequence} paused={paused || Boolean(held)} paint={phase => {
      if (head.current) head.current.position.y = .362 + (operation === 'method' ? .060 * (1 - phase) : 0);
      if (sampleHead.current) sampleHead.current.position.y = sampling ? -.045 * Math.sin(phase * Math.PI) : 0;
      if (agitate.current) agitate.current.children.forEach(paddle => {
        paddle.rotation.y = phase * Math.PI * 8 * numberReading(facts, 'Putaran dayung model (rpm)', 50) / 50;
      });
    }} />
  </group>;
}

export function DissolutionPlot({ run }: { run?: PracticeRun }) {
  const { facts } = machineState(run);
  const end = numberReading(facts, 'Waktu lanjut (menit)');
  const start = numberReading(facts, 'Waktu awal (menit)');
  const left = -.221, bottom = .148, width = .435, height = .244;
  return <group name="W10.Dissolution.ConcentrationProfile">
    <Footing />
    <Solid at={[0, .281, -.040]} size={[.55, .355, .127]} />
    <Solid at={[0, .275, .029]} size={[.506, .306, .022]} color="#173743" />
    <Line points={[[left, bottom + height, .043], [left, bottom, .043], [left + width, bottom, .043]]}
      color="#8fbbc1" lineWidth={1.2} raycast={() => {}} />
    {end > 0 && dissolutionSamples.map((sample, i) => {
      const first = numberReading(facts, dissolutionPercentKey(1, sample));
      const second = numberReading(facts, dissolutionPercentKey(2, sample));
      const points: Point[] = [[left + width * start / end, bottom + height * first / 100, .049],
        [left + width, bottom + height * second / 100, .049]];
      return <group key={sample.id}>
        <Line points={points} color={profileColors[i]} lineWidth={1.8} raycast={() => {}} />
        {points.map((at, index) => <Round key={index} at={at} radius={.012} height={.011} rotation={front} color={profileColors[i]} />)}
      </group>;
    })}
    <group position={[0, .464, .049]} scale={[1, .42, 1]}><ToolTag text="PROFIL MODEL · % / MENIT" at={[0, 0, 0]} width={.48} /></group>
  </group>;
}

const torpedoProfile = [[0, -.93], [.36, -.86], [.62, -.64], [.68, -.20], [.62, .32], [.41, .73], [.16, .97], [0, 1.04]]
  .map(([x, y]) => new Vector2(x, y));

export function MoldUnit({ ovula, at, size, filled, released = false, under = false }: {
  ovula: boolean; at: Point; size: number; filled: boolean; released?: boolean; under?: boolean;
}) {
  const material = filled ? (under ? '#c39458' : '#e7cc98') : '#294853';
  return <group position={at} name={ovula ? 'W10.Cast.OvoidCavity' : 'W10.Cast.TorpedoCavity'}>
    <mesh scale={[size * .89, size * 1.16, size * (released ? .57 : .23)]}>
      {ovula ? <sphereGeometry args={[1, 12, 9]} /> : <latheGeometry args={[torpedoProfile, 13]} />}
      <meshStandardMaterial color={material} roughness={filled && !released ? .31 : .53} metalness={filled ? .04 : .55} />
    </mesh>
  </group>;
}

export function FocusedMold({ ovula, done }: { ovula: boolean; done: boolean }) {
  return <>
    <Solid at={[0, .129, -.012]} size={[.367, .342, .052]} color="#a5b8be" />
    <MoldUnit ovula={ovula} at={[0, .135, .018]} size={.111} filled={done} />
    {[-.136, .136].map(x => <Fastener key={x} at={[x, .251, .018]} />)}
  </>;
}

export function FocusedDoeRun({ run, collected }: { run: number; collected: boolean }) {
  return <group name={`W10.QbD.Contact.R${run}`}>
    <Solid at={[0, .171, -.080]} size={[.312, .292, .097]} color={steel} />
    <Round at={[0, .154, .015]} radius={.057} height={.178} color={glass} glass />
    <Round at={[0, .247, .015]} radius={.058} height={.040} color={run <= 4 ? teal : metalShadow} />
    {collected && <Round at={[0, .115, .015]} radius={.051} height={.078} color="#98b9a6" />}
    <group position={[0, .162, .079]} scale={[.86, .34, 1]}><ToolTag text={`R${run}`} at={[0, 0, 0]} width={.22} /></group>
  </group>;
}

export function CastingMold({ run, paused, ovula }: { run?: PracticeRun; paused: boolean; ovula: boolean }) {
  const { facts, operation, sequence, held } = machineState(run);
  const hinge = useRef<Group>(null);
  const transfer = useRef<Group>(null);
  const filled = facts['Rongga terisi'] !== undefined;
  const released = operation === 'inspect' || operation === 'archive';
  const target = numberReading(facts, 'Target massa unit sintetis (g)');
  return <group name={ovula ? 'W10.Cast.Ovula.Mold10' : 'W10.Cast.Suppository.Mold10'}>
    <Footing />
    <group position={[0, .174, -.057]} rotation={[-.23, 0, 0]}>
      <Solid at={[0, .116, -.036]} size={[.506, .292, .067]} />
      {[-.220, .22].map(x => <Fastener key={x} at={[x, .232, .003]} />)}
      <Round at={[-.252, .114, .005]} radius={.018} height={.222} color={metalShadow} />
      <group name="W11.Cast.AlignmentPinsAndLatch">
        {[-.200,.201].map(x=><Round key={x} at={[x,.023,.007]} radius={.015} height={.035} rotation={front} color={metalShadow}/>) }
        <Solid at={[.239,.106,.009]} size={[.043,.108,.036]} color={frame}/>
        <Round at={[.255,.127,.033]} radius={.012} height={.060} color={steel}/>
      </group>
      <group ref={hinge} position={[-.250, .110, -.005]}>
        <Solid at={[.252, .006, -.009]} size={[.492, .282, .041]} color="#91a9b0" />
        <Solid at={[.428, .006, .024]} size={[.075, .030, .036]} color={frame} />
      </group>
      {Array.from({ length: 10 }, (_, index) => {
        const at: Point = [(index % 5 - 2) * .080, index < 5 ? .184 : .059, .004];
        return <MoldUnit key={index} ovula={ovula} at={at} size={.043} filled={filled && !released}
          under={numberReading(facts, `Rongga ${index + 1} (g)`) < target * .96} />;
      })}
    </group>
    <group ref={transfer} name="W10.Cast.DemouldedUnits" visible={released} position={[0, .105, .116]}>
      <Solid at={[0, 0, 0]} size={[.475, .023, .149]} color={metalShadow} />
      {Array.from({ length: 10 }, (_, index) => <group key={index} position={[(index % 5 - 2) * .074, .027 + (index < 5 ? .024 : 0), index < 5 ? -.042 : .033]} rotation={[Math.PI / 2, 0, -.23]}>
        <MoldUnit ovula={ovula} at={[0, 0, 0]} size={.027} filled released under={numberReading(facts, `Rongga ${index + 1} (g)`) < target * .96} />
      </group>)}
    </group>
    <Cycle step={sequence} paused={paused || Boolean(held)} paint={phase => {
      if (hinge.current) hinge.current.rotation.y = operation === 'cool' ? 1.93 * (1 - Math.min(1, phase * 2)) : 1.93;
      if (transfer.current) transfer.current.position.z = .09 + .07 * (released ? Math.min(1, phase * 2) : 0);
    }} />
    <Panel at={[0, .473, .024]} status={released ? 'INSPEKSI' : filled ? '10 RONGGA' : 'CETAKAN'} active={filled} />
  </group>;
}

export function CastingKettle({ run, paused }: { run?: PracticeRun; paused: boolean }) {
  const { facts, operation, sequence, held } = machineState(run);
  const rotor = useRef<Group>(null);
  const melt = useRef<Group>(null);
  const pieces = useRef<Group>(null);
  const molten = facts['Suhu basis cair model (°C)'] !== undefined;
  const charged = facts['Massa basis (g)'] !== undefined;
  return <group name="W10.Cast.JacketedKettle.Impeller">
    <Footing />
    <Solid at={[-.175, .245, -.124]} size={[.070, .282, .060]} color={metalShadow} />
    <Solid at={[-.032, .417, -.080]} size={[.333, .039, .065]} />
    <Round at={[0, .457, -.016]} radius={.053} height={.085} color={frame} />
    <Cutaway at={[0, .227, .016]} radius={.171} bottom={.119} height={.177} />
    <Flange at={[0, .314, .016]} radius={.166} tube={.011} />
    <Flange at={[0, .140, .016]} radius={.117} tube={.012} color={metalShadow} />
    <Cutaway at={[0, .229, .017]} radius={.149} bottom={.110} height={.152} color={metalShadow} />
    <Conduit from={[.101, .158, .025]} to={[.218, .156, .025]} radius={.024} />
    <Conduit from={[.219, .156, .025]} to={[.266, .127, .095]} radius={.024} color={metalShadow} />
    <Conduit from={[-.171, .192, -.002]} to={[-.233, .131, -.002]} radius={.018} color={teal} />
    <group name="W11.Cast.ThermalJacketAndDischargeValve">
      <Flange at={[-.163,.226,.016]} radius={.029} tube={.007} vertical color={teal}/>
      <Conduit from={[-.169,.222,.012]} to={[-.212,.270,.012]} radius={.012} color={teal}/>
      <Round at={[.190,.177,.025]} radius={.021} height={.058} color={frame}/>
      <Solid at={[.214,.210,.027]} size={[.077,.015,.030]} color={steel}/>
    </group>
    <group ref={rotor} position={[0, .21, .017]}>
      <Round at={[0, .119, 0]} radius={.012} height={.239} color={metalShadow} />
      <Solid at={[0, .013, 0]} size={[.220, .024, .035]} />
      <Solid at={[-.088, .031, 0]} size={[.026, .056, .029]} />
      <Solid at={[.088, .031, 0]} size={[.026, .056, .029]} />
    </group>
    <group ref={melt} visible={molten} position={[0, .201, .015]} name="W10.Cast.LiquidPhase">
      <Round at={[0, 0, 0]} radius={.136} bottom={.111} height={.073} color={warm} />
    </group>
    <group ref={pieces} visible={charged && !molten} name="W10.Cast.SolidBasis">
      {[-.080, -.031, .030, .080].map((x, i) => <Solid key={x} at={[x, .187 + i * .009, .034]} size={[.036, .035, .060]} color={ivory} />)}
    </group>
    <Panel at={[.234, .334, .105]} status={molten ? `${facts['Suhu basis cair model (°C)']} °C` : 'JAKET'} active={molten && !held} />
    <Cycle step={sequence} paused={paused || Boolean(held)} paint={phase => {
      if (rotor.current) rotor.current.rotation.y = operation === 'mix' ? 12 * phase : 0;
      if (melt.current) melt.current.scale.y = operation === 'condition' ? .22 + .78 * phase : operation === 'fill' ? 1 - .60 * phase : 1;
    }} />
  </group>;
}

export function CastingChiller({ run, paused }: { run?: PracticeRun; paused: boolean }) {
  const { facts, operation, sequence, held } = machineState(run);
  const drawer = useRef<Group>(null);
  const cold = facts['Status pendinginan'] !== undefined;
  return <group name="W10.Cast.MiniChiller.DrawerAndCoolingCoil">
    <Footing />
    <Solid at={[0, .244, -.113]} size={[.51, .354, .106]} />
    {[-.217, .217].map(x => <Solid key={x} at={[x, .242, .001]} size={[.057, .352, .248]} />)}
    <Solid at={[0, .411, .006]} size={[.491, .066, .258]} />
    <Solid at={[0, .237, -.050]} size={[.377, .191, .046]} color={seal} />
    <Line points={[[-.154, .311, -.023], [.136, .311, -.023], [.136, .275, -.023], [-.154, .275, -.023], [-.154, .239, -.023], [.136, .239, -.023]]}
      color={cold ? '#88d9ed' : '#557988'} lineWidth={1.4} raycast={() => {}} />
    <group name="W11.Cast.ChillerRailsAndSensor">
      {[-.178,.178].map(x=><Solid key={x} at={[x,.200,.042]} size={[.015,.023,.222]} color={metalShadow}/>) }
      <Conduit from={[-.115,.358,-.025]} to={[-.115,.305,.013]} radius={.006} color={steel}/>
      <Round at={[-.115,.303,.013]} radius={.012} height={.026} color={cold?'#9bd4e4':'#b1c7c7'}/>
    </group>
    <group ref={drawer} position={[0, .176, .118]}>
      <Solid at={[0, 0, 0]} size={[.378, .049, .226]} color={metalShadow} />
      <Solid at={[0, .039, .109]} size={[.373, .141, .035]} color="#85aec0" />
      <Solid at={[0, .071, .138]} size={[.213, .020, .037]} color={steel} />
      {cold && <Solid at={[0, .032, -.027]} size={[.283, .042, .128]} color={steel} />}
    </group>
    <Panel at={[.102, .414, .147]} status={held ? 'TAHAN' : cold ? '8 °C · SELESAI' : 'SIAGA'} active={cold && !held} />
    <Cycle step={sequence} paused={paused || Boolean(held)} paint={phase => {
      if (drawer.current) drawer.current.position.z = .118 + (operation === 'cool' ? .092 * Math.sin(phase * Math.PI) : 0);
    }} />
  </group>;
}

const studyKeys = [...factorialKeys, ...centreKeys, 'Aktual model (indeks)'];
const slots: Point[] = [[-.175, .281, -.068], [-.066, .281, -.068], [-.175, .158, .027], [-.066, .158, .027],
  [.053, .281, -.068], [.145, .281, -.068], [.237, .281, -.068], [.175, .158, .027]];

export function DoeRack({ run }: { run?: PracticeRun }) {
  const { facts } = machineState(run);
  return <group name="W10.QbD.FourFactorial.ThreeCentre.OneConfirmation">
    <Footing size={.626} />
    <Solid at={[-.12, .110, -.046]} size={[.255, .054, .235]} color={metalShadow} />
    <Solid at={[.140, .117, -.046]} size={[.269, .063, .237]} color="#56777e" />
    <Solid at={[0, .235, -.106]} size={[.536, .097, .094]} />
    {slots.map((at, index) => {
      const result = facts[studyKeys[index]];
      return <group key={studyKeys[index]} position={at} name={`W10.QbD.Run${index + 1}`}>
        <Round at={[0, 0, 0]} radius={.036} height={.103} color={glass} glass />
        <Round at={[0, .058, 0]} radius={.039} height={.024} color={index < 4 ? teal : index < 7 ? metalShadow : warm} />
        {typeof result === 'number' && <Round at={[0, -.047 + result * .00054, 0]} radius={.032} height={result * .00108} color={index < 7 ? '#84acaa' : warm} />}
        <group position={[0, -.018, .042]} scale={[.44, .32, 1]}><ToolTag text={index === 7 ? 'C1' : `R${index + 1}`} at={[0, 0, 0]} width={.138} /></group>
      </group>;
    })}
    <group position={[0, .405, -.048]} scale={[1, .49, 1]}><ToolTag text="FAKTORIAL · PUSAT · KONFIRMASI" at={[0, 0, 0]} width={.55} /></group>
  </group>;
}

const plotLocations: readonly [a: number, b: number][] = [[-1,-1],[1,-1],[-1,1],[1,1],[0,0],[0,0],[0,0]];
const plotOrder = [0,1,3,2,0] as const;

export function DoeResponsePlot({run}:{run?:PracticeRun}) {
  const { facts } = machineState(run);
  const actual = facts['Aktual model (indeks)'];
  const predicted = facts['Prediksi model (indeks)'];
  const point = (a:number,b:number,response:number):Point => [a*.152+b*.042,.123+response*.00315+b*.036,-.056-b*.051];
  const values = studyKeys.slice(0,7).map((key,index) => {
    const value = facts[key];
    return typeof value === 'number' ? point(...plotLocations[index],value) : undefined;
  });
  const edge = plotOrder.flatMap(index=>values[index]?[values[index]!]:[]);
  const a = numberReading(facts,'A (kode)');
  const b = numberReading(facts,'B (kode)');
  const both = typeof actual === 'number' && typeof predicted === 'number';
  return <group name="W11.QbD.ActualAndPredictionPlot">
    <Footing />
    <Solid at={[0,.271,-.142]} size={[.533,.368,.071]} color={frame}/>
    <Line points={[point(-1,1,0),point(-1,-1,0),point(1,-1,0),point(1,1,0)]} color="#93b1b0" lineWidth={1.1} raycast={()=>{}}/>
    {edge.length===5&&<Line points={edge} color="#88c9be" lineWidth={1.6} raycast={()=>{}}/>}
    {values.map((at,index) => at && <Round key={studyKeys[index]} at={at} radius={.016} height={.018} color={index<4?'#80cfbf':'#c6be86'}/>)}
    {both&&<group name="W11.QbD.IndependentConfirmationResidual">
      <Line points={[point(a,b,predicted),point(a,b,actual)]} color="#f3c384" lineWidth={2.1} raycast={()=>{}}/>
      <Round at={point(a,b,predicted)} radius={.014} height={.015} color="#92c0e6"/>
      <Round at={point(a,b,actual)} radius={.019} height={.019} color="#f3c384"/>
    </group>}
    <group position={[0,.477,.021]} scale={[1,.43,1]}><ToolTag text={both?'PREDIKSI DAN KONFIRMASI':'RESPONS R1–R7'} at={[0,0,0]} width={.45}/></group>
  </group>;
}
