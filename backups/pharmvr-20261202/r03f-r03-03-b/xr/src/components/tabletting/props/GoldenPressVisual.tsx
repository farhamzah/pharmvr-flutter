import {useEffect,useMemo,useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import * as THREE from 'three';
import {useHeroAsset} from '../hero/HeroAsset';
import {cloneHeroScene} from '../hero/heroModels';
import {useTablettingStore} from '../../../stores/useTablettingStore';
import {mountGuardHinges,advanceGuardAngle,GUARD_OPEN_ANGLE} from '../hero/guardDoorModel';
import {createHeroTurret,advanceHeroTurret} from '../hero/heroModels';
import {PRESS_VISUAL} from './goldenTurret';
import {turretVisualRadiansPerSecond} from './pressMotion';
import {isPresentationPaused} from '../../../features/player-resume-r01/presentationPause';
export {PRESS_FINISH} from './pressMaterials';

/** Manufactured GLB geometry; machine/procedure/evidence remain in their existing runtime. */
export function GoldenPressBody({preview}:{preview?:{guardClosed:boolean;detail?:boolean;active:boolean;turretSpeed:number}}={}){
  const source=useHeroAsset('press-body.glb');
  const model=useMemo(()=>{
    const clone=cloneHeroScene(source);
    const rolls:{node:THREE.Object3D;ratio:number}[]=[];
    clone.root.traverse(node=>{
      const {compressionRollRadius:radius,compressionRollDirection:direction}=node.userData;
      if(typeof radius==='number'&&radius>0&&(direction===1||direction===-1)){
        rolls.push({node,ratio:direction*PRESS_VISUAL.punchRadius/radius});
      }
    });
    return {...clone,rolls,hinges:mountGuardHinges(clone.root)};
  },[source]);
  const angle=useRef(0);
  useEffect(()=>()=>model.dispose(),[model]);
  useEffect(()=>{
    if(!preview)return;
    model.root.traverse(o=>{
      const tag=String(o.userData.semanticName??o.name);
      if(tag==='Front safety door'||tag==='Rear safety enclosure')o.visible=!preview.detail;
    });
  },[model,preview?.detail]);
  useFrame((_,delta)=>{
    if(preview&&!preview.active)return;
    const state=preview?null:useTablettingStore.getState();
    const rpm=preview?preview.turretSpeed:state?.status==='RUNNING'?state.params.turretSpeed:0;
    if(rpm>0&&!isPresentationPaused()){
      const step=turretVisualRadiansPerSecond(rpm)*Math.min(delta,.1);
      for(const {node,ratio} of model.rolls)node.rotation.x=(node.rotation.x+step*ratio)%(Math.PI*2);
    }
    const door=preview?(preview.guardClosed?'CLOSING':'OPENING'):state!.guardDoorState;
    angle.current=advanceGuardAngle(angle.current,door,delta);
    model.hinges.forEach(({pivot,side})=>{pivot.rotation.y=side*angle.current;});
    model.root.userData.guardDoorState=door;
    model.root.userData.guardAngle=angle.current;
    if(state?.guardDoorState==='OPENING'&&angle.current===GUARD_OPEN_ANGLE)state.finishGuardTransition('OPENING');
    if(state?.guardDoorState==='CLOSING'&&angle.current===0)state.finishGuardTransition('CLOSING');
  });
  return <primitive object={model.root} dispose={null} onClick={(event:{object:THREE.Object3D;stopPropagation:()=>void})=>{
    if(preview)return;
    for(let node:THREE.Object3D|null=event.object;node;node=node.parent){
      if(node.userData.semanticName==='Front safety door'){
        event.stopPropagation();const state=useTablettingStore.getState();
        if(state?.guardDoorState==='OPEN')state.requestGuardClose();else state.requestGuardOpen();
        return;
      }
    }
  }}/>;
}
export function GoldenTurret({readState,onMount}:{readState:()=>Readonly<{status:string;params:{turretSpeed:number}}>;onMount?:(group:THREE.Group|null)=>void}){
  const source=useHeroAsset('turret.glb');const model=useMemo(()=>createHeroTurret(source),[source]);
  useEffect(()=>{onMount?.(model.root);return ()=>onMount?.(null);},[model,onMount]);
  useEffect(()=>()=>model.dispose(),[model]);
  useFrame((_,delta)=>advanceHeroTurret(model,delta,readState()));
  return <group position={[0,1.74,0]} name="Live turret mount"><primitive object={model.root} dispose={null}/></group>;
}
