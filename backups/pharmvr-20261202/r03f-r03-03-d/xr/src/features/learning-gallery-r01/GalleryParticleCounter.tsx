import {RoundedBox, Text} from '@react-three/drei';
import {useThree} from '@react-three/fiber';
import {useEffect, useMemo, useRef} from 'react';
import {CanvasTexture, CatmullRomCurve3, DoubleSide, MathUtils, SRGBColorSpace, Vector3, type Group} from 'three';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import {usePresentationFrame} from '../player-resume-r01/usePresentationFrame';
import {allowsGalleryCommand, type GalleryMachineControls, type GalleryRun, type MachineCommand} from './galleryEquipment';
import {SteelTable} from './ExhibitModel';

const samplingSeconds = 10;
const sizeChannels = [
  {label: '≥ 0,3 µm', exampleCount: 428},
  {label: '≥ 0,5 µm', exampleCount: 167},
  {label: '≥ 5,0 µm', exampleCount: 9},
];

function paintCounter(surface: CanvasTexture, state: GalleryRun, time: number) {
  const {width, height} = surface.image;
  const ctx = surface.image.getContext('2d') as CanvasRenderingContext2D;
  const progress = Math.min(1, time / samplingSeconds);
  ctx.fillStyle = '#0a1c2a';
  ctx.fillRect(0, 0, width, height);

  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#a9d8e7';
  ctx.font = 'bold 32px Arial';
  ctx.fillText('PENCACAH PARTIKEL', 35, 50);
  ctx.font = 'bold 22px Arial';
  ctx.fillStyle = '#78d1e4';
  ctx.fillText('MODE LATIHAN', 789, 50);

  const status = !state.powered ? 'Daya mati' : state.running ? 'Mengambil sampel udara'
    : progress >= 1 ? 'Sampel selesai' : progress > 0 ? 'Sampling dihentikan'
    : state.guardClosed ? 'Tutup probe terpasang' : 'Siap mengambil sampel';
  ctx.fillStyle = state.powered ? '#edf8fa' : '#a4bbc6';
  ctx.font = 'bold 42px Arial';
  ctx.fillText(status, 35, 104);

  sizeChannels.forEach((channel, index) => {
    const x = 35 + 323 * index;
    ctx.fillStyle = '#163344';
    ctx.beginPath();
    ctx.roundRect(x, 154, 306, 121, 12);
    ctx.fill();
    ctx.fillStyle = '#bce0e9';
    ctx.font = '29px Arial';
    ctx.fillText(channel.label, x + 21, 181);
    ctx.fillStyle = '#f0fafb';
    ctx.font = 'bold 49px Arial';
    const count = state.powered && (state.running || time > 0) ? String(Math.floor(channel.exampleCount * progress)) : '—';
    ctx.fillText(count, x + 21, 232);
  });

  ctx.fillStyle = '#294c60';
  ctx.fillRect(35, 299, 952, 8);
  ctx.fillStyle = '#60d4b0';
  ctx.fillRect(35, 299, 952 * progress, 8);
  ctx.fillStyle = '#accbd4';
  ctx.font = '26px Arial';
  ctx.fillText('Hitungan kumulatif simulasi', 35, 341);
  ctx.save();
  ctx.textAlign = 'right';
  ctx.fillText(state.guardClosed ? 'PROBE TERTUTUP' : 'PROBE TERBUKA', 986, 341);
  ctx.restore();
  surface.needsUpdate = true;
}

