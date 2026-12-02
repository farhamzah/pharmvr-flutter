import React,{useMemo,useEffect} from 'react';
import {RoundedBox} from '@react-three/drei';
import * as THREE from 'three';
import UnifiedInteractable from '../navigation/UnifiedInteractable';
import {CanvasSign,Blocks} from './AtriumPrimitives';
import {LOBBY_CANONICAL_SCENES,factoryNode} from './lobbyCatalog';
import {LobbyStatus} from './lobbyAccess';
export type LobbyFactoryMapProps={selected?:string;sceneStatuses:Record<string,LobbyStatus>;onSelectScene:(id:string)=>void};
/** One local atlas replaces thirteen oversized individual number textures. */
function useNumberAtlas(){
 const asset=useMemo(()=>{const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=256;const ctx=canvas.getContext('2d')!;ctx.fillStyle='#1e4c4f';ctx.fillRect(0,0,1024,256);ctx.fillStyle='#f5f0e4';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='600 58px Arial';
 const geometries=LOBBY_CANONICAL_SCENES.map((_,i)=>{const col=i%8,row=Math.floor(i/8);ctx.fillText(String(i+1).padStart(2,'0'),col*128+64,row*128+64);const g=new THREE.PlaneGeometry(.19,.16),uv=g.attributes.uv;for(let j=0;j<uv.count;j++)uv.setXY(j,(col+uv.getX(j))/8,(1-row+uv.getY(j))/2);return g;});
 const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=2;const material=new THREE.MeshBasicMaterial({map:texture,toneMapped:false});return{texture,material,geometries};},[]);
 useEffect(()=>()=>{asset.texture.dispose();asset.material.dispose();asset.geometries.forEach(g=>g.dispose());},[asset]);return asset;
}
/** An original schematic architectural model. Geometry communicates locations, never permissions. */
export function LobbyFactoryMap({selected,sceneStatuses,onSelectScene}:LobbyFactoryMapProps){
 const numbers=useNumberAtlas();
 const materials=useMemo(()=>({room:new THREE.MeshStandardMaterial({color:'#c2d6ce',roughness:.65}),roof:new THREE.MeshStandardMaterial({color:'#3d7776',roughness:.48}),equipment:new THREE.MeshStandardMaterial({color:'#d9c7a7',metalness:.22,roughness:.45}),selected:new THREE.MeshStandardMaterial({color:'#b98947',roughness:.48})}),[]);
 useEffect(()=>()=>Object.values(materials).forEach(m=>m.dispose()),[materials]);
 return <group name="CanonicalFactoryModel">
  <RoundedBox name="FactoryTabletop" args={[5.65,.10,3.05]} position={[0,.97,-.45]} radius={.012} smoothness={3} bevelSegments={2} castShadow receiveShadow><meshStandardMaterial color="#c8cabb" roughness={.66}/></RoundedBox>
  <RoundedBox args={[4.9,.88,2.45]} position={[0,.48,-.45]} radius={.17} smoothness={3} castShadow><meshStandardMaterial color="#204b4e" roughness={.66}/></RoundedBox>
  <CanvasSign text="Peta 13 ruang" sub="Maket skematis • bukan denah fasilitas tervalidasi" width={3.4} height={.45} position={[0,.56,.784]} bg="#204b4e"/>
  <Blocks color="#a1b2a8" items={[{p:[0,1.027,-.54],s:[4.9,.02,.23]},{p:[2.5,1.027,-.48],s:[.16,.02,1.2]}]}/>
  {LOBBY_CANONICAL_SCENES.map((r,i)=>{const [x,y,z]=factoryNode(i);const chosen=selected===r.sceneId;const storage=r.sceneId==='warehouse'||r.sceneId==='raw_material_warehouse';return <group key={r.sceneId} position={[x,y,z]}>
   <UnifiedInteractable id={'factory-map-'+r.sceneId} label={r.title} onSelect={()=>onSelectScene(r.sceneId)} dwellMs={2200}>
    {({hovered})=><group>
     <mesh name={'factory-footprint-'+r.sceneId} userData={{selected:chosen,sceneId:r.sceneId}} position={[0,-.065,0]} material={chosen?materials.selected:hovered?materials.roof:materials.room} receiveShadow><boxGeometry args={[.65,.07,.77]}/></mesh>
     <mesh position={[0,.085,-.34]} material={materials.room} castShadow><boxGeometry args={[.65,.25,.055]}/></mesh>
     <mesh position={[-.29,.085,0]} material={materials.room} castShadow><boxGeometry args={[.055,.25,.67]}/></mesh>
     <mesh position={[.29,.085,-.2]} material={materials.roof} castShadow><boxGeometry args={[.045,.25,.27]}/></mesh>
     {storage?<group>
       {[-.14,.13].map(x=><group key={x}><mesh position={[x,.13,-.06]} material={materials.roof}><boxGeometry args={[.2,.025,.44]}/></mesh>{[-.16,.07].map(z=><mesh key={z} position={[x,.07,z]} material={materials.equipment} castShadow><boxGeometry args={[.14,.12,.15]}/></mesh>)}<mesh position={[x,.25,-.06]} material={materials.roof}><boxGeometry args={[.2,.025,.44]}/></mesh></group>)}
      </group>:i===9?<mesh rotation={[0,0,Math.PI/2]} position={[0,.11,-.06]} material={materials.equipment} castShadow><cylinderGeometry args={[.17,.17,.28,14]}/></mesh>:i>=10?<group><mesh position={[0,.045,-.02]} material={materials.roof}><boxGeometry args={[.45,.1,.23]}/></mesh>{[-.14,0,.14].map(x=><mesh key={x} position={[x,.13,-.02]} material={materials.equipment}><boxGeometry args={[.09,.07,.14]}/></mesh>)}</group>:i>5?<group><mesh position={[0,.12,-.06]} material={materials.equipment} castShadow><cylinderGeometry args={[.14,.18,.28,14]}/></mesh><mesh position={[0,.29,-.06]} material={materials.roof}><cylinderGeometry args={[.03,.14,.08,14]}/></mesh></group>:<group><mesh position={[-.14,.045,-.04]} material={materials.equipment}><boxGeometry args={[.13,.12,.43]}/></mesh><mesh position={[.14,.01,-.16]} material={materials.roof}><boxGeometry args={[.16,.09,.16]}/></mesh></group>}
     <mesh geometry={numbers.geometries[i]} material={numbers.material} position={[0,.035,.34]} rotation={[-Math.PI/3,0,0]} dispose={null}/>

    </group>}
   </UnifiedInteractable>
  </group>;})}
  <CanvasSign text="01–07 →   /   ← 08–13 • direktori berurutan" width={3.8} height={.2} position={[0,1.035,.68]} rotation={[-Math.PI/2,0,0]} bg="#e4e2d6" fg="#46635f"/>
 </group>;
}
