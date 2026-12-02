import {Suspense,useCallback,useEffect,useLayoutEffect,useRef,useState,type PointerEvent as ReactPointerEvent,type MutableRefObject} from 'react';
import {useThree} from '@react-three/fiber';
import {Html} from '@react-three/drei';


import {useRequiredSceneDevices} from '../../components/scene-ui/SceneDeviceControls';
import {SceneScreenPresenter} from '../../components/scene-ui/SceneScreenPresenter';

import {useRoomUIAdapter,type RoomAction} from '../../components/scene-ui/useRoomUIAdapter';
import {sceneUIPaging,type SceneUIPanel} from '../../components/scene-ui/sceneUI';
import {PremiumMoveStick} from '../../components/navigation/PremiumTouchControls';
import {useLobbyDialogFocus} from '../../components/lobby/prototype/LobbyControlHelp';



import {useAppStore} from '../../stores/useAppStore';
import {type PremiumInput} from '../../components/navigation/premiumControlProfile';
import type {DoorFrame} from '../../components/lobby/factory/factoryLayout';
import {applyCommand,createWms,type WmsState,type LearningMode,type Command} from './wms';
import {doors,stations,spawn,canStand,type Room,type Pose,type Station} from './layout';
import {useWarehouseOperations,WarehouseOperationsPanel,WarehousePracticePanel} from './WarehouseOperations';
import {WarehouseWorld,WarehouseMotion,WarehouseXRConsole} from './World';
import {dispatchDocuments,environmentAt,readingExamples} from './WarehouseRoomDetails';
import { tabletBatchBuildEnabled, tabletBatchLabel, useTabletBatch } from '../tablet-batch-r01/batch';
import {equipmentFootprints,equipmentIds,equipmentTitles,handlingLanes,type EquipmentId} from './handling';
import {isPresentationPaused} from '../player-resume-r01/presentationPause';

import './WarehouseHostPanel.css';
import type {ReactNode} from 'react';
import type {SceneUIModel} from '../../components/scene-ui/sceneUI';

