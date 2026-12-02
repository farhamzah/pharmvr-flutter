
type BayId = 'learning' | 'factory' | 'progress';
export type EntryDoorId = 'factoryEntry' | 'trainingEntry';
export type DoorId = BayId | EntryDoorId;
export type DoorState = Record<DoorId, boolean>;
export type AreaId = 'atrium' | BayId;
export type Target = DoorId | 'vira' | 'exhibit' | 'gallery' | 'monitor';

export const doorIds: readonly BayId[] = ['learning', 'factory', 'progress'];
export const entryDoorIds: readonly EntryDoorId[] = ['factoryEntry', 'trainingEntry'];
export const allDoorIds = [...doorIds, ...entryDoorIds];
export const closedDoors: DoorState = {
  learning: false, factory: false, progress: false, factoryEntry: false, trainingEntry: false,
};
export const spawn = { x: 0, z: 8.4 };
export const factoryReturn = { x: 0, z: -3.25 };
export const doorZ = -4.91;
export const passageWidth = 3.1;
const bodyRadius = .24;
const clearDistance = .58;
const destinationClearance = .61;
const sensorFront = 1.86;
const sensorBack = 1.16;

export const entryDoors = {
  factoryEntry: { bay: 'factory', x: 0, z: -8.72, width: 2.26 },
  trainingEntry: { bay: 'learning', x: -5, z: -11.32, width: 2.68 },
} as const;
export const factoryThreshold = entryDoors.factoryEntry.z - destinationClearance;
export const trainingThreshold = entryDoors.trainingEntry.z - destinationClearance;
export const factoryCorridorReturnZ = entryDoors.factoryEntry.z + sensorFront + .12;
export const trainingGalleryReturn = { x: -5, z: entryDoors.trainingEntry.z + sensorFront + .12 };
export const premiumViraDesk = {x: 5.89, z: 1.94};
export const premiumViraPosition = {x: 7.04, z: 1.24, width: .56, depth: .46};

export const targets: Record<Target, { x: number; z: number; radius: number; title: string }> = {
  learning: { x: -5, z: -4.45, radius: 2.75, title: 'Mulai Belajar' },
  factory: { x: 0, z: -4.45, radius: 2.75, title: 'Jelajah Pabrik' },
  progress: { x: 5, z: -4.45, radius: 2.75, title: 'Progres Saya' },
  factoryEntry: { x: entryDoors.factoryEntry.x, z: entryDoors.factoryEntry.z, radius: 1.80, title: 'Lobby Pabrik' },
  trainingEntry: { x: entryDoors.trainingEntry.x, z: entryDoors.trainingEntry.z, radius: 1.85, title: 'Galeri Mesin Produksi' },
  vira: { x: 6.04, z: 3.14, radius: 2.5, title: 'Vira' },
  exhibit: { x: 0, z: 1.65, radius: 2.9, title: 'Instalasi produksi tablet' },
  gallery: { x: -4.95, z: -8.8, radius: 2.9, title: 'Galeri Pembelajaran' },
  monitor: { x: 5, z: -8.85, radius: 2, title: 'Monitor Progres' },
};

export const bays: Record<BayId, { halfWidth: number; back: number }> = {
  learning: { halfWidth: 2.55, back: -12.4 },
  factory: { halfWidth: 1.55, back: -9.78 },
  progress: { halfWidth: 2.35, back: -10.95 },
};

type Bounds = readonly [left: number, right: number, back: number, front: number];
const partitions: Bounds[] = [
  [-9, -6.55, -5.3, -4.9],
  [-3.45, -1.55, -5.3, -4.9],
  [1.55, 3.45, -5.3, -4.9],
  [6.55, 9, -5.3, -4.9],
];
const fixtures: Bounds[] = [
  [-2.65, 2.65, -1.19, 1.19],
  [5.3, 6.65, 1.35, 2.65],
  [premiumViraPosition.x - premiumViraPosition.width / 2, premiumViraPosition.x + premiumViraPosition.width / 2,
    premiumViraPosition.z - premiumViraPosition.depth / 2, premiumViraPosition.z + premiumViraPosition.depth / 2],
  [-7.1, -6.05, -11.4, -7.3],
  [3.05, 3.52, -10.75, -10.25],
  [6.48, 6.95, -10.75, -10.25],
  [3.06, 3.96, -9.87, -8.66],
  [6.04, 6.94, -9.87, -8.66],
];
const doorBounds = doorIds.map(id => {
  const { x } = targets[id];
  return [x - passageWidth / 2, x + passageWidth / 2, -5.25, -4.95] as const;
});

export const isDoor = (target: Target): target is DoorId =>
  allDoorIds.some(id => id === target);

export const isEntryDoor = (id: string): id is EntryDoorId => id === 'factoryEntry' || id === 'trainingEntry';

export function doorway(id: DoorId) {
  return isEntryDoor(id) ? entryDoors[id] : { x: targets[id].x, z: doorZ, width: passageWidth };
}

export function arrivalDoorSensor(id: DoorId, x: number, z: number) {
  const door = doorway(id);
  return Math.abs(x - door.x) <= door.width / 2 + bodyRadius
    && z >= door.z - sensorBack && z <= door.z + sensorFront;
}

