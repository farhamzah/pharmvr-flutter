import {useEffect} from 'react';
import {useTexture} from '@react-three/drei';
import * as THREE from 'three';
import type {Vec3} from './WorldUI.js';

/** The existing PharmVR PNG is used unchanged; this is not a drawn substitute. */
export function PharmVRLogo({at=[0,0,0],size=.4,assetsBase=''}:{at?:Vec3;size?:number;assetsBase?:string}){
  const texture=useTexture(assetsBase+'/assets/logo.png');
  useEffect(()=>{texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;texture.needsUpdate=true;},[texture]);
  return <mesh position={at} name="PPIC-Existing-PharmVR-Logo">
    <planeGeometry args={[size,size]}/><meshBasicMaterial map={texture} transparent alphaTest={.01} toneMapped={false} side={THREE.DoubleSide}/>
  </mesh>;
}
