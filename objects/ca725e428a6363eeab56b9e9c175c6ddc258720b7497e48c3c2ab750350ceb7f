import { BufferGeometry, CatmullRomCurve3, ExtrudeGeometry, Float32BufferAttribute, Shape, Vector3 } from 'three';
import type { MachinePosition } from './hsgModel';

/** Virtual assembly proportions. These dimensions are for the visualization. */
const bladeSections = [
  { radius: .064, sweep: .05, width: .094, height: .041, center: .012, pitch: .014 },
  { radius: .126, sweep: .03, width: .148, height: .039, center: .011, pitch: .022 },
  { radius: .192, sweep: -.005, width: .163, height: .036, center: .012, pitch: .027 },
  { radius: .273, sweep: -.076, width: .153, height: .033, center: .015, pitch: .027 },
  { radius: .355, sweep: -.192, width: .134, height: .031, center: .023, pitch: .023 },
  { radius: .419, sweep: -.313, width: .104, height: .029, center: .030, pitch: .018 },
  { radius: .472, sweep: -.448, width: .050, height: .026, center: .040, pitch: .010 },
] as const;

/** Closed, tapered and pitched blade, swept from the centre within the illustrated bowl clearance. */
export function makeSweptImpellerBlade() {
  const points: number[] = [];
  const triangles: number[] = [];
  const sectionWidth = 8;
  for (const section of bladeSections) {
    const { radius, sweep, center, pitch } = section;
    const w = section.width / 2;
    const h = section.height / 2;
    const bevel = Math.min(.009, h / 2);
    const rectangle = [
      [-w + bevel, -h], [w - bevel, -h], [w, -h + bevel], [w, h - bevel],
      [w - bevel, h], [-w + bevel, h], [-w, h - bevel], [-w, -h + bevel],
    ];
    const cos = Math.cos(sweep);
    const sin = Math.sin(sweep);
    for (const [cross, elevation] of rectangle) {
      points.push(radius * cos - cross * sin, center + elevation + pitch * cross / (2 * w), radius * sin + cross * cos);
    }
  }
  for (let ring = 0; ring < bladeSections.length - 1; ring++) {
    for (let corner = 0; corner < sectionWidth; corner++) {
      const current = ring * sectionWidth + corner;
      const nextCorner = ring * sectionWidth + (corner + 1) % sectionWidth;
      triangles.push(current, current + sectionWidth, nextCorner + sectionWidth, current, nextCorner + sectionWidth, nextCorner);
    }
  }
  const last = (bladeSections.length - 1) * sectionWidth;
  for (let corner = 1; corner < sectionWidth - 1; corner++)
    triangles.push(0, corner, corner + 1, last, last + corner + 1, last + corner);

  const geometry = new BufferGeometry();
  geometry.name = 'HSG swept tapered impeller blade';
  geometry.setAttribute('position', new Float32BufferAttribute(points, 3));
  geometry.setIndex(triangles);
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
}

/** One cut-metal U head for the side-mounted shaft. The second head is axially offset. */
export function makeChopperHead() {
  const outline = [
    [.029, -.105], [.006, -.146], [-.110, -.146], [-.141, -.124], [-.121, -.097],
    [-.074, -.084], [-.047, -.062], [-.047, .062], [-.074, .084], [-.121, .097],
    [-.141, .124], [-.110, .146], [.006, .146], [.029, .105],
  ];
  const shape = new Shape();
  for (const [index, [x, y]] of outline.entries()) {
    if (index === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  const geometry = new ExtrudeGeometry(shape, {
    depth: .023, bevelEnabled: true, bevelSegments: 2, bevelSize: .005, bevelThickness: .005,
    curveSegments: 3, steps: 1,
  });
  geometry.name = 'HSG beveled U chopper head';
  geometry.translate(0, 0, -.0115);
  geometry.computeBoundingSphere();
  return geometry;
}

export const HSG_BINDER_LINE: MachinePosition[] = [
  [-.74, 1.32, -.43], [-.71, 1.70, -.48], [-.57, 2.04, -.30], [-.55, 2.09, -.12],
  [-.40, 2.09, .13], [-.38, 1.99, .13], [-.38, 1.76, .13],
];
export const HSG_NOZZLE_TIP: MachinePosition = [-.38, 1.716, .13];

export const HSG_OUTLET_HEAD: MachinePosition[] = [
  [-.49, 1.17, .14], [-.64, 1.17, .14], [-.81, 1.15, .20],
  [-.93, 1.045, .263], [-.94, .973, .27],
];
export const HSG_OUTLET_DROP: MachinePosition[] = [
  [-.94, .973, .27], [-.94, .825, .27], [-.94, .66, .27], [-.94, .545, .27],
];
export const HSG_OUTLET_RECEIVER: MachinePosition = [-.94, .47, .27];
export const HSG_TRANSFER_DURATION = 2.8;
export const HSG_MATERIAL_PARTICLES = 54;
export const HSG_BINDER_PARTICLES = 10;

const outletSamples = new CatmullRomCurve3(
  [...HSG_OUTLET_HEAD, ...HSG_OUTLET_DROP.slice(1)].map(point => new Vector3(...point)),
).getSpacedPoints(32);
const inletStart = outletSamples[0];

function sampleChute(progress: number, target: Vector3) {
  const segment = Math.min(31.999, Math.max(0, progress * 32));
  const index = Math.floor(segment);
  return target.copy(outletSamples[index]).lerp(outletSamples[index + 1], segment - index);
}

/** Staggered material witness stream, using the actual chute and keeping each filled unit in the receiver. */
export function moveHsgGranule(index: number, seconds: number, start: Vector3, target: Vector3) {
  const progress = Math.min(1, Math.max(0, (seconds - index * .024) / 1.45));
  if (progress < .25) return target.copy(start).lerp(inletStart, progress * 4);
  if (progress < .88) return sampleChute((progress - .25) / .63, target);

  const fill = (progress - .88) / .12;
  const spread = Math.sqrt((index * .437) % 1) * .181 * fill;
  const angle = index * 2.399;
  return target.set(
    HSG_OUTLET_RECEIVER[0] + Math.sin(angle) * spread,
    .545 + (.408 + index % 5 * .016 - .545) * fill,
    HSG_OUTLET_RECEIVER[2] + Math.cos(angle) * spread,
  );
}
