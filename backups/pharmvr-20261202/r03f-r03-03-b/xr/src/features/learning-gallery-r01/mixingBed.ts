import {MathUtils,Vector3} from 'three';
import type {MixingKind,MixingParameters,MixingReadings} from './galleryMixing';

export const mixingBedStep=1/45;
const profiles={
 ibc:{spacing:.114,clearance:.059,axis:'z'},
 drum:{spacing:.077,clearance:.041,axis:'y'},
 'v-blender':{spacing:.076,clearance:.040,axis:'x'},
} as const;

type Grain={p:Vector3;before:Vector3;v:Vector3;radius:number;blue:boolean};
const unit=(n:number)=>{const value=Math.sin(n*12.9898+78.233)*43758.5453;return value-Math.floor(value);};

function constrain(p:Vector3,kind:MixingKind,margin:number){
 if(kind==='drum'){
  p.y=MathUtils.clamp(p.y,-.545+margin,.535-margin);
  const radial=Math.hypot(p.x,p.z),edge=.423-margin;
  if(radial>edge){p.x*=edge/radial;p.z*=edge/radial;}
  return;
 }
 if(kind==='ibc'){
  p.y=MathUtils.clamp(p.y,-1.10+margin,.60-margin);
  const edge=p.y<-.59?MathUtils.lerp(.16,.79,(p.y+1.10)/.51)-margin:.79-margin;
  p.x=MathUtils.clamp(p.x,-edge,edge);
  p.z=MathUtils.clamp(p.z,-edge,edge);
  return;
 }
 // Join the two tilted chambers. Treat their end caps as flat, like the visible vessel.
 const halfSpan=.543,dx=.5,dy=.866,armX=.395,armY=.095;
 const localX=Math.abs(p.x)-armX,localY=p.y-armY;
 const along=MathUtils.clamp(localX*dx+localY*dy,-halfSpan,halfSpan-margin);
 const across=localX*dy-localY*dx;
 const radial=Math.hypot(across,p.z),edge=.326-margin;
 const scale=radial>edge?edge/radial:1;
 const x=(armX+along*dx+across*dy*scale)*Math.sign(p.x||1),y=armY+along*dy-across*dx*scale,z=p.z*scale;
 const junctionY=p.y+.40,junctionDistance=Math.hypot(p.x,junctionY,p.z),junctionRadius=.335-margin;
 if(junctionDistance<=junctionRadius)return;
 const junctionScale=junctionRadius/junctionDistance;
 const jx=p.x*junctionScale,jy=junctionY*junctionScale-.40,jz=p.z*junctionScale;
 if((p.x-x)**2+(p.y-y)**2+(p.z-z)**2<(p.x-jx)**2+(p.y-jy)**2+(p.z-jz)**2){
  p.set(x,y,z);
 }else p.set(jx,jy,jz);
}

/** Seed from a regular sampling of the vessel's usable volume, then fill from the bottom. */
function loadGrains(kind:MixingKind,{fill,material}:Pick<MixingParameters,'fill'|'material'>){
 const {spacing,clearance,axis}=profiles[kind],cells:Vector3[]=[];
 const point=new Vector3(),limit=Math.ceil(1.1/spacing);
 for(let iy=-limit;iy<=limit;iy++){
  for(let ix=-limit;ix<=limit;ix++){
   for(let iz=-limit;iz<=limit;iz++){
    const x=(ix+.25*(iy&1))*spacing,y=iy*spacing,z=(iz+.28*(ix&1))*spacing;
    point.set(x,y,z);
    constrain(point,kind,clearance);
    if(((point.x-x)**2+(point.y-y)**2+(point.z-z)**2)<1e-9)cells.push(point.clone());
   }
  }
 }
 const batch=cells.slice(0,Math.round(cells.length*fill/100));
 batch.forEach((p,i)=>{
  p.x+=(unit(i+77)-.5)*spacing*.24;
  p.y+=(unit(i+212)-.5)*spacing*.24;
  p.z+=(unit(i+390)-.5)*spacing*.24;
 });
 batch.sort((a,b)=>a[axis]-b[axis]);
 return batch.map((p,i):Grain=>{
  const blue=i<batch.length/2;
  const radius=clearance*(.82+.17*unit(i+12))*(material==='sizes'?(blue?.59:1.16):1);
  constrain(p,kind,radius);
  return {p,before:p.clone(),v:new Vector3(),radius,blue};
 });
}

