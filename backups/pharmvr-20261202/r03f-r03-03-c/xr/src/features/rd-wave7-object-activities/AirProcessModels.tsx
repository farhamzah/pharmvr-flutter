import { Line } from '@react-three/drei';
import { useRef } from 'react';
import type { Group } from 'three';
import type { PracticeRun } from '../rd-wave6-activities/practiceRun';
import { Round, Solid, type Point } from './ToolModels';
import { across, Conduit, Cutaway, Cycle, Fastener, Flange, frame, front, glass, machineState, metalShadow, numberReading, Panel, seal, steel, Stream, teal, warm, type ParticlePose } from './IndustrialParts';

type Playback = 'run' | 'freeze' | 'rest';
const gold = '#e6bb74';
const dried = '#e3cc8f';
const wet = '#5de1e7';
const turn = Math.PI * 2;

export function wursterRoute(phase: number, lane: number, expansion = 1): ParticlePose {
  const angle = lane * 2.399963 + phase * .8;
  let y: number;
  let radius: number;
  if (phase < .44) {
    y = .174 + phase / .44 * .228 * expansion;
    radius = .024 + (lane % 3) * .009;
  } else if (phase < .59) {
    const t = (phase - .44) / .15;
    y = .174 + (.228 + Math.sin(t * Math.PI) * .029) * expansion - t * .02;
    radius = .04 + t * .091;
  } else if (phase < .94) {
    const t = (phase - .59) / .35;
    y = .174 + (.228 * expansion - .02) * (1 - t);
    radius = .130 - t * .028 + (lane % 4) * .004;
  } else {
    const t = (phase - .94) / .06;
    y = .174 - Math.sin(t * Math.PI) * .012;
    radius = .103 - t * .070;
  }
  return { x: Math.cos(angle) * radius, y, z: Math.sin(angle) * radius + .017 };
}

export function dryerRoute(phase: number, lane: number): ParticlePose {
  const angle = lane * 2.399963;
  if (phase < .62) {
    const t = phase / .62;
    const radius = (.037 + (lane % 6) * .018) * Math.sin(Math.PI * t) + .014 * t;
    return { x: -.075 + Math.cos(angle) * radius, y: .524 - .335 * t, z: .017 + Math.sin(angle) * radius,
      size: 1.44 - .78 * t, tint: t };
  }
  if (phase < .76) {
    const t = (phase - .62) / .14;
    return { x: -.075 + .284 * t, y: .189 + .148 * t, z: .017 + .066 * t, size: .66, tint: 1 };
  }
  const t = (phase - .76) / .24;
  const radius = .037 * (1 - t) + .006;
  const whirl = angle + t * turn * 2.5;
  return { x: .215 + radius * Math.cos(whirl), y: .338 - t * .206, z: .083 + radius * Math.sin(whirl), size: .64, tint: 1 };
}

export function WursterMaterial({ playback, expansion = 1, spray = false, layer = 0 }: {
  playback: Playback; expansion?: number; spray?: boolean; layer?: number;
}) {
  return <group name="W10.FBC.WursterUp.AnnularReturn">
    <Stream name="W10.FBC.CoreCirculation" count={34} radius={.011 + .0015 * layer} color="#ede0af" endColor="#d5a55c"
      playback={playback} speed={.35 * expansion} pose={(phase, i, idle) => idle
        ? { x: ((i % 7) - 3) * .034, y: .169 + (i % 3) * .011, z: Math.floor(i / 7) * .043 - .063, tint: layer }
        : { ...wursterRoute(phase, i, expansion), tint: .12 + layer * .84 }} />
    {spray && <Stream name="W10.FBC.BottomAtomization" count={13} radius={.007} color={wet} playback={playback} speed={.9}
      pose={(p, i) => ({ x: Math.cos(i * 2.4) * p * .052, y: .179 + p * .117, z: .017 + Math.sin(i * 2.4) * p * .052,
        size: 1 - .74 * p })} />}
  </group>;
}

export function SprayDryingMaterial({ playback, feed = 5, drain = false }: { playback: Playback; feed?: number; drain?: boolean }) {
  return <group name="W10.SprayDryer.DropletEvaporation.Cyclone">
    <Stream name="W10.SprayDryer.DropletToPowder" count={37} radius={.013} color={wet} endColor={dried}
      playback={playback} speed={.35 + feed * .025} pose={(phase, lane) => ({ ...dryerRoute(phase, lane), visible: !drain || phase > .5 })} />
  </group>;
}

function AirRoute({ points, color = '#63c8d4' }: { points: Point[]; color?: string }) {
  return <Line points={points} color={color} dashed dashSize={.023} gapSize={.012} lineWidth={1.15} raycast={() => {}} />;
}

