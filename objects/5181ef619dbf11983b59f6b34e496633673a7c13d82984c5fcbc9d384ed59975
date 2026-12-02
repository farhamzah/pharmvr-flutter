import type {Vector3,Vector3Tuple} from 'three';
import type {BalanceSide} from '../../components/weighing/balancePractice';

export const vesselRest:Vector3Tuple=[-.415,.901,.18];
export const panRest:Vector3Tuple=[0,1.026,.12];
export const spatulaRest:Vector3Tuple=[.422,.903,.213];
export const spatulaTip:Vector3Tuple=[.083,0,0];
export const spatulaHandle:Vector3Tuple=[-.058,0,0];
export const jarPowder:Vector3Tuple=[.435,1.005,.047];

/** Check the whole segment so a jump in tracking cannot go through the front or the roof. */
export function passesBalanceShield(from:Vector3,to:Vector3,side:BalanceSide,doorOpen:boolean){
 const x=.224,yMin=.997,yMax=1.335,zMin=-.008,zMax=.248;
 const floor=[-x,yMin,zMin],ceiling=[x,yMax,zMax];
 const inside=(p:Vector3)=>p.x>-x&&p.x<x&&p.y>yMin&&p.y<yMax&&p.z>zMin&&p.z<zMax;
 const fromInside=inside(from),toInside=inside(to);
 if(fromInside&&toInside)return true;
 let enter=0,exit=1;
 for(let axis=0;axis<3;axis++){
  const start=from.getComponent(axis),delta=to.getComponent(axis)-start;
  if(Math.abs(delta)<1e-6){
   if(start<=floor[axis]||start>=ceiling[axis])return true;
   continue;
  }
  const a=(floor[axis]-start)/delta,b=(ceiling[axis]-start)/delta;
  enter=Math.max(enter,Math.min(a,b));
  exit=Math.min(exit,Math.max(a,b));
  if(exit<=enter)return true;
 }
 if(!doorOpen||fromInside===toInside)return false;
 const crossing=fromInside?exit:enter;
 const gateX=from.x+(to.x-from.x)*crossing;
 const gateY=from.y+(to.y-from.y)*crossing;
 const gateZ=from.z+(to.z-from.z)*crossing;
 return Math.abs(gateX-(side==='left'?-x:x))<.0001&&gateY>=1.015&&gateY<=1.29&&gateZ>=.064&&gateZ<=.197;
}

export function vesselOnPan(point:Vector3){
 return Math.hypot(point.x-panRest[0],point.z-panRest[2])<.077&&point.y>=1.012&&point.y<=1.128;
}

export function scoopInJar(point:Vector3){
 return Math.hypot(point.x-jarPowder[0],point.z-jarPowder[2])<.049&&point.y>=jarPowder[1]-.007&&point.y<=jarPowder[1]+.038;
}

export function scoopAboveVessel(point:Vector3){
 return Math.hypot(point.x-panRest[0],point.z-panRest[2])<.068&&point.y>=1.061&&point.y<=1.174;
}
