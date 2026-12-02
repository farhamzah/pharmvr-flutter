import {useCallback,useEffect,useRef,useState} from 'react';
import {Html} from '@react-three/drei';
import {useAppStore} from '../../stores/useAppStore';
import {useRequiredSceneDevices} from '../../components/scene-ui/SceneDeviceControls';
import {useRoomUIAdapter,type RoomAction} from '../../components/scene-ui/useRoomUIAdapter';
import {SceneXRPresenter} from '../../components/scene-ui/SceneXRPresenter';
import {SceneScreenPresenter} from '../../components/scene-ui/SceneScreenPresenter';
import {sceneUIPaging,type SceneUIPanel} from '../../components/scene-ui/sceneUI';
import {PremiumMoveStick} from '../../components/navigation/PremiumTouchControls';
import type {PremiumInput} from '../../components/navigation/premiumControlProfile';
import UnifiedInteractable from '../../components/navigation/UnifiedInteractable';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import {isPresentationPaused} from '../player-resume-r01/presentationPause';
import Leaf,{type LeafControls} from './secondary/RoomLeaf';
import {createSecondaryController,useSecondary} from './secondary/controller';
import {stationChoices} from './secondary/actions';
import {PORTAL,STATIONS,inReach,type Point} from './secondary/navigation';
import {RECIPE,acceptedCount,type Action,type Station} from './secondary/model';
import SecondaryHostNavigation,{secondarySpawn} from './SecondaryHostNavigation';
import './connection.css';
import { publishTabletBatch, tabletBatchBuildEnabled, type BatchSummary } from '../tablet-batch-r01/batch';
import { secondaryEvidence } from '../tablet-batch-r01/secondaryEvidence';
import { intendedTabletBatch } from '../tablet-batch-r01/tabletBatchIntent';

/** Existing guarded Factory host retains Canvas, devices and authorization renewal.
 * All process decisions remain the unchanged synthetic R01 controller/model. */