export function shouldOpenArrivalDoor(id: DoorId, x: number, z: number, permitted: boolean, wasOpen: boolean) {
  if (!arrivalDoorSensor(id, x, z)) return false;
  if (permitted) return true;
  const clearance = isEntryDoor(id) ? destinationClearance : clearDistance;
  return wasOpen && Math.abs(z - doorway(id).z) <= clearance;
}

export function areaAt(x: number, z: number): AreaId {
  if (z >= -5.3) return 'atrium';
  return doorIds.find(id => Math.abs(x - targets[id].x) < bays[id].halfWidth && z >= bays[id].back) ?? 'atrium';
}

export function clear(x: number, z: number, doors: DoorState) {
  if (z > 9.7 - bodyRadius || Math.abs(x) > 8.8 - bodyRadius) return false;
  if (z < -5.3) {
    const bay = areaAt(x, z);
    if (bay === 'atrium' || z < bays[bay].back + bodyRadius
      || Math.abs(x - targets[bay].x) > bays[bay].halfWidth - bodyRadius) return false;
  }
  const outside = ([left, right, back, front]: Bounds) => x + bodyRadius <= left
    || x - bodyRadius >= right || z + bodyRadius <= back || z - bodyRadius >= front;
  return partitions.every(outside) && fixtures.every(outside)
    && doorBounds.every((bounds, i) => doors[doorIds[i]] || outside(bounds))
    && entryDoorIds.every(id => {
      const door = entryDoors[id];
      if (Math.abs(z - door.z) >= .12 + bodyRadius || areaAt(x, z) !== door.bay) return true;
      return doors[id] && Math.abs(x - door.x) <= door.width / 2 - bodyRadius;
    });
}

export function move(x: number, z: number, dx: number, dz: number, doors: DoorState) {
  // Bound substeps to the body radius so a frame spike cannot cross a collider.
  const count = Math.max(1, Math.ceil(Math.hypot(dx, dz) / .12));
  for (let i = 0; i < count; i++) {
    if (clear(x + dx / count, z, doors)) x += dx / count;
    if (clear(x, z + dz / count, doors)) z += dz / count;
  }
  return { x, z };
}

export function mayTransferToFactory(x: number, z: number, doors: DoorState) {
  return doors.factoryEntry && z <= factoryThreshold && insideEntryLane(x, 'factoryEntry') && areaAt(x, z) === 'factory';
}

export function mayTransferToTraining(x: number, z: number, doors: DoorState) {
  return doors.trainingEntry && z <= trainingThreshold && insideEntryLane(x, 'trainingEntry') && areaAt(x, z) === 'learning';
}

const insideEntryLane = (x: number, id: EntryDoorId) =>
  Math.abs(x - entryDoors[id].x) <= entryDoors[id].width / 2 - bodyRadius;

export function mayTeleport(x: number, z: number, fromX: number, fromZ: number, doors: DoorState) {
  if (!clear(x, z, doors)) return false;
  if(![x,z,fromX,fromZ].every(Number.isFinite)||!clear(fromX,fromZ,doors))return false;
  const samples=Math.max(1,Math.ceil(Math.hypot(x-fromX,z-fromZ)/.08));
  for(let i=1;i<=samples;i++)if(!clear(fromX+(x-fromX)*i/samples,fromZ+(z-fromZ)*i/samples,doors))return false;
  const traversed=move(fromX,fromZ,x-fromX,z-fromZ,doors);
  if(Math.hypot(traversed.x-x,traversed.z-z)>.01)return false;
  const from = areaAt(fromX, fromZ);
  const to = areaAt(x, z);
  for (const id of entryDoorIds) {
    const door = entryDoors[id];
    if ((from !== door.bay && to !== door.bay) || (z < door.z) === (fromZ < door.z)) continue;
    const crossX = fromX + (x - fromX) * (door.z - fromZ) / (z - fromZ);
    if (!doors[id] || !insideEntryLane(crossX, id)) return false;
  }
  if (to === from) return true;
  const door = to === 'atrium' ? from : to;
  return door !== 'atrium' && doors[door] && (from === 'atrium' || to === 'atrium');
}

export function nearby(x: number, z: number): Target | null {
  const area = areaAt(x, z);
  let nearest: Target | null = null, best = Infinity;
  for (const [name, spot] of Object.entries(targets)) {
    if ((name === 'gallery' && area !== 'learning') || (name === 'monitor' && area !== 'progress')) continue;
    if (isEntryDoor(name)) {
      if (area !== entryDoors[name].bay) continue;
    } else if (area !== 'atrium' && name !== area && name !== 'gallery' && name !== 'monitor') continue;
    const distance = Math.hypot(spot.x - x, spot.z - z);
    if (distance <= spot.radius && distance < best) { nearest = name as Target; best = distance; }
  }
  return nearest;
}

export const xrStops: readonly [x: number, z: number][] = [
  [-5, 7], [-5, -3.1], [0, -3.1], [5, -3.1], [6, 3.7], [0, 3.1],
  [-5, -6.02], [-5, -7], [-5, -10.24],
  [0, -6.02], [0, -7.7],
  [5, -6.02], [5, -8.8],
];

