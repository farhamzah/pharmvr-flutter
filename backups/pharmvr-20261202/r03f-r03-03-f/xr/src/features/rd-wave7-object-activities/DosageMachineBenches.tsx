import { useRef } from 'react';
import { Line } from '@react-three/drei';
import type { Group } from 'three';
import type { PracticeRun } from '../rd-wave6-activities/practiceRun';
import { filmPattern } from '../rd-wave6-activities/industrialReadings';
import { Round, Solid, type Point } from './ToolModels';
import { across, CapsulePiece, Conduit, Cutaway, Cycle, Fastener, Flange, frame, front, glass, machineState, metalShadow, numberReading, Panel, seal, steel, Stream, teal, warm } from './IndustrialParts';

const revolver = Array.from({ length: 8 }, (_, index) => index * Math.PI / 4);
const bodyColor = '#e9d8a9';
const capColor = '#3b9293';

function CapsuleRing({ caps, filled, size }: { caps?: boolean; filled?: boolean; size: number }) {
  return <group name={caps ? 'W10.Capsule.RemovableCapRing' : 'W10.Capsule.RemovableBodyRing'}>
    <Flange at={[0, 0, 0]} radius={.106} tube={.013} />
    <Flange at={[0, 0, 0]} radius={.060} tube={.007} color={metalShadow} />
    {revolver.map(angle => <group key={angle} rotation={[0, angle, 0]}>
      <Solid at={[.077, -.010, 0]} size={[.047, .019, .033]} color={steel} />
      <Flange at={[.081, 0, 0]} radius={.020} tube={.004} color={seal} />
      <CapsulePiece at={[.081, 0, 0]} part={caps ? 'cap' : 'body'} color={caps ? capColor : bodyColor} size={size} />
      {!caps && filled && <Round at={[.081, -.003, 0]} radius={.012 * size} height={.010} color={warm} />}
    </group>)}
    {[-.127, .127].map(x => <Solid key={x} at={[x, 0, 0]} size={[.045, .019, .039]} color={metalShadow} />)}
  </group>;
}