const title:Record<Room,string>={hub:'Lobi Gudang',rm:'Gudang RM & PM',fg:'Gudang Finished Goods'};
const closeTo=(a:{x:number;z:number},b:{x:number;z:number},range:number)=>Math.hypot(a.x-b.x,a.z-b.z)<=range;
export interface WarehouseHostLeafProps {
 active?:boolean;
 hosted?:boolean;
 previewMode?:'free'|'scenario';
 /** Fresh inspectFactoryReviewActor/ownerReviewDecision decision supplied by host. */
 live:()=>boolean;
 /** Required real host route/callback. No local Factory placeholder. */
 onReturn:()=>void;
 /** Forward world to the existing Canvas and ui to its existing XR presenter. */
 renderWorld:(world:ReactNode,covered:boolean,ui?:SceneUIModel)=>ReactNode;
}
function WarehouseHostPointer({input,blocked,live}:{input:MutableRefObject<PremiumInput>;blocked:boolean;live:()=>boolean}){
 const canvas=useThree(s=>s.gl.domElement),latest=useRef({blocked,live});latest.current={blocked,live};
 const drag=useRef<{id:number;x:number;y:number}>(),cancel=useRef(()=>{});
 const screen=useAppStore(s=>!s.isVRActive&&s.platform!=='cardboard');
 useLayoutEffect(()=>{if(blocked||!live()||!screen)cancel.current();},[blocked,live,screen]);
 useEffect(()=>{
  const clear=()=>{const id=drag.current?.id;drag.current=undefined;if(id!==undefined&&canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);input.current.keys.clear();input.current.stick={x:0,y:0};};cancel.current=clear;
  const down=(e:PointerEvent)=>{if(e.button>0||latest.current.blocked||!latest.current.live()||useAppStore.getState().isVRActive||useAppStore.getState().platform==='cardboard')return;drag.current={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);};
  const move=(e:PointerEvent)=>{const p=drag.current;if(!p||p.id!==e.pointerId)return;if(latest.current.blocked||!latest.current.live()||useAppStore.getState().isVRActive||useAppStore.getState().platform==='cardboard'){clear();return;}input.current.yaw-=(e.clientX-p.x)*.004;input.current.pitch=Math.max(-1.2,Math.min(1.2,input.current.pitch-(e.clientY-p.y)*.004));drag.current={id:p.id,x:e.clientX,y:e.clientY};};
  canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerup',clear);canvas.addEventListener('pointercancel',clear);canvas.addEventListener('lostpointercapture',clear);window.addEventListener('blur',clear);
  return()=>{canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('pointermove',move);canvas.removeEventListener('pointerup',clear);canvas.removeEventListener('pointercancel',clear);canvas.removeEventListener('lostpointercapture',clear);window.removeEventListener('blur',clear);clear();};
 },[canvas,input]);
 return null;
}
export function WarehouseHostLeaf({active=true,hosted=false,previewMode,live,onReturn:onReturnFactory,renderWorld}:WarehouseHostLeafProps){
 const freePreview=previewMode==='free';
 const authority=useRef({active,live});authority.current={active,live};
 const isLive=useCallback(()=>authority.current.active&&authority.current.live(),[]);
 const devices=useRequiredSceneDevices();
 const paused=Boolean(devices.controls?.paused);
 const [hudPanel,setHudPanel]=useState<SceneUIPanel>(null),[guide,setGuide]=useState(false);
 const [linkedView,setLinkedView]=useState(false);
 const linked=useTabletBatch();
 const platform=useAppStore(s=>s.platform),immersive=useAppStore(s=>s.isVRActive);
 const [room,setRoom]=useState<Room>('hub');
 const [state,setState]=useState<WmsState>(createWms),[mode,setMode]=useState<LearningMode>('Training');
 const [panel,setPanel]=useState<Station|'wms'|'handling'|'environment'|null>(null);
 const [readings,setReadings]=useState<Partial<Record<'rm'|'fg',number>>>({});
 useLobbyDialogFocus(!!panel&&!paused&&!immersive&&platform!=='cardboard','.warehouse-host-leaf .wh-modal');
 const [toast,setToast]=useState<{message:string;scope:string}|null>(null);
 const [lotId,setLotId]=useState('RM-IN-01'),[barcode,setBarcode]=useState(''),[qty,setQty]=useState('10');
 const [location,setLocation]=useState('Q-RM-01'),[destination,setDestination]=useState(''),[documents,setDocuments]=useState(false),[receiver,setReceiver]=useState('');
 const [reason,setReason]=useState('');
 const [metrics,setMetrics]=useState<Pose>(spawn.hub);
 const input=useRef<PremiumInput>({keys:new Set(),stick:{x:0,y:0},yaw:0,pitch:0});
 const pose=useRef<Pose>({...spawn.hub}),frames=useRef<Record<string,DoorFrame>>(Object.fromEntries(doors.map(d=>[d.id,{phase:0,hold:0,driving:0}])));
 const contextAction=useRef<RoomAction>();
 const latest=useRef({room,paused,panel,hudPanel,blocked:false,active});
 const permit=isLive();
 const blocked=paused||!!panel||!!hudPanel||!permit;
 latest.current={room,paused,panel,hudPanel,blocked,active};
 useEffect(()=>{if(!active||!isLive()){input.current.keys.clear();input.current.stick={x:0,y:0};}},[active,permit,isLive]);
 const chosen=state.lots.find(l=>l.id===lotId)!,request=state.requests.find(r=>r.kind===chosen.kind);
 const selectedStation=typeof panel==='object'&&panel?panel:null;
 const promptScope=room+'|'+(selectedStation?selectedStation.id+'|'+lotId:panel||'world');
 const contextPrompt=panel==='wms'?'Peta dan WMS latihan terbuka. Tutup panel untuk kembali menjelajah.':selectedStation?
  selectedStation.title+' · Lot '+lotId+(freePreview?'. Pindai label dan amati status lot.':'. Pindai label dan periksa data transaksi.'):
  room==='hub'?'Pilih pintu RM & PM atau Finished Goods. Berjalan mendekat untuk berinteraksi.':
  room==='rm'?'Ikuti jalur personel. Dekati alat, label lot, atau log suhu dan kelembapan.':
  'Ikuti alur penerimaan, karantina, penyimpanan, lalu pengiriman.';
 const visiblePrompt=paused?'Gerak dan proses gudang sedang dijeda.':
  toast?.scope===promptScope?toast.message:contextPrompt;
 const feedback=(message:string)=>setToast({message,scope:promptScope});
 const showHandling=useCallback(()=>setPanel('handling'),[]);
 const operations=useWarehouseOperations({wms:state,setWms:setState,room,pose,paused,covered:!!hudPanel||!!panel&&panel!=='handling',live:isLive,showPanel:showHandling,freePractice:freePreview});
 const setPose=(target:Pose)=>{
  pose.current={...target};input.current.yaw=target.yaw;input.current.pitch=target.pitch;
  input.current.keys.clear();input.current.stick={x:0,y:0};setMetrics(target);
 };
 const transition=(target:Room|'factory')=>{
  if(!isLive()||target===room)return;
  operations.leave(room);
  setPanel(null);setHudPanel(null);setGuide(false);setToast(null);
  if(target==='factory'){input.current.keys.clear();input.current.stick={x:0,y:0};onReturnFactory();return;}
  frames.current=Object.fromEntries(doors.map(d=>[d.id,{phase:0,hold:0,driving:0}]));
  setPose(spawn[target]);setRoom(target);
 };
 const linkedFg=tabletBatchBuildEnabled&&!freePreview&&room==='fg';
 const openLinked=()=>{
  if(!linkedFg||!isLive()||paused||isPresentationPaused()||document.hidden)return;
  setPanel(null);setGuide(false);setLinkedView(true);setHudPanel('help');void linked.refresh();
 };
 const openEquipment=(id:EquipmentId,workstation=false)=>{
  const handling=operations.read(),equipment=handling.equipment[id];
  if(!isLive()||isPresentationPaused()||document.hidden||equipment.room!==room)return;
  if(freePreview&&workstation&&!immersive&&platform!=='cardboard'){
   const lane=handlingLanes[id],bounds=equipmentFootprints(handling,room),narrow=window.innerWidth<=760;
   const gap=narrow?2.35:1.45,back=narrow?3.05:2.4;
   const observation=[
    {x:lane.minX-gap,z:equipment.z+back},{x:lane.minX-gap,z:equipment.z-2},
    {x:lane.maxX+gap,z:equipment.z+back},{x:lane.maxX+gap,z:equipment.z-2},
   ].find(point=>closeTo(point,equipment,7)&&canStand(room,point,frames.current,bounds));
   if(observation){
    const offset=narrow?.85:0,dx=observation.x-equipment.x+Math.sin(equipment.yaw)*offset,dz=observation.z-equipment.z+Math.cos(equipment.yaw)*offset;
    const aimHeight=equipment.kind==='forklift'?1.1:.55;
    const pitch=narrow?Math.atan2(aimHeight-1.67,Math.hypot(dx,dz))-.33:-.10;
    setPose({...observation,yaw:Math.atan2(dx,dz)-(narrow?0:.15),pitch});
   }
  }
  if(!closeTo(pose.current,equipment,7)){feedback('Dekati '+equipmentTitles[id]+' dari jalur personel.');return;}
  setHudPanel(null);setGuide(false);operations.open(id);
 };
 const openMap=()=>{if(isLive()&&!isPresentationPaused()&&!document.hidden){setHudPanel(null);setGuide(false);setPanel('wms');}};
 const openEnvironment=()=>{
  if(!isLive()||isPresentationPaused()||document.hidden||room==='hub')return;
  setHudPanel(immersive||platform==='cardboard'?'menu':null);setGuide(false);setPanel('environment');
 };
 const readEnvironment=(index:number)=>{
  if(isLive()&&!isPresentationPaused()&&!document.hidden&&room!=='hub')setReadings(previous=>({...previous,[room]:index}));
 };
 const currentReading=room==='hub'?undefined:readingExamples[readings[room]??-1];
 const openStation=(s:Station)=>{
  if(!isLive()||blocked||isPresentationPaused()||document.hidden)return;
  if(Math.hypot(pose.current.x-s.x,pose.current.z-s.z)>3.8){feedback('Mendekat ke label atau scanner, maksimal 3,8 meter.');return;}
  if(linkedFg&&['fg-in','dispatch','dispatch-docs'].includes(s.id)){openLinked();return;}
  setLotId(s.lot);setBarcode('');setDocuments(false);setReceiver('');setQty(s.id==='receiving'?'25':s.id==='fg-in'?'20':s.id.includes('pm-')?'50':'10');
  const l=state.lots.find(x=>x.id===s.lot)!;setLocation(l.kind==='FG'?'FG-Q-01':l.kind==='RM'?'Q-RM-01':l.location);setDestination(state.requests.find(r=>r.kind===l.kind)?.route||'');setPanel(s);
 };
 useEffect(()=>{
  const reset=()=>{input.current.keys.clear();input.current.stick={x:0,y:0};};
  const down=(e:KeyboardEvent)=>{
   if(!latest.current.active||!isLive())return;
   const key=e.key.toLowerCase();
   if(key==='escape'){if(e.repeat)return;reset();if(latest.current.panel){setPanel(null);return;}if(latest.current.hudPanel){setHudPanel(null);setGuide(false);return;}return;}
   if(e.target instanceof HTMLElement&&(e.target.isContentEditable||['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName)))return;
   if(latest.current.blocked||isPresentationPaused()||document.hidden)return;
   if(['w','a','s','d','arrowleft','arrowright','arrowup','arrowdown'].includes(key)){e.preventDefault();input.current.keys.add(key);}
   if(key==='e'&&!e.repeat)contextAction.current?.run();
  };
  const up=(e:KeyboardEvent)=>input.current.keys.delete(e.key.toLowerCase());
  const visibility=()=>{if(document.hidden){reset();}};
  window.addEventListener('keydown',down);window.addEventListener('keyup',up);window.addEventListener('blur',reset);window.addEventListener('pagehide',reset);document.addEventListener('visibilitychange',visibility);
  return()=>{window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);window.removeEventListener('blur',reset);window.removeEventListener('pagehide',reset);document.removeEventListener('visibilitychange',visibility);reset();};
 },[isLive]);
 useEffect(()=>{if(blocked){input.current.keys.clear();input.current.stick={x:0,y:0};}},[blocked]);
 
 const observe=useCallback((data:Pose)=>{
  setMetrics(previous=>previous.x===data.x&&previous.z===data.z&&previous.yaw===data.yaw&&previous.pitch===data.pitch?previous:{...data});
 },[]);
 const issue=(action:Command['action'],override:Partial<Command>={})=>{
  if(!isLive()||paused||isPresentationPaused()||document.hidden||hudPanel)return;
  if(!selectedStation||Math.hypot(pose.current.x-selectedStation.x,pose.current.z-selectedStation.z)>3.8)return;
  if(freePreview||linkedFg||selectedStation.id==='dispatch-docs'){
   if(action!=='scan')return;
   const matched=(override.barcode??barcode).trim()===chosen.barcode;
   feedback(matched?'Label simulasi cocok dengan lot '+chosen.id+'.':'Barcode tidak cocok dengan lot '+chosen.id+'.');
   if(matched)scannerBeep();
   return;
  }
  const command:Command={id:crypto.randomUUID(),actor:'student',action,lot:lotId,barcode,qty:Number(qty),po:'SIM-PO-001',sourceDocument:chosen.sourceDocument,location,request:request?.id,route:destination as Command['route'],documents,receiver,reason,...override};
  const result=applyCommand(state,command);setState(result.state);feedback((result.accepted?'✓ ':'TINDAKAN DITAHAN · ')+result.message);
  if(result.accepted&&action==='scan')scannerBeep();
 };
 const readOnly=freePreview||linkedFg||selectedStation?.id==='dispatch-docs';
 const xrActions=readOnly?[]:selectedStation?.id==='receiving'?[{label:'TERIMA PO',run:()=>issue('receive')}]:selectedStation?.id==='quarantine'?[{label:'TEMPATKAN KARANTINA',run:()=>issue('quarantine')},{label:'MINTA SAMPLING QC',run:()=>issue('sample_request')}]:selectedStation?.id==='fg-in'?[{label:'TERIMA FG KARANTINA',run:()=>issue('receive')}]:selectedStation?.id==='dispatch'?[{label:'ALOKASIKAN FG',run:()=>issue('pick')},{label:'VERIFIKASI DISPATCH',run:()=>issue('dispatch')}]:[{label:'PICKING',run:()=>issue('pick')},{label:'SERAH TERIMA',run:()=>issue('transfer')}];
 const look=useRef<{id:number;x:number;y:number}|null>(null);
 const lookStart=(e:ReactPointerEvent)=>{if(!isLive()||blocked||e.button>0)return;const surface=e.target instanceof HTMLCanvasElement?e.target:e.currentTarget;surface.setPointerCapture(e.pointerId);look.current={id:e.pointerId,x:e.clientX,y:e.clientY};};
 const lookMove=(e:ReactPointerEvent)=>{const p=look.current;if(!isLive()||!p||p.id!==e.pointerId||blocked)return;input.current.yaw-=(e.clientX-p.x)*.004;input.current.pitch=Math.max(-1.2,Math.min(1.2,input.current.pitch-(e.clientY-p.y)*.004));look.current={id:p.id,x:e.clientX,y:e.clientY};};
 const hintText=freePreview?'Pilih zona, coba forklift atau hand pallet, dan baca label lot serta log suhu. Stok contoh dapat dilihat di peta.':room==='hub'?'Pintu kiri menuju RM & PM. Pintu kanan menuju Finished Goods. Buka peta untuk melihat alur material.':room==='rm'?'Mulai dari penerimaan RM-IN-01. Periksa forklift dan bawa pallet ke Q-RM-01 dengan garpu rendah. Picking memakai lot Released menurut urutan kedaluwarsa.':'Terima FG-IN-01 dari Secondary ke karantina QA. Gunakan lot latihan FG-R-01 untuk berlatih hand pallet, cek dokumen dan dispatch.';
 const clearInput=useCallback(()=>{input.current.keys.clear();input.current.stick={x:0,y:0};look.current=null;},[]);
 const task=freePreview?room==='hub'?'Pilih Gudang RM & PM atau Finished Goods.':room==='rm'?'Coba forklift dan hand pallet, lalu pindai label material.':'Coba hand pallet, periksa label pengiriman, dan baca log penyimpanan.':operations.task;
 const spatial=immersive||platform==='cardboard';
 const nearbyDoor=doors.find(door=>door.room===room&&closeTo(metrics,door.portal,2.25));
 const nearbyEquipment=equipmentIds.find(id=>operations.state.equipment[id].room===room&&closeTo(metrics,operations.state.equipment[id],3.8));
 const station=[...stations,dispatchDocuments].find(item=>item.room===room&&closeTo(metrics,item,2.9));
 const context:RoomAction|undefined=blocked?undefined:
  nearbyDoor?{id:nearbyDoor.id,label:nearbyDoor.target==='hub'?'Kembali ke Lobi Gudang':nearbyDoor.target==='factory'?'Kembali ke Factory':'Masuk '+title[nearbyDoor.target],run:()=>{if(closeTo(pose.current,nearbyDoor.portal,2.4))transition(nearbyDoor.target);}}:
  nearbyEquipment?{id:nearbyEquipment,label:'Operasikan '+equipmentTitles[nearbyEquipment].split(' · ')[0],run:()=>openEquipment(nearbyEquipment,true)}:
  room!=='hub'&&closeTo(metrics,environmentAt[room],3.45)?{id:'log',label:'Buka log suhu & kelembapan',run:openEnvironment}:
  station?{id:station.id,label:'Buka '+station.title.replace(/^\d+\s+/,''),run:()=>openStation(station)}:
  room==='hub'&&closeTo(metrics,{x:0,z:.3},3.5)?{id:'map',label:'Buka peta gudang',run:openMap}:undefined;
 contextAction.current=context;
 const openRoomActions:RoomAction[]=room==='hub'?(['rm','fg'] as const).map(target=>({id:'go-'+target,label:'Masuk '+title[target],run:()=>transition(target)})):
  [{id:'return-hub',label:'Kembali ke Lobi Gudang',run:()=>transition('hub')}];
 const environmentActions:RoomAction[]=[
  {id:'sample-early',label:'Baca contoh awal',run:()=>readEnvironment(0)},
  {id:'sample-later',label:'Baca contoh berikutnya',run:()=>readEnvironment(1)},
 ];
 const roomActions:RoomAction[]=freePreview?equipmentIds.filter(id=>operations.state.equipment[id].room===room)
  .map(id=>({id:'equipment-'+id,label:'Operasikan '+equipmentTitles[id],run:()=>openEquipment(id,true)})):operations.actions;
 const selectedBatch=linked.selected;
 const batchActions:RoomAction[]=[{id:'refresh-tablet-batch',label:'Muat ulang riwayat batch',disabled:linked.busy,run:linked.refresh}];
 if(selectedBatch){
  for(const batch of linked.batches.slice(0,8)){
   batchActions.push({id:'batch-'+batch.batch,label:batch.lot,pressed:batch.batch===selectedBatch.batch,disabled:linked.busy,run:()=>linked.setSelectedId(batch.batch)});
  }
  const doBatch=(input:Parameters<typeof linked.send>[0])=>()=>{
   if(isLive()&&!paused&&!isPresentationPaused()&&!document.hidden)void linked.send(input);
  };
  const matching={
   count:selectedBatch.accepted_cartons,documents_checked:true as const,
  };
  if(linked.role==='warehouse'&&selectedBatch.status==='IN_TRANSFER'){
   batchActions.push({id:'receive-linked-batch',label:'Konfirmasi lot & BPR, terima ke karantina',disabled:linked.busy,
    run:doBatch({kind:'RECEIVE',reference:'SYN-FG-RECEIPT',...matching})});
  }
  if(linked.role==='warehouse'&&selectedBatch.status==='FG_RELEASED'){
   batchActions.push({id:'dispatch-linked-batch',label:'Verifikasi dokumen dan kirim batch',disabled:linked.busy,
    run:doBatch({kind:'DISPATCH',reference:'SYN-FG-DISPATCH',...matching})});
  }
  if(linked.role==='qc'||linked.role==='qa'){
   batchActions.push({id:'quality-records',label:'Buka catatan QC dan QA',disabled:linked.busy,
    run:()=>{if(isLive()&&!paused&&!isPresentationPaused())window.location.assign('/batch/tablet?batch='+encodeURIComponent(selectedBatch.batch));}});
  }
 }
 const actions=linkedView&&hudPanel==='help'?batchActions:panel==='handling'&&spatial?operations.xrActions:panel==='environment'&&spatial?environmentActions:[
  ...openRoomActions,...roomActions,
  ...(room==='hub'?[]:[{id:'environment',label:'Log suhu & kelembapan',run:openEnvironment}]),
  ...(linkedFg?[{id:'open-linked-batch',label:'BPR & batch terhubung',run:openLinked}]:[]),
  {id:'wms',label:'Peta & persediaan',disabled:!permit,run:openMap},
  ...(freePreview?[]:['Training','Practice','Assessment'] as LearningMode[]).map(value=>({id:'mode-'+value,label:'Mode '+value,pressed:mode===value,disabled:!permit,run:()=>{if(isLive())setMode(value);}})),
  {id:'return-factory',label:'Kembali ke Factory',disabled:!permit,run:()=>transition('factory')},
 ];
 const baseUI=useRoomUIAdapter({active,id:'warehouse-'+room,title:title[room],mode:freePreview?'Jelajah bebas · pratinjau':previewMode==='scenario'?'Dengan skenario · '+mode:'DRAF / DATA DEMO · '+mode,task,caption:visiblePrompt,
  panel:spatial&&(panel==='handling'||panel==='environment')?'menu':panel?'warehouse-station':hudPanel,setPanel:next=>{if(next&&!isLive())return;setHudPanel(next);setGuide(false);if(next!=='help')setLinkedView(false);},clearInput,busy:false,
  context,actions,
  onVira:()=>{if(!isLive()||mode==='Assessment')return;setGuide(true);setLinkedView(false);setHudPanel('help');}});
 const page=paused?{...baseUI.page,body:[room==='hub'?'Anda berada di Lobi Gudang. Pilih Lanjutkan untuk bergerak kembali.':'Gerak dan proses gudang berhenti. Lanjutkan di '+title[room]+' atau kembali ke Lobi Gudang.'],
   actions:[...baseUI.page.actions,...(room==='hub'?[]:[{id:'warehouse:pause-return',label:'Kembali ke Lobi Gudang',disabled:!permit}])]}:
  panel==='handling'&&spatial?{...baseUI.page,title:equipmentTitles[operations.state.selected],body:operations.xrBody}:
  panel==='environment'&&spatial?{...baseUI.page,title:'Log suhu & kelembapan',body:[currentReading?currentReading.time+' · '+currentReading.temperature+' °C · '+currentReading.humidity+' % RH':'Pilih salah satu contoh pembacaan.', 'Bandingkan dengan persyaratan penyimpanan lot.']}:
  linkedView&&hudPanel==='help'?{...baseUI.page,id:'warehouse-tablet-batch',title:'Riwayat batch tablet terhubung',
   actions:batchActions.map(({run,...item})=>({...item,id:'linked:'+item.id})),
   body:[...(selectedBatch?['Lot '+selectedBatch.lot,'BPR '+selectedBatch.bpr,
    tabletBatchLabel(selectedBatch.status)+' · '+selectedBatch.accepted_cartons+' karton baik · revisi '+selectedBatch.revision]:
    ['Belum ada BPR yang diterbitkan dari Secondary Packing.']),
    linked.message||'Status latihan dibaca dari server. Warehouse menerima dan mengirim, QC menguji, QA menetapkan keputusan.']}:
  guide&&hudPanel==='help'?{...baseUI.page,id:'warehouse-vira',title:'Vira · '+title[room],body:[hintText],actions:[]}:
  hudPanel==='help'?{...baseUI.page,body:['WASD atau joystick kiri untuk bergerak. Seret area kanan untuk melihat. Tekan E atau pilih aksi yang tampil saat mendekati objek.','Jeda menghentikan latihan. Dari menu Jeda Anda dapat kembali ke Lobi Gudang.']}:
  baseUI.page;
 const ui={...baseUI,page,xrPage:sceneUIPaging(page,baseUI.pageIndex),toolbar:baseUI.toolbar.map(action=>action.id==='vira'?{...action,disabled:!permit||mode==='Assessment'||action.disabled}:action),
  dispatch:(id:string)=>{
   if(id.startsWith('linked:')){
    if(!linkedView||hudPanel!=='help'||!isLive()||paused||isPresentationPaused()||document.hidden)return;
    const item=batchActions.find(action=>action.id===id.slice('linked:'.length));
    if(item&&!item.disabled)item.run();
    return;
   }
   if(id==='warehouse:pause-return'){if(paused&&isLive())transition('hub');return;}
   if(!paused&&(panel==='handling'||panel==='environment')&&['close','back'].includes(id)){setPanel(null);setHudPanel(null);return;}
   if(!isLive()&&!['close','back','vr:exit','stereo:exit'].includes(id))return;
   if(id==='vira'&&(!permit||mode==='Assessment'))return;
   baseUI.dispatch(id);
  }};
 useEffect(()=>{if(!active||!panel)return;clearInput();document.body.dataset.warehouseModal='true';return()=>{delete document.body.dataset.warehouseModal;};},[active,panel,clearInput]);
 const world=permit?<group name="Warehouse.HostLeaf">
     {hosted&&<WarehouseHostPointer input={input} blocked={blocked} live={isLive}/>}
     <WarehouseMotion operations={operations} live={isLive} room={room} input={input} pose={pose} frames={frames} blocked={blocked} transition={transition} observe={observe}/>
     <Suspense fallback={null}><WarehouseWorld operations={operations} room={room} state={state} frames={frames} open={openStation} openWms={openMap} openEquipment={id=>openEquipment(id,true)} openEnvironment={openEnvironment} reading={currentReading}/></Suspense>
     <Suspense fallback={null}><WarehouseXRConsole readOnly={readOnly} visible={!!selectedStation&&!paused&&!hudPanel} lot={chosen} feedback={visiblePrompt} documents={documents} onScan={()=>{setBarcode(chosen.barcode);issue('scan',{barcode:chosen.barcode});}} onVerify={()=>{if(readOnly||!isLive())return;setDocuments(true);setReceiver('SIM-RECEIVER-'+chosen.kind);feedback('Dokumen dan penerima sintetis dikonfirmasi untuk latihan.');}} onNext={()=>{if(!isLive())return;const lots=state.lots.filter(l=>room==='fg'?l.kind==='FG':selectedStation?.id.includes('pm-')?l.kind.startsWith('PM'):l.kind==='RM');setLotId(lots[(lots.findIndex(l=>l.id===lotId)+1)%lots.length].id);setBarcode('');}} onClose={()=>setPanel(null)} actions={xrActions}/></Suspense>
 </group>:null;
 const overlay=active?<div className="warehouse-host-leaf">
  <SceneScreenPresenter model={ui}/>
  {!paused&&!panel&&!hudPanel&&!immersive&&platform!=='cardboard'&&<PremiumMoveStick className="warehouse-shared-stick" locked={blocked} onMove={value=>{input.current.stick=isLive()&&!blocked?value:{x:0,y:0};}}/>}
  {!permit&&<div className="wh-block"><h2>Akses gudang belum tersedia</h2><p>Masuk melalui jalur yang telah diotorisasi.</p></div>}
  {panel&&<section className={'wh-modal'+(panel==='handling'?' wh-handling':'')} hidden={paused||spatial} style={{display:paused||spatial?'none':undefined}} aria-hidden={paused||spatial||undefined} {...(paused||spatial?{inert:''}:{})} data-lobby-dialog data-presentation-menu role="dialog" aria-modal="true" aria-label={panel==='handling'?'Skenario dan alat gudang':panel==='wms'?'Peta dan WMS':panel==='environment'?'Log suhu & kelembapan':'Scanner dan transaksi'}>
   <header className="wh-panel-heading">
    <div><span className="wh-eyebrow">{panel==='handling'?title[room]:panel==='wms'?'GUDANG · PETA':panel==='environment'?title[room]:selectedStation?.title}</span>
    <h2>{panel==='handling'?freePreview?equipmentTitles[operations.state.selected].split(' · ')[0]:'Operasi Gudang':panel==='wms'?'Alur & persediaan latihan':panel==='environment'?'Log suhu & kelembapan':readOnly?'Pindai label latihan':'Pindai dan verifikasi lot'}</h2></div>
    <div className="wh-panel-buttons"><button className="wh-pause" type="button" disabled={!devices.controls} onClick={()=>devices.controls?.pause()}>Jeda</button>
    <button className="wh-close" aria-label="Tutup panel" onClick={()=>setPanel(null)}>×</button></div>
   </header>
   {panel==='handling'?freePreview?<WarehousePracticePanel adapter={operations}/>:<WarehouseOperationsPanel adapter={operations}/>:panel==='environment'?<>
    <p>Bandingkan contoh pembacaan dengan persyaratan penyimpanan lot. Catat perubahan dan laporkan bila di luar batas yang ditetapkan.</p>
    <dl className="wh-reading"><div><dt>Suhu</dt><dd>{currentReading?.temperature??'—'} <small>°C</small></dd></div><div><dt>Kelembapan</dt><dd>{currentReading?.humidity??'—'} <small>% RH</small></dd></div></dl>
    <p className="wh-reading-status" role="status">{currentReading?currentReading.time+' · '+currentReading.label:'Pilih pembacaan untuk memulai.'}</p>
    <div className="wh-fields"><button className="wh-secondary" onClick={()=>readEnvironment(0)}>Baca contoh awal</button><button className="wh-secondary" onClick={()=>readEnvironment(1)}>Baca contoh berikutnya</button></div>
    <p className="wh-muted">Angka pada panel ini adalah contoh simulasi.</p>
   </>:panel==='wms'?<><p>Personel masuk lewat lobi. Pallet memakai jalur transfer barang yang terpisah.</p><div className="wh-flow">RM → Penimbangan<br/>PM primer → Primary Packaging<br/>PM sekunder → Secondary Packaging<br/>Secondary → Karantina FG → QA → Released → Pengiriman</div>
    <table><thead><tr><th>Lot</th><th>Status</th><th>Stok</th><th>Lokasi</th></tr></thead><tbody>{state.lots.map(l=><tr key={l.id}><td>{l.id}</td><td>{l.status}</td><td>{l.qty} {l.unit}</td><td>{l.location}</td></tr>)}</tbody></table>
    {!freePreview&&<><h3>Catatan tindakan lokal</h3><p>{state.evidence.filter(x=>x.accepted).length} diterima · {state.evidence.filter(x=>!x.accepted).length} ditahan · revision {state.revision}</p></>}
    <p className="wh-muted">Status dan jumlah pada tabel berasal dari persediaan latihan.</p>
   </>:<>
    {selectedStation?.id==='dispatch-docs'&&<p>Periksa contoh order, batch, jumlah dan penerima di meja ini. Gunakan stasiun Dispatch di bay pengiriman untuk meneruskan skenario.</p>}
    <label>Lot fisik<select aria-label="Lot fisik" value={lotId} onChange={e=>{setLotId(e.target.value);setBarcode('');}}>{state.lots.filter(l=>room==='fg'?l.kind==='FG':selectedStation?.id.includes('pm-')?l.kind.startsWith('PM'):l.kind==='RM').map(l=><option key={l.id} value={l.id}>{l.id} · {l.status}</option>)}</select></label>
    <div className="wh-label"><strong>{chosen.name}</strong><span>Lot {chosen.id} · Batch {chosen.batch}</span><code>{chosen.barcode}</code><span>{chosen.status} · {chosen.qty} {chosen.unit} · EXP {chosen.expiry}</span><span>Lokasi: {chosen.location} {chosen.artwork?' · Artwork '+chosen.artwork:''}</span><span>Dokumen: {chosen.sourceDocument||chosen.po}</span></div>
    <label>Barcode dipindai<input aria-label="Barcode dipindai" value={barcode} onChange={e=>setBarcode(e.target.value)} placeholder="Masukkan barcode pada label"/></label>
    <button className="wh-secondary" onClick={()=>{setBarcode(chosen.barcode);issue('scan',{barcode:chosen.barcode});}}>Pindai label fisik</button>
    <button className="wh-secondary" onClick={()=>issue('scan')}>Pindai barcode</button>
    {!readOnly&&<>
    <div className="wh-fields"><label>Kuantitas<input aria-label="Kuantitas" type="number" min="1" value={qty} onChange={e=>setQty(e.target.value)}/></label><label>Lokasi rak<select aria-label="Lokasi rak" value={location} onChange={e=>setLocation(e.target.value)}>{state.locations.map(l=><option key={l.id}>{l.id}</option>)}</select></label></div>
    <label>Jalur material<select aria-label="Jalur material" value={destination} onChange={e=>setDestination(e.target.value)}><option value="">Pilih jalur</option><option>RM_TO_WEIGHING</option><option>PM_TO_CORRIDOR_END</option><option>PM_TO_SECONDARY</option><option>FG_DISPATCH</option></select></label>
    <label>Penerima / fungsi tujuan<input aria-label="Penerima" value={receiver} onChange={e=>setReceiver(e.target.value)} placeholder="Nama akun sintetis / fungsi penerima"/></label>
    <label>Alasan keputusan / refleksi<input aria-label="Alasan keputusan" value={reason} onChange={e=>setReason(e.target.value)} placeholder="Jelaskan dasar tindakan Anda"/></label>
    <label className="wh-checkbox"><input type="checkbox" checked={documents} onChange={e=>setDocuments(e.target.checked)}/>Identitas, kemasan, kuantitas dan dokumen telah diperiksa</label>
    <div className="wh-commands">
     {selectedStation?.id==='receiving'&&<button onClick={()=>issue('receive')}>Terima sesuai PO</button>}
     {selectedStation?.id==='quarantine'&&<><button onClick={()=>issue('quarantine')}>Tempatkan di karantina</button><button onClick={()=>issue('sample_request')}>Minta sampling QC</button></>}
     {['rm-pick','pm-primary','pm-secondary'].includes(selectedStation?.id||'')&&<><button onClick={()=>issue('putaway')}>Konfirmasi lokasi rak</button><button onClick={()=>issue('pick')}>Picking sesuai permintaan</button><button onClick={()=>issue('transfer')}>Serah terima material</button></>}
     {selectedStation?.id==='fg-in'&&<button onClick={()=>issue('receive')}>Terima FG ke karantina</button>}
     {selectedStation?.id==='dispatch'&&<><button onClick={()=>issue('pick')}>Alokasikan FG</button><button onClick={()=>issue('dispatch')}>Verifikasi dispatch</button></>}
    </div>
    </>}
    <p role="status">{visiblePrompt}</p>
    <p className="wh-muted">Label, jumlah, dan dokumen di panel ini memakai data latihan.</p>
   </>}
  </section>}
  

  <output hidden className="wh-metrics" aria-label="Posisi pratinjau" data-blocked={blocked} data-room={room} data-x={metrics.x} data-z={metrics.z} data-yaw={metrics.yaw}>{room} · x {Number(metrics.x||0).toFixed(1)} z {Number(metrics.z||0).toFixed(1)}</output>
 </div>:null;
 return hosted?<>{renderWorld(world,false,active?ui:undefined)}<Html wrapperClass="warehouse-host-overlay" onOcclude={()=>{}} style={{position:'absolute',inset:0,width:'100%',height:'100%',pointerEvents:'none'}}>{overlay}</Html></>:<div className="warehouse-host-root" onPointerDown={lookStart} onPointerMove={lookMove} onPointerUp={()=>look.current=null} onPointerCancel={()=>look.current=null}>{renderWorld(world,false,active?ui:undefined)}{overlay}</div>;
}
let audio:AudioContext|undefined;
function scannerBeep(){try{audio??=new AudioContext();void audio.resume();const oscillator=audio.createOscillator(),gain=audio.createGain();oscillator.frequency.value=1150;gain.gain.value=.025;oscillator.connect(gain);gain.connect(audio.destination);oscillator.start();gain.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+.09);oscillator.stop(audio.currentTime+.1);}catch{}}
