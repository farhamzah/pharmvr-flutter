export type Point = Readonly<{ x: number; z: number }>;
export type LobbyPose = Point & Readonly<{ yaw: number; pitch: number }>;
export type DepartmentId = 'production' | 'qc' | 'qa' | 'warehouse' | 'engineering' | 'ppic' | 'purchasing' | 'secondary_packing' | 'rnd';
export type PortalId = DepartmentId | 'premium';
export const factoryDestinations = {
  hygiene: {title: 'Hygiene', detail: 'PERSIAPAN PERSONEL'},
  qc_lab: {title: 'Laboratorium QC', detail: 'QUALITY CONTROL'},
  qa_office: {title: 'Kantor QA', detail: 'QUALITY ASSURANCE'},
  raw_material_warehouse: {title: 'Gudang Bahan Baku', detail: 'RAW MATERIAL WAREHOUSE'},
  engineering: {title: 'Engineering', detail: 'RUANG ORIENTASI'},
  ppic: {title: 'PPIC', detail: 'RUANG ORIENTASI'},
  purchasing: {title: 'Purchasing', detail: 'RUANG ORIENTASI'},
  secondary_packing: {title: 'Secondary Packing', detail: 'PENGEMASAN SEKUNDER'},
} as const;
export type FactoryScene = keyof typeof factoryDestinations;
type Wing = 'north' | 'west' | 'east' | 'south';
export type Portal = {
  id: PortalId;
  title: string;
  number: string;
  short: string;
  description: string;
  wing: Wing;
  scene?: FactoryScene;
  x: number;
  z: number;
  yaw: number;
  width: number;
  depth: number;
};

export const hall = { halfWidth: 11, halfDepth: 8.4, height: 5.35 };
export const bodyRadius = .24;
export const portalHeight = 2.76;
const halfTurn = Math.PI / 2;

export const portals: readonly Portal[] = [
  {id: 'production', title: 'Produksi', short: 'PROD', number: '01', wing: 'north', x: 0, z: -hall.halfDepth,
    yaw: 0, width: 3.32, depth: 3.30, scene: 'hygiene', description: 'Persiapan personel · Hygiene dahulu'},
  {id: 'qc', title: 'Quality Control', short: 'QC', number: '02', wing: 'west', x: -hall.halfWidth, z: -2.08,
    yaw: halfTurn, width: 3.04, depth: 2.68, scene: 'qc_lab', description: 'Laboratorium · akses sesuai akun'},
  {id: 'qa', title: 'Quality Assurance', short: 'QA', number: '03', wing: 'west', x: -hall.halfWidth, z: 2.13,
    yaw: halfTurn, width: 3.04, depth: 2.68, scene: 'qa_office', description: 'Ruang mutu · akses sesuai akun'},
  {id: 'warehouse', title: 'Gudang', short: 'GDG', number: '04', wing: 'west', x: -hall.halfWidth, z: -6.28,
    yaw: halfTurn, width: 3.04, depth: 2.68, scene: 'raw_material_warehouse', description: 'Gudang bahan baku · akses personel, terpisah dari jalur barang'},
  {id: 'purchasing', title: 'Purchasing', short: 'PUR', number: '05', wing: 'east', x: hall.halfWidth, z: 2.13,
    yaw: -halfTurn, width: 3.04, depth: 2.68, scene: 'purchasing', description: 'Orientasi pengadaan'},
  {id: 'secondary_packing', title: 'Secondary Packing', short: 'SP', number: '06', wing: 'east', x: hall.halfWidth, z: -6.28,
    yaw: -halfTurn, width: 3.04, depth: 2.68, scene: 'secondary_packing', description: 'Pengemasan sekunder · ikuti prasyarat modul'},
  {id: 'engineering', title: 'Engineering', short: 'ENG', number: '07', wing: 'east', x: hall.halfWidth, z: -2.08,
    yaw: -halfTurn, width: 3.04, depth: 2.68, scene: 'engineering', description: 'Orientasi teknik dan utilitas'},
  {id: 'ppic', title: 'PPIC', short: 'PPIC', number: '08', wing: 'east', x: hall.halfWidth, z: 6.28,
    yaw: -halfTurn, width: 3.04, depth: 2.68, scene: 'ppic', description: 'Orientasi perencanaan dan pengendalian persediaan'},
  {id: 'rnd', title: 'R&D', short: 'R&D', number: '09', wing: 'west', x: -hall.halfWidth, z: 6.28,
    yaw: halfTurn, width: 3.04, depth: 2.68, description: 'Ruang R&D belum tersedia'},
  {id: 'premium', title: 'Lobby Premium', short: 'R05', number: '↶', wing: 'south', x: 0, z: hall.halfDepth,
    yaw: Math.PI, width: 3.20, depth: 4.18, description: 'Koridor penghubung ke atrium'},
];
export const departments = portals.filter(portal => portal.id !== 'premium');
export const production = portals[0];
export const connector = portals[portals.length - 1];
// The connecting door must leave enough existing corridor behind its leaves for
// a whole body to pass before switching movement owners at the shared seam.
export const connectorInnerV=-connector.depth+1;
export const connectorInnerZ=portalPoint(connector,0,connectorInnerV).z;
export const connectorDoorWidth=2.26;
export const connectorInnerCenter=(phase:number)=>connectorDoorWidth/4+phase*.95;
export const mapDesk = { x: -3.28, z: .2, width: 2.90, depth: 1.55 };
export const viraDesk = { x: 6.04, z: -2.92, width: 2.62, depth: 1.69, yaw: -.34 };
const behindReception = -1.15;
export const viraPosition = {
  x: viraDesk.x + Math.sin(viraDesk.yaw) * behindReception,
  z: viraDesk.z + Math.cos(viraDesk.yaw) * behindReception,
  width: .60, depth: .46,
};
export const displayBenches = [
  { x: -7.95, z: 7.20, width: 3.30, depth: .76 },
  { x: 7.85, z: 7.26, width: 2.74, depth: .76 },
];
export const planters = [
  {x: -8.95, z: -7.04}, {x: 8.95, z: -7.04},
  {x: -3.70, z: 7.27}, {x: 3.70, z: 7.27},
];
const obstacles = [
  mapDesk, viraDesk, viraPosition, ...displayBenches,
  ...planters.map(point => ({ ...point, width: .82, depth: .82 })),
];