export function SemiCapsuleBench({ run, paused }: { run?: PracticeRun; paused: boolean }) {
  const { facts, operation, sequence, held, corrected } = machineState(run);
  const caps = useRef<Group>(null);
  const bodies = useRef<Group>(null);
  const screw = useRef<Group>(null);
  const closure = useRef<Group>(null);
  const output = useRef<Group>(null);
  const filled = facts['Massa isi model (mg)'] !== undefined;
  const locked = facts['Sambungan'] !== undefined;
  const parted = facts['Massa shell tara (mg)'] !== undefined;
  const sizing = facts['Ukuran shell latihan'] === '00' ? 1.10 : 1;
  return <group name="W10.Capsule.Semiau.RingsAndAuger">
    <Solid at={[0, .058, -.018]} size={[.665, .088, .343]} color={frame} />
    <Solid at={[0, .119, -.040]} size={[.62, .054, .273]} />
    <Solid at={[-.256, .177, -.076]} size={[.119, .083, .119]} color={metalShadow} />
    <Round at={[-.204, .179, .018]} radius={.112} height={.048} color={metalShadow} />
    <group name="W11.Capsule.VacuumShoeAndTransferRail">
      <Conduit from={[-.29, .166, -.027]} to={[-.29, .266, -.027]} radius={.014} color={teal} />
      <Conduit from={[-.29, .266, -.027]} to={[-.205, .266, -.027]} radius={.014} color={teal} />
      <Round at={[-.204, .247, -.027]} radius={.017} height={.039} color={metalShadow} />
      <Round at={[-.203, .223, -.027]} radius={.037} height={.021} color={seal} />
      <Flange at={[-.204, .236, -.027]} radius={.037} tube={.006} />
      {[-.064, .085].map(z => <Solid key={z} at={[.017, .142, z]} size={[.500, .014, .016]} color={metalShadow} />)}
    </group>
    <group name="W10.Capsule.AugerStation">
      <Solid at={[-.004, .32, -.106]} size={[.061, .31, .064]} />
      <Round at={[-.025, .435, -.016]} radius={.084} bottom={.044} height={.121} />
      <Flange at={[-.025, .496, -.016]} radius={.081} tube={.006} />
      <Cutaway at={[-.025, .335, -.016]} radius={.032} height={.088} color={metalShadow} />
      <group ref={screw} position={[-.025, .333, -.011]}>
        <Round at={[0, 0, 0]} radius={.010} height={.102} color={metalShadow} />
        {[0, 1, 2].map(i => <Round key={i} at={[0, -.035 + i * .03, .002]} radius={.025} height={.010}
          rotation={[.28, 0, i * .8]} color={steel} />)}
      </group>
      <Round at={[-.025, .271, -.016]} radius={.023} height={.036} color={metalShadow} />
      <Round at={[-.023, .17, .018]} radius={.109} height={.017} color={metalShadow} />
    </group>
    <group name="W10.Capsule.ClosingStation" position={[.232, .149, -.012]}>
      <Solid at={[0, .241, -.038]} size={[.137, .041, .116]} />
      {[-.053, .053].map(x => <Round key={x} at={[x, .128, -.064]} radius={.010} height={.223} />)}
      <Round at={[0, .205, -.002]} radius={.034} height={.062} color={frame} />
      <Conduit from={[.026, .211, -.014]} to={[.064, .19, -.071]} radius={.009} color={teal} />
      <group ref={closure} position={[0, .132, .010]}>
        <Round at={[0, .035, 0]} radius={.017} height={.070} />
        <Round at={[0, 0, 0]} radius={.081} height={.020} />
      </group>
    </group>
    <group ref={bodies} position={[-.202, .206, .025]}><CapsuleRing filled={filled} size={sizing} /></group>
    <group ref={caps} position={[-.202, .212, .025]}><CapsuleRing caps size={sizing} /></group>
    <Solid at={[.239, .122, .118]} size={[.146, .027, .119]} color={metalShadow} />
    <group ref={output} visible={locked} name="W10.Capsule.ClosedUnit" position={[.224, .15, .108]} rotation={[Math.PI / 2, 0, -.66]}>
      <CapsulePiece part="body" color={bodyColor} size={sizing} /><CapsulePiece part="cap" at={[0, -.012, 0]} color={capColor} size={sizing} />
    </group>
    {[-.269, .28].map(x => <Fastener key={x} at={[x, .106, .134]} />)}
    <Panel at={[.238, .496, .080]} status={held ? 'TAHAN' : operation === 'inspect' ? 'SAMPEL' : operation === 'lock' ? 'KUNCI' :
      operation === 'fill' ? 'DOSIS' : parted ? 'CINCIN' : 'SIAGA'} active={parted && !held} />
    <Cycle step={sequence} paused={paused || Boolean(held)} paint={phase => {
      const p = Math.min(1, 2 * phase);
      const bodyX = operation === 'fill' ? -.202 + p * .177 : locked ? (operation === 'lock' ? -.025 + p * .25 : .225) : -.202;
      if (bodies.current) {
        bodies.current.position.set(bodyX, .206, .025);
        bodies.current.rotation.y = operation === 'fill' ? p * 2 * Math.PI : 0;
      }
      if (caps.current) {
        const gap = !parted ? 0 : operation === 'split' ? .097 * p : locked ? .097 * (1 - p) : .097;
        caps.current.position.set(locked ? bodyX : -.202, .212 + gap, .025 - .04 * Math.min(1, gap * 10));
      }
      if (screw.current && operation === 'fill') screw.current.rotation.y = 18 * phase;
      if (closure.current) closure.current.position.y = .132 - (operation === 'lock' ? .066 * Math.sin(Math.PI * phase) : 0);
      if (output.current) output.current.position.z = .085 + (locked ? .074 * p : 0);
    }} />
    {corrected && operation === 'fill' && <Fastener at={[.16, .33, .092]} radius={.017} />}
  </group>;
}

