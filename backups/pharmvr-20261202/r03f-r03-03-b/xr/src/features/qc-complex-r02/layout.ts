import type { Point, RoomId } from './domain';
export type Room = { id: RoomId; number: string; title: string; subtitle: string; bounds: readonly [number, number, number, number]; color: string; station: Point; };
/** Owner plan d01dd0e6…: 3 north labs, horizontal corridor, 4 south rooms. Metres are a playable interpretation, not an as-built drawing. */
export const ROOMS: Room[] = [
  { id: 'reception', number: '01', title: 'Penerimaan Sampel', subtitle: 'Verifikasi • Registrasi LIMS', bounds: [-12, -6, 1.65, 9.5], color: '#137b81', station: { x: -9, z: 5.4 } },
  { id: 'chemistry', number: '02', title: 'Kimia Basah', subtitle: 'Preparasi • pH • Lemari asam', bounds: [-12, -4, -9.5, -1.65], color: '#078d89', station: { x: -8, z: -5.7 } },
  { id: 'instruments', number: '03', title: 'Analisis Instrumen', subtitle: 'HPLC • UV-Vis • Analisis kadar', bounds: [-4, 4, -9.5, -1.65], color: '#427ca7', station: { x: 0, z: -5.7 } },
  { id: 'physics', number: '04', title: 'Uji Fisik Tablet', subtitle: 'Kekerasan • Friabilitas • Disintegrasi', bounds: [4, 12, -9.5, -1.65], color: '#2286ad', station: { x: 8, z: -5.7 } },
  { id: 'documentation', number: '07', title: 'Dokumentasi / Area Analis', subtitle: 'Review LIMS • OOS • Laporan QC', bounds: [-6, -1, 1.65, 9.5], color: '#285570', station: { x: -3.5, z: 5.6 } },
  { id: 'microbiology', number: '05', title: 'Mikrobiologi', subtitle: 'Area terpisah • Data kultur sintetis', bounds: [-1, 6, 1.65, 9.5], color: '#8a709f', station: { x: 2.5, z: 5.6 } },
  { id: 'stability', number: '06', title: 'Stabilitas & Sampel Pertinggal', subtitle: 'Chamber • Log kondisi • Titik waktu', bounds: [6, 12, 1.65, 9.5], color: '#9a7944', station: { x: 9, z: 5.6 } },
];
export const DOORS = [
  { id: 'main', room: 'reception' as RoomId, x: -9, z: 9.5, angle: 0, width: 1.9 },
  ...ROOMS.map(r => ({ id: r.id, room: r.id, x: r.station.x, z: r.bounds[2] < 0 ? -1.65 : 1.65, angle: 0, width: 1.6 })),
];
export type DoorState = Record<string, boolean>;
/** One set of footprints drives both premium island meshes and collision. */
export const ISLANDS = [
  { id: 'chemistry-island', x: -9.9, z: -6.45, width: 2.65, depth: 1.25, yaw: 0, title: 'Analisis Kimia QC Tablet', sub: 'Titration / pH / Sample preparation' },
  { id: 'instruments-island', x: -1.9, z: -6.45, width: 2.65, depth: 1.25, yaw: 0, title: 'Preparasi Sampel', sub: 'Weighing / Dilution / Filtration' },
  { id: 'physics-island', x: 6.1, z: -6.45, width: 2.65, depth: 1.25, yaw: 0, title: 'Sampel Tablet QC', sub: 'Test samples / Retention / Reference' },
  { id: 'microbiology-island', x: 4.1, z: 6.6, width: 2.15, depth: 1.2, yaw: Math.PI, title: 'QC Mikrobiologi', sub: 'Sample preparation / Synthetic cultures' },
  { id: 'stability-island', x: 10.35, z: 7, width: 1.7, depth: 1.1, yaw: Math.PI, title: 'Arsip Sampel', sub: 'Stability / Retained samples' },
];
export const CLOSED_DOORS: DoorState = Object.fromEntries(DOORS.map(d => [d.id, false]));
export type Obstacle = { id: string; x1: number; x2: number; z1: number; z2: number };
function horizontalWall(z: number, start: number, end: number, gaps: { x: number; width: number }[]): Obstacle[] {
  let cursor = start; const parts: Obstacle[] = [];
  for (const gap of [...gaps].sort((a, b) => a.x - b.x)) { parts.push({ id: `wall-${z}-${cursor}`, x1: cursor, x2: gap.x - gap.width / 2, z1: z - .1, z2: z + .1 }); cursor = gap.x + gap.width / 2; }
  parts.push({ id: `wall-${z}-${cursor}`, x1: cursor, x2: end, z1: z - .1, z2: z + .1 }); return parts;
}
export const WALLS: Obstacle[] = [
  { id: 'outer-left', x1: -12.12, x2: -11.92, z1: -9.6, z2: 9.6 },
  { id: 'outer-right', x1: 11.92, x2: 12.12, z1: -9.6, z2: 9.6 },
  { id: 'outer-north', x1: -12, x2: 12, z1: -9.6, z2: -9.4 },
  ...horizontalWall(9.5, -12, 12, [DOORS[0]]),
  ...horizontalWall(-1.65, -12, 12, DOORS.filter(d => d.z === -1.65)),
  ...horizontalWall(1.65, -12, 12, DOORS.filter(d => d.z === 1.65)),
  ...[-4, 4].map(x => ({ id: `north-divider-${x}`, x1: x - .1, x2: x + .1, z1: -9.5, z2: -1.65 })),
  ...[-6, -1, 6].map(x => ({ id: `south-divider-${x}`, x1: x - .1, x2: x + .1, z1: 1.65, z2: 9.5 })),
  { id: 'vestibule-left', x1: -11.2, x2: -11, z1: 9.6, z2: 13 },
  { id: 'vestibule-right', x1: -7, x2: -6.8, z1: 9.6, z2: 13 },
  { id: 'vestibule-back', x1: -11.2, x2: -6.8, z1: 12.9, z2: 13.1 },
];
export const FURNITURE: Obstacle[] = ROOMS.flatMap(r => {
  if (r.id === 'reception') return [{ id: 'reception-bench', x1: -11.4, x2: -10.4, z1: 4.5, z2: 7.5 }, { id: 'reception-cabinet', x1: -7.15, x2: -6.35, z1: 4, z2: 6.4 }];
  const south = r.bounds[2] > 0, z1 = south ? 8 : -8.9, z2 = south ? 8.9 : -8;
  return [
    { id: `${r.id}-bench`, x1: r.bounds[0] + .55, x2: r.bounds[1] - .55, z1, z2 },
    { id: `${r.id}-cabinet`, x1: r.bounds[1] - 1.15, x2: r.bounds[1] - .35, z1: south ? 4 : -6.7, z2: south ? 6.4 : -4.3 },
  ];
});
FURNITURE.push({ id: 'chemistry-balance', x1: -11.45, x2: -10.15, z1: -6.65, z2: -5.75 });
FURNITURE.push({ id: 'chemistry-sink', x1: -11.6, x2: -10.9, z1: -3.6, z2: -3 });
FURNITURE.push({ id: 'microbiology-sink', x1: -.75, x2: -.05, z1: 6.7, z2: 7.3 });
FURNITURE.push(...ISLANDS.map(i => ({ id: i.id, x1: i.x - i.width / 2, x2: i.x + i.width / 2, z1: i.z - i.depth / 2, z2: i.z + i.depth / 2 })));
FURNITURE.push({ id: 'reception-archive', x1: -7.3, x2: -6.3, z1: 7.1, z2: 8.5 });
FURNITURE.push({ id: 'stability-chamber-row', x1: 6.3, x2: 7.3, z1: 4.3, z2: 8.6 });
FURNITURE.push({ id: 'stability-retention', x1: 10.95, x2: 11.65, z1: 4.45, z2: 8.3 });
FURNITURE.push({ id: 'documentation-chair-a', x1: -4.69, x2: -4.11, z1: 6.78, z2: 7.45 });
FURNITURE.push({ id: 'documentation-chair-b', x1: -2.89, x2: -2.31, z1: 6.78, z2: 7.45 });
FURNITURE.push({ id: 'microbiology-stool', x1: 4.85, x2: 5.45, z1: 7.1, z2: 7.7 });
FURNITURE.push({ id: 'reception-plant', x1: -11.43, x2: -11.07, z1: 8.52, z2: 8.88 });
FURNITURE.push(...ROOMS.filter(r => r.id !== 'reception').map(r => { const z = r.station.z + (r.bounds[2] < 0 ? -1.35 : 1.35); return { id: r.id + '-terminal', x1: r.station.x - .57, x2: r.station.x + .57, z1: z - .17, z2: z + .17 }; }));
export function roomAt(p: Point): RoomId {
  if (p.z > 9.5) return 'factory';
  return ROOMS.find(r => p.x > r.bounds[0] && p.x < r.bounds[1] && p.z > r.bounds[2] && p.z < r.bounds[3])?.id ?? 'corridor';
}
export function nearestQCAction(p: Point, roomId: RoomId): { type: 'station'; room: RoomId } | { type: 'door'; id: string } | null {
  const room = ROOMS.find(r => r.id === roomId), stationDistance = room ? Math.hypot(p.x - room.station.x, p.z - room.station.z) : Infinity;
  const door = [...DOORS].sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0];
  const doorDistance = door ? Math.hypot(door.x - p.x, door.z - p.z) : Infinity;
  if (room && stationDistance < 2.4 && stationDistance < doorDistance) return { type: 'station', room: room.id };
  if (door && doorDistance < 3.5) return { type: 'door', id: door.id };
  return null;
}
export function doorObstacle(id: string): Obstacle {
  const d = DOORS.find(v => v.id === id)!;
  return { id, x1: d.x - d.width / 2, x2: d.x + d.width / 2, z1: d.z - .12, z2: d.z + .12 };
}
function overlaps(p: Point, obstacle: Obstacle, radius = .24): boolean {
  const x = Math.max(obstacle.x1, Math.min(p.x, obstacle.x2)), z = Math.max(obstacle.z1, Math.min(p.z, obstacle.z2));
  return (p.x - x) ** 2 + (p.z - z) ** 2 < radius * radius;
}
const collisionCache = new WeakMap<DoorState, Obstacle[]>();
function colliders(doors: DoorState): Obstacle[] { let cached = collisionCache.get(doors); if (!cached) { cached = [...WALLS, ...FURNITURE, ...DOORS.filter(d => !doors[d.id]).map(d => doorObstacle(d.id))]; collisionCache.set(doors, cached); } return cached; }
export function walkable(p: Point, doors: DoorState): boolean {
  if (!Number.isFinite(p.x) || !Number.isFinite(p.z)) return false;
  const interior = p.x > -11.7 && p.x < 11.7 && p.z > -9.2 && p.z < 9.8;
  const vestibule = p.x > -10.75 && p.x < -7.25 && p.z >= 9.2 && p.z < 12.65;
  if (!interior && !vestibule) return false;
  return !colliders(doors).some(o => overlaps(p, o));
}
/** Swept, sub-stepped motion: doors and walls cannot be tunneled through at low frame rates. */
export function move(p: Point, dx: number, dz: number, doors: DoorState): Point {
  if (![p.x, p.z, dx, dz].every(Number.isFinite) || Math.hypot(dx, dz) > 100) return p;
  let next = { ...p }; const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / .08));
  for (let i = 0; i < n; i++) { const x = { x: next.x + dx / n, z: next.z }; if (walkable(x, doors)) next = x; const z = { x: next.x, z: next.z + dz / n }; if (walkable(z, doors)) next = z; }
  return next;
}
/** Teleport only along a clear straight path. A closed door or wall always blocks it. */
export function canTravel(from: Point, to: Point, doors: DoorState): boolean {
  if (!walkable(from, doors) || !walkable(to, doors) || Math.hypot(to.x - from.x, to.z - from.z) > 9) return false;
  const n = Math.max(1, Math.ceil(Math.hypot(to.x - from.x, to.z - from.z) / .08));
  for (let i = 1; i <= n; i++) if (!walkable({ x: from.x + (to.x - from.x) * i / n, z: from.z + (to.z - from.z) * i / n }, doors)) return false;
  return true;
}
export const STOPS: { id: string; at: Point; label: string }[] = [
  { id: 'factory', at: { x: -9, z: 11.5 }, label: 'Pintu QC' },
  ...[-10.5, -9, -5.5, -3.5, 0, 2.5, 5.5, 8, 9, 10.6].map(x => ({ id: `corridor-${x}`, at: { x, z: 0 }, label: 'Koridor QC' })),
  ...ROOMS.flatMap(r => [{ id: `${r.id}-door`, at: { x: r.station.x, z: r.bounds[2] < 0 ? -2.8 : 2.8 }, label: r.title }, { id: `${r.id}-station`, at: r.station, label: 'Stasiun ' + r.title }]),
];
export const QC_FACTORY_CONTRACT = { id: 'qc', number: '02', scene: 'qc_lab', route: '/scene/qc_lab', hostPortal: { x: -11, z: -.65, yaw: Math.PI / 2 }, returnPose: { x: -9.55, z: -.65, yaw: 3 * Math.PI / 2, pitch: .045 }, localSpawn: { x: -9, z: 11.5 }, authorization: 'HOST_BACKEND_REGISTRY_UNLOCK_PRETEST_READINESS_START_REQUIRED' } as const;