const gridKey=(x:number,y:number,z:number)=>x*4096+y*64+z;

export function createMixingBed(kind:MixingKind,settings:Pick<MixingParameters,'fill'|'material'>){
 const grains=loadGrains(kind,settings);
 const {axis,clearance}=profiles[kind];
 const contactCell=clearance*2.35;
 const heads=new Map<number,number>(),next=new Int32Array(grains.length),delta=new Vector3();
 let phase=0;

 const sample=():MixingReadings['blue']=>{
  const ranked=grains.slice().sort((a,b)=>a.p[axis]-b.p[axis]);
  const a=Math.floor(ranked.length/3),b=Math.floor(2*ranked.length/3);
  const percent=(from:number,to:number)=>{
   let blue=0;
   for(let i=from;i<to;i++)if(ranked[i].blue)blue++;
   return Math.round(100*blue/(to-from));
  };
  return [percent(0,a),percent(a,b),percent(b,ranked.length)];
 };
 const initialBlue=sample();

 function step(angle:number){
  const dt=mixingBedStep;
  const intoJunction=Math.cos(angle),gy=-6.4*intoJunction,gz=6.4*Math.sin(angle);
  phase+=dt;
  const turbulenceTick=Math.floor(phase*5);
  heads.clear();
  for(let i=0;i<grains.length;i++){
   const {p,before,v,radius}=grains[i];
   before.copy(p);
   const flow=Math.min(1,Math.hypot(v.y,v.z)*1.2);
   // Lateral exchange in the moving layer approximates grain diffusion in an avalanche.
   const lateral=Math.sin(i*2.371+phase*8)+.55*Math.sin(p.z*6-phase*5+i*.71);
   v.x+=lateral*flow*dt*2.9;
   if(kind==='v-blender'&&intoJunction>.13&&p.y<-.08){
    // Both arms converge into one pocket. In the falling layer, contacts deflect
    // grains across the junction and into either arm on the next tumble.
    const discharge=intoJunction*flow,deflection=unit(i*93+turbulenceTick*217)-.5;
    v.x+=(deflection*54-p.x*3)*discharge*dt;
   }
   v.y+=gy*dt;
   v.z+=gz*dt;
   v.multiplyScalar(.948);
   p.addScaledVector(v,dt);
   constrain(p,kind,radius);
   const key=gridKey(Math.floor(p.x/contactCell),Math.floor(p.y/contactCell),Math.floor(p.z/contactCell));
   next[i]=heads.get(key)??-1;
   heads.set(key,i);
  }
  for(let i=0;i<grains.length;i++){
   const grain=grains[i],p=grain.p;
   const ix=Math.floor(p.x/contactCell),iy=Math.floor(p.y/contactCell),iz=Math.floor(p.z/contactCell);
   for(let x=ix-1;x<=ix+1;x++){
    for(let y=iy-1;y<=iy+1;y++){
     for(let z=iz-1;z<=iz+1;z++){
      for(let j=heads.get(gridKey(x,y,z))??-1;j>i;j=next[j]){
       const other=grains[j],minimum=grain.radius+other.radius;
       const d2=delta.copy(p).sub(other.p).lengthSq();
       if(d2>=minimum*minimum||d2<1e-10)continue;
       const distance=Math.sqrt(d2),push=(minimum-distance)*.47/distance;
       p.addScaledVector(delta,push);
       other.p.addScaledVector(delta,-push);
      }
     }
    }
   }
  }
  for(const {p,before,v,radius} of grains){
   constrain(p,kind,radius);
   v.copy(p).sub(before).multiplyScalar(1/dt).clampLength(0,2.35);
  }
 }

 return {grains,step,read:(turns:number,targetTurns:number):MixingReadings=>({kind,turns,targetTurns,initialBlue,blue:sample()})};
}
