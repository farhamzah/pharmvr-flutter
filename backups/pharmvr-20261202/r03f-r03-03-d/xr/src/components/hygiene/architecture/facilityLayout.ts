import approved from '../../../../assets-source/facility-002/layout.json';

/** FAC-002 spatial authority; dimensions are project choices, not CPOB minima. */
export const H1 = approved;
export type PointXZ = { x: number; z: number };
export type Obstacle = { id: string; minX: number; maxX: number; minZ: number; maxZ: number };
export const HYGIENE_BODY_RADIUS = 0.25;
/** Closed gate plus bench/dividers disconnects the room. No approved transfer method exists. */
export const HYGIENE_ROUTE_REVIEW = Object.freeze({
  status: 'FACILITY_ROUTE_BLOCKED', deferred: ['D1', 'D2', 'G'],
  configuration: 'RETAIN_EXISTING_OPEN_FLOOR_ROUTE', content: 'CONTENT_VALIDATION_REQUIRED',
});
export const H1_ITEMS = Object.fromEntries(H1.items.map(item => [item.id, item]));
export const HYGIENE_OBSTACLES: readonly Obstacle[] = [
  ...H1.doors.map(d=>({id:d.id,minX:-.55,maxX:.55,minZ:d.center[2]-.0275,maxZ:d.center[2]+.0275})),
  ...H1.items.filter(i => ['L','O','P','B','M'].includes(i.id)).map(i => ({
    id: i.id, minX: i.center[0]-i.size[0]/2-(i.front==='-X' ? .017 : 0),
    maxX: i.center[0]+i.size[0]/2, minZ:i.center[2]-i.size[2]/2, maxZ:i.center[2]+i.size[2]/2,
  })),
  {id:'S',minX:H1.station.boundsXZ[0],maxX:H1.station.boundsXZ[1],minZ:H1.station.boundsXZ[2],maxZ:H1.station.boundsXZ[3]},
];
export type HygieneNavigationExtension = {
  obstacles: readonly Obstacle[];
  permitsRelocation: (from: PointXZ, to: PointXZ) => boolean;
  layout?: Pick<typeof H1.room, 'width' | 'depth' | 'wallThickness'>;
  movementLocked?: () => boolean;
};
let extension: HygieneNavigationExtension | null = null;
/** A scene may scope navigation to its own layout. Default H1 callers retain their collision data. */
export function registerHygieneNavigationExtension(value: HygieneNavigationExtension) {
  if (extension) throw new Error('Hygiene navigation extension already owned');
  extension=value;
  return () => { if(extension===value) extension=null; };
}
export function hygieneRelocationAllowed(from: PointXZ, to: PointXZ): boolean {
  return hygieneWalkable(to.x,to.z) && (!extension || extension.permitsRelocation(from,to));
}
export function hygieneWalkable(x: number, z: number, radius=HYGIENE_BODY_RADIUS): boolean {
  if (!Number.isFinite(x) || !Number.isFinite(z)) return false;
  const layout = extension?.layout ?? H1.room;
  if (Math.abs(x) > layout.width/2-layout.wallThickness/2-radius
    || Math.abs(z) > layout.depth/2-layout.wallThickness/2-radius) return false;
  const obstacles = extension?.layout ? extension.obstacles : [...HYGIENE_OBSTACLES,...(extension?.obstacles??[])];
  return !obstacles.some(o => x>o.minX-radius && x<o.maxX+radius && z>o.minZ-radius && z<o.maxZ+radius);
}
/** Substepped axis slide prevents tunnelling across thin bench/furniture at a long frame or wheel step. */
export function moveInHygiene(from: PointXZ, to: PointXZ): PointXZ {
  if (extension?.movementLocked?.() || !hygieneWalkable(from.x,from.z)) return from;
  const dx=to.x-from.x,dz=to.z-from.z;
  if (!Number.isFinite(dx)||!Number.isFinite(dz)) return from;
  const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dz))/.06));
  let x=from.x,z=from.z;
  for(let i=0;i<n;i++){
    if(hygieneWalkable(x+dx/n,z))x+=dx/n;
    if(hygieneWalkable(x,z+dz/n))z+=dz/n;
  }
  return {x,z};
}
let activeToken: object | null = null;
export function activateHygieneNavigation() {
  const token={};activeToken=token;return()=>{if(activeToken===token)activeToken=null;};
}
export const hygieneNavigationActive=()=>activeToken!==null;
