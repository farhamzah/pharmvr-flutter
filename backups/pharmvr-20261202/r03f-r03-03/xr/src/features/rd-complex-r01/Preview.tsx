import {useRdAudio} from './audio';
import {Suspense,useCallback,useEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {BrowserRouter} from 'react-router-dom';
import {configureTextBuilder} from 'troika-three-text';
import localFont from 'gl-matrix/docs/fonts/OpenSans-Regular-webfont.woff?url';
import PharmVRXRCanvas from '../../components/xr/PharmVRXRCanvas';
import {SceneDeviceProvider,useRequiredSceneDevices} from '../../components/scene-ui/SceneDeviceControls';
import {SceneScreenPresenter} from '../../components/scene-ui/SceneScreenPresenter';
import {useRoomUIAdapter} from '../../components/scene-ui/useRoomUIAdapter';
import type {SceneUIPanel} from '../../components/scene-ui/sceneUI';
import {PremiumMoveStick} from '../../components/navigation/PremiumTouchControls';
import {FactoryLobby} from '../../components/lobby/factory/FactoryLobby';
import {factoryDestinations,portals,sceneReturnPose,type FactoryScene} from '../../components/lobby/factory/factoryLayout';
import type {DoorDecision} from '../../components/lobby/factory/FactoryHud';
import {useAppStore} from '../../stores/useAppStore';
import {useDeviceModeStore} from '../../stores/useDeviceModeStore';
import {setPresentationPaused} from '../player-resume-r01/presentationPause';
import {useRd,clearInput,bindRdAdmission} from './store';
import {rooms} from './layout';
import RdWorld from './World';
import Panels,{stageTitles} from './Panels';
import './rd.css';

configureTextBuilder({defaultFontURL:localFont});
bindRdAdmission(()=>true); // Isolated preview entry only; this file is never imported by the authenticated host.
// Local preview destination only. The protected Factory source and all official guards remain untouched.
Object.assign(factoryDestinations,{rnd:{title:'R&D',detail:'LOCAL SYNTHETIC PROTOTYPE'}});
const rnd=portals.find(p=>p.id==='rnd')!;Object.assign(rnd,{scene:'rnd',description:'Prototipe R&D lokal / data sintetis'});
const phone=matchMedia('(pointer:coarse)').matches;
useAppStore.setState({platform:phone?'mobile':'desktop'});useDeviceModeStore.getState().setDeviceMode(phone?'mobile':'desktop');
Object.assign(window,{rdReviewReadback:()=>structuredClone(useRd.getState().study)});

function Review(){
 const q=useRd(),[view,setView]=useState<'rd'|'factory'>(new URLSearchParams(location.search).get('view')==='factory'?'factory':'rd'),[hud,setHud]=useState<SceneUIPanel>(null),action=useRef<()=>void>(()=>{}),[returned,setReturned]=useState(false);
 useRdAudio();
 const pause=useCallback(()=>{useRd.setState({paused:true});setPresentationPaused(true);clearInput();},[]);
 const resume=useCallback(()=>{useRd.setState({paused:false});setPresentationPaused(false);clearInput();},[]);
 const back=useCallback(()=>{clearInput();setReturned(true);setView('factory');setHud(null);useRd.setState({panel:null});},[]);
 useEffect(()=>{document.title='PharmVR | R&D Formulation Development';},[]);
 return <SceneDeviceProvider active controls={{paused:q.paused,checking:false,pause,resume}}>
 <Runtime view={view} setView={setView} hud={hud} setHud={setHud} action={action} back={back} returned={returned}/>
 </SceneDeviceProvider>;
}
function Runtime({view,setView,hud,setHud,action,back,returned}:{view:'rd'|'factory';setView:(v:'rd'|'factory')=>void;hud:SceneUIPanel;setHud:(p:SceneUIPanel)=>void;action:React.MutableRefObject<()=>void>;back:()=>void;returned:boolean}){
 const q=useRd(),s=q.study,active=view==='rd',platform=useAppStore(x=>x.platform),immersive=useAppStore(x=>x.isVRActive),devices=useRequiredSceneDevices();
 const currentRoom=rooms.find(r=>r.id===q.area),capture=useCallback((run:()=>void)=>{action.current=run;},[]);
 const ui=useRoomUIAdapter({active,id:'rd-complex',title:'R&D · '+(currentRoom?.name??'Reception'),mode:s.mode+' / DRAF LOKAL',task:'RD-'+String(s.step).padStart(2,'0')+' · '+stageTitles[s.step-1],caption:'SIM-TAB-001 · data sintetis · belum tersimpan di server',panel:q.paused?hud:q.panel??hud,setPanel:p=>{setHud(p);},clearInput,compactSpatial:true,onVira:()=>useRd.getState().open('vira'),actions:[
 {id:'map',label:'Peta tujuh ruang',run:()=>q.open('map')},{id:'journal',label:'Jurnal eksperimen',run:()=>q.open('journal')},
 {id:'audio',label:q.muted?'Aktifkan audio':'Matikan audio',run:()=>useRd.setState({muted:!q.muted})},
 {id:'return',label:'Kembali ke Factory Lobby',run:back},
 ],context:q.started&&!q.panel?{id:'use',label:q.cue,run:()=>action.current()}:undefined});
 useEffect(()=>{const key=(e:KeyboardEvent)=>{if(!active||e.repeat||e.key.toLowerCase()!=='e'||e.target instanceof Element&&e.target.closest('input,textarea,select,[contenteditable=true]'))return;if(q.started&&!q.paused&&!q.panel&&!hud)action.current();};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key);},[active,q.started,q.paused,q.panel,hud]);
 useEffect(()=>{useRd.setState({hudOpen:Boolean(active&&hud)});if(active&&hud)useRd.setState({panel:null});},[active,hud]);
 useEffect(()=>{if(!active)return;const blocked=Boolean(hud);document.body.dataset.rdHudModal=String(blocked);return()=>{delete document.body.dataset.rdHudModal;};},[active,hud]);
 const check=useCallback(async(p:typeof rnd):Promise<DoorDecision>=>p.id==='rnd'?{state:'ready',reason:'LOCAL SYNTHETIC REVIEW ONLY — bukan otorisasi sesi resmi'}:{state:'unavailable',reason:'Gunakan aplikasi resmi untuk ruangan lain; prototipe ini hanya R&D.'},[]);
 return <main className="rd-shell">
 <FactoryLobby active={!active} preview authorityContext="rd-local-synthetic-prototype" initialPose={returned?sceneReturnPose(rnd):{x:-9.4,z:6.28,yaw:Math.PI/2,pitch:0}} checkAccess={check}
  onReturn={()=>{setView('rd');q.open('welcome');}} onEnter={(scene:FactoryScene)=>{if(String(scene)==='rnd'){setView('rd');q.open(q.started?null:'welcome');}}}
  renderWorld={(factory,covered,factoryUi)=><PharmVRXRCanvas arrival={active?<RdWorld onReturn={back} onAction={capture}/>:factory} arrivalFade={covered} sceneUI={active?ui:factoryUi} sceneOwnsUI={active&&Boolean(q.panel)&&!q.paused&&(ui.immersive||ui.stereo)}/>}/>
 {active&&<><SceneScreenPresenter model={ui}/>{q.started&&!q.panel&&!q.paused&&!hud&&!immersive&&platform!=='cardboard'&&<><PremiumMoveStick className="rd-stick" locked={false} onMove={v=>useAppStore.setState({joystickMove:{x:v.x,y:-v.y}})}/><aside className="rd-hint"><span>{currentRoom?'AREA '+currentRoom.n:'R&D CORRIDOR'}</span><b>{currentRoom?.name??'Formulation Development Center'}</b><p>{s.candidate}-R01 · {s.status}</p></aside></>}<Panels spatial={ui.immersive||ui.stereo} onPause={devices.controls?.pause}/>{!ui.immersive&&!ui.stereo&&<div className="rd-local">PROTOTIPE LOKAL · BELUM TERSIMPAN DI LARAVEL</div>}</>}
 </main>;
}
createRoot(document.getElementById('root')!).render(<BrowserRouter><Suspense fallback={<p>Menyiapkan R&D…</p>}><Review/></Suspense></BrowserRouter>);
