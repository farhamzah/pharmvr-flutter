/** Metres in room-local space. The host expands raw obstacles by body radius exactly once. */
export type Point = { x: number; z: number };
export type Aabb = { id: string; minX: number; maxX: number; minZ: number; maxZ: number };
export const ROOM = Object.freeze({ width: 22, depth: 18, height: 4.2 });
export const FURNITURE = {
  ipc: { position: [-.25, 0, 4.8] as [number, number, number], width: 4.2, depth: 1.6 },
  materials: { position: [-7.7, 0, 1.3] as [number, number, number], width: 2.1, depth: 1.1 },
  clearance: { position: [-8.9, 0, 4.8] as [number, number, number], width: 2.1, depth: 1.3 },
  receiving: { position: [-10.1, 0, -3.9] as [number, number, number], width: 1.2, depth: 1.5 },
  feeding: { position: [-7.4, 0, -.55] as [number, number, number], width: 2.8, depth: 1.4 },
  case: { position: [7.3, 0, -.55] as [number, number, number], width: 2.2, depth: 1.9 },
  pallet: { position: [8, 0, 2.9] as [number, number, number], width: 2, depth: 1.55 },
} as const;
export const PORTAL = Object.freeze({ id: 'secondary-personnel-support-corridor', scene: 'secondary_packing',
  center: [11, 0, 6] as const, inward: [-1, 0, 0] as const, clearWidth: 1.5, clearHeight: 2.38,
  openingWidth: 1.72, openingHeight: 2.46, leafWidth: 1.48, leafHeight: 2.38, leafDepth: .09,
  travel: 1.59, glassWidth: .98, glassHeight: 1.17, glassCenterY: 1.565, openForPassage: .9,
  floorY: 0, rootScale: 1, access: 'separate-personnel-support-corridor', status: 'PROPOSED_UNLEASED' });
export const SPAWN: [number, number, number] = [-3, 1.72, 8.6];
/** Review starts outside the personnel entrance; the host retains its own journey spawn. */
export const PERSONNEL_APPROACH: [number, number, number] = [13, 1.72, 6];
export const PERSONNEL_LOOK_AT: [number, number, number] = [8, 1.95, 6];
export const ROOM_LOOK_AT: [number, number, number] = [-.3, 1.45, -.55];
export const MATERIAL_PORTAL = Object.freeze({ id: 'primary-secondary-controlled-material',
  center: [-11, 1.25, -3.9] as const, size: [.16, 1.1, 1.4] as const,
  walkable: false, interlock: 'primaryClosed && secondaryOpen', status: 'PROPOSED_UNLEASED' });
export const FG_TRANSFER = Object.freeze({ center: [11, 0, 1] as const,
  destination: 'FG_QUARANTINE', operatorMayRelease: false, walkable: false });
/** Observed R03 annex, not an accepted coordinate lease. Never attach this room to a core production doorway. */
export const CORRIDOR_ALIGNMENT_PROPOSAL = Object.freeze({ number: '07', status: 'PROPOSED_UNLEASED',
  corridorDoor: [8.1, 0, 11.85] as const, roomPosition: [2.1, 0, 22.85] as const,
  rotationY: Math.PI / 2, scale: 1, inwardWorld: [0, 0, 1] as const });
