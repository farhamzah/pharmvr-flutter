import {useMemo} from 'react';
import {RoundedBox} from '@react-three/drei';
import {useThree} from '@react-three/fiber';
import {RoomEquipmentPreview} from '../../components/production-kit/roomEquipmentPreview';
import {DissolutionTester} from '../../components/qc/AnalyticalInstruments';
import {HardnessTester,FriabilityTester,DisintegrationTester} from '../../components/qc/PhysicalTesters';
import GalleryEnvironmentMonitor from './GalleryEnvironmentMonitor';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import {SteelTable} from './ExhibitModel';
import type {TabletTestDemo} from '../../components/qc/PhysicalTesterDemo';
import {PHYSICAL_TEST_DEVICES,type GalleryRun,type GalleryMachineControls} from './galleryEquipment';
import GallerySpectrometer from './GallerySpectrometer';
import GalleryHPLC from './GalleryHPLC';

const empty=new Map<object,unknown>();
const physicalTesters={hardness:HardnessTester,friability:FriabilityTester,disintegration:DisintegrationTester};
const physicalMechanisms={
 hardness:'Rahang menekan tablet hingga pecah',
 friability:'Bilah mengangkat dan menjatuhkan tablet',
 disintegration:'Rak tabung bergerak naik-turun dalam medium',
};

function PhysicalTestingBench({state,active,focused,onOperate}:{state:GalleryRun;active:boolean;focused:boolean;onOperate?:GalleryMachineControls}){
 const selected=PHYSICAL_TEST_DEVICES.find(device=>device.id===state.device)??PHYSICAL_TEST_DEVICES[0];
 const devices=focused?[selected]:PHYSICAL_TEST_DEVICES;
 return <group name="LGTC.Room-model.physical-testing">
  <SteelTable/>
  <RoundedBox args={[3.31,.024,1.46]} position={[0,1.114,0]} radius={.012} smoothness={2}>
   <meshStandardMaterial color="#344d59" metalness={.17} roughness={.68}/>
  </RoundedBox>
  <RoundedBox args={[3.31,1.64,.055]} position={[0,1.95,-.745]} radius={.025} smoothness={2}>
   <meshStandardMaterial color="#274858" roughness={.86}/>
  </RoundedBox>
  {devices.map((device,index)=>{
   const id=device.id;
   const Tester=physicalTesters[id];
   const scale=focused?(id==='disintegration'?2.67:3.1):1.52;
   const heightScale=focused&&id==='hardness'?1.9:scale;
   const height=id==='disintegration'?1.136:1.126+.125*heightScale;
   const demo:TabletTestDemo={
    powered:focused&&state.powered,
    sample:focused&&state.sample,
    sampleUsed:focused&&state.sampleUsed===true,
    running:focused&&state.running,
    paused:!active||!focused,
    onCommand:focused&&onOperate?command=>onOperate('physical-testing',command):undefined,
   };
   return <group key={device.id} name={'LGTC.PhysicalTester.'+id} position={[focused?0:(index-1)*1.09,height,id==='disintegration'?-.13:0]} scale={[scale,heightScale,scale]}>
    <Tester position={[0,0,0]} demo={demo}/>
   </group>;
  })}
  <CanvasSign width={3.22} height={.34} text={focused?selected.label:'KEKERASAN  ·  FRIABILITAS  ·  DISINTEGRASI'}
   sub={focused?physicalMechanisms[selected.id]:'Pilih alat untuk melihat cara kerjanya'} position={[0,.81,.86]} bg="#17445c"/>
 </group>;
}

function DissolutionBench({state,active,focused,onOperate}:{state:GalleryRun;active:boolean;focused:boolean;onOperate?:GalleryMachineControls}){
 const aspect=useThree(({size})=>size.width/Math.max(1,size.height));
 const scale=Math.min(focused?2.58:2.22,1.34+aspect*1.12);
 return <group name="LGTC.Room-model.dissolution">
  <SteelTable/>
  <RoundedBox args={[3.24,.024,1.44]} position={[0,1.114,0]} radius={.012} smoothness={2}>
   <meshStandardMaterial color="#425867" roughness={.63}/>
  </RoundedBox>
  <RoundedBox args={[3.23,1.79,.055]} position={[0,2.02,-.744]} radius={.025} smoothness={2}>
   <meshStandardMaterial color="#294c5e" roughness={.83}/>
  </RoundedBox>
  <group name={focused?'LGTC.Dissolution.Focus':'LGTC.Dissolution.Overview'} position={[0,1.14,focused ? .05 : 0]} scale={scale}>
   <DissolutionTester position={[0,0,0]} demo={{
    powered:state.powered,
    sample:state.sample,
    sampleUsed:state.sampleUsed===true,
    running:state.running,
    paused:!active||!focused,
    onCommand:focused&&onOperate?command=>onOperate('dissolution',command):undefined,
   }}/>
  </group>
  <CanvasSign width={3.22} height={.30} text="DISOLUSI METODE DAYUNG" sub="Enam bejana · Simulasi latihan" position={[0,.78,.86]} bg="#17445c"/>
 </group>;
}

export default function LabRoomEquipment({state,active,focused,onOperate}:{state:GalleryRun;active:boolean;focused:boolean;onOperate?:GalleryMachineControls}){
 const visual=useMemo(()=>({...state,running:state.running&&active}),[state,active]);
 if(state.id==='physical-testing')return <RoomEquipmentPreview.Provider value={{visual,stores:empty}}>
  <PhysicalTestingBench state={state} active={active} focused={focused} onOperate={onOperate}/>
 </RoomEquipmentPreview.Provider>;
 if(state.id==='dissolution')return <RoomEquipmentPreview.Provider value={{visual,stores:empty}}>
  <DissolutionBench state={state} active={active} focused={focused} onOperate={onOperate}/>
 </RoomEquipmentPreview.Provider>;
 if(state.id==='uv-vis')return <group name="LGTC.Room-model.uv-vis">
  <SteelTable/>
  <RoundedBox args={[3.24,.024,1.44]} position={[0,1.114,0]} radius={.012} smoothness={2}>
   <meshStandardMaterial color="#425867" roughness={.63}/>
  </RoundedBox>
  {focused&&<RoundedBox args={[3.22,1.61,.055]} position={[0,1.94,-.742]} radius={.025} smoothness={2}>
   <meshStandardMaterial color="#294c5e" roughness={.81}/>
  </RoundedBox>}
  <group name={focused?'LGTC.UVVis.Focus':'LGTC.UVVis.Overview'} position={[0,1.127,focused?0.08:0]} scale={focused?[2.52,1.95,2.43]:[1.52,1.46,1.52]}>
   <GallerySpectrometer state={state} active={active&&focused} onOperate={onOperate}/>
  </group>
  <CanvasSign width={3.22} height={.30} text="SPEKTROFOTOMETER UV–VIS" sub="Blanko · Kuvet sampel · Pembacaan" position={[0,.78,.86]} bg="#17445c"/>
 </group>;
 if(state.id==='environment-monitor')return <GalleryEnvironmentMonitor state={state} active={active} focused={focused} onOperate={onOperate}/>;
 return state.id==='hplc'?<GalleryHPLC state={state} active={active} focused={focused} onOperate={onOperate}/>:null;
}
