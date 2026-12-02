import type {BalanceKind} from '../../components/weighing/balancePractice';

const side:Record<BalanceKind,number>={precision:-.92,analytical:.92};
export const balanceBenchSide=(kind:BalanceKind)=>side[kind];
export const BENCH_OPERATOR_LOCAL_Z=.925;

/** Front of the tabletop in the scaled exhibit, with clearance for the standing body. */
export function benchOperatorPoint(exhibit:[number,number,number],kind:BalanceKind){
 return {x:exhibit[0]-.25+.80*BENCH_OPERATOR_LOCAL_Z,z:exhibit[2]-.80*side[kind]};
}

export function benchStandingPoint(exhibit:[number,number,number],kind:BalanceKind){
 return {x:exhibit[0]+1.68,z:exhibit[2]-.80*side[kind]};
}

/** The focus position is on the same standing area, facing the selected instrument. */
export function balanceFocusPose(exhibit:[number,number,number],kind:BalanceKind,narrow:boolean,compactLandscape=false){
 const stand=benchStandingPoint(exhibit,kind);
 const position:[number,number,number]=[stand.x+(narrow ? .20 : 0),1.76,stand.z-(narrow ? .29 : .40)];
 const aimX=exhibit[0]-.12,aimY=kind==='analytical'?1.18:1.00;
 const dx=position[0]-aimX,dz=position[2]-stand.z+(narrow?.06:0);
 return {
  position,yaw:Math.atan2(dx,dz)-(narrow?0:compactLandscape?.34:.16),
  pitch:Math.atan2(aimY-position[1],Math.hypot(dx,dz))-(narrow?.31:compactLandscape?.05:.085),
 };
}
