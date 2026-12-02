import {useMemo,useEffect} from 'react';
import {useFrame} from '@react-three/fiber';
import {Text} from '@react-three/drei';
import {advanceProcessTrain} from './processTrainModel';
import {useHeroAsset} from '../hero/HeroAsset';
import {createHeroProcessTrain} from '../hero/heroModels';
import {useTablettingStore} from '../../../stores/useTablettingStore';

/** One controlled frame adapter for all representative samples; never an official fact. */
export function GoldenProcessTrain(){
  const source=useHeroAsset('process-train.glb');const model=useMemo(()=>createHeroProcessTrain(source),[source]);
  const status=useTablettingStore(s=>s.status);
  useEffect(()=>()=>model.dispose(),[model]);
  useEffect(()=>{
    if(!import.meta.env.DEV||location.pathname!=='/qa/live-webgl-tabletting.html')return;
    const target=model.root.getObjectByName('Closed granule transfer');
    const handler=(event:Event)=>{if(target)target.userData.transferActive=(event as CustomEvent).detail===true;};
    window.addEventListener('phvr-qa-transfer',handler);return()=>window.removeEventListener('phvr-qa-transfer',handler);
  },[model]);
  useFrame((_,delta)=>advanceProcessTrain(model,delta,useTablettingStore.getState().status));
  return <group><primitive object={model.root} dispose={null}/>
    <Text position={[1.3,2.12,-.71]} fontSize={.035} color="#304650">TABLET DEDUSTER</Text>
    <Text position={[1.3,.77,-.723]} fontSize={.024} color="#304650">{status==='RUNNING'?'RUNNING':'OFF'}</Text>
    <Text position={[2.38,1.60,-.68]} fontSize={.027} color="#304650">METAL DETECTOR</Text>
    <Text position={[2.38,1.37,-.683]} fontSize={.025} color="#e5ebea">{status==='RUNNING'?'ALIRAN SIMULASI':'OFF'}</Text>
  </group>;
}
