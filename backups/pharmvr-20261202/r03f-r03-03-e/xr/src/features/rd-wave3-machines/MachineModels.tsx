import { Html } from '@react-three/drei';
import type { ReactNode } from 'react';
import type { EquipmentId } from '../rnd-equipment-next/catalog';
import { SprayDryingMaterial, WursterMaterial } from '../rd-wave7-object-activities/AirProcessModels';
import { airStopped, type MachineSession } from './machineRun';

type Point = [number, number, number];
const steel = '#b9c7cf';
const rail = '#778e9b';
const dark = '#243d49';
const teal = '#3bd0c0';

function Box({ p, size, color = steel }: { p: Point; size: Point; color?: string }) {
  return <mesh position={p}><boxGeometry args={size} /><meshStandardMaterial color={color} metalness={.62} roughness={.34} /></mesh>;
}

function Cylinder({ p, top, bottom = top, height, color = steel, rotation, cutaway = false }:
  { p: Point; top: number; bottom?: number; height: number; color?: string; rotation?: Point; cutaway?: boolean }) {
  return <mesh position={p} rotation={rotation}>
    <cylinderGeometry args={[top, bottom, height, 36, 1, cutaway, cutaway ? Math.PI / 2 : 0, cutaway ? Math.PI : Math.PI * 2]} />
    <meshStandardMaterial color={color} metalness={.72} roughness={.29} />
  </mesh>;
}

function Ring({ p, radius, color = rail }: { p: Point; radius: number; color?: string }) {
  return <mesh position={p} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[radius, .026, 8, 40]} />
    <meshStandardMaterial color={color} metalness={.65} roughness={.28} /></mesh>;
}

function Focus({ id, selected, open, position, select, children }:
  { id: string; selected?: string | null; open: boolean; position: Point; select?: (id: string) => void; children: ReactNode }) {
  return <group position={position} name={id} onClick={open && select ? event => { event.stopPropagation(); select(id); } : undefined}>
    {children}
    {selected === id && <mesh userData={{ wave3FocusMarker: true }}>
      <sphereGeometry args={[.18, 16, 12]} />
      <meshBasicMaterial color={teal} wireframe transparent opacity={.9} depthTest={false} />
    </mesh>}
  </group>;
}

export const airParts = {
  'S11-FBC': [
    ['air-distributor', 'Distributor udara', 'Menyalurkan udara proses ke bed.'],
    ['wurster', 'Tabung Wurster', 'Mengarahkan partikel ke atas di tengah. Partikel turun kembali melalui ruang anulus.'],
    ['bottom-nozzle', 'Nosel semprot bawah', 'Menyemprotkan cairan pelapis ke inti yang sedang bersirkulasi.'],
    ['filter', 'Filter gas keluar', 'Menahan partikel yang terbawa ke jalur gas keluar.'],
  ],
  'S11-SD': [
    ['feed', 'Jalur umpan cair', 'Menyalurkan umpan ke atomizer.'],
    ['atomizer', 'Atomizer', 'Memecah umpan cair menjadi droplet di ruang pengering.'],
    ['cyclone', 'Siklon', 'Memisahkan serbuk dari gas buang sebelum penampungan.'],
    ['collector', 'Penampung serbuk', 'Menampung partikel yang sudah dipisahkan.'],
  ],
} as const;

export const moldParts = [
  ['balance', 'Neraca', 'Menimbang bahan simulasi berdasarkan perhitungan basis.'],
  ['vessel', 'Bejana berjaket', 'Mencairkan basis dan menampung pencampuran sebelum dituang.'],
  ['mold-10', 'Cetakan 10 rongga', 'Menjaga identitas posisi setiap unit selama pencetakan.'],
  ['chiller', 'Laci pendingin', 'Menahan cetakan selama tahapan solidifikasi.'],
  ['tray', 'Nampan inspeksi', 'Menampung unit yang dikeluarkan untuk pemeriksaan satu per satu.'],
] as const;

