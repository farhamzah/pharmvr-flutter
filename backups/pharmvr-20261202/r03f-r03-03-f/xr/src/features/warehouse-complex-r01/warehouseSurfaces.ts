import * as THREE from 'three';

export type WarehouseFinish='epoxy'|'paint'|'plastic'|'kraft'|'wood';
type Maps={map:THREE.DataTexture;roughnessMap:THREE.DataTexture;bumpMap:THREE.DataTexture;bumpScale:number};
const cache=new Map<string,Maps>();

/** Small deterministic surface maps; no remote textures, random scene state or new renderer. */
export function warehouseSurface(finish:WarehouseFinish,repeatX=1,repeatY=1):Maps {
 const key=finish+':'+repeatX+':'+repeatY,found=cache.get(key);if(found)return found;
 const width=128,albedo=new Uint8Array(width*width*4),relief=new Uint8Array(width*width*4),roughness=new Uint8Array(width*width*4);
 let seed=71+finish.length*97;
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 for(let y=0;y<width;y++)for(let x=0;x<width;x++){
  const i=(y*width+x)*4,n=random(),coarse=random();
  let a=246+n*9,b=124+n*9;
  if(finish==='epoxy'){a=237+n*16;b=121+n*14;if(coarse>.997){a-=20;b+=10;}}
  if(finish==='paint'){a=246+n*9;b=123+n*9;}
  if(finish==='plastic'){a=245+n*10;b=126+n*5;}
  if(finish==='kraft'){a=219+n*28+(Math.sin(x*.8+y*.11)*3);b=115+n*24;}
  if(finish==='wood'){a=218+Math.sin(y*.30+Math.sin(x*.018)*2)*13+n*15;b=120+Math.sin(y*.3)*11+n*8;}
  const r=(finish==='epoxy'?143:finish==='kraft'?234:finish==='plastic'?194:229)+n*12;
  for(let c=0;c<3;c++){albedo[i+c]=Math.max(0,Math.min(255,a));relief[i+c]=Math.max(0,Math.min(255,b));roughness[i+c]=r;}
  albedo[i+3]=255;relief[i+3]=255;roughness[i+3]=255;
 }
 const texture=(bytes:Uint8Array<ArrayBuffer>,color:boolean)=>{
  const t=new THREE.DataTexture(bytes,width,width,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(repeatX,repeatY);
  t.colorSpace=color?THREE.SRGBColorSpace:THREE.NoColorSpace;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=2;t.needsUpdate=true;return t;
 };
 const map=texture(albedo,true),detail=texture(relief,false);
 const maps={map,roughnessMap:texture(roughness,false),bumpMap:detail,bumpScale:finish==='epoxy'?.006:finish==='wood'?.008:.003};
 cache.set(key,maps);return maps;
}
