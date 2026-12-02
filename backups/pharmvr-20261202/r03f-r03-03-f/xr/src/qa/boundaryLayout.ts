import { H1_ITEMS } from '../components/hygiene/architecture/facilityLayout';
import type { PointXZ, Obstacle } from '../components/hygiene/architecture/facilityLayout';
/** FAC-003A preview design only; no transfer procedure or regulatory dimensions. */
export const BOUNDARY_PREVIEW = Object.freeze({
  name:'FAC003A_QA_BOUNDARY', z:-1, minX:-3.15, maxX:H1_ITEMS.B.center[0]-H1_ITEMS.B.size[0]/2,
  thickness:.12, height:1.05, status:'ROUTE_APPROVAL_BLOCKED',
  contentValidation:'CONTENT_VALIDATION_REQUIRED',
});
export const partitionFootprint: Obstacle = Object.freeze({id:BOUNDARY_PREVIEW.name,
  minX:BOUNDARY_PREVIEW.minX,maxX:BOUNDARY_PREVIEW.maxX,
  minZ:BOUNDARY_PREVIEW.z-BOUNDARY_PREVIEW.thickness/2,maxZ:BOUNDARY_PREVIEW.z+BOUNDARY_PREVIEW.thickness/2});
export function boundarySide(p:PointXZ): 'dirty'|'clean'|'boundary' {
  return p.z < partitionFootprint.minZ ? 'dirty' : p.z > partitionFootprint.maxZ ? 'clean' : 'boundary';
}
/** Destination clearance alone is insufficient: neither teleport nor Focus may cross the closed divide. */
export function boundaryPermitsRelocation(from:PointXZ,to:PointXZ) {
  const side=boundarySide(from);return side!=='boundary' && side===boundarySide(to);
}
