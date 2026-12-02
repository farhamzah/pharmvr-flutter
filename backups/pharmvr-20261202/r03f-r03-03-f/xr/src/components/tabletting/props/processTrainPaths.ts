export type Point3 = readonly [number,number,number];
const point=(x:number,y:number,z:number):Point3=>Object.freeze([x,y,z]);
export const TRAIN=Object.freeze({
  sourceOutlet:point(-3.25,.28,-1.55), receiverInlet:point(-1.37,2.90,-1.49),
  receiverOutlet:point(-1.101,2.685,-1.3424), hopperTop:point(-1.101,2.50,-1.3424),
  // Receiver outlet sits above the retained hopper; dimensions are visual, not process specifications.
  receiverCenter:point(-1.101,3.02,-1.3424),
  pressOutlet:point(.57,1.077,-1.014),dedusterInlet:point(1.095,1.077,-1.02),
  dedusterOutlet:point(1.505,1.94,-1.02),detectorEntry:point(2.30,1.62,-1.02),
  diverter:point(2.68,1.35,-1.02),acceptInlet:point(3.55,.64,-1.0),rejectInlet:point(2.85,.64,-.35),
});
export const TRANSFER_HOSE:readonly Point3[]=Object.freeze([
  TRAIN.sourceOutlet,point(-3.25,.28,-2.15),point(-2.8,.38,-2.75),
  point(-1.75,1.0,-2.9),point(-1.40,2.6,-2.5),TRAIN.receiverInlet,
]);
export const ACCEPT_PATH:readonly Point3[]=Object.freeze([TRAIN.dedusterOutlet,TRAIN.detectorEntry,TRAIN.diverter,TRAIN.acceptInlet]);
export const REJECT_PATH:readonly Point3[]=Object.freeze([TRAIN.diverter,TRAIN.rejectInlet]);
export const BRIDGE_PATH:readonly Point3[]=Object.freeze([TRAIN.pressOutlet,TRAIN.dedusterInlet]);
export function samplePolyline(points:readonly Point3[],fraction:number):Point3 {
  if(points.length<2||!points.every(p=>p.length===3&&p.every(Number.isFinite)))throw new Error('Finite path anchors required');
  const t=Number.isFinite(fraction)?Math.max(0,Math.min(1,fraction)):0;
  if(t===0)return points[0];
  if(t===1)return points[points.length-1];
  const lengths=points.slice(1).map((p,i)=>Math.hypot(...p.map((v,j)=>v-points[i][j])));
  let distance=lengths.reduce((a,b)=>a+b,0)*t;
  for(let i=0;i<lengths.length;i++){
    if(distance<=lengths[i]||i===lengths.length-1){
      const f=lengths[i]?distance/lengths[i]:0;
      return point(...points[i].map((v,j)=>v+(points[i+1][j]-v)*f) as [number,number,number]);
    }
    distance-=lengths[i];
  }
  return points[0];
}
export function sampleDeduster(fraction:number):Point3 {
  const t=Number.isFinite(fraction)?Math.max(0,Math.min(1,fraction)):0;
  const angle=Math.PI+t*7*Math.PI;
  return point(1.3+Math.cos(angle)*.205,1.077+t*.863,-1.02+Math.sin(angle)*.205);
}
/** Future scenario renderer hook only; no contamination, assessment or evidence logic. */
export function detectorVisualBranch(reject:boolean):readonly Point3[]{return reject?REJECT_PATH:ACCEPT_PATH;}