export function FluidBedBench({ run, paused }: { run?: PracticeRun; paused: boolean }) {
  const { facts, operation, held } = machineState(run);
  const hasCore = facts['Massa masuk (g)'] !== undefined;
  const circulating = operation === 'fluidize' || operation === 'spray' || operation === 'dry';
  const spraying = operation === 'spray' && !held;
  const collected = operation === 'collect';
  const expansion = .73 + numberReading(facts, 'Udara bed (indeks)', 5) * .042;
  const layer = numberReading(facts, 'Dosis model (indeks)') / 9;
  const mode: Playback = circulating ? paused || held ? 'freeze' : 'run' : 'rest';
  return <group name="W10.FBC.BottomSprayCoater">
    <Solid at={[0, .057, 0]} size={[.60, .064, .37]} color={frame} />
    <Solid at={[-.225, .237, -.099]} size={[.090, .324, .14]} color={steel} />
    <Solid at={[.21, .216, -.094]} size={[.077, .285, .14]} color={steel} />
    <Round at={[0, .124, .017]} radius={.139} bottom={.087} height={.070} color={metalShadow} />
    <Cutaway at={[0, .222, .017]} radius={.164} bottom={.137} height={.127} />
    <Cutaway at={[0, .370, .017]} radius={.164} height={.174} />
    <Flange at={[0, .16, .017]} radius={.139} tube={.010} />
    <Flange at={[0, .283, .017]} radius={.164} />
    <Flange at={[0, .454, .017]} radius={.164} />
    <group name="W10.FBC.AirDistributor">
      <Round at={[0, .154, .018]} radius={.139} height={.016} color={seal} />
      {Array.from({ length: 10 }, (_, i) => <Round key={i} at={[.109 * Math.cos(i * turn / 10), .164, .018 + .109 * Math.sin(i * turn / 10)]}
        radius={.009} height={.006} color={metalShadow} />)}
    </group>
    <group name="W10.FBC.WursterInsert">
      <Cutaway at={[0, .287, .017]} radius={.069} bottom={.061} height={.179} color={metalShadow} />
      <Flange at={[0, .374, .017]} radius={.069} tube={.006} color="#a1bdc2" />
      <Round at={[0, .175, .017]} radius={.017} bottom={.03} height={.041} color={warm} />
    </group>
    <group name="W10.FBC.InletAndFilter">
      <Conduit from={[-.274, .13, .052]} to={[-.097, .13, .052]} radius={.025} color={metalShadow} />
      <Cutaway at={[0, .48, .017]} radius={.135} bottom={.162} height={.05} color={metalShadow} />
      {[-.081, -.028, .026, .082].map(x => <Round key={x} at={[x, .454, -.034]} radius={.022} height={.068} color="#d5cbab" />)}
      <Conduit from={[0, .493, .017]} to={[0, .552, .017]} radius={.032} />
      <Conduit from={[0, .552, .017]} to={[.215, .552, .017]} radius={.028} />
    </group>
    <group name="W11.FBC.DifferentialPressureTaps">
      <Conduit from={[-.163,.155,-.025]} to={[-.219,.155,-.025]} radius={.008} color={teal}/>
      <Conduit from={[-.161,.409,-.025]} to={[-.219,.409,-.025]} radius={.008} color={teal}/>
      <Conduit from={[-.219,.155,-.025]} to={[-.219,.399,-.025]} radius={.007} color={teal}/>
      <Round at={[-.219,.410,.014]} radius={.029} height={.014} rotation={front} color={frame}/>
      <Round at={[-.219,.410,.026]} radius={.021} height={.007} rotation={front} color={circulating?'#8ed6d1':'#b1c7c7'}/>
      <Flange at={[-.219,.410,.030]} radius={.023} tube={.005} vertical/>
    </group>
    <Conduit from={[-.205, .295, .037]} to={[-.205, .178, .037]} radius={.009} color={warm} />
    <Conduit from={[-.205, .178, .037]} to={[0, .178, .037]} radius={.008} color={warm} />
    {circulating && <>
      <AirRoute points={[[-.25, .13, .095], [-.015, .13, .095], [-.015, .187, .095], [-.015, .36, .095], [-.015, .484, .095]]} />
      <AirRoute points={[[.01, .516, .049], [.01, .552, .049], [.218, .552, .049]]} />
    </>}
    {hasCore && !collected && <WursterMaterial playback={mode} expansion={expansion} spray={spraying} layer={layer} />}
    {collected && <group name="W10.FBC.LayeredCoreSection" position={[.214, .117, .118]}>
      <Round at={[0, 0, 0]} radius={.073} height={.035} color={warm} />
      <mesh position={[0, .048, .006]}><sphereGeometry args={[.041, 18, 12, 0, Math.PI]} />
        <meshStandardMaterial color={gold} side={2} roughness={.52} />
      </mesh>
      <mesh position={[0, .048, .009]}><circleGeometry args={[.034 - .009 * layer, 18]} />
        <meshStandardMaterial color="#f1e5bd" side={2} />
      </mesh>
    </group>}
    <Fastener at={[-.218, .124, .15]} /><Fastener at={[.219, .124, .15]} />
    <Panel at={[.229, .253, .100]} status={held ? 'TAHAN' : collected ? 'SAMPEL' : spraying ? 'SEMPROT' : circulating
      ? `${facts['Beda tekanan bed model (Pa)']} Pa` : 'SIAGA'} active={circulating && !held} />
  </group>;
}

