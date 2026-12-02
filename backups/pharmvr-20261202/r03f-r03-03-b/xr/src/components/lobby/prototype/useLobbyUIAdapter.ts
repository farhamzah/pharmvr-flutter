import {useEffect,useRef,useState} from 'react';
import {useAppStore} from '../../../stores/useAppStore';
import {useRequiredSceneDevices,sceneDeviceStatus} from '../../scene-ui/SceneDeviceControls';
import {resetSceneUIDwell,useSceneInputScope} from '../../scene-ui/sceneInputScope';
import {sceneUIPaging,xrPhaseLabel,type SceneUIAction,type SceneUIModel,type SceneUIPage,type SceneUIPanel} from '../../scene-ui/sceneUI';
import type {PresentationControlsValue} from '../../../features/player-resume-r01/PresentationControls';
import {speakVira,stopVira} from '../../../features/vira/ViraSpeechService';
import {getFactoryViraAnswer} from '../factory/factoryGuide';
import {neutralInstruction,type LobbyDestination,type NeutralStep} from './LobbyToolbar';
import {progressSections,progressMessage,progressValue,type ProgressView} from './arrivalProgress';
import {tabletStations} from './TabletExhibit';
import type {Target} from './arrivalLayout';

type Props={active:boolean;preview:boolean;location:string;panel:SceneUIPanel;setPanel:(panel:SceneUIPanel)=>void;
 step:NeutralStep;audioEnabled:boolean;subtitles:boolean;motionPlaying?:boolean;caption:string;busy:boolean;reason:string;
 progress:ProgressView;at:Target|null;status:string;controls?:PresentationControlsValue;presentationError?:string;
 clearInput:()=>void;onDestination:(id:LobbyDestination)=>void;onTrainingPreparation?:()=>void;onOpenStudentProgress?:()=>void;onObject:()=>void;onRefresh:()=>void;
 onStart:()=>void;onNext:()=>void;onEnd:()=>void;onAudio:()=>void;onSubtitles:()=>void;onMotion?:()=>void;onSpeak:()=>void};
