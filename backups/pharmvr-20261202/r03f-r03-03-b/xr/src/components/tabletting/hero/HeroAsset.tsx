import {useMemo,useEffect} from 'react';
import {useGLTF} from '@react-three/drei';
import type {Object3D} from 'three';
import {cloneHeroScene} from './heroModels';
import pressBody from './media/tablet-press-body.glb?url';

export const HERO_BASE='/assets/tabletting-hero/';
/** Decoder and every asset/texture/light-field are local. No default CDN fallback. */
export function heroAssetUrl(file:string){return file==='press-body.glb'?pressBody:HERO_BASE+file;}
export function useHeroAsset(file:string){return useGLTF(heroAssetUrl(file),'/assets/draco/').scene;}
export function HeroPart({file,part}:{file:string;part?:string}){
  const source=useHeroAsset(file);const model=useMemo(()=>{
    if(!part)return cloneHeroScene(source);
    let selected:Object3D|undefined;
    source.traverse(node=>{if(node.userData.semanticName===part)selected=node;});
    if(!selected)throw Error(`Missing hero part: ${part}`);
    // Clone only this semantic island; do not allocate unused HMI sibling materials.
    return cloneHeroScene(selected);
  },[source,part]);useEffect(()=>()=>model.dispose(),[model]);
  return <primitive object={model.root} dispose={null}/>;
}
