import {Line, RoundedBox, Text} from '@react-three/drei';
import {useRef} from 'react';
import {MathUtils, type Group, type Mesh} from 'three';
import {usePresentationFrame} from '../player-resume-r01/usePresentationFrame';
import {allowsGalleryCommand, type GalleryMachineControls, type GalleryRun, type MachineCommand} from './galleryEquipment';

const exampleSpectrum: [number, number, number][] = [
  [-.111, -.015, .003], [-.090, -.014, .003], [-.070, -.009, .003], [-.053, .004, .003],
  [-.035, .020, .003], [-.018, .023, .003], [0, .014, .003], [.023, .001, .003],
  [.044, -.002, .003], [.066, -.007, .003], [.088, -.010, .003], [.111, -.012, .003],
];

export default function GallerySpectrometer({state, active, onOperate}: {
  state: GalleryRun;
  active: boolean;
  onOperate?: GalleryMachineControls;
}) {
  const lid = useRef<Group>(null);
  const cursor = useRef<Mesh>(null);
  const sweep = useRef(0);
  const display = !state.powered ? 'DAYA MATI'
    : state.running ? 'PEMBACAAN SIMULASI'
    : !state.guardClosed ? 'KOMPARTEMEN TERBUKA'
    : state.sample ? 'SAMPEL SIAP'
    : state.tared ? 'BLANKO DINOLKAN'
    : state.blank ? 'BLANKO SIAP' : 'SIAGA';
  const enable = (command: MachineCommand) => active && !!onOperate && allowsGalleryCommand(state, command);

  usePresentationFrame((_, dt) => {
    if (!active || document.hidden) return;
    if (lid.current) lid.current.rotation.x = MathUtils.damp(
      lid.current.rotation.x, state.guardClosed ? 0 : -1.39, 11, dt,
    );
    if (state.running && cursor.current) {
      sweep.current = (sweep.current + Math.min(dt, .1) * .38) % 1;
      cursor.current.position.x = MathUtils.lerp(-.111, .111, sweep.current);
    } else {
      sweep.current = 0;
    }
  });

  return (
    <group name="LGTC.UVVis.Instrument">
      <RoundedBox args={[.73, .038, .46]} position={[0, .023, 0]} radius={.012} smoothness={3}>
        <meshStandardMaterial color="#2b3b45" roughness={.58} />
      </RoundedBox>
      <RoundedBox args={[.76, .177, .5]} position={[0, .122, 0]} radius={.029} smoothness={4} castShadow receiveShadow>
        <meshStandardMaterial color="#e2e8e9" roughness={.35} metalness={.10} />
      </RoundedBox>
      <mesh position={[0, .061, .252]}>
        <boxGeometry args={[.71, .013, .004]} />
        <meshStandardMaterial color="#367f91" roughness={.37} metalness={.23} />
      </mesh>
      <Text position={[-.324, .133, .254]} fontSize={.021} anchorX="left" fontWeight="bold" color="#1c4554">UV–VIS</Text>
      <Text position={[-.324, .102, .254]} fontSize={.011} anchorX="left" color="#405968">SPEKTROFOTOMETER</Text>
      <mesh position={[.317, .121, .253]}>
        <circleGeometry args={[.0065, 16]} />
        <meshBasicMaterial color={state.powered ? '#4fe0a0' : '#4a5e65'} />
      </mesh>
      {[0, 1, 2, 3, 4].map(slot => (
        <mesh key={slot} position={[.377, .083 + slot * .017, -.083]}>
          <boxGeometry args={[.006, .007, .15]} />
          <meshStandardMaterial color="#40515c" roughness={.75} />
        </mesh>
      ))}

      <group position={[-.168, .215, -.015]}>
        <RoundedBox args={[.336, .039, .329]} radius={.012} smoothness={3}>
          <meshStandardMaterial color="#101d26" roughness={.87} />
        </RoundedBox>
        {[-.151, .151].map(x => (
          <mesh key={x} position={[x, .078, 0]}>
            <boxGeometry args={[.027, .147, .315]} />
            <meshStandardMaterial color="#26353c" roughness={.8} />
          </mesh>
        ))}
        <mesh position={[0, .078, -.153]}>
          <boxGeometry args={[.277, .147, .021]} />
          <meshStandardMaterial color="#26353c" roughness={.8} />
        </mesh>
        <mesh position={[0, .035, .153]}>
          <boxGeometry args={[.277, .061, .021]} />
          <meshStandardMaterial color="#26353c" roughness={.8} />
        </mesh>
        <RoundedBox args={[.097, .042, .083]} position={[0, .034, .007]} radius={.007} smoothness={2}>
          <meshStandardMaterial color="#314550" roughness={.66} metalness={.24} />
        </RoundedBox>
        <mesh position={[0, .056, .007]}>
          <boxGeometry args={[.041, .003, .043]} />
          <meshBasicMaterial color="#101b21" />
        </mesh>
        {[-.089, .089].map(x => (
          <mesh key={x} position={[x, .048, .007]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[.019, .019, .037, 16]} />
            <meshStandardMaterial color="#263942" metalness={.43} roughness={.35} />
          </mesh>
        ))}
        {(state.blank || state.sample) && (
          <group position={[0, .104, .007]} name={state.sample ? 'LGTC.UVVis.Sample' : 'LGTC.UVVis.Blank'}>
            <RoundedBox args={[.035, .098, .035]} radius={.002} smoothness={2}>
              <meshPhysicalMaterial color="#cbeef4" transparent opacity={.32} roughness={.13} clearcoat={.53} depthWrite={false} />
            </RoundedBox>
            <mesh position={[0, -.014, 0]}>
              <boxGeometry args={[.027, .055, .027]} />
              <meshStandardMaterial color={state.sample ? '#f0aa41' : '#9ccdde'} transparent opacity={state.sample ? .67 : .29} depthWrite={false} />
            </mesh>
            <mesh position={[0, .048, 0]}>
              <boxGeometry args={[.037, .010, .037]} />
              <meshStandardMaterial color={state.sample ? '#345a6b' : '#e6edf0'} roughness={.63} />
            </mesh>
          </group>
        )}
        <group ref={lid} position={[0, .156, -.151]} name="LGTC.UVVis.Lid">
          <RoundedBox args={[.339, .094, .017]} position={[0, -.047, .316]} radius={.005} smoothness={2}>
            <meshStandardMaterial color="#406473" roughness={.36} metalness={.18} />
          </RoundedBox>
          <RoundedBox args={[.34, .023, .323]} position={[0, .019, .158]} radius={.012} smoothness={3}>
            <meshStandardMaterial color="#406473" roughness={.32} metalness={.18} />
          </RoundedBox>
          <RoundedBox args={[.292, .007, .251]} position={[0, .005, .154]} radius={.003} smoothness={2}>
            <meshStandardMaterial color="#192a34" roughness={.76} />
          </RoundedBox>
          <RoundedBox args={[.152, .017, .035]} position={[0, .035, .291]} radius={.007} smoothness={2}
            onClick={enable('guard') ? event => {event.stopPropagation(); onOperate?.('uv-vis', 'guard');} : undefined}>
            <meshStandardMaterial color="#172e3a" roughness={.57} />
          </RoundedBox>
        </group>
      </group>

      <group position={[.179, .273, .078]} rotation={[-.76, 0, 0]}>
        <RoundedBox args={[.323, .234, .046]} radius={.018} smoothness={3}>
          <meshStandardMaterial color="#2a424e" roughness={.5} />
        </RoundedBox>
        <group position={[0, .027, .025]}>
          <mesh>
            <planeGeometry args={[.280, .127]} />
            <meshBasicMaterial color={state.powered ? '#102d3a' : '#111c25'} />
          </mesh>
          <Text position={[0, .037, .002]} fontSize={.014} color={state.powered ? '#c9f0e8' : '#9baeb7'}>{display}</Text>
          {state.running && (
            <group position={[0, -.017, 0]}>
              <Line points={exampleSpectrum} color="#78e5c4" lineWidth={1.4} />
              <mesh ref={cursor} name="LGTC.UVVis.ScanCursor" position={[-.111, .002, .004]}>
                <planeGeometry args={[.003, .055]} />
                <meshBasicMaterial color="#d6f7ed" />
              </mesh>
            </group>
          )}
        </group>
        {([
          {command: 'power', label: 'DAYA', color: '#38576a', x: -.094},
          {command: 'start', label: 'MULAI', color: '#1b795d', x: 0},
          {command: 'stop', label: 'STOP', color: '#8e3e49', x: .094},
        ] as const).map(({command, label, color, x}) => (
          <group key={command} position={[x, -.074, .026]} name={'LGTC.UVVis.Key.' + command}
            onClick={enable(command) ? event => {event.stopPropagation(); onOperate?.('uv-vis', command);} : undefined}>
            <RoundedBox args={[.084, .042, .012]} radius={.005} smoothness={2}>
              <meshStandardMaterial color={enable(command) ? color : '#334c58'} roughness={.55} />
            </RoundedBox>
            <Text position={[0, 0, .008]} fontSize={.011} color="#eaf5f7">{label}</Text>
          </group>
        ))}
      </group>
    </group>
  );
}