export const STATIONS = {
  clearance: { position: [-8.9, 1.32, 4.8], reach: 2.2, label: 'Line clearance' },
  receiving: { position: [-10.1, 1.23, -3.9], reach: 2.2, label: 'Terima blister' },
  materials: { position: [-7.7, 1.25, 1.3], reach: 2.0, label: 'Scanner material' },
  hmi: { position: [2.8, 1.78, .75], reach: 2.2, label: 'HMI cartoner' },
  ipc: { position: [-.5, 1.22, 4.8], reach: 2.3, label: 'Meja IPC' },
  reject: { position: [1.1, 1.1, 5.6], reach: 2.0, label: 'Accepted / reject' },
  case: { position: [7.3, 1.3, -.55], reach: 2.1, label: 'Case packing' },
  pallet: { position: [8, 1.1, 2.9], reach: 2.1, label: 'Palletizing' },
  handover: { position: [10.1, 1.35, 2.6], reach: 2.2, label: 'Dokumen & FG' },
} as const;
const b = (id: string, minX: number, maxX: number, minZ: number, maxZ: number): Aabb => ({ id, minX, maxX, minZ, maxZ });
export type CollisionOptions = { doorFraction?: number; includeDoor?: boolean; includeConnector?: boolean };
export function getSecondaryPackingCollisionContract(options: CollisionOptions = {}) {
  const halfX = ROOM.width / 2, halfZ = ROOM.depth / 2, [px, , pz] = PORTAL.center;
  const body = (id: string, item: { position: readonly number[]; width: number; depth: number }) => b(id,
    item.position[0] - item.width / 2, item.position[0] + item.width / 2,
    item.position[2] - item.depth / 2, item.position[2] + item.depth / 2);
  const fraction = Number.isFinite(options.doorFraction) ? Math.max(0, Math.min(1, options.doorFraction ?? 0)) : 0;
  const obstacles = [
    b('cartoner-base', -5.75, 5.65, -1.3, .25), b('infeed-projection', -5.8, -3.6, -.3, .9),
    b('hmi', 2.05, 3.4, .15, .82), body('material-trolley', FURNITURE.materials),
    body('ipc-table', FURNITURE.ipc), body('clearance-desk', FURNITURE.clearance),
    body('case-packer', FURNITURE.case), body('receiving-workbench', FURNITURE.feeding),
    b('outfeed-bridge', 5.65, 6.25, -.95, -.15),
    body('pallet-staging', FURNITURE.pallet), b('pallet-transfer-lane', 7, halfX, 0, 2),
    body('receiving-staging', FURNITURE.receiving),
    b('material-rack', -5.3, -3.6, -6.8, -6.05),
    b('west-wall', -halfX - .15, -halfX, -halfZ - .15, halfZ + .15),
    b('north-wall', -halfX, halfX, -halfZ - .15, -halfZ), b('south-wall', -halfX, halfX, halfZ, halfZ + .15),
    b('east-wall-north', px, px + .15, -halfZ - .15, pz - .86), b('east-wall-south', px, px + .15, pz + .86, halfZ + .15),
    b('jamb-north', px - .09, px + .09, pz - .87, pz - .75), b('jamb-south', px - .09, px + .09, pz + .75, pz + .87),
  ];
  if (options.includeDoor !== false) obstacles.push(b('personnel-sliding-leaf', px - .06, px + .06, pz - .74 - fraction * PORTAL.travel, pz + .74 - fraction * PORTAL.travel));
  const floorRegions = [b('room-floor', -halfX, halfX, -halfZ, halfZ)];
  if (options.includeConnector) {
    floorRegions.push(b('support-corridor', px, px + 4.5, pz - 1.2, halfZ));
    obstacles.push(b('support-east', px + 4.5, px + 4.65, pz - 1.2, halfZ), b('support-north', px, px + 4.5, pz - 1.35, pz - 1.2), b('support-south', px, px + 4.5, halfZ, halfZ + .15));
  } else floorRegions.push(b('host-threshold', px, px + .7, pz - .86, pz + .86));
  return { coordinates: 'room-local' as const, radiusIncluded: false as const, portal: PORTAL,
    floorRegions, obstacles, bounds: { minX: -halfX, maxX: px + (options.includeConnector ? 4.5 : .7), minZ: -halfZ, maxZ: halfZ } };
}
export function canStand(x: number, z: number, options: CollisionOptions = {}, radius = .27) {
  if (![x, z, radius].every(Number.isFinite) || radius < 0) return false;
  const c = getSecondaryPackingCollisionContract(options);
  for (const [dx, dz] of [[0, 0], [radius, 0], [-radius, 0], [0, radius], [0, -radius]])
    if (!c.floorRegions.some(o => x + dx >= o.minX && x + dx <= o.maxX && z + dz >= o.minZ && z + dz <= o.maxZ)) return false;
  return !c.obstacles.some(o => x > o.minX - radius && x < o.maxX + radius && z > o.minZ - radius && z < o.maxZ + radius);
}
/** Swept substeps and sliding apply to walking, XR sticks, and teleport requests. */
export function moveInSecondaryPacking(from: Point, to: Point, options: CollisionOptions = {}, radius = .27): Point {
  if (![from.x, from.z, to.x, to.z].every(Number.isFinite) || !canStand(from.x, from.z, options, radius)) return { ...from };
  const distance = Math.hypot(to.x - from.x, to.z - from.z);
  if (distance > 60) return { ...from };
  const steps = Math.max(1, Math.ceil(distance / .04)), dx = (to.x - from.x) / steps, dz = (to.z - from.z) / steps;
  let { x, z } = from;
  for (let i = 0; i < steps; i++) {
    if (canStand(x + dx, z, options, radius)) x += dx;
    if (canStand(x, z + dz, options, radius)) z += dz;
  }
  return { x, z };
}
export function thresholdCrossed(from: Point, to: Point, fraction: number, direction: 'enter' | 'exit') {
  if (![from.x, from.z, to.x, to.z, fraction].every(Number.isFinite) || fraction < PORTAL.openForPassage || from.x === to.x) return false;
  const [px, , pz] = PORTAL.center, t = (px - from.x) / (to.x - from.x);
  if (t < 0 || t > 1 || Math.abs(from.z + (to.z - from.z) * t - pz) > .43) return false;
  return direction === 'enter' ? from.x >= px && to.x < px : from.x <= px && to.x > px;
}
export function inReach(point: Point, station: keyof typeof STATIONS) {
  const s = STATIONS[station];
  return Math.hypot(point.x - s.position[0], point.z - s.position[2]) <= s.reach;
}