export const factorySpawn: LobbyPose = {x: 0, z: 6.68, yaw: 0, pitch: .045};
export const factoryTransferZ = 11.94;
export const factoryArrivalZ = factoryTransferZ - 1.32;
export const previewHygieneSpawn: LobbyPose = {x: 0, z: 2.5, yaw: 0, pitch: 0};
export const productionSequence = ['hygiene', 'gowning', 'airlock', 'production_corridor'] as const;

const clamp = (value: number, a: number, b: number) => Math.min(b, Math.max(a, value));
export function corridorPose(value: unknown, z: number): LobbyPose | undefined {
  if (!value || typeof value !== 'object') return;
  const pose = value as Partial<LobbyPose>;
  if (typeof pose.x !== 'number' || !Number.isFinite(pose.x) ||
      typeof pose.yaw !== 'number' || !Number.isFinite(pose.yaw) ||
      typeof pose.pitch !== 'number' || !Number.isFinite(pose.pitch)) return;
  return { x: clamp(pose.x, -1.17, 1.17), z, yaw: pose.yaw, pitch: clamp(pose.pitch, -1.25, 1.25) };
}

export function localPoint(portal: Portal, point: Point) {
  const dx = point.x - portal.x, dz = point.z - portal.z;
  return { u: dx * Math.cos(portal.yaw) - dz * Math.sin(portal.yaw), v: dx * Math.sin(portal.yaw) + dz * Math.cos(portal.yaw) };
}

export function portalPoint(portal: Portal, u: number, v: number): Point {
  return {
    x: portal.x + u * Math.cos(portal.yaw) + v * Math.sin(portal.yaw),
    z: portal.z - u * Math.sin(portal.yaw) + v * Math.cos(portal.yaw),
  };
}

export function sceneReturnPose(portal: Portal): LobbyPose {
  return { ...portalPoint(portal, 0, 1.45), yaw: portal.yaw + Math.PI, pitch: .045 };
}

export type DoorFrame = {phase: number; hold: number; driving: -1 | 0 | 1};
export type DoorFrames = Record<PortalId, DoorFrame>;
export type DoorPermit = (id: PortalId) => boolean;

export function closedFactoryDoors(): DoorFrames {
  return Object.fromEntries(portals.map(portal => [portal.id, {phase: 0, hold: 0, driving: 0}])) as DoorFrames;
}

export const leafThickness = .1;
export const leafWidth = (portal: Portal) => portal.width / 2;
export const leafCenter = (portal: Portal, phase: number) => leafWidth(portal) / 2 + portal.width * .46 * phase;