export function MachineModel({ id, session, paused, open, select }: {
  id: EquipmentId; session?: MachineSession; paused: boolean; open: boolean; select?: (part: string) => void;
}) {
  const run = session?.run;
  const focus = { selected: run?.selectedPart, open, select };
  const running = run && (run.phase === 'running' || run.phase === 'observed') && !airStopped(run) && !run.hold && !paused && !run.paused;
  const selected = run?.selectedPart;
  const output = run?.phase === 'collected' || run?.phase === 'complete';
  const machineStatus = run?.hold ? 'HOLD' : running ? 'RUN' : paused || run?.paused ? 'PAUSE' : output ? 'OUTPUT' : 'STANDBY';
  const panel = (position: Point) => <group position={position}>
    <Box p={[0, 0, 0]} size={[.35, .26, .11]} color={dark} />
    <Box p={[0, .032, .059]} size={[.285, .12, .012]} color={running ? '#428579' : '#284b5b'} />
    {[teal, '#d1a34b', '#b34344'].map((c, i) => <Cylinder key={c} p={[(i - 1) * .071, -.07, .06]} top={.022} height={.014} rotation={[Math.PI / 2, 0, 0]} color={c} />)}
    {open && <Html position={[0, .034, .073]} center zIndexRange={[2, 1]} style={{ color: '#effefd', font: 'bold 8px monospace', pointerEvents: 'none' }}>{machineStatus}</Html>}
  </group>;

  if (id === 'S13-SUP' || id === 'S13-OVU') {
    const ova = id === 'S13-OVU';
    const phase = run?.phase;
    const released = phase === 'collected' || phase === 'complete';
    return <group name={id + '-bench'}>
      <Box p={[0, .91, 0]} size={[2.3, .085, .9]} />
      {[-1, 1].map(side => <group key={side}>
        <Box p={[side, .43, -.32]} size={[.065, .86, .075]} />
        <Box p={[side, .43, .32]} size={[.065, .86, .075]} />
      </group>)}
      <Box p={[0, .29, 0]} size={[2.1, .058, .58]} color={rail} />
      <Focus {...focus} id="balance" position={[-.85, .99, 0]}>
        <Box p={[0, 0, 0]} size={[.51, .078, .41]} color={dark} />
        <Cylinder p={[0, .069, -.025]} top={.172} height={.028} />
        <Box p={[0, .017, .225]} size={[.23, .062, .034]} color={session?.preparation.step === 'weighing' ? teal : rail} />
      </Focus>
      <Focus {...focus} id="vessel" position={[-.32, 1.1, -.07]}>
        <Cylinder p={[0, -.12, 0]} top={.2} height={.075} color={dark} />
        <Cylinder p={[0, .004, 0]} top={.16} bottom={.14} height={.23} cutaway={selected === 'vessel'} />
        <Ring p={[0, .124, 0]} radius={.158} />
        <Cylinder p={[0, .08, 0]} top={.141} height={.014} color={session?.preparation.step === 'mixing' ? '#e4c782' : '#dedbd2'} />
        <Cylinder p={[.105, .16, 0]} top={.017} height={.24} rotation={[0, 0, -.34]} color={rail} />
      </Focus>
      <Focus {...focus} id="mold-10" position={[.29, 1.025, .04]}>
        <Box p={[0, 0, 0]} size={[.59, .095, .34]} />
        {Array.from({ length: 10 }, (_, i) => <mesh key={i} position={[(i % 5 - 2) * .108, .051, (i < 5 ? -.08 : .08)]} scale={ova ? [.034, .014, .047] : [.023, .014, .059]}>
          <sphereGeometry args={[1, 14, 10]} />
          <meshStandardMaterial color={released || run?.cavities[i] === 'empty' || !run ? dark : run.cavities[i] === 'underfilled' ? '#c28e51' : '#efcd9c'} roughness={.43} />
        </mesh>)}
      </Focus>
      <Focus {...focus} id="chiller" position={[.91, 1.14, -.08]}>
        <Box p={[0, 0, 0]} size={[.4, .38, .36]} />
        <Box p={[0, -.002, .187]} size={[.335, .286, .022]} color={phase === 'cooling' ? '#5491ab' : dark} />
        <Box p={[0, .061, .206]} size={[.21, .022, .035]} color={rail} />
      </Focus>
      <Focus {...focus} id="tray" position={[.05, .94, .35]}>
        <Box p={[0, 0, 0]} size={[.79, .025, .21]} color={dark} />
        {released && Array.from({ length: 10 }, (_, i) => <mesh key={i} position={[(i - 4.5) * .071, .026, 0]} scale={ova ? [.022, .023, .04] : [.019, .018, .061]}>
          <sphereGeometry args={[1, 14, 10]} />
          <meshStandardMaterial color={session?.inspection.includes(i) ? '#8fc1a8' : '#f0d6ab'} roughness={.42} />
        </mesh>)}
      </Focus>
    </group>;
  }

  const coater = id === 'S11-FBC';
  return <group name={id + '-machine'}>
    <Box p={[0, .07, 0]} size={[coater ? 1.24 : 1.46, .13, .87]} color={dark} />
    {[-.51, .51].flatMap(x => [-.34, .34].map(z => <Cylinder key={x + ':' + z} p={[x, .30, z]} top={.045} height={.48} />))}
    <Box p={[0, .48, 0]} size={[1.25, .075, .83]} color={rail} />
    <Box p={[-.525, .76, -.02]} size={[.22, .52, .48]} color={dark} />
    {panel([-.54, 1.24, .32])}
    {coater ? <>
      <Focus {...focus} id="air-distributor" position={[0, .65, 0]}>
        <Cylinder p={[0, -.08, 0]} top={.34} bottom={.24} height={.17} />
        <Cylinder p={[0, .025, 0]} top={.34} height={.025} color={dark} />
        {Array.from({ length: 12 }, (_, i) => <Cylinder key={i} p={[Math.cos(i * .524) * .25, .047, Math.sin(i * .524) * .25]} top={.021} height={.024} color={rail} />)}
      </Focus>
      <Cylinder p={[0, .89, 0]} top={.43} bottom={.34} height={.45} cutaway />
      <Cylinder p={[0, 1.41, 0]} top={.43} height={.61} cutaway />
      <Ring p={[0, 1.115, 0]} radius={.428} />
      <Focus {...focus} id="wurster" position={[0, 1.1, 0]}>
        <Cylinder p={[0, .02, 0]} top={.195} height={.59} cutaway color={rail} />
        <Ring p={[0, .31, 0]} radius={.19} color={steel} />
      </Focus>
      <Focus {...focus} id="bottom-nozzle" position={[0, .74, 0]}>
        <Cylinder p={[0, 0, 0]} top={.035} bottom={.073} height={.15} color="#bc9c75" />
      </Focus>
      <Focus {...focus} id="filter" position={[0, 1.79, 0]}>
        <Cylinder p={[0, .08, 0]} top={.37} bottom={.43} height={.23} cutaway />
        {[-.17, 0, .17].map(x => <Cylinder key={x} p={[x, -.027, -.1]} top={.055} height={.19} color="#d5d0b2" />)}
        <Ring p={[0, .198, 0]} radius={.366} />
      </Focus>
      <Cylinder p={[0, 2.11, 0]} top={.11} height={.27} />
      <Cylinder p={[.225, 2.2, 0]} top={.097} height={.45} rotation={[0, 0, Math.PI / 2]} />
    </> : <>
      <Box p={[.54, 1.14, -.31]} size={[.11, 1.25, .105]} color={rail} />
      <Cylinder p={[-.07, .96, 0]} top={.33} bottom={.079} height={.415} cutaway />
      <Cylinder p={[-.07, 1.49, 0]} top={.325} height={.65} cutaway />
      <Ring p={[-.07, 1.17, 0]} radius={.33} />
      <Ring p={[-.07, 1.82, 0]} radius={.329} />
      <Cylinder p={[-.07, 1.855, 0]} top={.257} bottom={.325} height={.084} />
      <Focus {...focus} id="atomizer" position={[-.07, 1.91, 0]}>
        <Cylinder p={[0, .04, 0]} top={.065} height={.18} color={dark} />
        <Cylinder p={[0, -.04, 0]} top={.069} bottom={.023} height={.075} color={rail} />
      </Focus>
      <Focus {...focus} id="feed" position={[-.51, .94, -.05]}>
        <Cylinder p={[0, -.045, 0]} top={.093} height={.22} color="#64839a" />
        <Cylinder p={[0, .51, 0]} top={.019} height={.89} color="#af8f68" />
        <Cylinder p={[.219, .96, 0]} top={.019} height={.44} rotation={[0, 0, Math.PI / 2]} color="#af8f68" />
      </Focus>
      <Focus {...focus} id="cyclone" position={[.49, 1.15, .12]}>
        <Cylinder p={[-.07, .245, -.07]} top={.052} height={.38} rotation={[0, 0, Math.PI / 2]} />
        <Cylinder p={[.054, .175, 0]} top={.137} height={.2} />
        <Cylinder p={[.054, -.037, 0]} top={.137} bottom={.057} height={.22} />
        <Cylinder p={[.054, .325, 0]} top={.045} height={.12} />
        <Ring p={[.054, .065, 0]} radius={.137} />
      </Focus>
      <Focus {...focus} id="collector" position={[.545, .8, .12]}>
        <Cylinder p={[0, 0, 0]} top={.092} height={.22} cutaway color="#8eb6c5" />
        <Cylinder p={[0, -.07, 0]} top={.075} height={output ? .115 : .016} color={output ? '#edcd91' : dark} />
        <Ring p={[0, .115, 0]} radius={.09} />
      </Focus>
    </>}
    {coater && !output && <group name="RD-Wave3-Particle-Batch" position={[0, .13, -.041]} scale={[2.4, 3.08, 2.4]}>
      <WursterMaterial playback={running ? 'run' : run?.phase === 'running' || run?.phase === 'observed' ? 'freeze' : 'rest'}
        expansion={run?.levels.airflow === 'high' ? 1.13 : run?.levels.airflow === 'low' ? .73 : 1}
        spray={Boolean(running) || Boolean(run?.paused && run.phase === 'running')}
        layer={run?.phase === 'observed' ? .8 : .2} />
    </group>}
    {!coater && (run?.phase === 'running' || run?.phase === 'observed') && <group name="RD-Wave3-Particle-Batch" position={[.089, .13, -.037]} scale={[2.12, 3.42, 2.12]}>
      <SprayDryingMaterial playback={running ? 'run' : 'freeze'} feed={run.levels.feed === 'high' ? 9 : run.levels.feed === 'low' ? 2 : 5}
        drain={airStopped(run)} />
    </group>}
    {coater && output && <Cylinder p={[.44, .56, .28]} top={.152} bottom={.128} height={.087} color="#eed899" />}
  </group>;
}
