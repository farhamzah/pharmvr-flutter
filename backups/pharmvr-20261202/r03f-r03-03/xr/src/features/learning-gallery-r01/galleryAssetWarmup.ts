import {useGLTF} from '@react-three/drei';

// Public local exhibit geometry only. This cache is never an access decision.
// The same GLTF loader/cache is used by the rendered exhibits, including hidden lab bays.
export const galleryAssetFiles=[
 'pharma-equipment','hsg','wet-sieve','fbd','dry-sieve','ibc-blender',
 'coating','blister','cartoner','hplc','dissolution','uv-vis',
 'hardness','friability','disintegration',
] as const;
let requested=false;
let queued=false;
export const galleryWarmupQueued=()=>queued;
export function queueGalleryWarmupAfterLobbyFrame(){
 if(queued||requested)return;
 queued=true;scheduleGalleryWarmup();
}
export function warmGalleryAssets(){
 if(requested)return;
 requested=true;
 for(const file of galleryAssetFiles)useGLTF.preload('/assets/learning-gallery-r01/'+file+'.glb',false);
}
export function scheduleGalleryWarmup(){
 let cancelled=false,second=0,idle:number|undefined,timer:number|undefined;
 const first=requestAnimationFrame(()=>{
  second=requestAnimationFrame(()=>{
   if(cancelled)return;
   const run=()=>{if(!cancelled)warmGalleryAssets();};
   if(window.requestIdleCallback)idle=window.requestIdleCallback(run,{timeout:1000});
   else timer=window.setTimeout(run,0);
  });
 });
 return()=>{cancelled=true;cancelAnimationFrame(first);cancelAnimationFrame(second);if(idle!==undefined)window.cancelIdleCallback(idle);if(timer!==undefined)window.clearTimeout(timer);};
}
