import React,{useCallback,useEffect,useMemo,useRef,useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {useXR} from '@react-three/xr';
import {onSceneStarted} from '../learning/scene-flow/sceneFlowService';
import {SCENE_ROUTES} from '../data/sceneRoutes';
import {resolveSceneSlug} from '../data/sceneSlug';
import {useSceneStore} from '../stores/useSceneStore';
import {apiClient,VrReadinessService} from '../services/api/apiClient';
import {isLiveWebglQa} from '../qa/liveWebglQaMode';
import {ExperienceAtrium} from '../components/lobby/ExperienceAtrium';
import {LobbyFactoryMap} from '../components/lobby/LobbyFactoryMap';
import {ViraAtriumStation} from '../components/lobby/ViraAtriumStation';
import {LobbyOrientation,LobbyTab} from '../components/lobby/LobbyOrientation';
import {lobbyAccessDecision,lobbySceneStatus,LobbyReadiness} from '../components/lobby/lobbyAccess';
import {LobbyCpobOverviewPanel} from '../components/lobby/LobbyCpobOverviewPanel';
import {LobbyPedagogicalPanel} from '../components/lobby/LobbyPedagogicalPanel';
import {createLobbyReadinessRequests,resolveLobbyEntry} from '../components/lobby/lobbyReadinessRequests';
import {CanvasSign} from '../components/lobby/AtriumPrimitives';
import UnifiedInteractable from '../components/navigation/UnifiedInteractable';
import {useAppStore} from '../stores/useAppStore';

export const LOBBY_ANCHORS=[
 {id:'entry',label:'Masuk',p:[0,0,6.2],facing:0},
 {id:'map',label:'Maket',p:[0,0,2.8],facing:0},
 {id:'reception',label:'Resepsi',p:[-3.8,0,-4.8],facing:-.65},
 {id:'vira',label:'VIRA',p:[4.5,0,-.8],facing:0},
 {id:'resources',label:'Sumber belajar',p:[6.7,0,.2],facing:-Math.PI/2},
] as const;
export default function LobbyScene(){
 const navigate=useNavigate();
 const scenes=useSceneStore(s=>s.backendScenes),source=useSceneStore(s=>s.sceneRegistrySource);
 const [tab,setTab]=useState<LobbyTab>('welcome'),[selected,setSelected]=useState('hygiene');
 const [message,setMessage]=useState(''),[busy,setBusy]=useState(false);
 const [resource,setResource]=useState<'cpob'|'framework'|null>(null);
 const [readiness,setReadiness]=useState<Record<string,LobbyReadiness>>({});
 const selectedRef=useRef(selected);selectedRef.current=selected;
 const requests=useMemo(()=>createLobbyReadinessRequests(()=>{
   const state=useSceneStore.getState();
   return {identity:apiClient.getToken(),registry:state.backendScenes,source:state.sceneRegistrySource,selected:selectedRef.current};
 }),[]);
 const guard=useRef(false);
 const invalidate=useCallback(()=>{requests.invalidate();guard.current=false;setBusy(false);setReadiness({});setMessage('');},[requests]);
 useEffect(()=>{onSceneStarted('lobby');if(!isLiveWebglQa())void useSceneStore.getState().ensureSceneRegistryLoaded();return()=>requests.invalidate();},[requests]);
 useEffect(invalidate,[scenes,source,invalidate]);
 useEffect(()=>{
   // Observe identity changes without mutating credentials, subscribing to private stores, or sending requests.
   let identity=apiClient.getToken();
   const timer=window.setInterval(()=>{const next=apiClient.getToken();if(next!==identity){identity=next;invalidate();}},500);
   window.addEventListener('focus',invalidate);window.addEventListener('storage',invalidate);
   return()=>{clearInterval(timer);window.removeEventListener('focus',invalidate);window.removeEventListener('storage',invalidate);};
 },[invalidate]);
 const statuses=useMemo(()=>Object.fromEntries(Object.values(SCENE_ROUTES).map(r=>[r.sceneId,lobbySceneStatus(source,scenes.find(s=>(s.canonical_slug||s.slug)===r.sceneId),readiness[r.sceneId])])),[scenes,source,readiness]);
 const select=useCallback((id:string)=>{selectedRef.current=id;invalidate();setSelected(id);setTab('map');},[invalidate]);
 const runReadiness=useCallback(async(enter:boolean)=>{
   if(guard.current)return;
   const canonicalId=resolveSceneSlug(selected)??selected;
   const registry=useSceneStore.getState();
   const record=registry.backendScenes.find(s=>(s.canonical_slug||s.slug)===canonicalId);
   const local=lobbyAccessDecision(registry.sceneRegistrySource,record);
   if(registry.sceneRegistrySource!=='backend'||!record||record.is_locked===true){setMessage(local.reason);return;}
   if(isLiveWebglQa()){setMessage('Akun tidak digunakan pada preview QA. Navigasi resmi tidak dijalankan.');return;}
   guard.current=true;setBusy(true);setMessage('');setReadiness({});
   const result=await requests.run(current=>resolveLobbyEntry(
     registry.sceneRegistrySource,record,
     ()=>VrReadinessService.getLaunchReadiness(canonicalId),
     ()=>registry.canEnterScene(canonicalId),current,enter));
   if(result.kind==='stale')return;
   guard.current=false;setBusy(false);
   if(result.kind!=='current'){setReadiness({});setMessage('Konteks akun atau kesiapan belum tersedia. Periksa kembali melalui aplikasi utama.');return;}
   const {snapshot,decision,enterAllowed}=result.value;
   setReadiness(snapshot&&decision.allowed?{[canonicalId]:snapshot}:snapshot&&!enter?{[canonicalId]:snapshot}:{});
   setMessage(decision.reason);
   const route=SCENE_ROUTES[canonicalId]?.route;
   if(enterAllowed&&route)navigate(route);
 },[selected,requests,navigate]);
 const check=()=>void runReadiness(false),enter=()=>void runReadiness(true);
 return <>
  <ExperienceAtrium onWelcome={()=>setTab('welcome')} onMap={()=>setTab('map')} onResources={()=>setTab('resources')}/>
  <LobbyFactoryMap selected={tab==='map'?selected:undefined} sceneStatuses={statuses} onSelectScene={select}/>
  <ViraAtriumStation onGuide={()=>setTab('guide')}/>
  <LobbyOrientation tab={tab} setTab={setTab} selected={selected} onSelect={select} statuses={statuses} action={lobbyAccessDecision(source,scenes.find(s=>(s.canonical_slug||s.slug)===selected),readiness[selected]).action} readiness={readiness[selected]} onCheck={()=>void check()} onEnter={()=>void enter()} message={message} busy={busy} onReport={()=>navigate('/report/production-path')} onResource={setResource}/>
  {LOBBY_ANCHORS.map(a=><group key={a.id} position={[a.p[0],.016,a.p[2]]}><UnifiedInteractable id={'lobby-'+a.id} label={'Dekati '+a.label} type="teleport" dwellMs={2200} onSelect={()=>{useAppStore.getState().setTeleportDestination([a.p[0],1.65,a.p[2]],a.facing);setTab(null);}}>{({hovered})=><><mesh rotation={[-Math.PI/2,0,0]}><ringGeometry args={[.23,.28,28]}/><meshBasicMaterial color={hovered?'#c19a55':'#6b8a7b'}/></mesh><CanvasSign text={a.label} width={.52} height={.15} position={[0,.002,.1]} rotation={[-Math.PI/2,0,0]} bg="#cad1c1" fg="#355951"/></>}</UnifiedInteractable></group>)}
  {resource&&<group position={[6.5,1.65,.2]} rotation={[0,-Math.PI/2,0]} scale={.75}>{resource==='cpob'?<LobbyCpobOverviewPanel/>:<LobbyPedagogicalPanel/>}<group position={[0,-2.05,0]}><UnifiedInteractable id="close-lobby-resource" label="Tutup sumber belajar" onSelect={()=>setResource(null)}><CanvasSign text="TUTUP SUMBER BELAJAR" width={2.5} height={.3}/></UnifiedInteractable></group></group>}
 </>;
}