export default function GalleryParticleCounter({state, active, focused, detail, onOperate}: {
  state: GalleryRun;
  active: boolean;
  focused: boolean;
  detail: boolean;
  onOperate?: GalleryMachineControls;
}) {
  const aspect = useThree(({size}) => size.width / Math.max(1, size.height));
  const scale = Math.min(focused ? 2.63 : 2.24, 1.23 + 1.11 * aspect);
  const probeCap = useRef<Group>(null), flow = useRef<Group>(null);
  const progress = useRef({elapsed: 0, running: false, flap: 0, drawn: -1, ended: false});
  const hose = useMemo(() => new CatmullRomCurve3([
    new Vector3(.141, .39, -.038), new Vector3(.177, .461, -.111),
    new Vector3(.294, .447, -.15), new Vector3(.465, .371, -.081), new Vector3(.489, .278, .042),
  ]), []);
  const screen = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 373;
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    return texture;
  }, []);
  const allow = (command: MachineCommand) => active && focused && !!onOperate && allowsGalleryCommand(state, command);
  const send = (command: MachineCommand) => onOperate?.('particle-counter', command);

  useEffect(() => () => screen.dispose(), [screen]);
  useEffect(() => {
    if (!focused) {
      progress.current = {elapsed: 0, running: false, flap: 0, drawn: -1, ended: false};
      probeCap.current?.position.set(.489, .604, .042);
    }
    const p = progress.current;
    const time = state.powered && (!state.running || p.running) ? p.elapsed : 0;
    paintCounter(screen, state, time);
  }, [focused, screen, state]);

  usePresentationFrame((_, delta) => {
    if (!active || !focused || document.hidden) return;
    const p = progress.current;
    const dt = Math.min(delta, .08);
    p.flap = MathUtils.damp(p.flap, state.guardClosed ? 0 : 1, 8, dt);
    if (probeCap.current) {
      probeCap.current.position.set(
        MathUtils.lerp(.489, .537, p.flap),
        MathUtils.lerp(.604, .039, p.flap) + .24 * Math.sin(p.flap * Math.PI),
        MathUtils.lerp(.042, .232, p.flap),
      );
    }
    if (!state.powered || (state.running && !p.running)) {
      p.elapsed = 0;
      p.ended = false;
    }
    p.running = state.running;
    if (state.running && p.flap > .92) p.elapsed = Math.min(samplingSeconds, p.elapsed + dt);
    const displayKey = Math.floor(p.elapsed * 5);
    if (displayKey !== p.drawn) {
      p.drawn = displayKey;
      paintCounter(screen, state, p.elapsed);
    }

    if (flow.current && detail && state.running) {
      flow.current.children.forEach((point, index) => {
        point.position.copy(hose.getPointAt(1 - (p.elapsed * .48 + index / 5) % 1));
      });
    }
    if (p.elapsed >= samplingSeconds && state.running && !p.ended) {
      p.ended = true;
      send('stop');
    }
  });

  return (
    <group name="LGTC.Room-model.particle-counter">
      <SteelTable />
      <RoundedBox args={[3.24, .024, 1.44]} position={[0, 1.114, 0]} radius={.012} smoothness={2}>
        <meshStandardMaterial color="#425867" roughness={.63} />
      </RoundedBox>
      <RoundedBox args={[3.23, 1.79, .055]} position={[0, 2.02, -.744]} radius={.025} smoothness={2}>
        <meshStandardMaterial color="#294c5e" roughness={.83} />
      </RoundedBox>
      <group name={focused ? 'LGTC.ParticleCounter.Focus' : 'LGTC.ParticleCounter.Overview'} position={[aspect < .7 ? -.055 : 0, 1.127, focused ? .042 : 0]} scale={scale}>
        <RoundedBox args={[.718, .041, .459]} position={[-.158, .026, 0]} radius={.013} smoothness={3}>
          <meshStandardMaterial color="#293b42" roughness={.62} />
        </RoundedBox>
        <RoundedBox args={[.728, .313, .466]} position={[-.158, .191, 0]} radius={.034} smoothness={4} castShadow receiveShadow>
          <meshStandardMaterial color="#b5c6ce" metalness={.46} roughness={.37} />
        </RoundedBox>
        <RoundedBox args={[.646, .274, .022]} position={[-.159, .205, .229]} radius={.014} smoothness={3}>
          <meshStandardMaterial color="#243e4b" metalness={.28} roughness={.4} />
        </RoundedBox>
        <mesh position={[-.159, .226, .242]} name="LGTC.ParticleCounter.Screen">
          <planeGeometry args={[.593, .216]} />
          <meshBasicMaterial map={screen} toneMapped={false} />
        </mesh>

        {[-.354, .05].map(x => (
          <RoundedBox key={x} args={[.074, .093, .060]} position={[x, .38, -.128]} radius={.012} smoothness={2}>
            <meshStandardMaterial color="#233741" roughness={.55} />
          </RoundedBox>
        ))}
        <RoundedBox args={[.466, .047, .071]} position={[-.152, .423, -.128]} radius={.017} smoothness={3}>
          <meshStandardMaterial color="#243a46" roughness={.56} />
        </RoundedBox>
        {[.132, .153, .174, .195, .216, .237].map(y => (
          <mesh key={y} position={[-.519, y, -.085]}>
            <boxGeometry args={[.006, .006, .155]} />
            <meshStandardMaterial color="#536a74" roughness={.69} />
          </mesh>
        ))}
        <mesh position={[.141, .363, -.038]}>
          <cylinderGeometry args={[.028, .032, .058, 24]} />
          <meshStandardMaterial color="#a1b6c1" metalness={.64} roughness={.36} />
        </mesh>
        <mesh name="LGTC.ParticleCounter.Hose">
          <tubeGeometry args={[hose, 38, .012, 10, false]} />
          <meshStandardMaterial color="#2e4653" roughness={.49} />
        </mesh>

        <group position={[.489, 0, .042]} name="LGTC.ParticleCounter.Probe">
          <RoundedBox args={[.228, .032, .212]} position={[.004, .019, 0]} radius={.021} smoothness={3}>
            <meshStandardMaterial color="#7896a2" metalness={.41} roughness={.41} />
          </RoundedBox>
          <mesh position={[0, .144, 0]}>
            <cylinderGeometry args={[.019, .023, .242, 24]} />
            <meshStandardMaterial color="#a8bdc5" metalness={.56} roughness={.32} />
          </mesh>
          <mesh position={[0, .413, 0]}>
            <cylinderGeometry args={[.015, .015, .28, 20]} />
            <meshStandardMaterial color="#b3c9d2" metalness={.56} roughness={.28} />
          </mesh>
          <mesh position={[0, .275, 0]}>
            <cylinderGeometry args={[.026, .025, .035, 20]} />
            <meshStandardMaterial color="#718f9d" metalness={.6} roughness={.35} />
          </mesh>
          <mesh position={[0, .555, 0]}>
            <cylinderGeometry args={[.054, .015, .072, 30, 1, true]} />
            <meshStandardMaterial color="#b3c6d0" metalness={.52} roughness={.29} side={DoubleSide} />
          </mesh>
          <mesh position={[0, .566, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[.033, 24]} />
            <meshStandardMaterial color="#182c36" roughness={.73} />
          </mesh>
          <mesh position={[0, .592, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <torusGeometry args={[.05, .004, 7, 30]} />
            <meshStandardMaterial color="#cedfe3" metalness={.43} roughness={.31} />
          </mesh>
        </group>
        <mesh position={[.537, .013, .232]}>
          <cylinderGeometry args={[.071, .072, .025, 28]} />
          <meshStandardMaterial color="#557686" roughness={.52} metalness={.25} />
        </mesh>
        <group ref={probeCap} position={[.489, .604, .042]} name="LGTC.ParticleCounter.Cap"
          onClick={allow('guard') ? event => {event.stopPropagation();send('guard');} : undefined}>
          <mesh>
            <cylinderGeometry args={[.052, .057, .028, 30]} />
            <meshStandardMaterial color="#2e596c" roughness={.46} />
          </mesh>
          <mesh position={[0, .008, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <torusGeometry args={[.036, .0022, 6, 24]} />
            <meshStandardMaterial color="#829eac" roughness={.6} />
          </mesh>
        </group>

        {([
          {command: 'guard', label: state.guardClosed ? 'BUKA' : 'TUTUP', color: '#97c0d0'},
          {command: 'start', label: 'START', color: '#75d1aa'},
          {command: 'stop', label: 'STOP', color: '#dd857a'},
        ] as const).map((item, i) => (
          <group key={item.command} position={[-.346 + i * .182, .084, .25]} name={'LGTC.ParticleCounter.Key.' + item.command}>
            <RoundedBox args={[.148, .049, .014]} radius={.007} smoothness={2}
              onClick={allow(item.command) ? event => {event.stopPropagation();send(item.command);} : undefined}>
              <meshStandardMaterial color={allow(item.command) ? item.color : '#607784'} roughness={.51} />
            </RoundedBox>
            <Text position={[0, 0, .01]} fontSize={.019} fontWeight="bold" color={allow(item.command) ? '#182f38' : '#e1ecef'}>{item.label}</Text>
          </group>
        ))}

        <mesh position={[.157, .082, .246]} rotation={[Math.PI / 2, 0, 0]} name="LGTC.ParticleCounter.Power"
          onClick={allow('power') ? event => {event.stopPropagation();send('power');} : undefined}>
          <cylinderGeometry args={[.022, .022, .011, 20]} />
          <meshStandardMaterial color={state.powered ? '#63d7af' : '#385767'} roughness={.37} />
        </mesh>

        {detail && state.running && (
          <group ref={flow} name="LGTC.ParticleCounter.Flow">
            {[0, 1, 2, 3, 4].map(i => <mesh key={i}><sphereGeometry args={[.015, 8, 7]} /><meshBasicMaterial color="#7de1e0" /></mesh>)}
          </group>
        )}
      </group>
      <CanvasSign text="PENCACAH PARTIKEL UDARA" sub="Probe · Selang sampling · Hitungan per ukuran" width={3.22} height={.3} position={[0, .78, .86]} bg="#17445c" />
    </group>
  );
}

