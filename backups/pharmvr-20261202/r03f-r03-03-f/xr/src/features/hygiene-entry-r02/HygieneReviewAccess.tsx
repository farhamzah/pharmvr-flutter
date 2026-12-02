import { useEffect, useState, useSyncExternalStore, useRef, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { runtimeConfig } from '../../core/config/runtime';
import { readWebxrSubject, readWebxrAccess } from '../../core/auth/webxrAccess';
import { apiClient, AuthService, VrReadinessService } from '../../services/api/apiClient';
import { useSceneStore } from '../../stores/useSceneStore';
import { FACTORY_LOBBY_PATH } from '../../data/lobbyRoutes';
import { factoryPretestUrl } from '../../components/lobby/factory/factoryPretestAccess';
import { HYGIENE_ENTRY_REVIEW_PATH, hygieneEntryDecision, type HygieneEntryDecision } from './reviewPolicy';
import { emailFingerprint, GOWNING_REVIEW_PATH, ownerReviewDecision } from '../gowning-review-r01/ownerReviewPolicy';
import './reviewAccess.css';

import {SceneSpatialPanel} from '../../components/scene-ui/SceneSpatialPanel';
import Review from './HygieneEntryReview';
function useHygieneReviewAccess(active=true) {
  const entry=useRef(0),wasActive=useRef(false);
  if(active&&!wasActive.current)entry.current++;wasActive.current=active;
  const account=useSyncExternalStore(apiClient.subscribeAuthorization,apiClient.getAccountContext);
  const [result,setResult]=useState<{account:string;check:number;entry:number;decision:HygieneEntryDecision;ownerReviewAllowed:boolean}>();
  const [retry,setRetry]=useState(0);
  const staging=runtimeConfig.profile==='AUTHENTICATED_STAGING';
  useEffect(()=>{
    if(!active)return;
    const focus=()=>{if(!document.hidden)setRetry(x=>x+1);};
    window.addEventListener('focus',focus);
    return ()=>window.removeEventListener('focus',focus);
  },[active]);
  useEffect(()=>{
    if(!staging||!active)return;
    let current=true;
    const live=()=>current&&apiClient.getAccountContext()===account&&apiClient.getAuthDiagnostics().hasToken;
    const entering=entry.current;
    const settle=(decision:HygieneEntryDecision,ownerReviewAllowed=false)=>{if(live())setResult({account,check:retry,entry:entering,decision,ownerReviewAllowed});};
    async function check() {
      try {
        if(!live())return;
        const me=await AuthService.getMe();
        const user=readWebxrSubject(me);
        if(!live())return;
        const access=await AuthService.getAccess();
        if(!live())return;
        if(!user||readWebxrAccess(user,access).kind!=='official') {
          settle({state:'locked',reason:'Akun ini belum memiliki akses pembelajaran resmi.'});return;
        }
        const ownerReviewAllowed=ownerReviewDecision(runtimeConfig.profile,location.origin,me,access,await emailFingerprint(user.email));
        if(!live())return;
        await useSceneStore.getState().loadBackendScenes();
        if(!live())return;
        const registry=useSceneStore.getState();
        const scene=registry.backendScenes.find(x=>(x.canonical_slug||x.slug)==='hygiene');
        const ready=await VrReadinessService.getLaunchReadiness('hygiene');
        if(!live())return;
        settle(hygieneEntryDecision(registry.sceneRegistrySource,scene,ready?.success===true?ready.data:undefined),ownerReviewAllowed);
      }catch{
        settle({state:'locked',reason:'Pemeriksaan akses belum berhasil. Kembali ke pintu Produksi dan coba lagi.'});
      }
    }
    setResult(undefined);
    void check();return ()=>{current=false;};
  },[account,retry,staging,active]);
  return !staging?{state:'locked' as const,reason:'Review Hygiene hanya tersedia pada staging.'}
    :result?.account===account&&result.check===retry&&result.entry===entry.current?{...result.decision,ownerReviewAllowed:result.ownerReviewAllowed,account:result.account}:{state:'checking' as const,reason:'Memeriksa pretest dan akses Hygiene…'};
}

/** Mounted only below the unchanged authenticated application gate. */
export function FactoryHygieneReviewLink() {
  const access=useHygieneReviewAccess();
  return access.state==='ready'?<Link className="he-r02-factory-link" to={HYGIENE_ENTRY_REVIEW_PATH}>Masuk Hygiene R02</Link>:null;
}
export function AuthenticatedHygieneReview({onBack,active=true,renderWorld}:{onBack:()=>void;active?:boolean;renderWorld?:(world:ReactNode)=>ReactNode}) {
  const access=useHygieneReviewAccess(active);
  const ready=active&&access.state==='ready';
  const pretest=access.state==='pretest'?factoryPretestUrl(runtimeConfig.mainAppBaseUrl,'hygiene'):null;
  const blocked=<group><color attach="background" args={['#102e47']}/><SceneSpatialPanel id="hygiene-access" title="Akses Hygiene" text={access.reason} modal actions={[{id:'return',label:'Factory Lobby',run:onBack}]}/></group>;
  return <><Review active={ready} renderWorld={renderWorld?world=>renderWorld(active?(ready?world:blocked):null):undefined} onBack={onBack}
    onContinue={access.state==='ready'&&access.ownerReviewAllowed?()=>{
      if(apiClient.getAccountContext()!==access.account||!apiClient.getAuthDiagnostics().hasToken)return;
      window.location.assign(GOWNING_REVIEW_PATH+'?from=hygiene-entry-r02');
    }:undefined}/>
    {active&&!ready&&<main className="he-r02-route-message" style={{position:'fixed',inset:0}}>
      <h1>{access.reason}</h1>{pretest&&<a href={pretest}>Kerjakan pretest Hygiene</a>}
      <Link to={FACTORY_LOBBY_PATH}>Kembali ke Factory Lobby</Link>
    </main>}
  </>;
}
