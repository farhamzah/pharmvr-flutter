/** Visual station dimensions in scene metres, not a pharmaceutical facility standard. */
export const HYGIENE_STATION = Object.freeze({
  origin: [-2.7, 0, 0] as const,
  rotationY: Math.PI / 2,
  width: 1.42,
  bodyDepth: 0.68,
  frontEdge: 0.37,
  basinWidth: 1.065,
  basinDepth: 0.625,
  basinCenterZ: 0.025,
  rimHeight: 0.88,
  floorHeight: 0.692,
});

/** Actual B geometry: Blender (X,Y,Z) -> scene (X,Z,-Y), not SOP additions. */
export const HYGIENE_ACTION_ANCHORS = Object.freeze({
  water: [0, 1.078, 0.064] as [number, number, number],
  soap: [-0.57, 1.41, -0.151] as [number, number, number],
  sanitizer: [-0.57, 1.19, -0.151] as [number, number, number],
  dryer: [0.563, 1.14, -0.163] as [number, number, number],
});

export type StationPose = { position: [number, number, number]; target: [number, number, number]; clearance: number };

/** Local +Z faces the learner. Distance includes a human clearance and screen framing. */
export function getHygieneOperatorPose(aspect: number, verticalFovDegrees: number): StationPose {
  const s = HYGIENE_STATION;
  const safeAspect = Math.max(0.45, aspect);
  const halfHorizontalTangent = Math.tan(verticalFovDegrees * Math.PI / 360) * safeAspect;
  const framingDistance = (s.width / 2 + 0.08) / (halfHorizontalTangent * 0.88);
  const distance = Math.max(s.frontEdge + 1.14, Math.min(2.45, framingDistance));
  const worldX = s.origin[0] + Math.sin(s.rotationY) * distance;
  const worldZ = s.origin[2] + Math.cos(s.rotationY) * distance;
  return {
    position: [worldX, 1.54, worldZ],
    target: [s.origin[0] + Math.sin(s.rotationY) * s.basinCenterZ, 0.91, s.origin[2]],
    clearance: distance - s.frontEdge,
  };
}