export function AutomaticCapsuleBench({ replay, paused }: { replay: number; paused: boolean }) {
  const turret = useRef<Group>(null);
  const tamping = useRef<Group>(null);
  const ejector = useRef<Group>(null);
  const output = useRef<Group>(null);
  return <group name="W10.Capsule.Automatic.IndexedTurret">
    <Solid at={[0, .057, 0]} size={[.60, .074, .347]} color={frame} />
    <Solid at={[0, .126, -.052]} size={[.55, .097, .243]} />
    <Cutaway at={[0, .298, -.002]} radius={.226} height={.251} color={metalShadow} />
    <Flange at={[0, .424, -.002]} radius={.225} tube={.010} />
    <Round at={[-.123, .486, -.061]} radius={.091} bottom={.039} height={.093} />
    <Conduit from={[-.123, .44, -.061]} to={[-.143, .34, .022]} radius={.021} color={metalShadow} />
    <group name="W11.Capsule.Auto.OrienterAndSegments">
      <Solid at={[-.153, .340, .027]} size={[.070, .057, .083]} color={frame} />
      <Solid at={[-.157, .303, .052]} size={[.028, .052, .066]} color={metalShadow} />
      {[-.029, .035].map(x => <Fastener key={x} at={[-.153+x, .348, .066]} radius={.007} />)}
    </group>
    <Round at={[.099, .468, -.078]} radius={.075} bottom={.034} height={.084} />
    <Conduit from={[.099, .43, -.078]} to={[.077, .336, .015]} radius={.015} color={warm} />
    <group ref={turret} position={[0, .197, .013]} name="W10.Capsule.AutoTurret.Rotation">
      <Round at={[0, 0, 0]} radius={.158} height={.054} color={metalShadow} />
      <Round at={[0, .035, 0]} radius={.091} height={.039} />
      {revolver.map((angle, i) => <group key={angle} rotation={[0, angle, 0]}>
        <Solid at={[.128, .029, 0]} size={[.048, .032, .055]} />
        <CapsulePiece at={[.128, .061, -.012]} part="body" color="#e3e8df" size={.83} />
        <CapsulePiece at={[.129, i < 4 ? .061 : .096, -.012]} part="cap" color="#39849a" size={.83} />
      </group>)}
    </group>
    <group ref={tamping} position={[.047, .341, .048]}>
      <Solid at={[0, .029, 0]} size={[.093, .039, .071]} color={frame} />
      {[-.027, 0, .027].map(x => <Round key={x} at={[x, -.017, 0]} radius={.007} height={.062} />)}
    </group>
    <group ref={ejector} position={[.133, .312, .048]}><Round at={[0, 0, 0]} radius={.016} height={.093} /></group>
    <Solid at={[.216, .168, .096]} size={[.156, .027, .126]} color={metalShadow} />
    <group name="W11.Capsule.Auto.EjectionGuide" position={[.219,.174,.129]} rotation={[0,.14,0]}>
      {[-.044,.044].map(z => <Solid key={z} at={[0,.013,z]} size={[.15,.036,.010]} color={steel} />)}
    </group>
    <Solid at={[.257, .128, .149]} size={[.069, .033, .110]} color="#387d78" />
    <group ref={output} position={[.195, .181, .105]} visible={Boolean(replay)} rotation={[Math.PI / 2, 0, .45]}>
      <CapsulePiece part="body" color="#e3e8df" size={.82} /><CapsulePiece part="cap" color="#39849a" size={.82} />
    </group>
    <Panel at={[.231, .323, .142]} status="TURRET" active={Boolean(replay)} />
    <Cycle step={replay} paused={paused} seconds={3.6} paint={phase => {
      const interval = Math.min(7.999, phase * 8);
      const station = Math.floor(interval);
      const movement = Math.min(1, (interval - station) * 1.8);
      const press = Math.max(0, Math.sin((interval - station - .34) * Math.PI));
      if (turret.current) turret.current.rotation.y = (station + movement) * Math.PI / 4;
      if (tamping.current) tamping.current.position.y = .341 - .052 * press;
      if (ejector.current) ejector.current.position.y = .312 - .053 * press;
      if (output.current) output.current.position.set(.17 + .082 * phase, .18 - .031 * phase, .104 + .074 * phase);
    }} />
  </group>;
}

