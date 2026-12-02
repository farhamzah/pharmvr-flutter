import {createContext,useCallback,useEffect,useSyncExternalStore} from 'react';
import {apiClient,AuthService} from '../../services/api/apiClient';
import {readWebxrAccess,readWebxrSubject} from '../../core/auth/webxrAccess';
import {isLobbyAreaPath,isPremiumLobbyPath} from '../../data/lobbyRoutes';
import {readGalleryAdminPreview} from '../learning-gallery-r01/adminGalleryPreview';
import {LEARNING_GALLERY_PATH} from '../learning-gallery-r01/content';
import {useSceneStore} from '../../stores/useSceneStore';
import {isPresentationPaused,setPresentationPaused,subscribePresentationPause} from '../player-resume-r01/presentationPause';
import type {DoorDecision} from '../../components/lobby/factory/FactoryHud';

export const PublicLobbyContext=createContext(false);
/** A room presented under a Lobby URL still requires the original room gate. */
export function isPublicLobbyRoute(path:string,state?:unknown):boolean {
  const value=state&&typeof state==='object'?state as Record<string,unknown>:null;
  return isLobbyAreaPath(path)&&!value?.factoryReviewRoom&&value?.learningGallery!==true;
}

export function isPublicLearningGalleryRoute(path:string,search:string,state?:unknown):boolean {
  if(path===LEARNING_GALLERY_PATH){
    const preview=readGalleryAdminPreview(path,search);
    return preview===undefined?!new URLSearchParams(search).has('room'):preview?.room==='gallery'&&preview.mode==='free';
  }
  const value=state&&typeof state==='object'?state as Record<string,unknown>:null;
  return isPremiumLobbyPath(path)&&value?.learningGallery===true&&!value?.factoryReviewRoom;
}

/** Explicit door check only. Visitors never fetch the protected scene catalog. */
export async function checkPublicLobbyActor():Promise<DoorDecision|null> {
  const {pathname:path,search}=window.location;
  const isExploration=()=>isPublicLobbyRoute(path,window.history.state?.usr)||isPublicLearningGalleryRoute(path,search,window.history.state?.usr);
  if(!isExploration())return {state:'locked',reason:'Periksa kembali akses ruangan dari Lobby.'};
  await apiClient.bootstrapAuthFromUrl();
  if(!apiClient.getAuthDiagnostics().hasToken)return {state:'locked',reason:'Masuk melalui aplikasi PharmVR untuk memeriksa prasyarat dan pretest ruangan.'};
  const context=apiClient.getAuthorizationContext();
  const current=()=>apiClient.getAuthDiagnostics().hasToken&&apiClient.getAuthorizationContext()===context&&window.location.pathname===path&&window.location.search===search&&isExploration();
  try {
    const user=readWebxrSubject(await AuthService.getMe());
    if(!current()||!user)return {state:'locked',reason:'Akun belum dapat diverifikasi. Lobby tetap dapat dijelajahi.'};
    const access=readWebxrAccess(user,await AuthService.getAccess());
    if(!current())return {state:'locked',reason:'Akses berubah. Periksa ruangan kembali.'};
    if(access.kind!=='official') {apiClient.setOfficialSceneAccess(context,false);return {state:'locked',reason:'Akses belajar ruangan belum diizinkan. Periksa akun dan prasyarat di aplikasi PharmVR.'};}
    apiClient.setOfficialSceneAccess(context,true);
    await useSceneStore.getState().loadBackendScenes();
    if(!current()||useSceneStore.getState().sceneRegistrySource!=='backend')return {state:'locked',reason:'Prasyarat ruangan belum dapat dipastikan. Silakan periksa kembali.'};
    return null;
  } catch {return {state:'locked',reason:'Akses ruangan belum dapat dipastikan. Lobby tetap dapat dijelajahi.'};}
}

/** Public presentation has no learner identity, progress readback, or account bookmark. */
export function usePublicLobbyControls(active:boolean) {
  const paused=useSyncExternalStore(subscribePresentationPause,isPresentationPaused);
  const pause=useCallback(()=>{if(active)setPresentationPaused(true);},[active]);
  const resume=useCallback(()=>{if(active)setPresentationPaused(false);},[active]);
  useEffect(()=>{
    if(!active)return;
    setPresentationPaused(false);
    const hide=()=>{if(document.hidden)pause();};
    const key=(e:KeyboardEvent)=>{if(e.key==='Escape'&&!e.repeat&&!(e.target instanceof Element&&e.target.closest('[data-lobby-dialog]'))){e.preventDefault();isPresentationPaused()?resume():pause();}};
    const reset=()=>setPresentationPaused(false);
    const unsubscribe=apiClient.subscribeAuthorization(reset);
    document.addEventListener('visibilitychange',hide);window.addEventListener('keydown',key);
    return()=>{unsubscribe();document.removeEventListener('visibilitychange',hide);window.removeEventListener('keydown',key);setPresentationPaused(false);};
  },[active,pause,resume]);
  return active?{paused,checking:false,pause,resume}:undefined;
}
