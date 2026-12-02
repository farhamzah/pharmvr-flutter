import {PRESS_VISUAL,punchPose} from './goldenTurret';
import {TRAIN,samplePolyline,type Point3} from './processTrainPaths';
const point=(x:number,y:number,z:number):Point3=>Object.freeze([x,y,z]);
export const pressPointToWorld=(p:Point3):Point3=>point(-.65+p[0]*.82,p[1]*.82,-1.08+p[2]*.82);
export const EJECTION_COMPONENT_IDS=Object.freeze({ejection:'TABLET_EJECTION',blade:'TAKE_OFF_BLADE',chute:'DISCHARGE_CHUTE'});
const emergeHeight=1.74+punchPose(PRESS_VISUAL.ejectAngle,0).lower+.219+.0045;
export const TAKE_OFF_PATH:readonly Point3[]=Object.freeze([
 pressPointToWorld(point(Math.cos(PRESS_VISUAL.ejectAngle)*.68,emergeHeight,Math.sin(PRESS_VISUAL.ejectAngle)*.68)),
 pressPointToWorld(point(.705,1.824,-.24)),pressPointToWorld(point(.98,1.824,-.15)),
 pressPointToWorld(point(1.09,1.55,-.09)),pressPointToWorld(point(1.15,1.33,.08)),TRAIN.pressOutlet,
]);
/** Read-only conceptual representative; source mesh units, not certified tooling geometry. */
export function sampleTabletEjection(fraction:number):Point3 {
 const t=Number.isFinite(fraction)?Math.max(0,Math.min(1,fraction)):0;
 if(t<=.22){const angle=PRESS_VISUAL.ejectAngle+.12*(1-t/.22),pose=punchPose(angle,0);
  return pressPointToWorld(point(Math.cos(angle)*.68,1.74+pose.lower+.219+.0045,Math.sin(angle)*.68));}
 return samplePolyline(TAKE_OFF_PATH,(t-.22)/.78);
}
