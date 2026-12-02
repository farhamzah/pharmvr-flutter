import type {PlayerNavigationPolicy,PlayerNavigationXZ} from '../../components/navigation/PlayerController';
import {ALL_EXHIBITS} from './content';
export type XZ=PlayerNavigationXZ;
export const GALLERY_SPAWN:[number,number,number]=[0,1.65,10.4];
export type SpatialDoor={id:string;x:number;z:number;width:number;label:string;yaw?:number};
export const DOORS:readonly SpatialDoor[]=[
 {id:'lab-entrance',x:11.1,z:9.5,width:3.6,label:'Galeri Alat Laboratorium',yaw:-Math.PI/2},
 {id:'lab-inner',x:13.85,z:9.5,width:3.6,label:'Laboratory & Environment',yaw:-Math.PI/2},
 {id:'formulation-entrance',x:-11.10,z:9.5,width:3.6,label:'Galeri Formulasi',yaw:Math.PI/2},
 {id:'formulation-inner',x:-13.85,z:9.5,width:3.6,label:'Galeri Formulasi',yaw:Math.PI/2},
 {id:'premium',x:0,z:13,width:2.68,label:'Lobby Premium'},
 {id:'gallery-studio',x:0,z:-16,width:3.6,label:'Training Center'},
 {id:'studio',x:0,z:-22,width:3.6,label:'Learning Gallery'},
] as const;
const radius=.26;
const finite=(p:XZ)=>Number.isFinite(p.x)&&Number.isFinite(p.z);
const within=(p:XZ,l:number,r:number,b:number,f:number)=>p.x>=l+radius&&p.x<=r-radius&&p.z>=b+radius&&p.z<=f-radius;
export function freePosition(p:XZ,doors:Readonly<Record<string,number>>):boolean {
 if(!finite(p))return false;
 if(!(within(p,-10.8,10.8,-16,13)||within(p,-2.15,2.15,-22.4,15.5)||within(p,-10.5,10.5,-41,-21.7)||within(p,10.2,14.5,7.35,11.65)||within(p,14,35,-13,14)||within(p,-14.55,-10.12,7.6,11.4)||within(p,-28.05,-13.85,-13.0,12.6)))return false;
 for(const e of ALL_EXHIBITS){
  if(e.id==='tabletting'){if(Math.abs(p.x)<2.9+radius&&Math.abs(p.z+9)<2.25+radius)return false;}
  else if(e.id==='weighing'){
   const front=p.x-e.position[0],side=p.z-e.position[2];
   // Keep the front of the shared bench accessible, with collisions for the table and kiosk.
   if(Math.abs(side)<2.56+radius&&front<.17+radius&&front>-2.31-radius)return false;
   if(Math.abs(side-2.11)<.34+radius&&Math.abs(front-.62)<.29+radius)return false;
  }
  else if((e.id==='particle-counter'||e.id==='premises'||e.id==='pw-generator')){if(Math.abs(p.x-e.position[0])<2.75+radius&&Math.abs(p.z-e.position[2])<2.05+radius)return false;}
  else if(Math.abs(p.x-e.position[0])<2.05+radius&&Math.abs(p.z-e.position[2])<2.75+radius)return false;
 }
 // The shared inner frame is narrower than the original decorative portal.
 if(p.z>12.65&&Math.abs(p.x)>1.34-radius)return false;
 if(Math.abs(p.x)<2.8+radius&&Math.abs(p.z+1.1)<1.75+radius)return false;
 if(Math.abs(p.x)<3.05+radius&&Math.abs(p.z+31.2)<2.4+radius)return false;
 if(p.x>6.1-radius&&p.z<-26&&p.z>-35)return false;
 if(p.x<-6.6+radius&&p.z<-27&&p.z>-36)return false;
 for(const d of DOORS){const yaw=d.yaw??0,dx=p.x-d.x,dz=p.z-d.z,u=dx*Math.cos(yaw)-dz*Math.sin(yaw),v=dx*Math.sin(yaw)+dz*Math.cos(yaw);if(Math.abs(v)<radius+.11&&Math.abs(u)<=d.width/2+radius&&Math.abs(u)>Math.max(0,doors[d.id]??0)*d.width/2-radius)return false;}
 return true;
}
export function constrainLearningMove(from:XZ,to:XZ,doors:Readonly<Record<string,number>>):XZ{
 if(!finite(from)||!finite(to))return from;
 const count=Math.max(1,Math.ceil(Math.hypot(to.x-from.x,to.z-from.z)/.08));
 if(count>800)return from;
 let p={...from};
 for(let i=1;i<=count;i++){
  const x=p.x+(to.x-from.x)/count,z=p.z+(to.z-from.z)/count;
  if(freePosition({x,z:p.z},doors))p.x=x;
  if(freePosition({x:p.x,z},doors))p.z=z;
 }
 return p;
}
export function learningPolicy(doors:()=>Readonly<Record<string,number>>):PlayerNavigationPolicy{
 return {constrainMove:(from,to)=>{const d=Math.hypot(to.x-from.x,to.z-from.z),ratio=d>0?Math.min(1,.18/d):1;return constrainLearningMove(from,{x:from.x+(to.x-from.x)*ratio,z:from.z+(to.z-from.z)*ratio},doors());},canRelocate:(from,to)=>{
  const samples=Math.max(1,Math.ceil(Math.hypot(to.x-from.x,to.z-from.z)/.08));if(samples>88)return false;
  for(let i=1;i<=samples;i++)if(!freePosition({x:from.x+(to.x-from.x)*i/samples,z:from.z+(to.z-from.z)*i/samples},doors()))return false;
  const end=constrainLearningMove(from,to,doors());
  return freePosition(to,doors())&&Math.hypot(to.x-from.x,to.z-from.z)<7&&Math.hypot(end.x-to.x,end.z-to.z)<.01;
 }};
}
export function nearestExhibit(p:XZ,look?:XZ){
 let result:typeof ALL_EXHIBITS[number]|null=null,best=4.9;
 for(const e of ALL_EXHIBITS){const d=Math.hypot(e.position[0]-p.x,e.position[2]-p.z);if(d<best){best=d;result=e;}}
 // Prefer the exhibit being viewed when both neighboring bays are within reach.
 if(!look||(result?.id!=='premises'&&result?.id!=='pw-generator'))return result;
 let aimed=result,alignment=.79;
 const length=Math.max(.001,Math.hypot(look.x,look.z));
 for(const e of ALL_EXHIBITS){
  if(e.id!=='premises'&&e.id!=='pw-generator')continue;
  const dx=e.position[0]-p.x,dz=e.position[2]-p.z,d=Math.hypot(dx,dz);
  if(d<=0||d>=4.9)continue;
  const dot=(dx*look.x+dz*look.z)/(d*length);
  if(dot>alignment){aimed=e;alignment=dot;}
 }
 return aimed;
}
export function doorDemand(p:XZ,z:number,width:number,wasOpen:boolean){
 return Math.abs(p.x)<width/2+.5&&Math.abs(p.z-z)<(wasOpen?2.5:2.1);
}

export type LearningPresentation={entry:number;position:[number,number,number];yaw:number};
export function learningEntryPose(view:'gallery'|'training'|'lab',entry:number,saved?:LearningPresentation):LearningPresentation{
 if(saved?.entry===entry&&saved.position.every(Number.isFinite)&&Number.isFinite(saved.yaw))return saved;
 return {entry,position:view==='training'?[0,1.65,-24.2]:view==='lab'?[24.3,1.65,10.5]:[...GALLERY_SPAWN],yaw:0};
}

// Preview enters the actual existing bay, using a collision-safe point in front of the exhibits.
export function galleryLabPreviewPose(room:string):{position:[number,number,number];yaw:number;pitch:number}|undefined {
 if(room==='premises')return {position:[24.3,1.65,-.36],yaw:0,pitch:-.12};
 if(room==='pw-generator')return {position:[24.3,1.65,-7.1],yaw:0,pitch:0};
}
