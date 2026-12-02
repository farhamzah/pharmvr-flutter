import { useEffect, useLayoutEffect, useMemo, useRef, type ReactNode } from 'react';
import { RoundedBox } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import * as THREE from 'three';

export type V3 = [number, number, number];
export const P = { steel: '#b7c5ca', white: '#f1f2ed', teal: '#008f99', navy: '#084264', ink: '#183e56', glass: '#c7e9ee' };
export function Round({ at = [0, 0, 0], size, color = P.white, metal = .05, rough = .32, radius = .025, children }: { at?: V3; size: V3; color?: string; metal?: number; rough?: number; radius?: number; children?: ReactNode }) {
  return <RoundedBox position={at} args={size} radius={Math.min(radius, ...size.map(v => v / 3))} smoothness={2} bevelSegments={2} castShadow receiveShadow><meshStandardMaterial color={color} metalness={metal} roughness={rough} envMapIntensity={1.1} />{children}</RoundedBox>;
}
export function Bar({ at = [0, 0, 0], size, color = P.steel, metal = .8, rough = .25 }: { at?: V3; size: V3; color?: string; metal?: number; rough?: number }) {
  return <mesh position={at} castShadow receiveShadow><boxGeometry args={size} /><meshStandardMaterial color={color} metalness={metal} roughness={rough} envMapIntensity={1.1} /></mesh>;
}
export function Tube({ at, radius = .025, height, color = P.steel, rotate }: { at: V3; radius?: number; height: number; color?: string; rotate?: V3 }) {
  return <mesh position={at} rotation={rotate} castShadow><cylinderGeometry args={[radius, radius, height, 16]} /><meshStandardMaterial color={color} metalness={.78} roughness={.22} /></mesh>;
}
export function Pane({ at, size, opacity = .16 }: { at: V3; size: V3; opacity?: number }) {
  return <mesh position={at}><boxGeometry args={size} /><meshStandardMaterial color={P.glass} transparent opacity={opacity} roughness={.12} metalness={.12} depthWrite={false} envMapIntensity={1.2} /></mesh>;
}
export function LED({ at, size, warm = false }: { at: V3; size: V3; warm?: boolean }) {
  return <mesh position={at}><boxGeometry args={size} /><meshBasicMaterial color={warm ? '#ffe3b0' : '#edfcff'} toneMapped={false} /></mesh>;
}
export function PillMark({ at = [0, 0, 0], scale = 1 }: { at?: V3; scale?: number }) {
  return <group position={at} scale={scale} rotation={[0, 0, -.68]}><Round at={[0, .08, 0]} size={[.19, .18, .055]} color="#009aa5" radius={.06} /><Round at={[0, -.08, 0]} size={[.19, .18, .055]} color="#086b98" radius={.06} /><Bar at={[0, 0, .035]} size={[.16, .012, .006]} color="#f5ffff" metal={0} /></group>;
}
/** Local light-box environment. No HDR download or network; disposed with the isolated scene. */
export function PremiumEnvironment() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const previous = scene.environment, pmrem = new THREE.PMREMGenerator(gl), room = new RoomEnvironment();
    const target = pmrem.fromScene(room, .04, .1, 30); scene.environment = target.texture;
    return () => { if (scene.environment === target.texture) scene.environment = previous; target.dispose(); room.dispose(); pmrem.dispose(); };
  }, [gl, scene]);
  return null;
}
type SignKind = 'room' | 'small' | 'brand' | 'chart' | 'archive' | 'procedure';
function rounded(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) { g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); }
function icon(g: CanvasRenderingContext2D, type: string, x: number, y: number, s: number, color: string) {
  g.save(); g.translate(x, y); g.scale(s / 100, s / 100); g.strokeStyle = color; g.fillStyle = color; g.lineWidth = 3; g.lineCap = 'round'; g.lineJoin = 'round';
  if (type === 'physics' || type === 'stability') { g.beginPath(); g.ellipse(37, 39, 28, 13, -.4, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.ellipse(58, 61, 28, 13, -.4, 0, Math.PI * 2); g.stroke(); }
  else if (type === 'instruments') { g.strokeRect(13, 13, 74, 65); g.beginPath(); g.moveTo(21, 66); g.lineTo(36, 66); g.lineTo(43, 32); g.lineTo(48, 66); g.lineTo(56, 66); g.lineTo(64, 44); g.lineTo(69, 66); g.lineTo(79, 66); g.stroke(); }
  else if (type === 'chemistry') { g.beginPath(); g.moveTo(38, 12); g.lineTo(62, 12); g.moveTo(42, 12); g.lineTo(42, 39); g.lineTo(18, 78); g.lineTo(82, 78); g.lineTo(58, 39); g.lineTo(58, 12); g.moveTo(30, 58); g.lineTo(70, 58); g.stroke(); }
  else if (type === 'microbiology') { g.beginPath(); g.arc(50, 50, 33, 0, Math.PI * 2); g.stroke(); [[35, 37], [58, 29], [65, 57], [42, 65], [49, 49]].forEach(([a, b]) => { g.beginPath(); g.arc(a, b, 3, 0, Math.PI * 2); g.fill(); }); }
  else { g.strokeRect(24, 20, 52, 65); g.strokeRect(35, 12, 30, 15); [38, 53, 68].forEach(v => { g.beginPath(); g.moveTo(36, v); g.lineTo(64, v); g.stroke(); }); }
  g.restore();
}
export function Sign({ at, yaw = 0, width = 3, height = .6, title, sub = '', kind = 'room', symbol = '', flip = false }: { at: V3; yaw?: number; width?: number; height?: number; title: string; sub?: string; kind?: SignKind; symbol?: string; flip?: boolean }) {
  const texture = useMemo(() => {
    const c = document.createElement('canvas'); c.width = 1536; c.height = Math.round(1536 * height / width); const g = c.getContext('2d')!, W = c.width, H = c.height;
    g.fillStyle = '#f1f3ef'; g.fillRect(0, 0, W, H);
    if (kind === 'brand') {
      g.fillStyle = '#078c9a'; rounded(g, 65, 55, 72, 125, 35); g.save(); g.translate(101, 115); g.rotate(.6); g.fillStyle = '#076b9d'; rounded(g, -36, -5, 72, 65, 22); g.restore();
      g.fillStyle = '#074263'; g.font = 'bold 130px Arial'; g.fillText('PharmVR', 180, 165);
      g.font = 'bold 64px Arial'; g.fillText('Quality Control Complex', 70, 285); g.font = '39px Arial'; g.fillText('Fasilitas Pengendalian Mutu (QC)', 70, 350);
      g.fillStyle = '#008c98'; g.fillRect(70, 405, W - 140, 7); g.fillStyle = '#124665'; g.font = 'bold 44px Arial'; g.fillText('Nonsterile - Tablet Facility', 70, 490);
      g.font = '33px Arial'; g.fillText('Fasilitas Tablet Nonsteril', 70, 546); g.fillStyle = '#497384'; g.font = '27px Arial'; g.fillText('LEARNING THROUGH EXPERIENCE', 70, H - 60);
    } else if (kind === 'chart') {
      g.fillStyle = '#102d41'; g.fillRect(0, 0, W, H); g.fillStyle = '#8faebf'; g.font = 'bold 55px Arial'; g.fillText(title, 65, 90); g.fillStyle = '#d9e8ef'; g.font = '32px Arial'; g.fillText(sub, 65, 145);
      g.strokeStyle = '#365166'; g.lineWidth = 2; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(70, 215 + i * 45); g.lineTo(W - 60, 215 + i * 45); g.stroke(); }
      g.strokeStyle = '#31d2c0'; g.lineWidth = 5; g.beginPath(); for (let x = 80; x < W - 65; x += 5) { const p = (x - 80) / (W - 145); const y = symbol === 'stability' ? 300 + 12 * Math.sin(p * 34) : 395 - 160 * Math.exp(-Math.pow((p - .27) * 35, 2)) - 210 * Math.exp(-Math.pow((p - .57) * 30, 2)) - 80 * Math.exp(-Math.pow((p - .81) * 32, 2)); if (x === 80) g.moveTo(x, y); else g.lineTo(x, y); } g.stroke(); g.font = '26px Arial'; g.fillStyle = '#9fb9c7'; g.fillText('SIMULATION / DATA LATIHAN', 65, H - 32);
    } else if (kind === 'archive' || kind === 'procedure') {
      g.fillStyle = '#0b5470'; g.fillRect(0, 0, W, H * .24); g.fillStyle = 'white'; g.font = 'bold ' + Math.round(H * .12) + 'px Arial'; g.fillText(title, 55, H * .17);
      sub.split('\n').forEach((line, i) => { g.fillStyle = '#123d58'; g.font = Math.round(H * .085) + 'px Arial'; g.fillText(line, 62, H * (.39 + i * .145)); });
    } else {
      const grad = g.createLinearGradient(0, 0, W * .8, 0); grad.addColorStop(0, '#006783'); grad.addColorStop(1, '#084264'); g.fillStyle = grad; g.beginPath(); g.moveTo(0, 0); g.lineTo(W * .79, 0); g.quadraticCurveTo(W * .69, H * .8, W * .64, H); g.lineTo(0, H); g.closePath(); g.fill();
      g.fillStyle = '#009da3'; g.beginPath(); g.moveTo(W * .79, 0); g.lineTo(W * .83, 0); g.quadraticCurveTo(W * .74, H * .9, W * .68, H); g.lineTo(W * .64, H); g.closePath(); g.fill();
      icon(g, symbol, 24, H * .13, H * .74, '#ffffff'); const left = H * .96; g.fillStyle = 'white';
      const fs = Math.min(H * .3, (W * .61 - left) / Math.max(1, title.length * .54)); g.font = 'bold ' + fs + 'px Arial'; g.fillText(title, left, H * .43); g.font = 'italic ' + Math.min(H * .22, fs * .66) + 'px Arial'; g.fillText(sub, left, H * .75);
      g.fillStyle = '#075478'; g.font = 'bold ' + H * .24 + 'px Arial'; g.fillText('PharmVR', W * .79, H * .59);
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  }, [height, width, title, sub, kind, symbol]);
  useEffect(() => () => texture.dispose(), [texture]);
  return <group position={at} rotation={[0, yaw + (flip ? Math.PI : 0), 0]}><Round at={[0, 0, -.025]} size={[width + .055, height + .055, .065]} color={P.steel} metal={.85} rough={.2} radius={.05} />{[-1, 1].map(s => <mesh key={s} position={[0, 0, s > 0 ? .012 : -.062]} rotation={[0, s > 0 ? 0 : Math.PI, 0]}><planeGeometry args={[width, height]} /><meshBasicMaterial map={texture} toneMapped={false} /></mesh>)}</group>;
}
/** Dense sample/reagent grids use three instanced meshes, rather than hundreds of bottle draw calls. */
export function Bottles({ at, rows = 2, columns = 5, pitch = .11, color = '#e9edf0', cap = '#1779ad', scale = 1 }: { at: V3; rows?: number; columns?: number; pitch?: number; color?: string; cap?: string; scale?: number }) {
  const body = useRef<THREE.InstancedMesh>(null), lids = useRef<THREE.InstancedMesh>(null), labels = useRef<THREE.InstancedMesh>(null), count = rows * columns;
  useLayoutEffect(() => { const m = new THREE.Object3D(); for (let i = 0; i < count; i++) { const x = (i % columns - (columns - 1) / 2) * pitch, z = (Math.floor(i / columns) - (rows - 1) / 2) * pitch; m.position.set(x, .1, z); m.updateMatrix(); body.current?.setMatrixAt(i, m.matrix); m.position.y = .21; m.updateMatrix(); lids.current?.setMatrixAt(i, m.matrix); m.position.set(x, .1, z + .036); m.updateMatrix(); labels.current?.setMatrixAt(i, m.matrix); } [body, lids, labels].forEach(r => { if (r.current) r.current.instanceMatrix.needsUpdate = true; }); }, [columns, rows, pitch, count]);
  return <group position={at} scale={scale}><instancedMesh ref={body} args={[undefined, undefined, count]} castShadow><cylinderGeometry args={[.038, .04, .19, 10]} /><meshStandardMaterial color={color} metalness={.04} roughness={.25} /></instancedMesh><instancedMesh ref={lids} args={[undefined, undefined, count]} castShadow><cylinderGeometry args={[.04, .04, .04, 10]} /><meshStandardMaterial color={cap} roughness={.3} /></instancedMesh><instancedMesh ref={labels} args={[undefined, undefined, count]}><boxGeometry args={[.057, .09, .005]} /><meshStandardMaterial color="#f5faf7" roughness={.7} /></instancedMesh></group>;
}
export function Tray({ at, color = '#147ba5', columns = 4 }: { at: V3; color?: string; columns?: number }) {
  return <group position={at}><Bar at={[0, .025, 0]} size={[.59, .05, .37]} color={color} metal={.05} /><Bar at={[0, .07, .19]} size={[.61, .1, .02]} color={color} metal={.05} /><Bar at={[0, .07, -.19]} size={[.61, .1, .02]} color={color} metal={.05} />{[-1, 1].map(s => <Bar key={s} at={[s * .3, .07, 0]} size={[.02, .1, .36]} color={color} metal={.05} />)}<Bottles at={[0, .055, 0]} columns={columns} rows={2} pitch={.12} scale={.9} /><Bar at={[0, .075, .205]} size={[.32, .075, .007]} color="#eff5f2" metal={0} /></group>;
}
export function Cabinet({ at, yaw = 0, width = 1.3, height = 2.25, binders = false }: { at: V3; yaw?: number; width?: number; height?: number; binders?: boolean }) {
  return <group position={at} rotation={[0, yaw, 0]}><Round at={[0, height / 2, 0]} size={[width, height, .48]} color="#b5c4c7" metal={.68} rough={.3} /><Bar at={[0, height * .6, .25]} size={[width - .12, height * .72, .025]} color="#6e858a" metal={.4} />
    {[.38, .8, 1.22, 1.64].filter(y => y < height - .2).map((y, i) => <group key={y}><Bar at={[0, y, .32]} size={[width - .12, .028, .35]} />{binders ? Array.from({ length: 6 }, (_, k) => <group key={k}><Bar at={[-width * .35 + k * width * .135, y + .15, .32]} size={[width * .1, .29, .22]} color={k % 3 ? '#146082' : '#d3ddd8'} metal={0} /><Bar at={[-width * .35 + k * width * .135, y + .15, .439]} size={[width * .065, .1, .006]} color="#edf0e7" metal={0} /></group>) : <Bottles at={[0, y + .02, .33]} columns={Math.max(3, Math.floor(width / .18))} rows={1} pitch={.17} color={i % 2 ? '#a96e30' : '#e8edf0'} scale={1.05} />}</group>)}
    {[-1, 1].map(s => <group key={s}><Pane at={[s * width * .24, height * .61, .51]} size={[width * .46, height * .69, .02]} opacity={.15} /><Bar at={[s * width * .48, height * .61, .52]} size={[.025, height * .72, .035]} /><Bar at={[s * .055, height * .58, .55]} size={[.025, .22, .025]} /></group>)}<Bar at={[0, height * .25, .52]} size={[width, .045, .04]} /><Round at={[0, .16, .29]} size={[width - .08, .24, .48]} color="#d4dfdc" metal={.5} /><Bar at={[0, .21, .55]} size={[.23, .018, .025]} color={P.teal} />
  </group>;
}
export function Workbench({ at, yaw = 0, width = 3, depth = .9, island = false, title = 'Preparasi Sampel', sub = 'Sample preparation' }: { at: V3; yaw?: number; width?: number; depth?: number; island?: boolean; title?: string; sub?: string }) {
  const n = Math.max(2, Math.round(width / .65));
  return <group position={at} rotation={[0, yaw, 0]}><Round at={[0, .12, 0]} size={[width - .1, .18, depth - .08]} color="#617680" metal={.8} /><Round at={[0, .5, 0]} size={[width, .7, depth]} color="#cdd5d3" metal={.42} />
    {Array.from({ length: n }, (_, i) => <group key={i} position={[-width / 2 + (i + .5) * width / n, 0, depth / 2 + .01]}><Round at={[0, .51, 0]} size={[width / n - .017, .63, .035]} color={P.white} metal={.24} radius={.01} /><Bar at={[0, .76, .027]} size={[width / n * .37, .025, .025]} color={i % 2 ? P.teal : '#668e9c'} /><Bar at={[0, .82, .02]} size={[width / n - .04, .007, .008]} color="#7b8f94" /></group>)}
    <Round at={[0, .92, 0]} size={[width + .09, .095, depth + .08]} color={island ? '#adbcc2' : '#58616a'} metal={island ? .88 : .35} rough={island ? .24 : .3} radius={.035} />
    <LED at={[0, .84, depth / 2 + .035]} size={[width - .08, .018, .015]} warm />
    {island && <><Sign at={[0, .5, depth / 2 + .047]} title={title} sub={sub} width={width - .15} height={.32} symbol="chemistry" /><LED at={[0, .2, depth / 2 + .025]} size={[width - .12, .012, .01]} warm /></>}
  </group>;
}
export function Chair({ at, yaw = 0, stool = false }: { at: V3; yaw?: number; stool?: boolean }) {
  return <group position={at} rotation={[0, yaw, 0]}><Round at={[0, .5, 0]} size={[.46, .075, .43]} color="#283a42" rough={.8} radius={.05} /><Tube at={[0, .28, 0]} height={.4} radius={.034} />
    {Array.from({ length: 5 }, (_, i) => <group key={i} rotation={[0, i * Math.PI * .4, 0]}><Bar at={[0, .1, .14]} size={[.04, .035, .3]} /><mesh position={[0, .055, .28]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[.042, .042, .045, 12]} /><meshStandardMaterial color="#263c48" /></mesh></group>)}
    {!stool && <><Bar at={[0, .74, -.18]} size={[.045, .4, .045]} color="#243d46" /><Round at={[0, .88, -.2]} size={[.45, .43, .06]} color="#354b55" rough={.85} radius={.04} />{[-1, 1].map(s => <Bar key={s} at={[s * .25, .71, .025]} size={[.045, .03, .3]} color="#344c58" />)}</>}
  </group>;
}
export function Plant({ at, scale = 1 }: { at: V3; scale?: number }) {
  return <group position={at} scale={scale}><mesh position={[0, .22, 0]} castShadow><cylinderGeometry args={[.19, .15, .44, 24]} /><meshStandardMaterial color="#f0f1e8" roughness={.28} /></mesh><mesh position={[0, .44, 0]}><cylinderGeometry args={[.17, .17, .02, 20]} /><meshStandardMaterial color="#4c5442" /></mesh>{Array.from({ length: 9 }, (_, i) => <group key={i} rotation={[0, i * 2.4, .15 + i % 3 * .12]}><Tube at={[0, .78, 0]} height={.73} radius={.008} color="#547d3d" /><mesh position={[.1, .8 + i % 4 * .09, 0]} rotation={[0, 0, -.5]} scale={[.17, .37, .035]} castShadow><sphereGeometry args={[1, 8, 8]} /><meshStandardMaterial color={i % 2 ? '#427d46' : '#2c6748'} roughness={.65} /></mesh></group>)}</group>;
}