export function CoatingBench({ sugar, run, paused }: { sugar: boolean; run?: PracticeRun; paused: boolean }) {
  const { facts, operation, sequence, held } = machineState(run);
  const rotor = useRef<Group>(null);
  const tablets = useRef<Array<Group | null>>([]);
  const loaded = facts['Lot inti'] !== undefined;
  const running = sugar ? ['seal', 'build', 'smooth', 'colour', 'polish'].includes(operation) : ['air', 'spray', 'dry', 'inspect'].includes(operation);
  const applying = sugar ? ['seal', 'build', 'colour'].includes(operation) : operation === 'spray';
  const samples = sugar ? operation === 'polish' : operation === 'inspect';
  const dried = sugar ? ['smooth', 'colour', 'polish'].includes(operation) : ['dry', 'inspect'].includes(operation);
  const dose = numberReading(facts, sugar ? 'Siklus pembangunan' : 'Dosis semprot (indeks)');
  const air = numberReading(facts, 'Udara simulasi (indeks)', 4);
  const speed = sugar ? 1.08 : .60 + air * .13;
  const coat = sugar ? .0022 + dose * .00188 : .0015 + dose * .00051;
  const coatColor = sugar ? facts['Warna model'] === 'Biru' ? '#6b9bb4' : '#dca876' : '#79aba9';
  const coatPresent = sugar ? operation !== 'prepare' : dose > 0;
  const fault = !sugar && filmPattern(dose, air);
  const panelStatus = held ? 'TAHAN' : samples ? 'SAMPEL' : applying ? sugar ? 'SIRUP' : 'SEMPROT'
    : dried ? 'KERING' : !sugar && facts['Putaran pan model (rpm)'] !== undefined ? `${facts['Putaran pan model (rpm)']} RPM` : 'PAN';
  return <group name={sugar ? 'W10.Sugar.OpenTiltedPan' : 'W10.Film.PerforatedDrumAndGun'}>
    <Solid at={[0, .056, 0]} size={[.599, .079, .363]} color={frame} />
    <Solid at={[-.08, .272, -.107]} size={[.404, .286, .114]} color={steel} />
    <Round at={[-.055, .3, -.17]} radius={.055} height={.122} rotation={front} color={metalShadow} />
    {[-.248, .105].map(x => <Fastener key={x} at={[x, .139, .028]} />)}
    <group position={[-.072, .284, .036]} rotation={sugar ? [.20, -.18, -.2] : [0, 0, 0]}>
      <group ref={rotor} name={sugar ? 'W10.Sugar.PanRotation' : 'W10.Film.PanRotation'}>
        <group rotation={front}>
          <Cutaway at={[0, .005, 0]} radius={.168} bottom={sugar ? .104 : .168} height={.205} half={Math.PI * 1.54} />
          <Flange at={[0, .105, 0]} radius={.168} tube={.013} />
          <Flange at={[0, .084, 0]} radius={sugar ? .167 : .157} tube={.004} color={metalShadow} />
          <Flange at={[0, -.092, 0]} radius={sugar ? .106 : .168} />
          <Round at={[0, -.101, 0]} radius={sugar ? .101 : .158} height={.016} color={metalShadow} />
        </group>
        {!sugar && revolver.map((angle, i) => <group key={angle} rotation={[0, 0, angle]}>
          <Solid at={[0, -.137, -.037]} size={[.033, .023, .142]} color={metalShadow} />
          <Solid at={[0, -.129, .031]} size={[.025, .019, .047]} color={steel} />
          {i % 2 === 0 && [-.094, -.052, -.010, .032, .074].map(z => <Round key={z} radius={.006} height={.005}
            at={[.052, -.157, z]} color={seal} />)}
        </group>)}
      </group>
      {loaded && Array.from({ length: 15 }, (_, i) => <group key={i} ref={o => { tablets.current[i] = o; }}>
        <Round at={[0, 0, 0]} radius={.023 + (coatPresent ? coat : 0)} height={.012 + (coatPresent ? coat : 0)} color={coatPresent ? coatColor : '#eadbb9'} />
        {coatPresent && samples && fault === 'Area melekat pada simulasi' && i % 5 === 0 &&
          <Round at={[.027, 0, .007]} radius={.021} height={.012} color={coatColor} />}
        {coatPresent && samples && (fault === 'Permukaan kasar pada kondisi semprot kering model' ||
          (sugar && numberReading(facts, 'Sisa kelembapan model (indeks)') > 2)) && i % 3 === 0 &&
          <>{[-.011, 0, .009].map(x => <Round key={x} at={[x, .010, x / 2]} radius={.004} height={.008} color="#e8c499" />)}</>}
      </group>)}
    </group>
    {sugar ? <group name="W10.Sugar.SyrupSpout">
      <Round at={[.158, .412, -.010]} radius={.068} bottom={.054} height={.084} color={warm} />
      <Flange at={[.158, .453, -.010]} radius={.066} tube={.007} />
      <Conduit from={[.151, .373, .018]} to={[.065, .367, .133]} radius={.020} color={metalShadow} />
    </group> : <group name="W10.Film.SprayGunAndDryingDuct">
      <Conduit from={[.246, .436, -.019]} to={[.071, .397, .127]} radius={.022} color={metalShadow} />
      <Conduit from={[.072, .397, .128]} to={[.034, .373, .137]} radius={.013} color={warm} />
      <Round at={[.243, .473, -.052]} radius={.037} height={.109} color={glass} glass />
      <GroupPressurePort active={running && !held} />
      <Conduit from={[-.271, .489, .004]} to={[-.255, .354, .019]} radius={.036} color={metalShadow} />
      <Conduit from={[-.204, .132, -.102]} to={[.139, .132, -.102]} radius={.037} color={metalShadow} />
      {running && <Line points={[[-.267, .481, .041], [-.258, .350, .040], [-.16, .236, .155], [-.109, .142, .045], [.120, .132, .045]]}
        color="#68cdd8" dashed dashSize={.02} gapSize={.011} lineWidth={1.15} raycast={() => {}} />}
    </group>}
    {applying && !held && (sugar ?
      <Stream name="W10.Sugar.ViscousFeed" count={9} radius={.011} color="#e8b976" playback={paused ? 'freeze' : 'run'} speed={.83}
        pose={(t, i) => ({ x: .066 - .103 * t + (i % 2) * .003, y: .367 - .147 * t * t, z: .131 + .022 * t, size: 1 - .24 * t })} /> :
      <Stream name="W10.Film.AtomizationFan" count={21} radius={.0065} color="#75b7ae" endColor="#bcddd2" playback={paused ? 'freeze' : 'run'} speed={.9 + dose * .032}
        pose={(t, i) => ({ x: .036 - .099 * t + ((i % 7) - 3) * .029 * t, y: .370 - .176 * t,
          z: .133 + (Math.floor(i / 7) - 1) * .052 * t, size: .94 - .43 * t, tint: t })} />)}
    <Panel at={[.217, .264, .130]} status={panelStatus} active={running && !held} />
    <Cycle step={sequence || 1} paused={paused || Boolean(held) || !running || samples} repeat paint={phase => {
      if (rotor.current) rotor.current.rotation.z = (sugar ? -.8 : 1) * phase * speed * Math.PI * 2;
      tablets.current.forEach((tablet, i) => {
        if (!tablet) return;
        const turn = (phase * speed + i * .1727) % 1;
        const angle = Math.PI * (.73 + turn * .65);
        const x = Math.sin(angle) * (.095 + (i % 4) * .014);
        const y = Math.cos(angle) * (.089 + (i % 3) * .013) + .027;
        tablet.position.set(x, y, -.053 + (i % 6) * .025);
        tablet.rotation.set(i * .21 + phase * 3.1, i * .47, .19 * i + phase);
      });
    }} />
  </group>;
}

function GroupPressurePort({active}:{active:boolean}){
  return <group name="W11.Film.PressureAndAtomizerManifold">
    <Conduit from={[.102,.420,.075]} to={[.159,.465,.061]} radius={.010} color={metalShadow}/>
    <Round at={[.165,.465,.061]} rotation={front} radius={.026} height={.019} color={seal}/>
    <Flange at={[.165,.465,.075]} radius={.023} vertical tube={.005}/>
    <Round at={[.165,.465,.077]} rotation={front} radius={.017} height={.007} color={active?'#77c5c3':'#b2c5c7'}/>
  </group>;
}
