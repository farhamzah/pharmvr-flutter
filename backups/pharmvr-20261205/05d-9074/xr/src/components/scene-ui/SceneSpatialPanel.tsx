import {useLayoutEffect,useRef,useState,useSyncExternalStore,type ReactNode} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import {useXR} from '@react-three/xr';
import * as THREE from 'three';
import UnifiedInteractable from '../navigation/UnifiedInteractable';
import {CanvasSign} from '../lobby/AtriumPrimitives';
import {useAppStore} from '../../stores/useAppStore';
import {resetSceneUIDwell,useSceneInputScope} from './sceneInputScope';
import {sceneUIPaging} from './sceneUI';
import {isPresentationPaused,subscribePresentationPause} from '../../features/player-resume-r01/presentationPause';
import {fitSpatialPanel} from './spatialPanelPlacement';

export type SpatialAction={id:string;label:string;run:()=>void;disabled?:boolean};
export type SpatialLauncher={label:string;open:()=>void;disabled?:boolean;controls:SpatialAction[]};
export type SpatialPlacement=(panel:THREE.Group,eye:THREE.Vector3,scene:THREE.Scene,fit:()=>void,initial:boolean)=>void;
/** Adapts existing room callbacks; no account, assessment or navigation authority here. */
export function SceneSpatialPanel({id,title,text='',actions,modal=false,onClose,launcher,showWhilePaused=false,actionTop=-.02,beside=false,holdAnchor=false,placeBeside,fitActionTargets=false,geometryRevision,pageResetKey,children}:{id:string;title:string;text?:string;actions:SpatialAction[];modal?:boolean;onClose?:()=>void;launcher?:SpatialLauncher;showWhilePaused?:boolean;actionTop?:number;beside?:boolean;holdAnchor?:boolean;placeBeside?:SpatialPlacement;fitActionTargets?:boolean;geometryRevision?:string;pageResetKey?:string;children?:ReactNode}){
 const {camera,scene}=useThree(),{isPresenting,player}=useXR(),platform=useAppStore(s=>s.platform);
 const anchor=useRef(new THREE.Vector3()),fitHead=useRef(new THREE.Vector3()),fitClock=useRef(0);
 const lastGeometry=useRef<string>();
 const [page,setPage]=useState(0),group=useRef<THREE.Group>(null),last=useRef(new THREE.Vector3()),rig=useRef(new THREE.Quaternion());
 const paused=useSyncExternalStore(subscribePresentationPause,isPresentationPaused);
 const paging=sceneUIPaging({id,title,body:[text],actions},page);
 const showing=(isPresenting||platform==='cardboard')&&(!paused||showWhilePaused),pages=paging.count,index=paging.index;
 useSceneInputScope(true,id,modal||paused,`${id}:${modal}:${index}:${paused}`,1200);
 const fit=(panel:THREE.Group,eye:THREE.Vector3)=>fitSpatialPanel(panel,eye,scene,
  modal?{left:-.94,right:.94,bottom:-1.04,top:.94}:{left:-.88,right:.88,bottom:-.74,top:-.27},beside?.66:1,fitActionTargets);
 const place=()=>{
  const panel=group.current;if(!panel)return;panel.scale.setScalar(beside ? .66 : 1);
  camera.getWorldPosition(last.current);camera.getWorldQuaternion(panel.quaternion);
  const look=new THREE.Euler().setFromQuaternion(panel.quaternion,'YXZ');
  panel.rotation.set(modal?THREE.MathUtils.clamp(look.x,-.22,.22):0,look.y,0,'YXZ');
  const offset=beside?new THREE.Vector3(.88,-.08,-1.85):new THREE.Vector3(0,modal||launcher?0:-.33,modal?-1.65:launcher?-1.75:-1.9);
  panel.position.copy(last.current).add(offset.applyQuaternion(panel.quaternion));
  anchor.current.copy(panel.position).sub(last.current);fitHead.current.copy(last.current);fitClock.current=0;
  if(launcher||showWhilePaused||beside&&holdAnchor){
   if(placeBeside)placeBeside(panel,last.current,scene,()=>fit(panel,last.current),true);else fit(panel,last.current);
  }
  rig.current.copy(player.quaternion);
 };
 useLayoutEffect(()=>{setPage(0);},[id,modal,pageResetKey]);
 const placementPage=holdAnchor?0:index;
 useLayoutEffect(()=>{place();resetSceneUIDwell();},[id,modal,placementPage,showing,Boolean(launcher),showWhilePaused,beside]);
 useLayoutEffect(()=>{if(holdAnchor)resetSceneUIDwell();},[holdAnchor,index]);
 useLayoutEffect(()=>{
  const panel=group.current;if(!panel)return;panel.updateWorldMatrix(true,true);const point=new THREE.Vector3();
  panel.traverse(object=>{if(object instanceof THREE.Mesh){
    const z=panel.worldToLocal(object.getWorldPosition(point)).z;object.renderOrder=20000+Math.round(z*1000);
    for(const material of Array.isArray(object.material)?object.material:[object.material]){material.depthTest=false;material.depthWrite=false;material.transparent=true;}
  }});
 });
 useFrame((_,dt)=>{
  const panel=group.current;if(!showing||!panel)return;
  if(modal){
   if(placeBeside){
    const eye=camera.getWorldPosition(fitHead.current);
    const changed=geometryRevision!==undefined&&lastGeometry.current!==geometryRevision;
    if(changed||eye.distanceToSquared(last.current)>.0016){
     lastGeometry.current=geometryRevision;
     last.current.copy(eye);
     // The displayed specimen can change size while the operator stays at the same position.
     placeBeside(panel,eye,scene,()=>fit(panel,eye),false);
    }
   }
   return;
  }
  lastGeometry.current=undefined;
  const head=camera.getWorldPosition(new THREE.Vector3());
  if(head.distanceTo(last.current)>.65||rig.current.angleTo(player.quaternion)>.02){place();resetSceneUIDwell();}
  else{panel.position.add(head.clone().sub(last.current));last.current.copy(head);fitClock.current+=dt;
   if(launcher&&fitClock.current>=.2&&head.distanceToSquared(fitHead.current)>.0001){panel.position.copy(head).add(anchor.current);fitSpatialPanel(panel,head,scene,{left:-.88,right:.88,bottom:-.74,top:-.27},1,fitActionTargets);fitHead.current.copy(head);fitClock.current=0;}
  }
 });
 if(!showing)return null;
 const compactActions=Boolean(launcher||showWhilePaused||beside);
 const button=(a:SpatialAction,x:number,y:number,width=1.52,height=modal?.17:.12)=><UnifiedInteractable ui key={a.id} id={`${id}:${a.id}`} label={a.label} disabled={a.disabled} onSelect={a.run}>
  {({hovered,gazeProgress})=><group position={[x,y,.01]} userData={{spatialAction:a.id}}><CanvasSign text={a.label} width={width} height={height} bg={a.disabled?'#526b76':hovered||gazeProgress>0?'#287d87':'#1b4e5b'}/></group>}
 </UnifiedInteractable>;
 return <group ref={group} name="SceneSpatialPanel" userData={{sceneUI:true,room:id,modal,compact:Boolean(launcher&&!modal)}}>
  {launcher&&!modal?<>
   {button({id:'open',label:launcher.label,disabled:launcher.disabled,run:launcher.open},-.68,-.52,.36,.16)}
   {launcher.controls.slice(0,2).map((a,i)=>button(a,.68,i===0?-.38:-.64,.36,.16))}
  </>:<>
  {modal&&<UnifiedInteractable ui id={id+':backdrop'} label="Panel" disabled onSelect={()=>{}}><mesh position={[0,-.12,-.025]}><planeGeometry args={[1.84,1.74]}/><meshBasicMaterial color="#f4f8ef"/></mesh></UnifiedInteractable>}
  <CanvasSign text={title} width={modal?1.65:1.38} height={modal?.20:.13} position={[0,modal?.59:.19,0]} bg="#164b58"/>
  {text&&<CanvasSign text={paging.text} wrap width={modal?1.62:1.36} height={modal?.32:.15} position={[0,modal?.30:0,0]} bg={modal?'#f4f8ef':'#164b58'} fg={modal?'#234d56':'#f7fcf8'}/>}
  {/* Offset compact action centres from the gaze that opened the panel. */}
  {actions.slice(index*4,index*4+4).map((a,i)=>button(a,modal?compactActions?(i%2===0?-.43:.43):0:(i%2===0?-.35:.35),modal?compactActions?actionTop-Math.floor(i/2)*.25:actionTop-i*.18:-.19-Math.floor(i/2)*.15,modal?compactActions?.76:1.52:.66))}
  {modal&&children}
  {pages>1&&<>{button({id:'prev',label:'Sebelumnya',disabled:index===0,run:()=>setPage(n=>n-1)},-.43,modal?-.75:-.54,.76)}{button({id:'next',label:`Berikutnya ${index+1}/${pages}`,disabled:index===pages-1,run:()=>setPage(n=>n+1)},.43,modal?-.75:-.54,.76)}</>}
  {onClose&&button({id:'close',label:launcher?'Tutup':'Tutup dan lanjutkan',run:onClose},launcher?.43:0,-.93,launcher?.76:1.52)}
  {launcher?.controls.slice(0,2).map((a,i)=>button(a,i===0?-.43:.43,.85,.76,.14))}
  </>}
 </group>;
}