export function updateDoor(portal: Portal, frame: DoorFrame, point: Point, authorized: boolean, dt: number): DoorFrame {
  const {u, v} = localPoint(portal, point);
  const centered = Math.abs(u) <= portal.width / 2 + bodyRadius;
  const threshold = centered && Math.abs(v) <= .49;
  const wantsEgress = centered && v < -.12 && v >= -1.95;
  const sensor = centered && v >= -1.84 && v <= 2.45;
  const safe = threshold && frame.phase > 0;
  const request = (authorized && sensor) || safe || wantsEgress;
  const atConnector=portal.id==='premium'&&centered&&Math.abs(v-connectorInnerV)<=2.45;
  const hold = request||authorized&&atConnector ? .92 : Math.max(0, frame.hold - dt);
  const opening = request || authorized&&atConnector || (authorized && hold > 0);
  const phase = clamp(frame.phase + (opening ? 1.38 : -1.18) * dt, 0, 1);
  const driving = phase === frame.phase ? 0 : phase > frame.phase ? 1 : -1;
  return {phase, hold, driving};
}

function onFloor(point: Point) {
  if (Math.abs(point.x) <= hall.halfWidth && Math.abs(point.z) <= hall.halfDepth) return true;
  return portals.some(portal => {
    const {u, v} = localPoint(portal, point);
    return Math.abs(u) <= portal.width / 2 && v >= -portal.depth && v <= .001;
  });
}

export function canStand(point: Point, previous: Point, frames: DoorFrames, permit: DoorPermit) {
  for (const dx of [-bodyRadius, bodyRadius]) {
    for (const dz of [-bodyRadius, bodyRadius]) {
      if (!onFloor({ x: point.x + dx, z: point.z + dz })) return false;
    }
  }
  if (obstacles.some(item => Math.abs(point.x - item.x) < item.width / 2 + bodyRadius &&
      Math.abs(point.z - item.z) < item.depth / 2 + bodyRadius)) return false;
  for (const portal of portals) {
    const {u, v} = localPoint(portal, point);
    if (Math.abs(u) > portal.width / 2 + bodyRadius) continue;
    // A loss of authority prevents a new inward step even while the leaves are clearing the threshold.
    const was = localPoint(portal, previous).v;
    if (!permit(portal.id) && v < .36 && v > -portal.depth && v < was - .0001) return false;
    if (Math.abs(v) >= leafThickness / 2 + bodyRadius) continue;
    const center = leafCenter(portal, frames[portal.id].phase);
    if (Math.abs(Math.abs(u) - center) < leafWidth(portal) / 2 + bodyRadius) return false;
  }
  const inner=localPoint(connector,point);
  if(Math.abs(inner.v-connectorInnerV)<leafThickness/2+bodyRadius&&
     Math.abs(Math.abs(inner.u)-connectorInnerCenter(frames.premium.phase))<connectorDoorWidth/4+bodyRadius)return false;
  return true;
}

export function moveFactory(point: Point, dx: number, dz: number, frames: DoorFrames, permit: DoorPermit): Point {
  const steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) / .1));
  let next = point;
  for (let i = 0; i < steps; i++) {
    const alongX = {x: next.x + dx / steps, z: next.z};
    if (canStand(alongX, next, frames, permit)) next = alongX;
    const alongZ = {x: next.x, z: next.z + dz / steps};
    if (canStand(alongZ, next, frames, permit)) next = alongZ;
  }
  return next;
}

export function nearDepartment(point: Point) {
  return departments.find(portal => {
    const {u, v} = localPoint(portal, point);
    return Math.abs(u) <= portal.width / 2 + .52 && v >= -portal.depth && v <= 2.75;
  });
}

export const sceneDoorWidth = 2.12;

export const atRoomEntry = (portal: Portal, point: Point) => {
  const {u, v} = localPoint(portal, point);
  return v <= -portal.depth + 1.72 && v > -portal.depth && Math.abs(u) < sceneDoorWidth / 2;
};


export function mayTeleportFactory(from:Point,to:Point,frames:DoorFrames,permit:DoorPermit){
 if(![from.x,from.z,to.x,to.z].every(Number.isFinite)||Math.hypot(to.x-from.x,to.z-from.z)>6.8)return false;
 const samples=Math.max(1,Math.ceil(Math.hypot(to.x-from.x,to.z-from.z)/.08));let prior=from;
 for(let i=1;i<=samples;i++){const point={x:from.x+(to.x-from.x)*i/samples,z:from.z+(to.z-from.z)*i/samples};if(!canStand(point,prior,frames,permit))return false;prior=point;}
 const end=moveFactory(from,to.x-from.x,to.z-from.z,frames,permit);
 return Math.hypot(end.x-to.x,end.z-to.z)<.01;
}
