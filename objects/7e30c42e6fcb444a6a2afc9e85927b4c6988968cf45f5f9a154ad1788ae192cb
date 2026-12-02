import type {SmartObjectRegistry} from '../../../smartObjects/SmartObjectRegistry';
import type {ProximityTracker} from '../../../smartObjects/ProximityTracker';
import type {InteractionEngine} from '../../../interaction/InteractionEngine';
import {hotspotObjectId} from './tablettingHotspotDiscovery';
import {useEffect,useRef,useState} from 'react';
import {Billboard} from '@react-three/drei';
import {TablettingScreenOverlay} from './TablettingScreenOverlay';
import {useFrame} from '@react-three/fiber';
import {Interactive,useXR} from '@react-three/xr';
import * as THREE from 'three';
import {tablettingHotspots} from '../../../data/sceneLayouts/tablettingLayout';
import {chooseHotspot,hotspotRadius,hotspotOccluded,hotspotInView} from './hotspotPresentation';
import {useTablettingPresentationStore} from './tablettingPresentationStore';
import './tablettingHotspots.css';
const anatomyIds=['hopper-feed-frame','turret','punch-die-tooling','punch-die-tooling','pre-press-roll','main-press-roll','output-chute',null,null,'output-chute'];
type Hotspot=typeof tablettingHotspots[number];
/** Bounded, depth-tested discovery; opening existing content is generic telemetry only. */
export function TablettingHotspotLayer({onOpen,suspended=false,registry,proximity,engine}:{registry:SmartObjectRegistry;proximity:ProximityTracker;engine:InteractionEngine;onOpen:(id:string)=>void;suspended?:boolean}){
  const [target,setTarget]=useState<Hotspot|null>(null),[selected,setSelected]=useState<Hotspot|null>(null);
  const [hover,setHover]=useState(false);
  const {isPresenting}=useXR();
  const anatomy=useTablettingPresentationStore(s=>s.anatomyIndex);
  const marker=useRef<THREE.Group>(null),next=useRef(0),targetId=useRef<string|null>(null);
  const ray=useRef(new THREE.Raycaster()),origin=useRef(new THREE.Vector3()),point=useRef(new THREE.Vector3());
  useEffect(()=>()=>useTablettingPresentationStore.getState().setAnatomyIndex(null),[]);
  useEffect(()=>{
    useTablettingPresentationStore.getState().setContextInfoOpen(!!selected);
    return ()=>useTablettingPresentationStore.getState().setContextInfoOpen(false);
  },[selected]);
  useEffect(()=>{if(suspended){setSelected(null);setTarget(null);targetId.current=null;}},[suspended]);
  useFrame(({camera,scene,size,clock})=>{
    if(suspended||engine.contexts.current!=='WORLD'){if(targetId.current){targetId.current=null;setTarget(null);}return;}
    camera.getWorldPosition(origin.current);
    if(clock.elapsedTime>=next.current){
      next.current=clock.elapsedTime+.2;
      const candidates=tablettingHotspots.filter(h=>anatomy===null||h.id===`tabletting-${anatomyIds[anatomy]}`)
        .filter(h=>registry.stateOf(hotspotObjectId(h.id))?.available&&(anatomy!==null||proximity.isNearby(hotspotObjectId(h.id))))
        .filter(h=>hotspotInView(point.current.set(...h.position).project(camera)))
        .map(h=>({...h,distance:origin.current.distanceTo(point.current.set(...h.position))}));
      const found=chooseHotspot(candidates,h=>{
        if(anatomy!==null)return true; // Only explicit Anatomy presentation permits x-ray guidance.
        point.current.set(...h.position).sub(origin.current).normalize();
        ray.current.set(origin.current,point.current);ray.current.far=h.distance-.08;
        return !ray.current.intersectObjects(scene.children,true).some(hit=>{
          if(!(hit.object instanceof THREE.Mesh)||!hit.object.visible)return false;
          for(let p:THREE.Object3D|null=hit.object;p;p=p.parent)if(!p.visible||p===marker.current)return false;
          const materials=Array.isArray(hit.object.material)?hit.object.material:[hit.object.material];
          return hotspotOccluded(hit.distance,h.distance,materials.every(m=>m.transparent&&m.opacity<.4));
        });
      },anatomy===null?3.5:12);
      if((found?.id??null)!==targetId.current){targetId.current=found?.id??null;setTarget(found);setHover(false);}
    }
    if(marker.current&&target){
      const radius=hotspotRadius(origin.current.distanceTo(point.current.set(...target.position)),
        camera instanceof THREE.PerspectiveCamera?camera.fov:60,size.height,hover);
      marker.current.scale.setScalar(radius);marker.current.visible=radius>0;
    }
  });
  const open=()=>{if(!target)return;setSelected(target);onOpen(target.id);};
  if(suspended)return null;
  return <>
    {target&&<group position={target.position} name="Tabletting bounded hotspot">
      <Billboard><Interactive onSelect={open}>
        <group ref={marker} onClick={e=>{e.stopPropagation();open();}} onPointerOver={()=>setHover(true)} onPointerOut={()=>setHover(false)}>
          <mesh><circleGeometry args={[1,16]}/><meshBasicMaterial color="#486b77" depthTest={anatomy===null}/></mesh>
          <mesh position={[0,0,.01]}><ringGeometry args={[.76,.91,16]}/><meshBasicMaterial color="#f1f5f9" depthTest={anatomy===null}/></mesh>
        </group>
      </Interactive></Billboard>
    </group>}
    {!isPresenting&&<TablettingScreenOverlay zIndex={14}>
      <div className="phvr-hotspot-layout">
      {target&&!selected&&<button type="button" className="phvr-hotspot-prompt" onClick={open}>Informasi: {target.title}</button>}
      {selected&&<section className="phvr-hotspot-context" aria-label={`Informasi ${selected.title}`}>
        <header><strong>{selected.title}</strong><button type="button" aria-label="Tutup informasi bagian" onClick={()=>setSelected(null)}>Tutup</button></header>
        <p>{selected.subtitle}</p><p>{selected.shortText}</p><p>{selected.cppCue}</p><p>{selected.riskText}</p>
      </section>}
      </div>
    </TablettingScreenOverlay>}
  </>;
}