export function SprayDryerBench({ run, paused }: { run?: PracticeRun; paused: boolean }) {
  const { facts, operation, sequence, held } = machineState(run);
  const pumpHead = useRef<Group>(null);
  const atomizing = operation === 'atomize';
  const drying = atomizing || operation === 'stop';
  const collected = operation === 'weigh';
  const feed = numberReading(facts, 'Umpan model (indeks)', 5);
  return <group name="W10.SprayDryer.TopAtomizer.CycloneCollector">
    <Solid at={[0, .052, 0]} size={[.60, .068, .36]} color={frame} />
    <Solid at={[-.231, .300, -.133]} size={[.068, .435, .091]} />
    <Solid at={[.233, .280, -.134]} size={[.072, .380, .092]} />
    <Solid at={[0, .535, -.095]} size={[.54, .052, .144]} />
    <group name="W10.SprayDryer.DryingChamber">
      <Cutaway at={[-.075, .413, .013]} radius={.144} height={.185} />
      <Cutaway at={[-.075, .251, .013]} radius={.144} bottom={.026} height={.140} />
      <Flange at={[-.075, .505, .013]} radius={.145} />
      <Flange at={[-.075, .321, .013]} radius={.144} />
      <Round at={[-.075, .524, .018]} radius={.029} bottom={.013} height={.052} color={warm} />
      <Round at={[-.077, .539, .018]} radius={.042} height={.025} />
    </group>
    <group name="W10.SprayDryer.TwoFluidFeed">
      <Round at={[-.247, .195, .095]} radius={.044} height={.094} color={glass} glass />
      <Round at={[-.247, .173, .095]} radius={.038} height={.038} color="#93d3ce" />
      <Solid at={[-.237, .325, .037]} size={[.090, .084, .084]} color={frame} />
      <group ref={pumpHead} position={[-.236,.327,.084]} name="W11.SprayDryer.PeristalticHead">
        <Round at={[0,0,0]} rotation={front} radius={.037} height={.015} color={metalShadow}/>
        <Flange at={[0,0,.014]} radius={.026} tube={.005} vertical color={warm}/>
        {[0,1,2].map(i=><group key={i} rotation={[0,0,i*Math.PI*2/3]}>
          <Round at={[0,.016,.017]} rotation={front} radius={.008} height={.010} color={steel}/>
        </group>)}
      </group>
      <Conduit from={[-.247, .232, .095]} to={[-.237, .51, .095]} radius={.007} color={warm} />
      <Conduit from={[-.237, .51, .095]} to={[-.075, .543, .018]} radius={.007} color={warm} />
    </group>
    <Conduit from={[-.075, .183, .013]} to={[.009, .172, .017]} radius={.021} color={metalShadow} />
    <Conduit from={[.009, .172, .017]} to={[.162, .337, .083]} radius={.020} color={metalShadow} />
    <group name="W10.SprayDryer.CycloneAndGasOutlet">
      <Cutaway at={[.215, .328, .083]} radius={.055} height={.075} />
      <Cutaway at={[.215, .249, .083]} radius={.055} bottom={.018} height={.090} />
      <Flange at={[.215, .367, .083]} radius={.056} tube={.005} />
      <Conduit from={[.215, .354, .083]} to={[.215, .460, .083]} radius={.016} color={metalShadow} />
      <Round at={[.215, .457, .083]} radius={.031} height={.031} />
      <Round at={[.215, .149, .083]} radius={.052} height={.093} color={glass} glass />
      <Round at={[.215, collected ? .137 : .115, .083]} radius={.047} height={collected ? .051 : .010} color={collected ? gold : seal} />
      <Flange at={[.215, .196, .083]} radius={.049} tube={.006} />
    </group>
    <Round at={[.031, .489, -.046]} radius={.024} height={.120} rotation={across} color={teal} />
    <group name="W11.SprayDryer.OutletTemperatureProbe">
      <Conduit from={[-.025,.193,.030]} to={[-.025,.280,.030]} radius={.007} color={steel}/>
      <Round at={[-.025,.280,.030]} radius={.012} height={.027} color={frame}/>
    </group>
    {(facts['Jalur udara'] || drying) && <AirRoute points={[[.084, .492, -.002], [-.067, .49, -.002], [-.067, .319, .078],
      [-.067, .182, .023], [.009, .171, .027], [.17, .338, .087], [.215, .374, .088], [.215, .454, .088]]} />}
    {drying && <SprayDryingMaterial playback={paused || held ? 'freeze' : 'run'} feed={feed} drain={!atomizing} />}
    <Panel at={[-.039, .116, .173]} status={held ? 'TAHAN' : collected ? 'KOLEKTOR' : atomizing
      ? `${facts['Suhu gas keluar model (°C)']} °C` : 'UDARA'} active={atomizing && !held} />
    <Cycle step={sequence} paused={paused || Boolean(held) || !atomizing} repeat paint={phase=>{
      if(pumpHead.current)pumpHead.current.rotation.z=-phase*(.8+feed*.18)*Math.PI*2;
    }}/>
  </group>;
}
