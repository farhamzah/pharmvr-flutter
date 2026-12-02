import {usePresentationFrame as useFrame} from '../../features/player-resume-r01/usePresentationFrame';
import {lazy,memo,Suspense,useMemo,useRef} from 'react';
import {RoundedBox} from '@react-three/drei';
import * as THREE from 'three';
import {GoldenPressBody,GoldenTurret} from '../../components/tabletting/props/GoldenPressVisual';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import type {ExhibitId} from './content';
import {galleryRun,type GalleryRun,type GalleryMachineControls} from './galleryEquipment';
import {isPresentationPaused} from '../player-resume-r01/presentationPause';
import LabInstrument from './LabInstrument';
import GalleryParticleCounter from './GalleryParticleCounter';
import {isLabId} from './labContent';
import {TabletPressHotspots} from './TabletPressHotspots';
import {tabletPressDisplay,tabletPressMount,type TabletPressInspection} from './tabletPressParts';
import type {TabletPressPartStageProps} from './TabletPressPartStage';
import {GalleryCartonerDisplay} from './PackingDisplays';
const TabletPressPartStage=lazy(()=>import('./TabletPressPartStage'));
const ProductionRoomEquipment=lazy(()=>import('./ProductionRoomEquipment'));
const LabRoomEquipment=lazy(()=>import('./LabRoomEquipment'));
export function TabletPress({running=false,detail=false,guardClosed=true,active=true}:{running?:boolean;detail?:boolean;guardClosed?:boolean;active?:boolean}){
 const turretSpeed=6;
 return <group name="LGTC.Rotary-Press">
  <GoldenPressBody preview={{guardClosed,detail,active,turretSpeed:running?turretSpeed:0}}/>
  <GoldenTurret readState={()=>({status:running&&active&&!isPresentationPaused()?'RUNNING':'OFF',params:{turretSpeed}})}/>
  {!guardClosed&&<CanvasSign text="PELINDUNG TERBUKA" width={1.1} height={.16} position={[0,1.13,1.02]} bg="#6b4a2a"/>}
 </group>;
}
function vessel(points:[number,number][]){return points.map(([r,y])=>new THREE.Vector2(r,y));}
export function SteelVessel({height=1.8,r=.6}:{height?:number;r?:number}){
 const profile=useMemo(()=>vessel([[0,0],[.1,0],[.11,.18],[r*.9,.48],[r,.55],[r,height-.1],[r*.96,height],[0,height]]),[height,r]);
 return <group><mesh castShadow receiveShadow><latheGeometry args={[profile,48]}/><meshStandardMaterial color="#bdcbd1" metalness={.88} roughness={.26}/></mesh>
 {[.58,height-.12].map(y=><mesh key={y} position={[0,y,0]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[r+.01,.025,8,48]}/><meshStandardMaterial color="#e0e7e8" metalness={.9} roughness={.22}/></mesh>)}</group>;
}
export function ProcessSamples({animated=false}:{animated?:boolean}){
 const items=useRef<THREE.Group>(null);
 useFrame(({clock})=>{if(items.current&&animated)items.current.rotation.y=Math.sin(clock.elapsedTime*.23)*.07;});
 return <group ref={items}>
 {[-1.5,0,1.5].map((x,i)=><group key={x} position={[x,0,0]}>
  <mesh position={[0,.36,0]}><cylinderGeometry args={[.45,.45,.64,40,1,true]}/><meshPhysicalMaterial color="#c4eff7" transparent opacity={.18} depthWrite={false} roughness={.08} side={THREE.DoubleSide}/></mesh>
  <mesh position={[0,.12,0]}><cylinderGeometry args={[.42,.42,.16,40]}/><meshStandardMaterial color="#d8d0b6" roughness={.8}/></mesh>
  {Array.from({length:i===2?9:24},(_,k)=><mesh key={k} position={[Math.sin(k*2.4)*.3,.24+Math.floor(k/8)*.065,Math.cos(k*2.4)*.3]} rotation={i===2?[.1,0,.15]:[0,0,0]}>
   {i===2?<cylinderGeometry args={[.085,.085,.035,20]}/>:<sphereGeometry args={[i===0?.019:.041,8,6]}/>}
   <meshStandardMaterial color={i===0?'#f4eee0':i===1?'#decca8':'#f7f5ed'} roughness={.5}/>
  </mesh>)}
  <CanvasSign text={['SERBUK','GRANUL','TABLET'][i]} width={1.08} height={.18} position={[0,-.03,.5]} bg="#15445e"/>
 </group>)}
 </group>;
}
export const Machine=memo(function Machine({id,run,active=true,detail=false,onOperate,pressInspection,onPressPart,pressView}:{
 id:ExhibitId;run?:GalleryRun;active?:boolean;detail?:boolean;onOperate?:GalleryMachineControls;
 pressInspection?:TabletPressInspection;pressView?:TabletPressPartStageProps['view'];onPressPart?:(part:TabletPressInspection)=>void;
}){
 const initial=useMemo(()=>galleryRun(id),[id]);
 const current=run?.id===id?run:initial;
 if(id==='tabletting'&&pressInspection&&pressInspection!=='overview'&&pressView&&!current.running){
  return <group scale={tabletPressMount.machineScale} name="LGTC.Room-model.tabletting">
   <Suspense fallback={<CanvasSign text="Memuat bagian mesin" width={1.6} height={.28} position={tabletPressDisplay.center} bg="#14475b"/>}>
    <TabletPressPartStage key={pressInspection} partId={pressInspection} view={pressView} active={active}/>
   </Suspense>
  </group>;
 }
 if(id==='tabletting')return <group scale={tabletPressMount.machineScale} name="LGTC.Room-model.tabletting">
  <TabletPress running={current.running} detail={detail} guardClosed={run?.guardClosed??true} active={active}/>
  {active&&onPressPart&&!current.running&&<TabletPressHotspots inspection={pressInspection} onSelect={onPressPart}/>}
 </group>;
 if(id==='cartoning'&&run?.id!==id)return <GalleryCartonerDisplay active={active} open={()=>onOperate?.(id,'packing-open-cartoner')}/>;
 if(id==='particle-counter')return <GalleryParticleCounter state={current} active={active} focused={run?.id===id} detail={detail} onOperate={onOperate}/>;
 if(id==='premises'||id==='pw-generator')return <LabInstrument state={current} active={active} focused={run?.id===id} detail={detail} onOperate={onOperate}/>;
 if(isLabId(id))return <LabRoomEquipment state={current} active={active} focused={run?.id===id} onOperate={onOperate}/>;
 return <ProductionRoomEquipment state={current} active={active} onOperate={onOperate}/>;
});