const help=[
 'Pilih dengan tap atau klik. Di Quest, arahkan ray controller dan tekan trigger. Satu aktivasi menjalankan satu tindakan.',
 'Layar: drag untuk melihat, WASD atau joystick untuk bergerak. Di XR, gunakan titik teleport aman dan snap turn.',
 'Gaze: arahkan pandangan sampai ring penuh. Alihkan pandangan untuk membatalkan. Setelah panel berubah, lihat keluar dari target dahulu sebelum memilih lagi.',
 'Keyboard: Tab memindahkan fokus. Saat panel terbuka, tombol panah menggulir panel dan pemain berhenti. Jeda atau Esc menjeda kegiatan; Lanjutkan tetap memeriksa akses akun.',
 'Beristirahat bila tidak nyaman. Waktu dan penilaian resmi tetap mengikuti server.'
];
const neutralReplies=[
 ['Bagaimana memilih?',help[0]],['Bagaimana berpindah?',help[1]],['Bagaimana menjeda?',help[4]+' Gunakan Jeda, lalu Lanjutkan untuk kembali.']
];
export function useLobbyUIAdapter(p:Props):SceneUIModel{
 const platform=useAppStore(s=>s.platform),immersive=useAppStore(s=>s.isVRActive);
 const [dwellMs,setDwellMs]=useState(1200),[pageIndex,setPageIndex]=useState(0),[reply,setReply]=useState('Saya Vira. Saya dapat membantu kontrol, pilihan tujuan, dan pertanyaan tentang fasilitas.');
 const [thinking,setThinking]=useState(false);const request=useRef(0),live=useRef(true),latest=useRef(p);latest.current=p;
 const devices=useRequiredSceneDevices(),{session,stereo,fullscreen,androidChrome}=devices;
 const fallbackSeen=useRef(0);
 useEffect(()=>{if(stereo.fallbackRevision!==fallbackSeen.current){fallbackSeen.current=stereo.fallbackRevision;if(p.active){p.clearInput();p.setPanel('settings');}}},[stereo.fallbackRevision,p.active]);
 const paused=Boolean(p.controls?.paused),modal=paused||p.panel!==null;
 const revision=`${p.location}:${paused?'pause':p.panel??'closed'}:${pageIndex}`;
 useSceneInputScope(p.active,'lobby-premium',modal,revision,dwellMs);
 useEffect(()=>{setPageIndex(0);p.clearInput();},[p.panel,paused]);
 useEffect(()=>{live.current=true;return()=>{live.current=false;++request.current;stopVira();};},[]);
 useEffect(()=>{if(!p.active){++request.current;setThinking(false);}},[p.active]);
 const askVira=(question:string)=>{
  if(paused||thinking)return;const generation=++request.current;setThinking(true);
  const neutral=neutralReplies.find(([q])=>q===question);
  void Promise.resolve().then(()=>neutral?.[1]??getFactoryViraAnswer(question)).then(answer=>{
   if(!live.current||request.current!==generation)return;setReply(answer);if(latest.current.audioEnabled)speakVira(answer);
  }).catch(()=>{if(live.current)setReply('Jawaban belum tersedia. Coba petunjuk kontrol atau pertanyaan lain.');}).finally(()=>{if(live.current)setThinking(false);});
 };
 const a=(id:string,label:string,extra:Partial<SceneUIAction>={}):SceneUIAction=>({id,label,...extra});
 const pause=a(paused?'resume':'pause',p.controls?.checking?'Memeriksa akses…':paused?'Lanjutkan':'Jeda',{disabled:!p.controls||p.controls.checking,primary:true});
 const toolbar=[a('menu','Menu',{disabled:p.busy||paused}),a('task','Tugas',{disabled:p.busy||paused}),a('vira','Vira',{disabled:p.busy||paused}),pause,
  a('back','Kembali',{disabled:!p.panel||paused}),
  a(immersive?'vr:exit':'vr:enter',immersive?'Keluar VR':'Masuk VR',{detail:session.state.message,disabled:immersive?session.state.ending:paused||p.busy||!session.state.supported||session.state.phase==='starting'}),
  a('stereo:exit','Keluar pratinjau',{disabled:!stereo.enabled})];
 let page:SceneUIPage={id:p.panel??'closed',title:'Menu Lobby Premium',body:[],actions:[]};
 if(p.panel==='menu')page={id:'menu',title:'Pilih perjalanan Anda',body:['Pilih dari panel atau jelajahi ruang. Akses dan progres resmi tetap mengikuti data server.'],actions:[
  a('destination:learning','Jelajahi Gallery',{detail:'Pameran mesin dan alat laboratorium',disabled:p.busy}),
  ...(p.onTrainingPreparation?[a('training:preparation','Persiapan di Student',{detail:'Materi dan pretest',disabled:p.busy})]:[]),a('destination:progress','Progres Saya',{detail:'Monitor data server',disabled:p.busy}),a('destination:factory','Jelajah Pabrik',{detail:'Factory Lobby',disabled:p.busy}),
  a('task','Tugas dan kontrol singkat'),a('help','Bantuan kontrol'),a('settings','Pengaturan'),a('modes','Belajar, Latihan, Asesmen')],status:p.reason?{kind:'unavailable',text:p.reason}:p.busy?{kind:'loading',text:'Memeriksa tujuan…'}:undefined};
 if(p.panel==='task'){
  const label=({idle:'Coba kontrol singkat',select:'Pilih bentuk',move:'Pindah ke tanda',return:'Kembali ke titik awal',pause:'Buka Jeda',resume:'Lanjutkan melalui menu Jeda',complete:'Selesai'} as const)[p.step];
  page={id:'task',title:'Tugas aktif',body:[neutralInstruction[p.step],'Orientasi kontrol ini hanya memilih bentuk, pindah/kembali, dan Jeda/bantuan. Tidak dinilai dan tidak mengirim progres materi.'],actions:[a(p.step==='idle'?'neutral:start':p.step==='pause'?'pause':'neutral:next',label,{disabled:p.step==='resume',primary:true}),a('neutral:end','Akhiri orientasi kontrol'),a('vira:speak','Ulangi petunjuk Vira',{disabled:!p.audioEnabled})]};
 }
 if(p.panel==='help')page={id:'help',title:'Bantuan kontrol',body:help,actions:[a('settings','Pengaturan perangkat')]};
 if(p.panel==='modes')page={id:'modes',title:'Belajar, Latihan, Asesmen',body:['Belajar: demonstrasi dan petunjuk bertahap.','Latihan: mencoba dengan bantuan sesuai aturan kegiatan.','Asesmen: instruksi teknis tanpa petunjuk jawaban materi.','Mode dan hak masuk ditentukan oleh modul serta server. Draf lokal bukan nilai atau bukti penyelesaian.'],actions:[]};
 if(p.panel==='settings')page={id:'settings',title:'Pengaturan',body:[
  'Viewport memenuhi area aplikasi sejak awal. Fullscreen browser berbeda dari immersive VR.',
  `Layar penuh browser ${fullscreen?'aktif':'tidak aktif'}. Gunakan satu tombol Layar penuh di sisi layar; fitur ini berbeda dari immersive VR.`,
  `Immersive VR · ${xrPhaseLabel[session.state.phase]}. ${session.state.message}`,
  androidChrome?stereo.message:'Cardboard tersedia melalui Android dengan Chrome dan sensor orientasi.',`Gaze ${dwellMs/1000} detik. Quest memakai teleport dan snap turn sebagai kontrol awal.`
 ],actions:[a('audio',`Audio ${p.audioEnabled?'aktif':'nonaktif'}`,{pressed:p.audioEnabled}),a('subtitles',`Subtitel ${p.subtitles?'aktif':'nonaktif'}`,{pressed:p.subtitles}),
  ...(p.onMotion?[a('motion',`Animasi pameran ${p.motionPlaying?'aktif':'dijeda'}`,{pressed:p.motionPlaying})]:[]),
  a(immersive?'vr:exit':'vr:enter',session.state.ending?'Mengakhiri VR…':session.state.phase==='starting'?'Memulai VR…':immersive?'Keluar VR':'Masuk VR',{disabled:session.state.ending||session.state.phase==='starting'||!immersive&&!session.state.supported||stereo.enabled}),
  a('vr:check','Periksa dukungan VR',{disabled:immersive||session.state.phase==='starting'}),
  a(stereo.enabled?'stereo:exit':'stereo:enter',stereo.enabled?'Keluar Cardboard':'Cardboard',{disabled:immersive||stereo.busy||!stereo.enabled&&(!stereo.supported||!androidChrome)}),
  a('dwell',`Durasi gaze: ${dwellMs/1000} detik`)]};
 if(p.panel==='vira')page={id:'vira',title:'Vira · bantuan',body:[reply],actions:[...neutralReplies.map(([q],i)=>a('vira:q'+i,q,{disabled:thinking})),a('vira:repeat','Bacakan jawaban',{disabled:!p.audioEnabled||thinking})],status:thinking?{kind:'loading',text:'Vira menyiapkan jawaban…'}:undefined};
 if(p.panel==='monitor'){
  const status=p.progress.status;
  page={id:'monitor',title:'Progres Saya',
   body:[progressMessage[status],...progressSections.flatMap(({fields})=>fields.map(([key,label])=>label+': '+progressValue(p.progress,key)))],
   actions:[
    ...(p.onOpenStudentProgress?[a('progress:student',status==='sign_in'?'Buka Student Web':'Lihat progres di Student')]:[]),
    ...(status==='unavailable'||status==='ready'||status==='partial'?[a('progress:refresh','Muat ulang')]:[]),
   ]};
 }
 if(p.panel==='exhibit'||p.panel==='gallery')page={id:p.panel,title:p.panel==='exhibit'?'Pameran Lobby':'Artefak galeri',body:p.panel==='exhibit'?['Instalasi orientasi memperlihatkan segmen transfer, kompresi dan pemeriksaan tablet secara konseptual.',...tabletStations]:['Amati bentuk dan permukaan artefak tablet. Apa yang berubah dari bahan awal sampai tablet, dan bagian mana yang ingin Anda pelajari?','Refleksi orientasi ini tidak mengirim progres.'],actions:[]};
 if(paused)page={id:'pause',title:'Simulasi dijeda',body:['Gerak, animasi dan suara dijeda. Head tracking serta menu XR tetap berjalan.','Waktu sesi dan penilaian resmi tetap mengikuti server. Lanjutkan memeriksa akses akun.'],actions:[pause,a('vr:exit','Keluar VR',{disabled:!immersive||session.state.ending}),a('stereo:exit','Kembali ke layar HP',{disabled:!stereo.enabled})],status:p.presentationError?{kind:'error',text:p.presentationError}:p.controls?.checking?{kind:'loading',text:'Memeriksa akses akun…'}:undefined};
 const xrPage=sceneUIPaging(page,pageIndex);
 const dispatch=(id:string)=>{
  const declared=[...toolbar,...page.actions,xrPage.previous,xrPage.next].find(item=>item.id===id);
  if(declared?.disabled)return;
  if(p.busy&&!['close','back','vr:exit','stereo:exit'].includes(id))return;
  if(paused&&!['resume','vr:exit','stereo:exit','page:prev','page:next'].includes(id))return;
  p.clearInput();
  if(id==='page:prev'||id==='page:next'){setPageIndex(id==='page:prev'?Math.max(0,xrPage.index-1):Math.min(xrPage.count-1,xrPage.index+1));resetSceneUIDwell();return;}
  if(['menu','task','help','settings','modes','vira'].includes(id)){p.setPanel(p.panel===id?null:id as SceneUIPanel);return;}
  if(id==='close'){p.setPanel(null);return;}
  if(id==='back'){p.setPanel(p.panel==='menu'?null:'menu');return;}
  if(id.startsWith('destination:')){p.onDestination(id.slice(12) as LobbyDestination);return;}
  if(id==='training:preparation'){p.onTrainingPreparation?.();return;}
  if(id==='object'){p.onObject();return;}
  if(id==='pause'){p.controls?.pause();return;}
  if(id==='resume'){p.controls?.resume();return;}
  if(id==='neutral:start'){p.setPanel(null);requestAnimationFrame(()=>{if(latest.current.active)latest.current.onStart();});return;}
  if(id==='neutral:next'){p.setPanel(null);requestAnimationFrame(()=>{if(latest.current.active)latest.current.onNext();});return;}
  if(id==='neutral:end'){p.setPanel(null);p.onEnd();return;}
  if(id==='audio'){p.onAudio();return;}if(id==='subtitles'){p.onSubtitles();return;}if(id==='motion'){p.onMotion?.();return;}
  if(id==='vr:enter'){p.setPanel(null);resetSceneUIDwell();void session.enter();return;}if(id==='vr:exit'){void session.exit();return;}if(id==='vr:check'){void session.check();return;}
  if(id==='stereo:enter'){if(!androidChrome)return;p.setPanel(null);resetSceneUIDwell();void stereo.enter();return;}if(id==='stereo:exit'){stereo.exit();p.setPanel(null);return;}
  if(id==='dwell'){setDwellMs(v=>v===1200?1800:v===1800?2400:1200);resetSceneUIDwell();return;}
  if(id==='progress:student'){p.onOpenStudentProgress?.();return;}
  if(id==='progress:refresh'){p.onRefresh();return;}if(id==='vira:speak'){p.onSpeak();return;}if(id==='vira:repeat'){if(p.audioEnabled)speakVira(reply);return;}
  if(id.startsWith('vira:q'))askVira(neutralReplies[Number(id.slice(6))]?.[0]??'Bagaimana memilih?');
 };
 const taskActive=p.step!=='idle'&&p.step!=='complete';
 return {id:'lobby-premium',location:p.location,mode:p.preview?'Pratinjau lokal · tanpa data akun':'Orientasi kontrol · data resmi dari server',task:neutralInstruction[p.step],caption:p.subtitles?p.caption:'',panel:p.panel,modal,paused,immersive,stereo:platform==='cardboard',busy:p.busy||thinking,dwellMs,pageIndex,revision,toolbar,page,
  context:taskActive?a('task','Lanjutkan kontrol'):p.at&&!['factoryEntry','trainingEntry','progressEntry'].includes(p.at)?a('object',p.at==='monitor'?'Baca Monitor':p.at==='vira'?'Buka Vira':'Aksi objek',{detail:p.status}):undefined,
  dispatch,setPage:(value)=>{setPageIndex(value);resetSceneUIDwell();},clearInput:p.clearInput,askVira,session,xrPage,deviceStatus:sceneDeviceStatus(devices)};
}
