import {useEffect,useMemo} from 'react';
import * as THREE from 'three';
import {useHeroAsset} from '../components/tabletting/hero/HeroAsset';
import {TABLETTING_COMPONENTS,semanticPart} from './tablettingComponents';
export function TablettingComponentSources({onReady}:{onReady:(sources:ReadonlyMap<string,THREE.Object3D>|null)=>void}){
 const press=useHeroAsset('press-body.glb'),turret=useHeroAsset('turret.glb'),train=useHeroAsset('process-train.glb'),hmi=useHeroAsset('operator-hmi.glb');
 const sources=useMemo(()=>{
  const files:Record<string,THREE.Object3D>={'press-body.glb':press,'turret.glb':turret,'process-train.glb':train,'operator-hmi.glb':hmi};
  const map=new Map<string,THREE.Object3D>();
  TABLETTING_COMPONENTS.forEach(s=>{const root=files[s.file];if(!root)return;const part=s.node?semanticPart(root,s.node):root;if(part)map.set(s.id,part);});return map;
 },[press,turret,train,hmi]);
 useEffect(()=>{onReady(sources);return()=>onReady(null);},[sources,onReady]);return null;
}
