import * as THREE from 'three';

/** Visual finish vocabulary, not a certified alloy or surface specification. */
export const PHARMA_FINISH = Object.freeze({
  PHARMA_STAINLESS_SATIN: Object.freeze({color:'#cbd2d4',metalness:.82,roughness:.35}),
  PHARMA_STAINLESS_BRUSHED: Object.freeze({color:'#b6c1c7',metalness:.84,roughness:.38}),
  PHARMA_STAINLESS_POLISHED: Object.freeze({color:'#dce1e2',metalness:.88,roughness:.21}),
  PHARMA_STRUCTURAL_METAL: Object.freeze({color:'#657780',metalness:.68,roughness:.48}),
  PHARMA_CONTACT_SURFACE: Object.freeze({color:'#c4ced1',metalness:.88,roughness:.25}),
});
export type PharmaFinish = keyof typeof PHARMA_FINISH;
/** Caller owns this material's lifecycle; no global singleton or scene-wide mutation. */
export function createPharmaStainless(finish: PharmaFinish) {
  return new THREE.MeshStandardMaterial(PHARMA_FINISH[finish]);
}
