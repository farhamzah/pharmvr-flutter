import {qcInteractionAllowed} from './hostBoundary';
import { useEffect, useMemo, useRef } from 'react';
import { Text, MeshReflectorMaterial } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import UnifiedInteractable from './QCInteractable';
import { DOORS, FURNITURE, ROOMS, WALLS, type Obstacle, type Room } from './layout';
import { useQCComplexStore } from './store';
import { qcSound } from './sound';
import { useAppStore } from '../../stores/useAppStore';
import { Bar, LED, Pane, P, Round, Sign, Workbench } from './PremiumKit';

const FONT = '/fonts/QC-DejaVuSans.woff';
export function Label({ children, at = [0, 0, 0], size = .15, color = '#173952', width = 4, align = 'center' }: { children: string; at?: [number, number, number]; size?: number; color?: string; width?: number; align?: 'left' | 'center' }) {
  return <Text font={FONT} position={at} fontSize={size} color={color} maxWidth={width} textAlign={align} anchorX={align === 'left' ? 'left' : 'center'} lineHeight={1.3} outlineWidth={0}>{children}</Text>;
}
export function Solid({ at, size, color = '#e5e9e8', metal = 0, rough = .55 }: { at: [number, number, number]; size: [number, number, number]; color?: string; metal?: number; rough?: number }) {
  return <Bar at={at} size={size} color={color} metal={metal} rough={rough} />;
}
function Floor() {
  const immersive = useAppStore(s => s.isVRActive), cardboard = useQCComplexStore(s => s.cardboard);
  const mirror = !immersive && !cardboard && !window.matchMedia('(pointer: coarse), (any-pointer: coarse)').matches;
  const maps = useMemo(() => {
    const c = document.createElement('canvas'), r = document.createElement('canvas'); c.width = c.height = r.width = r.height = 512; const g = c.getContext('2d')!, h = r.getContext('2d')!;
    g.fillStyle = '#bfcdd0'; g.fillRect(0, 0, 512, 512); h.fillStyle = '#aaaaaa'; h.fillRect(0, 0, 512, 512);
    let seed = 8032; const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    for (let i = 0; i < 26000; i++) { const x = rand() * 512, y = rand() * 512, v = rand(); g.fillStyle = v < .5 ? 'rgba(255,255,255,.14)' : 'rgba(55,89,104,.065)'; g.fillRect(x, y, 1.5, 1.5); h.fillStyle = v < .5 ? '#9da4a5' : '#b2b7b8'; h.fillRect(x, y, 2, 2); }
    g.strokeStyle = 'rgba(95,116,124,.11)'; g.lineWidth = 1; g.strokeRect(0, 0, 512, 512);
    return [c, r].map(canvas => { const t = new THREE.CanvasTexture(canvas); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(16, 13); t.anisotropy = 4; return t; });
  }, []);
  useEffect(() => () => maps.forEach(t => t.dispose()), [maps]); maps[0].colorSpace = THREE.SRGBColorSpace;
  return <><mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -.012, 0]} receiveShadow><planeGeometry args={[24, 19]} />{mirror ? <MeshReflectorMaterial resolution={128} blur={[24, 12]} mixBlur={.9} mixStrength={.5} mirror={.22} depthScale={.15} minDepthThreshold={.65} maxDepthThreshold={1.1} map={maps[0]} roughnessMap={maps[1]} roughness={.5} metalness={.2} color="#d5dfe0" /> : <meshPhysicalMaterial map={maps[0]} roughnessMap={maps[1]} roughness={.35} metalness={.24} clearcoat={.5} clearcoatRoughness={.26} envMapIntensity={.8} />}</mesh>
    <Round at={[-9, -.06, 11.2]} size={[4.4, .12, 3.5]} color="#b8c5ca" metal={.22} rough={.25} />
    {[-1.31, 1.31].map(z => <Bar key={z} at={[0, .006, z]} size={[23.7, .008, .055]} color={P.teal} metal={.25} />)}
    {ROOMS.map(room => { const [x1, x2, z1, z2] = room.bounds; return <group key={room.id}>{[x1 + .3, x2 - .3].map(x => <Bar key={x} at={[x, .004, (z1 + z2) / 2]} size={[.035, .006, z2 - z1 - .5]} color="#459caa" metal={.15} />)}<Bar at={[(x1 + x2) / 2, .004, z2 - .3]} size={[x2 - x1 - .6, .006, .035]} color="#459caa" metal={.15} /></group>; })}
  </>;
}
function Wall({ obstacle: o }: { obstacle: Obstacle }) {
  const width = o.x2 - o.x1, depth = o.z2 - o.z1, x = (o.x1 + o.x2) / 2, z = (o.z1 + o.z2) / 2;
  const glass = o.id.startsWith('wall-1.65') || o.id.startsWith('wall--1.65'), horizontal = width > depth;
  return <group name={'QCWall-' + o.id} userData={{ qcCollider: o.id }}>
    <Bar at={[x, glass ? .43 : 1.7, z]} size={[width, glass ? .86 : 3.4, depth]} color="#e9ece7" metal={.02} rough={.5} />
    <Round at={[x, .08, z]} size={[width + .012, .16, depth + .016]} color="#a3b4bb" metal={.78} rough={.26} radius={.028} />
    {glass ? <>
      <Pane at={[x, 2.12, z]} size={[width, 2.35, .035]} opacity={.12} />
      {[.9, 1.23, 3.32].map(y => <Bar key={y} at={[x, y, z]} size={[width, y === 1.23 ? .045 : .07, depth + .025]} />)}
      {Array.from({ length: Math.max(1, Math.ceil(width / 1.45)) + 1 }, (_, i) => <Bar key={i} at={[o.x1 + width * i / Math.max(1, Math.ceil(width / 1.45)), 2.1, z]} size={[.038, 2.4, depth + .025]} />)}
      <Bar at={[x, 1.27, z]} size={[width, .14, depth + .027]} color="#e6f1ee" metal={.02} rough={.55} />
      {width > 2 && [-1, 1].map(side => <group key={side} position={[x, 1.275, z + side * .125]} rotation={[0, side < 0 ? Math.PI : 0, 0]}><Label size={.075} color="#08718b">{'PharmVR  /  QUALITY CONTROL'}</Label></group>)}
    </> : <>
      <Bar at={[x, 3.27, z]} size={[width + .008, .065, depth + .008]} color="#bfcac8" metal={.3} />
      {Array.from({ length: Math.floor((horizontal ? width : depth) / 1.2) }, (_, i) => <Bar key={i} at={horizontal ? [o.x1 + (i + 1) * 1.2, 1.73, z] : [x, 1.73, o.z1 + (i + 1) * 1.2]} size={horizontal ? [.006, 3.05, depth + .003] : [width + .003, 3.05, .006]} color="#d0d8d3" metal={.02} />)}
    </>}
  </group>;
}
function Door({ door: d }: { door: typeof DOORS[number] }) {
  const open = useQCComplexStore(s => s.doors[d.id]), leaves = useRef<THREE.Group>(null), progress = useRef(0), ready = useRef(false), initialized = useRef(false);
  const title = d.id === 'main' ? 'Quality Control Complex' : ROOMS.find(r => r.id === d.id)!.title;
  useEffect(() => { if (initialized.current) qcSound('door'); initialized.current = true; }, [open]);
  useFrame((_, dt) => {
    if (!qcInteractionAllowed() || useQCComplexStore.getState().paused) return;
    progress.current = THREE.MathUtils.damp(progress.current, open ? 1 : 0, 5.5, Math.min(dt, .08));
    if (leaves.current) { leaves.current.children[0].position.x = -d.width / 4 - progress.current * d.width * .54; leaves.current.children[1].position.x = d.width / 4 + progress.current * d.width * .54; }
    const pass = open && progress.current > .97; if (pass !== ready.current) { ready.current = pass; useQCComplexStore.getState().setDoorReady(d.id, pass); }
  });
  return <group position={[d.x, 0, d.z]} name={'QCDoor-' + d.id}>
    {[-1, 1].map(side => <Round key={side} at={[side * (d.width / 2 + .04), 1.35, 0]} size={[.09, 2.7, .26]} color={P.steel} metal={.85} rough={.2} />)}
    <Round at={[0, 2.69, 0]} size={[d.width + .18, .14, .26]} color={P.steel} metal={.85} rough={.2} />
    <group ref={leaves}>{[-1, 1].map(side => <group key={side} position={[side * d.width / 4, 0, 0]}>
      <Round at={[0, .67, 0]} size={[d.width / 2 - .025, 1.34, .075]} color="#becdd0" metal={.62} rough={.28} />
      <Pane at={[0, 1.95, 0]} size={[d.width / 2 - .1, 1.16, .035]} opacity={.22} />
      {[-1, 1].map(edge => <Bar key={edge} at={[edge * (d.width / 4 - .03), 1.3, 0]} size={[.045, 2.6, .09]} />)}
      {[1.34, 2.55].map(y => <Bar key={y} at={[0, y, 0]} size={[d.width / 2, .045, .09]} />)}
      {[-1, 1].map(face => <group key={face} position={[0, 0, face * .055]}><Bar at={[0, 1.48, 0]} size={[d.width / 2 - .05, .095, .015]} color="#e9f2ee" metal={.04} /><Round at={[-side * d.width / 5.7, 1.12, face * .07]} size={[.03, .38, .03]} color="#7894a0" metal={.9} /></group>)}
    </group>)}</group>
    {[-1, 1].map(side => <Sign key={side} at={[0, 2.98, side * .145]} yaw={side < 0 ? Math.PI : 0} width={Math.max(2.2, d.width + .7)} height={.39} title={title} sub={d.id === 'main' ? 'QC / Nonsterile Tablet Facility' : 'Laboratorium QC'} symbol={d.id} />)}
    <UnifiedInteractable id={'qc-door-' + d.id} label={(open ? 'Tutup ' : 'Buka ') + title} onSelect={() => useQCComplexStore.getState().toggleDoor(d.id)} dwellMs={2200}>
      {({ hovered, gazeProgress }) => <group>{!open && <mesh position={[0, 1.25, .02]}><boxGeometry args={[d.width, 2.45, .16]} /><meshBasicMaterial transparent opacity={0} depthWrite={false} /></mesh>}
        {[-1, 1].map(side => <group key={side} position={[d.width / 2 + .21, 1.25, .15 * side]} rotation={[0, side < 0 ? Math.PI : 0, 0]}><Round at={[0, 0, -.03]} size={[.24, .38, .055]} color="#758c98" metal={.75} /><Bar at={[0, 0, .005]} size={[.18, .28, .015]} color={hovered || gazeProgress > 0 ? '#009e95' : '#123a4c'} /><LED at={[0, .1, .018]} size={[.12, .015, .008]} /><Label size={.06} color="white">{open ? 'TUTUP' : 'BUKA'}</Label></group>)}
      </group>}
    </UnifiedInteractable>
  </group>;
}
function AirGrille({ x, z }: { x: number; z: number }) {
  return <group position={[x, 3.375, z]}><Bar size={[.65, .045, .65]} color="#bbc8ca" metal={.6} /><Bar at={[0, -.028, 0]} size={[.57, .015, .57]} color="#415861" metal={.1} />{Array.from({ length: 9 }, (_, i) => <Bar key={i} at={[0, -.04, -.24 + i * .06]} size={[.54, .016, .014]} color="#c6cfce" metal={.65} />)}</group>;
}
function Ceiling({ room }: { room: Room }) {
  const [x1, x2, z1, z2] = room.bounds, x = (x1 + x2) / 2, z = (z1 + z2) / 2;
  const cols = Math.ceil((x2 - x1) / 1.2), rows = Math.ceil((z2 - z1) / 1.2);
  return <group>
    <mesh position={[x, 3.47, z]} receiveShadow><boxGeometry args={[x2 - x1, .12, z2 - z1]} /><meshStandardMaterial color="#e9ede7" roughness={.6} emissive="#a8b4b0" emissiveIntensity={.24} /></mesh>
    {Array.from({ length: cols + 1 }, (_, i) => <Bar key={'x' + i} at={[x1 + i * (x2 - x1) / cols, 3.397, z]} size={[.015, .018, z2 - z1]} color="#b9c4c2" metal={.18} />)}
    {Array.from({ length: rows + 1 }, (_, i) => <Bar key={'z' + i} at={[x, 3.397, z1 + i * (z2 - z1) / rows]} size={[x2 - x1, .018, .015]} color="#b9c4c2" metal={.18} />)}
    {[-1.5, 1.5].flatMap(dx => [-2, 0, 2].map(dz => <group key={dx + ':' + dz} position={[x + dx * Math.min(1, (x2 - x1) / 5), 3.38, z + dz]}><Bar size={[.75, .025, .72]} color="#c6d2cf" metal={.3} /><LED at={[0, -.025, 0]} size={[.68, .018, .65]} /></group>))}
    <AirGrille x={x} z={z - 1.4} /><AirGrille x={x} z={z + 1.4} />
    <mesh position={[x + .7, 3.35, z + 1]}><cylinderGeometry args={[.075, .075, .035, 16]} /><meshStandardMaterial color="#c4d1cb" /></mesh>
    <LED at={[x, 3.24, z1 < 0 ? z1 + .13 : z2 - .13]} size={[x2 - x1 - .25, .025, .025]} warm />
  </group>;
}
export function Safety({ room }: { room: Room }) {
  const x = room.bounds[0] + .45, z = room.bounds[2] < 0 ? -2.6 : 2.6;
  return <group position={[x, 0, z]}><Round at={[0, .5, -.08]} size={[.28, .68, .07]} color="#aabcc0" metal={.75} /><mesh position={[0, .53, 0]} castShadow><cylinderGeometry args={[.085, .09, .43, 18]} /><meshStandardMaterial color="#b93130" metalness={.4} roughness={.3} /></mesh><Bar at={[0, .79, 0]} size={[.13, .045, .07]} color="#1c343e" /><Bar at={[0, .54, .089]} size={[.1, .18, .006]} color="#e3e4d7" metal={0} /><Sign at={[0, 1.3, 0]} width={.37} height={.24} title="APAR" sub="Fire safety" kind="procedure" /></group>;
}
export default function QCArchitecture() {
  return <group name="QCComplex-R02-Architecture-Premium"><Floor />{WALLS.map(o => <Wall key={o.id} obstacle={o} />)}{DOORS.map(d => <Door key={d.id} door={d} />)}
    {FURNITURE.filter(o => o.id.endsWith('-bench') && o.id !== 'reception-bench' && !o.id.startsWith('stability') && !o.id.startsWith('microbiology')).map(o => <Workbench key={o.id} at={[(o.x1 + o.x2) / 2, 0, (o.z1 + o.z2) / 2]} width={o.x2 - o.x1} depth={o.z2 - o.z1} yaw={o.z1 > 0 ? Math.PI : 0} />)}
    {ROOMS.map(room => <group key={room.id}><Ceiling room={room} /><Safety room={room} /></group>)}
    <mesh position={[0, 3.47, 0]}><boxGeometry args={[24, .12, 3.3]} /><meshStandardMaterial color="#ecefe8" /></mesh>
    {Array.from({ length: 21 }, (_, i) => <Bar key={i} at={[-12 + i * 1.2, 3.395, 0]} size={[.015, .015, 3.3]} color="#becbc8" metal={.15} />)}
    {[-1.1, 0, 1.1].map(z => <Bar key={z} at={[0, 3.395, z]} size={[24, .015, .015]} color="#c8d1ce" metal={.1} />)}
    {[-10, -6, -2, 2, 6, 10].map(x => <LED key={x} at={[x, 3.37, 0]} size={[.8, .025, .75]} />)}
    <Sign at={[-4.8, 2.75, 0]} yaw={Math.PI / 2} width={2.5} height={.45} title="Laboratorium QC" sub="Kimia / Instrumen / Fisika" />
    <Sign at={[6, 2.75, 0]} yaw={-Math.PI / 2} width={2.5} height={.45} title="Penerimaan / LIMS" sub="Mikrobiologi / Stabilitas" />
    <mesh position={[-9, 3.47, 11.25]}><boxGeometry args={[4.4, .12, 3.5]} /><meshStandardMaterial color="#ecefe8" /></mesh>
    <Sign at={[-10.88, 1.9, 11.25]} yaw={Math.PI / 2} width={2.25} height={1.15} kind="brand" title="PharmVR" />
  </group>;
}
