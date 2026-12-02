import {b07FloorBoxes} from './B07Zones';
type BoxPlan = {x:number;z:number;w:number;d:number};
type PlanPoint = {x:number;z:number};
export const pilotWing={minX:-31,maxX:-11,minZ:-29,maxZ:-14};
export const pilotEntry={minX:-11,maxX:-2,minZ:-25,maxZ:-14};
export function inPilotWing(p:PlanPoint) {
  return p.x>=pilotWing.minX && p.x<pilotWing.maxX && p.z>=pilotWing.minZ && p.z<=pilotWing.maxZ;
}
export const pilotPartitions = [
  {x:-20.5,z:-24.75,w:.14,d:8.5},
  {x:-20.5,z:-15.9,w:.14,d:3.8},
  {x:-18.23,z:-22.7,w:4.54,d:.14},
  {x:-11.5,z:-22.7,w:3.2,d:.14},
];
export const bayFixtures = {
  wash:{x:-18.5,z:-14.65,w:2.65,d:.82},
  sample:{x:-17.65,z:-22.15,w:2.65,d:.84},
  trolley:{x:-11.8,z:-21.45,w:.82,d:1.12},
  service:{x:-19.94,z:-21.5,w:.65,d:1.2},
} satisfies Record<string, BoxPlan>;
export const pilotEquipment = {
  hsg:{x:-9,z:-16,w:1.24,d:1.82},fbd:{x:-14.2,z:-18.2,w:1.72,d:1.16},
  wet:{x:-17.5,z:-16.7,w:1.15,d:1.06},dry:{x:-23.8,z:-16.5,w:1.15,d:1.06},
  ibc:{x:-28,z:-16.6,w:1.75,d:1.38},press:{x:-28,z:-25.8,w:1.82,d:1.42},
  compactor:{x:-23.4,z:-25.9,w:1.55,d:1.32},sugar:{x:-16.8,z:-26.35,w:1.6,d:1.4},
  fluidcoater:{x:-15.1,z:-25.9,w:1.55,d:1.4},spray:{x:-12.3,z:-25.9,w:1.5,d:1.4},
} satisfies Record<string, BoxPlan>;
type Pose={position:[number,number,number];yaw:number;pitch:number};
export const wetBayViews={
  particle:{position:[-25.58,1.60,-20.72],yaw:.16,pitch:-.29},
  'wet-bay':{position:[-5,1.65,-15.05],yaw:1.28,pitch:-.035},
  hsg:{position:[-6.4,1.65,-15.05],yaw:1.22,pitch:-.14},
  fbd:{position:[-12.85,1.65,-15.35],yaw:.45,pitch:-.055},
  bench:{position:[-17.48,1.65,-20.48],yaw:.10,pitch:-.31},
  panorama:{position:[-4.2,1.65,-21.90],yaw:2.00,pitch:-.075},
} satisfies Record<string,Pose>;
export type WetBayView = keyof typeof wetBayViews;
/** The product bowl leaves its stand toward the operator. Coordinates include its open caster carrier. */
export const bowlApproach={x:pilotEquipment.fbd.x-.42,z:pilotEquipment.fbd.z+.78,w:.86,d:.69};
export const bowlPosition={withdrawn:false};
export function isWetBayView(value:string|null|undefined):value is WetBayView {
  return value==='particle'||value==='wet-bay'||value==='hsg'||value==='fbd'||value==='bench'||value==='panorama';
}

export const particleLayout={active:false,fixtures:b07FloorBoxes};