export default function SecondarySharedHost({active=true,live,onReturn,onCovered}:{active?:boolean;live:()=>boolean;onReturn:()=>void;onCovered?:(covered:boolean)=>void}){
 const [controller]=useState(()=>createSecondaryController(crypto.randomUUID(),'Training','missing_leaflet'));
 const state=useSecondary(controller),devices=useRequiredSceneDevices(),paused=Boolean(devices.controls?.paused);
 const [panel,setPanel]=useState<SceneUIPanel>(null),[selected,setSelected]=useState<Station|null>(null),[view,setView]=useState<'guide'|'docs'|'journal'|null>(null);
 const [point,setPoint]=useState<Point>({x:secondarySpawn.x,z:secondarySpawn.z}),[doorOpen,setDoorOpen]=useState(false),[audio,setAudio]=useState(false),[feedback,setFeedback]=useState('');
 const authority=useRef(live);authority.current=live;
 const [batchReceipt,setBatchReceipt]=useState<BatchSummary>(),[publishing,setPublishing]=useState(false);
 const awaitingBatch=useRef(false);
 const leaving=useRef(false),timer=useRef<number>(),controls=useRef<LeafControls|null>(null),door=useRef(0),pose=useRef({...secondarySpawn});
 const input=useRef<PremiumInput>({keys:new Set(),stick:{x:0,y:0},yaw:secondarySpawn.yaw,pitch:secondarySpawn.pitch});
 const current=useRef({paused,panel,selected});current.current={paused,panel,selected};
 const isLive=useCallback(()=>authority.current(),[]);
 const canAct=useCallback(()=>isLive()&&!current.current.paused&&!isPresentationPaused()&&!leaving.current,[]);
 const canSelect=useCallback(()=>canAct()&&!current.current.panel,[]);
 const clearInput=useCallback(()=>{input.current.keys.clear();input.current.stick={x:0,y:0};},[]);
 const setHudPanel=(next:SceneUIPanel)=>{clearInput();setPanel(next);if(!next||next==='menu'){setSelected(null);setView(null);}};
 const exit=useCallback(()=>{
  if(leaving.current||!isLive()||isPresentationPaused())return;leaving.current=true;clearInput();
  if(controller.getState().machine==='running')controller.dispatch({type:'stop'});
  onCovered?.(true);timer.current=window.setTimeout(onReturn,185);
 },[isLive,clearInput,controller,onCovered,onReturn]);
 useEffect(()=>()=>{window.clearTimeout(timer.current);clearInput();},[clearInput]);
 const observe=useCallback((p:Point)=>setPoint(p),[]);
 const select=(station:Station,menuIntent=false)=>{
  if(!canAct()||!menuIntent&&!canSelect())return;
  if(!inReach(pose.current,station)){setFeedback('Dekati '+STATIONS[station].label+' sebelum menggunakan alat.');return;}
  clearInput();setFeedback('');setSelected(station);setView(null);setPanel('task');
 };
 const issue=(station:Station,action:Action)=>{
  if(!canAct()||!inReach(pose.current,station))return;
  controls.current?.action(action);setFeedback('');setSelected(station);setView(null);setPanel('task');
 };
 const sendBatch=async()=>{
  const final=controller.getState();
  if(!canAct()||!final.handover||awaitingBatch.current)return;
  awaitingBatch.current=true;setPublishing(true);
  try{
   const batch=intendedTabletBatch('BPR');
   if(!batch)throw new Error('Pilih batch dengan Primary Packing selesai pada panel Alur batch tablet.');
   const receipt=await publishTabletBatch(batch,secondaryEvidence(final));
   setBatchReceipt(receipt);
   setFeedback('BPR tersimpan di server · '+receipt.accepted_cartons+' karton baik menunggu penerimaan Warehouse.');
  }catch(error){
   setFeedback(error instanceof Error?error.message:'Pengiriman BPR belum terkonfirmasi.');
  }finally{awaitingBatch.current=false;setPublishing(false);}
 };
 const batchAction:RoomAction[] = tabletBatchBuildEnabled&&state.handover?[{
  id:'publish-tablet-bpr',label:batchReceipt?'BPR tersimpan · '+batchReceipt.accepted_cartons+' karton':publishing?'Mengirim BPR…':'Kirim BPR ke Warehouse',
  detail:batchReceipt?'Lot '+batchReceipt.lot:'Gunakan hasil rekonsiliasi Secondary untuk penerimaan FG.',
  disabled:publishing||!!batchReceipt||!isLive(),run:sendBatch,
 }]:[];
 const interact=(menuIntent=false)=>{
  if(!canAct()||!menuIntent&&!canSelect())return;
  if(Math.hypot(pose.current.x-PORTAL.center[0],pose.current.z-PORTAL.center[2])<=2.2){controls.current?.toggleDoor();return;}
  const nearest=(Object.keys(STATIONS) as Station[]).filter(s=>inReach(pose.current,s)).sort((a,b)=>Math.hypot(pose.current.x-STATIONS[a].position[0],pose.current.z-STATIONS[a].position[2])-Math.hypot(pose.current.x-STATIONS[b].position[0],pose.current.z-STATIONS[b].position[2]))[0];
  if(nearest)select(nearest,menuIntent);else setFeedback('Dekati penanda stasiun atau pintu personel untuk berinteraksi.');
 };
 useEffect(()=>{if(paused){clearInput();if(controller.getState().machine==='running')controller.dispatch({type:'stop'});}},[paused,controller,clearInput]);
 const spatial=useAppStore(s=>s.isVRActive||s.platform==='cardboard');
 const actions:RoomAction[]=selected?[
  ...(selected==='handover'?batchAction:[]),
  ...stationChoices(state,selected).map((choice,i)=>({id:'action-'+i,label:choice.label,detail:choice.detail,disabled:!inReach(point,selected)||!isLive(),run:()=>issue(selected,choice.action)})),
  {id:'model',label:'Lihat contoh instruktur',disabled:state.mode!=='Training'||!inReach(point,selected),run:()=>issue(selected,{type:'modeling',station:selected})},
  {id:'hint',label:'Minta petunjuk',disabled:state.mode==='Assessment',run:()=>issue(selected,{type:'hint'})},
 ]:[
  {id:'interact',label:'Interaksi terdekat',run:()=>{setPanel(null);interact(true);}},
  ...batchAction,
  {id:'docs',label:'Dokumen bets',run:()=>{setView('docs');setPanel('help');}},
  {id:'journal',label:'Catatan latihan',run:()=>{setView('journal');setPanel('help');}},
  {id:'audio',label:audio?'Matikan audio':'Aktifkan audio',pressed:audio,run:()=>{if(canAct())setAudio(v=>!v);}},
  {id:'return-factory',label:'Kembali ke Factory',disabled:!isLive(),run:exit},
 ];
 const task=selected?STATIONS[selected].label+' · '+state.feedback:'Ikuti alur line clearance, material, cartoning, IPC, rekonsiliasi dan FG karantina.';
 const base=useRoomUIAdapter({active,id:'secondary-packing',title:'Secondary Packing',mode:'DRAF / DATA DEMO · '+state.mode,task,caption:feedback||state.feedback,panel,setPanel:setHudPanel,clearInput,busy:leaving.current,compactSpatial:true,
  context:{id:'interact',label:'Interaksi',disabled:!!panel||paused||!isLive(),run:interact},actions,
  onVira:()=>{if(!canAct())return;setSelected(null);setView('guide');setPanel('help');}});
 const page=paused?base.page:selected&&panel==='task'?{...base.page,title:STATIONS[selected].label,body:['DRAF / DATA DEMO · '+RECIPE.batch,feedback||state.feedback]}:
  panel==='help'&&view==='docs'?{...base.page,title:'Dokumen bets · simulasi',body:[RECIPE.product,'Bets '+RECIPE.batch+' · ED '+RECIPE.expiry,'Karton '+RECIPE.carton+' · '+RECIPE.artwork+' · Leaflet '+RECIPE.leaflet,'Contoh: 2 blister/karton; 12 karton/case. Angka latihan belum divalidasi sebagai SOP.'],actions:[]}:
  panel==='help'&&view==='journal'?{...base.page,title:'Catatan latihan lokal',body:[state.events.length+' tindakan · '+state.mistakes+' kesalahan · '+state.hints+' bantuan','Baik '+acceptedCount(state)+' / '+RECIPE.target+' · '+state.cases+' case. Hasil sementara; refresh menghapus draf.',...state.events.slice(-6).map(e=>e.action+' · '+(e.accepted?'tercatat':'ditahan')+' · '+e.reason)],actions:[]}:
  panel==='help'&&view==='guide'?{...base.page,title:'Vira · Pengemasan sekunder',body:['Amati stasiun, cocokkan dokumen, lakukan tindakan, kemudian periksa akibat keputusan.','Mulai dari line clearance. Pisahkan material bets sebelumnya sebelum melanjutkan.','Dekati marker alat untuk membuka tindakan. Pilih Jeda untuk menghentikan latihan. Tidak ada nilai atau pelepasan QA resmi.'],actions:[]}:base.page;
 const ui={...base,page,xrPage:sceneUIPaging(page,base.pageIndex)};
 return <group name="FactorySecondaryR01.SharedHost" visible={active}>
  <color attach="background" args={['#c9dce6']}/>
  <SecondaryHostNavigation input={input} pose={pose} door={door} live={isLive} blocked={paused||!!panel||leaving.current} onInteract={interact}/>
  <Leaf controller={controller} selected={selected} onSelect={station=>{if(station)select(station);else{setSelected(null);setPanel(null);}}} ownsCamera={false} ownsMovement={false} provideLighting sharedPresentation hostCanAct={canAct} hostCanSelect={canSelect}
   entryDoorMode="local" includeConnector controls={controls} doorFraction={door} onPosition={observe} onDoorState={setDoorOpen} onExit={exit} audio={audio&&!paused}/>
  <group position={[10.7,2.35,6]} rotation={[0,-Math.PI/2,0]}>
   <UnifiedInteractable id="secondary-r01-return-factory" label="Kembali ke Factory" onSelect={()=>{if(canSelect())exit();}} disabled={!isLive()||!!panel||paused}><CanvasSign text="Kembali ke Factory" sub="AKSES PERSONEL / PINTU 06" width={1.9} height={.38} bg="#164c60"/></UnifiedInteractable>
  </group>
  <group position={[10.78,1.32,6.73]} rotation={[0,-Math.PI/2,0]}>
   <UnifiedInteractable id="secondary-personnel-door" label={doorOpen?'Tutup pintu personel':'Buka pintu personel'} disabled={!!panel||paused||!isLive()||Math.hypot(point.x-PORTAL.center[0],point.z-PORTAL.center[2])>2.2} onSelect={()=>{if(canSelect())controls.current?.toggleDoor();}}><CanvasSign text={doorOpen?'Tutup pintu':'Buka pintu'} width={.84} height={.18} bg="#164c60"/></UnifiedInteractable>
  </group>
  {active&&<><SceneXRPresenter model={ui} deviceOnly/>
  <Html wrapperClass="secondary-shared-overlay" onOcclude={()=>{}} style={{position:'absolute',inset:0,width:'100%',height:'100%',pointerEvents:'none'}}>
   <div className="secondary-shared-host" data-secondary-connection="R01" data-secondary-phase={state.phase} data-secondary-selected={selected??''} data-door-open={doorOpen}>
    <SceneScreenPresenter model={ui}/>
    {!spatial&&!panel&&!paused&&<PremiumMoveStick className="secondary-shared-stick" locked={!isLive()||leaving.current} onMove={v=>{input.current.stick=canSelect()?v:{x:0,y:0};}}/>}
   </div>
  </Html></>}
 </group>;
}
