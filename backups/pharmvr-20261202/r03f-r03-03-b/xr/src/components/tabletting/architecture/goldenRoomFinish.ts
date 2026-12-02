import * as THREE from 'three';
/** Deterministic, low-contrast visual texture. No scientific/process parameter. */
export function createEpoxyFinish() {
  const size=128, data=new Uint8Array(size*size*4); let seed=731;
  for(let i=0;i<size*size;i++) {
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const speckle=(seed>>>28)-8;
    data[i*4]=173+speckle; data[i*4+1]=186+speckle; data[i*4+2]=188+speckle; data[i*4+3]=255;
  }
  const texture=new THREE.DataTexture(data,size,size); texture.colorSpace=THREE.SRGBColorSpace;
  texture.wrapS=texture.wrapT=THREE.RepeatWrapping; texture.repeat.set(12,8);
  texture.needsUpdate=true; return texture;
}
