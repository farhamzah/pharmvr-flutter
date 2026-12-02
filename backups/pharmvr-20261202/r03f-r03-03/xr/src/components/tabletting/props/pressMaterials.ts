import * as THREE from 'three';
import {PHARMA_FINISH} from '../../production-kit/pharmaStainless';

/** Visual finishes only: no alloy/specification or regulated process claim. */
export const PRESS_FINISH = Object.freeze({
  steel: PHARMA_FINISH.PHARMA_STAINLESS_BRUSHED,
  edge: PHARMA_FINISH.PHARMA_STAINLESS_POLISHED,
  painted: Object.freeze({color:'#cdd4d2',metalness:.12,roughness:.58}),
  trim: PHARMA_FINISH.PHARMA_STRUCTURAL_METAL,
  roller: PHARMA_FINISH.PHARMA_CONTACT_SURFACE,
  punch: Object.freeze({color:'#c7cecf',metalness:.86,roughness:.23}),
  lower: Object.freeze({color:'#768b99',metalness:.79,roughness:.34}),
  head: Object.freeze({color:'#52616b',metalness:.68,roughness:.38}),
  dark: Object.freeze({color:'#202d35',metalness:.1,roughness:.76}),
});
export type PressFinish = keyof typeof PRESS_FINISH;
export function createPressMaterials<K extends PressFinish>(finishes: readonly K[]) {
  return Object.fromEntries(finishes.map(key=>[key,new THREE.MeshStandardMaterial(PRESS_FINISH[key])])) as Record<K,THREE.MeshStandardMaterial>;
}
