import {useEffect,useState} from 'react';
import {useAppStore} from '../../stores/useAppStore';
import {sceneDeviceStatus,useRequiredSceneDevices} from './SceneDeviceControls';
import {resetSceneUIDwell,useSceneInputScope} from './sceneInputScope';
import {sceneUIPaging,type SceneUIAction,type SceneUIModel,type SceneUIPage,type SceneUIPanel} from './sceneUI';

export const isHudPanel=(panel:string|null|undefined)=>['menu','task','settings','help'].includes(panel??'');
export type RoomAction=SceneUIAction&{run:()=>void};
type Props={active:boolean;id:string;title:string;mode:string;task:string;caption?:string;panel:string|null|undefined;setPanel:(panel:SceneUIPanel)=>void;
 clearInput:()=>void;busy?:boolean;reason?:string;context?:RoomAction;actions:RoomAction[];onVira:()=>void;compactSpatial?:boolean};
/** Adapts existing room actions. Readiness, assessment and movement stay with their room owners. */
export function useRoomUIAdapter(p:Props):SceneUIModel{
 const devices=useRequiredSceneDevices(),{session,stereo,controls}=devices;
 const immersive=useAppStore(s=>s.isVRActive),platform=useAppStore(s=>s.platform),[pageIndex,setPageIndex]=useState(0);
 const paused=Boolean(controls?.paused),owned=isHudPanel(p.panel),modal=paused||owned,external=!paused&&Boolean(p.panel&&!owned);
 const revision=`${p.id}:${p.panel??'walk'}:${paused}:${pageIndex}`;
 useSceneInputScope(p.active&&(p.compactSpatial||!immersive&&platform!=='cardboard'||owned||paused),p.id+'-hud',modal||external,revision,1200);
 useEffect(()=>{setPageIndex(0);if(p.active)p.clearInput();},[p.panel,paused]);
 const a=(id:string,label:string,extra:Partial<SceneUIAction>={}):SceneUIAction=>({id,label,...extra});
 const pause=a(paused?'resume':'pause',controls?.checking?'Memeriksa akses…':paused?'Lanjutkan':'Jeda',{disabled:!controls||controls.checking,primary:true});
 const vr=a(immersive?'vr:exit':'vr:enter',immersive?'Keluar VR':'Masuk VR',{detail:session.state.message,disabled:immersive?session.state.ending:paused||Boolean(p.busy)||stereo.enabled||!session.state.supported||session.state.phase==='starting'});
 const toolbar=[a('menu','Menu',{disabled:paused||p.busy}),a('task','Tugas',{disabled:paused||p.busy}),a('vira','Vira',{disabled:paused||p.busy}),pause,vr,a('stereo:exit','Keluar Cardboard')];
 const roomActions=p.actions.map(({run,...action})=>({...action,id:'room:'+action.id}));
 const panel=owned?p.panel as SceneUIPanel:null;
 let page:SceneUIPage={id:panel??'walk',title:'Menu '+p.title,body:[p.task],actions:[...roomActions,a('task','Tugas'),a('vira','Vira'),a('settings','Pengaturan perangkat'),a('help','Bantuan kontrol')]};
 if(panel==='task')page={id:'task',title:'Tugas · '+p.title,body:[p.task],actions:roomActions};
 if(panel==='help')page={id:'help',title:'Bantuan kontrol',body:['WASD atau joystick kiri untuk bergerak. Seret di area kanan untuk melihat. Tekan E atau pilih aksi yang tersedia.','Quest: arahkan controller dan tekan trigger. Gaze: tatap sampai ring penuh; pindahkan arah pandang untuk memilih target berikutnya.','Menu dan tugas dapat ditutup. Jeda menghentikan kegiatan; Lanjutkan tetap memeriksa akses akun.'],actions:[a('settings','Pengaturan perangkat')]};
 if(panel==='settings')page={id:'settings',title:'Pengaturan perangkat',body:[session.state.message,devices.androidChrome?stereo.message:'Cardboard memerlukan Android dengan Chrome dan sensor orientasi.','Fullscreen browser berbeda dari immersive VR dan Cardboard. Gunakan satu tombol Layar penuh di sisi layar.'],actions:[vr,a('vr:check','Periksa dukungan VR',{disabled:immersive||session.state.phase==='starting'}),a(stereo.enabled?'stereo:exit':'stereo:enter',stereo.enabled?'Keluar Cardboard':'Cardboard',{disabled:immersive||stereo.busy||!stereo.enabled&&(!stereo.supported||!devices.androidChrome)})]};
 if(paused)page={id:'pause',title:'Simulasi dijeda',body:['Gerak, proses dan suara dijeda. Posisi terakhir tetap tersimpan pada tab ini. Waktu sesi resmi mengikuti server.','Lanjutkan memeriksa akses akun sebelum mengaktifkan gerak.'],actions:[pause,a('vr:exit','Keluar VR',{disabled:!immersive||session.state.ending}),a('stereo:exit','Keluar Cardboard',{disabled:!stereo.enabled})],status:devices.presentationError?{kind:'error',text:devices.presentationError}:controls?.checking?{kind:'loading',text:'Memeriksa akses akun…'}:undefined};
 const xrPage=sceneUIPaging(page,pageIndex);
 const dispatch=(id:string)=>{
  const action=[...toolbar,...page.actions,xrPage.previous,xrPage.next,p.context?{...p.context,id:'context'}:undefined].find(a=>a?.id===id);
  if(action?.disabled||p.busy&&!['close','back','vr:exit','stereo:exit'].includes(id)||paused&&!['resume','vr:exit','stereo:exit','page:prev','page:next'].includes(id))return;
  p.clearInput();
  if(id==='page:prev'||id==='page:next'){setPageIndex(id==='page:prev'?Math.max(0,xrPage.index-1):Math.min(xrPage.count-1,xrPage.index+1));resetSceneUIDwell();return;}
  if(['menu','task','help','settings'].includes(id)){p.setPanel(p.panel===id?null:id as SceneUIPanel);return;}
  if(id==='close'||id==='back'){p.setPanel(id==='back'&&panel!=='menu'?'menu':null);return;}
  if(id==='pause'){controls?.pause();return;}if(id==='resume'){controls?.resume();return;}
  if(id==='vira'){p.setPanel(null);p.onVira();return;}if(id==='context'){p.context?.run();return;}
  if(id.startsWith('room:')){const existing=p.actions.find(a=>a.id===id.slice(5));if(!existing||existing.disabled)return;p.setPanel(null);existing.run();return;}
  if(id==='vr:enter'){p.setPanel(null);resetSceneUIDwell();void session.enter();return;}if(id==='vr:exit'){void session.exit();return;}if(id==='vr:check'){void session.check();return;}
  if(id==='stereo:enter'){if(!devices.androidChrome||!stereo.supported)return;p.setPanel(null);resetSceneUIDwell();void stereo.enter();return;}if(id==='stereo:exit'){stereo.exit();p.setPanel(null);return;}
 };
 return {id:p.id,location:p.title,mode:p.mode,task:p.task,caption:p.caption??'',panel,modal,externalModal:external,paused,immersive,stereo:platform==='cardboard',busy:Boolean(p.busy),compactSpatial:p.compactSpatial,dwellMs:1200,pageIndex,revision,toolbar,page,
 context:p.context?{...p.context,id:'context'}:undefined,dispatch,setPage:setPageIndex,clearInput:p.clearInput,askVira:()=>p.onVira(),session,xrPage,deviceStatus:sceneDeviceStatus(devices)};
}
