import type { Obstacle, PointXZ } from '../../components/hygiene/architecture/facilityLayout';

export const ENTRY_ROOM = Object.freeze({ width: 6.8, depth: 11.2, height: 3.04, wallThickness: .1, eye: 1.65, benchZ: .84, benchDepth: .62 });
export const ENTRY_ANCHORS = {
  spawn: { x: .68, z: 5.13 },
  shoes: { x: -2.66, z: 2.47 },
  seat: { x: -2.02, z: .84 },
  dirtyFeet: { x: -2.02, z: 1.52 },
  cleanFeet: { x: -2.02, z: .16 },
  items: { x: -2.66, z: -1.45 },
  sink: { x: -2.60, z: -3.57 },
  exit: { x: .35, z: -5.46 },
  entrance: { x: .68, z: 5.46 },
} as const;
const { width, benchDepth, benchZ } = ENTRY_ROOM;
export const ENTRY_OBSTACLES: readonly Obstacle[] = [
  { id: 'transverse-bench', minX: -width / 2, maxX: width / 2, minZ: benchZ - benchDepth / 2, maxZ: benchZ + benchDepth / 2 },
  { id: 'outdoor-shoe-lockers', minX: -3.38, maxX: -2.66, minZ: 1.38, maxZ: 3.56 },
  { id: 'personal-items-lockers', minX: -3.38, maxX: -2.66, minZ: -2.48, maxZ: -.42 },
  { id: 'handwash-station', minX: -3.39, maxX: -2.54, minZ: -4.3, maxZ: -2.84 },
  { id: 'vira-kiosk', minX: 2.34, maxX: 3.40, minZ: 2.23, maxZ: 3.57 },
];

export const STAGES = [
  { title: 'Loker sepatu luar', guide: 'Dekati loker di sisi kiri. Buka loker sebelum duduk di overbench.', short: 'Buka loker sepatu' },
  { title: 'Overbench', guide: 'Duduk, simpan sepatu luar, pindahkan kaki melewati batas, kenakan alas kaki area, lalu berdiri.', short: 'Ganti alas kaki sambil duduk' },
  { title: 'Barang pribadi', guide: 'Di zona bersih, simpan perhiasan, ponsel, dan barang pribadi di loker berikutnya.', short: 'Simpan barang pribadi' },
  { title: 'Cuci tangan awal', guide: 'Basahi tangan, gunakan sabun, gosok, bilas, matikan keran dan keringkan tangan.', short: 'Cuci dan keringkan tangan' },
  { title: 'Pintu ke Gowning', guide: 'Periksa pintu akhir. Gowning adalah ruangan terpisah. Review ini tidak membuka sesi resmi.', short: 'Periksa batas Gowning' },
] as const;
export const ACTIONS = {
  openShoes: { label: 'Buka loker sepatu', station: 'shoes', stage: 0 },
  sit: { label: 'Duduk di overbench', station: 'seat', stage: 1 },
  storeShoes: { label: 'Lepas dan simpan sepatu luar', station: 'seat', stage: 1 },
  swing: { label: 'Pindahkan kaki ke sisi bersih', station: 'seat', stage: 1 },
  wear: { label: 'Kenakan alas kaki area', station: 'seat', stage: 1 },
  stand: { label: 'Berdiri di zona bersih', station: 'seat', stage: 1 },
  openItems: { label: 'Buka loker barang pribadi', station: 'items', stage: 2 },
  storeItems: { label: 'Simpan barang pribadi', station: 'items', stage: 2 },
  closeItems: { label: 'Tutup loker barang pribadi', station: 'items', stage: 2 },
  tap: { label: 'Buka keran dan basahi tangan', station: 'sink', stage: 3 },
  soap: { label: 'Gunakan sabun', station: 'sink', stage: 3 },
  rub: { label: 'Gosok tangan', station: 'sink', stage: 3 },
  rinse: { label: 'Bilas tangan', station: 'sink', stage: 3 },
  tapOff: { label: 'Tutup keran', station: 'sink', stage: 3 },
  dry: { label: 'Keringkan tangan', station: 'sink', stage: 3 },
  inspectExit: { label: 'Periksa pintu ke Gowning', station: 'exit', stage: 4 },
} as const;
export type EntryAction = keyof typeof ACTIONS;
type Station = (typeof ACTIONS)[EntryAction]['station'];
export const ORDER = Object.keys(ACTIONS) as EntryAction[];
export const PHASE_ENDS = [1, 6, 9, 15, 16] as const;
export const INITIAL_ENTRY = Object.freeze({ index: 0 });
export type EntryState = Readonly<{ index: number }>;
export type EntryMode = 'training' | 'practice' | 'assessment';
const near = (point: PointXZ, anchor: PointXZ, radius: number) =>
  Math.hypot(point.x - anchor.x, point.z - anchor.z) <= radius;

export function reachableStation(station: Station, point: PointXZ, state: EntryState) {
  const { benchZ } = ENTRY_ROOM;
  if (station === 'seat') {
    if (state.index >= 2 && state.index < 6) return true;
    return point.z > benchZ && near(point, ENTRY_ANCHORS.dirtyFeet, .77);
  }
  if (station === 'shoes') return point.z > benchZ && near(point, ENTRY_ANCHORS.shoes, 1.24);
  if (point.z >= benchZ) return false;
  return near(point, ENTRY_ANCHORS[station], station === 'exit' ? 1.57 : 1.36);
}

export function attemptEntryAction(state: EntryState, action: EntryAction, point: PointXZ, moving: boolean) {
  if (moving) return { state, reason: 'Tunggu sampai gerakan selesai.' };
  if (action !== ORDER[state.index]) return { state, reason: action === 'inspectExit'
    ? 'Pintu tetap tertutup. Selesaikan persiapan Hygiene terlebih dahulu.'
    : 'Belum bisa dilakukan. Periksa urutan persiapan sebelum melanjutkan.' };
  if (!reachableStation(ACTIONS[action].station, point, state)) {
    return { state, reason: 'Dekati objek dari zona yang sesuai.' };
  }
  return { state: { index: state.index + 1 }, reason: '' };
}
export const waterRunning = (state: EntryState) => state.index >= 10 && state.index < 14;
export const seated = (state: EntryState) => state.index >= 2 && state.index < 6;
export const seatedCleanSide = (state: EntryState) => state.index >= 4;
export const completedStages = (state: EntryState) => PHASE_ENDS.map(end => state.index >= end);
export const stageAt = (state: EntryState) => ACTIONS[ORDER[state.index]]?.stage ?? 4;

