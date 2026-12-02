import {Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState, type ReactNode} from 'react';
import {createRoot} from 'react-dom/client';
import {BrowserRouter, useLocation, useNavigate} from 'react-router-dom';
import {configureTextBuilder} from 'troika-three-text';
import WebXRPolyfill from 'webxr-polyfill';
import font from 'gl-matrix/docs/fonts/OpenSans-Regular-webfont.woff?url';
import PharmVRXRCanvas from '../../components/xr/PharmVRXRCanvas';
import {SceneDeviceProvider} from '../../components/scene-ui/SceneDeviceControls';
import ArrivalPrototype from '../../components/lobby/prototype/ArrivalPrototype';
import {FactoryLobby} from '../../components/lobby/factory/FactoryLobby';
import Gallery from '../learning-gallery-r01/LearningGalleryExperience';
import {factoryConnectionPose} from '../../components/lobby/factoryConnection';
import type {LobbyPose} from '../../components/lobby/factory/factoryLayout';
import {FACTORY_LOBBY_PATH, isFactoryLobbyPath, isPremiumLobbyPath, PREMIUM_LOBBY_PATH} from '../../data/lobbyRoutes';
import {setPresentationPaused} from '../player-resume-r01/presentationPause';
import {rdSafeFactoryReturnPose} from '../rd-complex-r01/rdConnection';
import {useAppStore} from '../../stores/useAppStore';
import {useDeviceModeStore} from '../../stores/useDeviceModeStore';
import {readRdReviewPose,saveRdReviewPose} from './checkpoint';
import './review.css';
import '../../components/lobby/prototype/arrival.css';
import '../rd-p1-local/pilot.css';

const Rnd = lazy(() => import('../rd-complex-r01/RdSharedHost'));
const Eln = lazy(() => import('../eln-f/ElnSyncPanel'));
const local = location.hostname === '127.0.0.1' || location.hostname === 'localhost';
const scenePath = '/scene/rnd-machine-explorer';
const galleryPath = '/learning-gallery';
const authority = 'navigation-review-local';
const live = () => !document.hidden;
const galleryAccess = async () => ({state:'ready',reason:'Jelajah lokal.'} as const);
const factoryAccess: React.ComponentProps<typeof FactoryLobby>['checkAccess'] = async portal =>
  portal.id === 'rnd' || portal.id === 'premium'
    ? {state:'ready',reason:'Akses pratinjau lokal.'}
    : {state:'unavailable',reason:'Gunakan pintu R&D untuk penelaahan ini.'};
const keep = () => {};

function Review() {
  const route=useLocation(),navigate=useNavigate();
  const firstRoute=useRef(route.key);
  const [paused,updatePause]=useState(false);
  const [rdCovered,setRdCovered]=useState(false);
  const controls=useMemo(()=>({
    paused,checking:false,
    pause:()=>{setPresentationPaused(true);updatePause(true);},
    resume:()=>{setPresentationPaused(false);updatePause(false);},
  }),[paused]);
  const premium=isPremiumLobbyPath(route.pathname);
  const factory=isFactoryLobbyPath(route.pathname);
  const gallery=route.pathname===galleryPath;
  const rnd=!premium&&!factory&&!gallery;
  const query=new URLSearchParams(route.search);
  const returnFromRnd=Boolean(route.state?.returnFromRnd);
  const factoryStart=useMemo(()=>returnFromRnd?rdSafeFactoryReturnPose(route.state?.fromRnd):factoryConnectionPose(route.state?.factoryArrival,true),[route.state,returnFromRnd]);
  const premiumStart=useMemo(()=>factoryConnectionPose(route.state?.premiumArrival,false),[route.state]);
  const checkpoint=useMemo(()=>rnd&&!route.search?readRdReviewPose():undefined,[rnd,route.key,route.search]);
  const factoryArrival=route.key!==firstRoute.current?route.state?.fromFactory:undefined;

  const toArea=useCallback((destination:'atrium'|'factory',pose?:LobbyPose)=>{
    if(destination==='factory')navigate(FACTORY_LOBBY_PATH,{state:{factoryArrival:pose}});
    else navigate(PREMIUM_LOBBY_PATH,{state:{fromFactory:true,premiumArrival:pose}});
  },[navigate]);
  const showFactory=useCallback((pose?:LobbyPose)=>{
    navigate(FACTORY_LOBBY_PATH,{state:{returnFromRnd:true,fromRnd:pose}});
  },[navigate]);
  const showRnd=useCallback((_room:'rnd',pose:LobbyPose)=>{
    navigate(scenePath,{state:{fromFactory:pose}});
  },[navigate]);
  const showPremium=useCallback(()=>navigate(PREMIUM_LOBBY_PATH,{state:{fromGallery:true}}),[navigate]);

  useEffect(()=>{
    const release=()=>window.dispatchEvent(new Event('blur'));
    release();
  },[route.pathname]);

  const content=<main className="rd-shell nav-review">
    <FactoryLobby active={factory}
      initialPose={factoryStart}
      returningFromReview={returnFromRnd?'rnd':undefined}
      authorityContext={authority} checkAccess={factoryAccess} onEnter={keep}
      onReturn={pose=>toArea('atrium',pose)} onEnterReview={showRnd}
      renderWorld={(factoryWorld,factoryCovered,factoryUI)=><ArrivalPrototype active={premium} preview
        presentationControls={controls} onChangeArea={toArea}
        returningFromFactory={Boolean(route.state?.fromFactory)&&premium}
        returnPose={premiumStart}
        returningFromTraining={Boolean(route.state?.fromGallery)&&premium}
        checkTrainingAccess={galleryAccess} onEnterTraining={()=>navigate(galleryPath)}
        renderWorld={(arrival,render)=>{
          const draw=(extra?:ReactNode,covered?:boolean,roomUI?:typeof factoryUI)=><PharmVRXRCanvas
            sceneUI={render.sceneUI} roomUI={factoryUI??roomUI} sceneOwnsUI={rnd}
            arrival={rnd?<Rnd live={live} integratedProjects initialPose={factoryArrival} onCovered={setRdCovered} onReturn={showFactory}
              checkpointPose={checkpoint} onCheckpoint={saveRdReviewPose}
              releaseStart={factoryArrival?undefined:query.has('lab')?'testing':query.get('view')==='particle'?'particle':'reception'}/>:extra??factoryWorld??arrival}
            arrivalFade={rnd?rdCovered:Boolean(render.covered||factoryCovered||covered)} presentationControls={controls}/>;
          return <Gallery active={gallery} initialView="gallery" onReturn={showPremium} renderWorld={draw}/>;
        }}/>}/>
    {rnd&&<Suspense fallback={null}><Eln/></Suspense>}
  </main>;
  return <SceneDeviceProvider active controls={controls}>{content}</SceneDeviceProvider>;
}

if(local){
  configureTextBuilder({defaultFontURL:font});
  if(!navigator.xr)new WebXRPolyfill({allowCardboardOnDesktop:false});
  const platform=matchMedia('(pointer:coarse)').matches?'mobile':'desktop';
  useAppStore.setState({platform});useDeviceModeStore.getState().setDeviceMode(platform);
  createRoot(document.getElementById('root')!).render(<BrowserRouter><Review/></BrowserRouter>);
}else{
  createRoot(document.getElementById('root')!).render(<p>Pratinjau navigasi tersedia melalui localhost.</p>);
}
