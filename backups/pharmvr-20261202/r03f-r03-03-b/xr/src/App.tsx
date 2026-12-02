import {PremiumActionButton} from './components/navigation/PremiumTouchControls';
import {readTechnicalTrainingAccess,technicalTrainingScopeValid,type TechnicalTrainingScope} from './core/auth/webxrAccess';
import {VrContextError,prepareVrContext,readSavedVrContext,VrContextChoiceUI,getVrChoice,subscribeVrChoice,cancelInvalidVrChoice,type VrContextAdmission} from './features/obe-vr-context-r01/context';
import {PublicLobbyContext,isPublicLobbyRoute,isPublicLearningGalleryRoute,checkPublicLobbyActor,usePublicLobbyControls} from './features/public-lobby-r01/publicLobby';
import {isPresentationPaused} from './features/player-resume-r01/presentationPause';
import {studentTrainingDestination} from './features/obe-training-r01/trainingNavigation';
import {hasTrainingFinishAttempt,inspectTrainingFinish,openTrainingPosttest,type TrainingFinishChoice} from './features/obe-training-r01/trainingFinishHandoff';
import {SessionTransitionPanel} from './features/session-transition-r01/SessionTransitionPanel';
import {canReplaceCurrent,canResumeCurrent,projectOwnedCurrent,sameCurrent,targetModuleKey,positiveSessionId,knownSceneTitle,type TransitionPrompt} from './features/session-transition-r01/sessionTransition';
import {readQaReadiness} from './features/qa-complex-r01/readiness';
import {PresentationControls,PresentationIdentity,useNormalPresentation} from './features/player-resume-r01/PresentationControls';
import {readQCReadiness} from './features/qc-complex-r02/readiness';
import {clearBookmark} from './features/player-resume-r01/checkpoint';
import {LobbyExhibitMotion} from './features/learning-gallery-r01/LobbyExhibitMotion';
import { runtimeConfig } from './core/config/runtime';
import {readFactoryAdminPreview,readGalleryAdminPreview} from './features/learning-gallery-r01/adminGalleryPreview';
import {galleryLabPreviewPose} from './features/learning-gallery-r01/layout';
import {rdSafeFactoryReturnPose} from './features/rd-complex-r01/rdConnection';
import {boundedOwnerReview,checkFactoryRoomReview,inspectFactoryReviewActor,isFactoryReviewRoom,factoryReviewRoomForScene,OWNER_DRAFT_MODE,readFactoryReviewPose,type FactoryReviewRoom} from './features/factory-room-review-r01/reviewAccess';
import {LEARNING_GALLERY_PATH} from './features/learning-gallery-r01/content';
import React, { useState, useEffect, useSyncExternalStore } from 'react';
import { BrowserRouter, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import EnterVRPanel from './components/xr/EnterVRPanel';
import PharmVRXRCanvas from './components/xr/PharmVRXRCanvas';
import {WorldAdmission} from './components/xr/WorldAdmission';
import {SceneSpatialPanel,type SpatialAction} from './components/scene-ui/SceneSpatialPanel';
import {SceneDeviceProvider} from './components/scene-ui/SceneDeviceControls';
import {factoryConnectionPose} from './components/lobby/factoryConnection';
import {corridorPose, factoryArrivalZ, portals, sceneReturnPose, type DepartmentId, type FactoryScene,
  type LobbyPose, type Portal} from './components/lobby/factory/factoryLayout';
import {factoryCorridorReturnZ} from './components/lobby/prototype/arrivalLayout';
import type {DoorDecision} from './components/lobby/factory/FactoryHud';
import {loadArrivalProgress} from './components/lobby/prototype/loadArrivalProgress';
import {FACTORY_LOBBY_PATH, PREMIUM_LOBBY_PATH, isFactoryLobbyPath, isLobbyAreaPath, isPremiumLobbyPath, lobbyGatePath} from './data/lobbyRoutes';
import './components/lobby/prototype/arrival.css';
import { useAuth } from './stores/useAuth';
import { useAppStore } from './stores/useAppStore';
import { usePlatformDetection } from './services/platformDetector';
import ModeSelector from './components/ui/ModeSelector';
import InteractionHints from './components/ui/InteractionHints';
import TeleportFade from './components/ui/TeleportFade';
import ViraSubtitles from './components/lobby/ViraSubtitles';
import ViraChatUI from './features/vira/ViraChatUI';
import SplashScreen from './components/SplashScreen';
import { apiClient, AuthService, VrReadinessService, WebxrSessionService } from './services/api/apiClient';
import { sessionManager } from './services/SessionManager';
import { useSceneStore } from './stores/useSceneStore';
import { lobbyAccessDecision } from './components/lobby/lobbyAccess';
import {factoryPretestModule, factoryPretestUrl} from './components/lobby/factory/factoryPretestAccess';
import { SCENE_ROUTES, isProductionRoom } from './data/sceneRoutes';
import {
  getCurrentResumeId, getExplorerDemoLinks, readWebxrSubject, readWebxrAccess,
} from './core/auth/webxrAccess';
import type { WebxrAccess } from './core/auth/webxrAccess';
import { resolveSceneSlug } from './data/sceneSlug';
import { AuthenticatedHygieneReview } from './features/hygiene-entry-r02/HygieneReviewAccess';
import { HYGIENE_ENTRY_REVIEW_PATH, hygieneEntryDecision } from './features/hygiene-entry-r02/reviewPolicy';
import { releaseMachineLearning,releaseMachineAssessment,rndLearningPath,rndAssessmentPath } from './features/rd-wave6-release/config';
import { tabletBatchBuildEnabled } from './features/tablet-batch-r01/batch';

const RndReleaseRoute=releaseMachineLearning||releaseMachineAssessment
  ?React.lazy(()=>import('./features/rd-wave6-release/RndReleaseRoute')):null;

const loadGallery = () => import('./features/learning-gallery-r01/LearningGalleryRoute');
const loadOfficeReview = () => import('./features/factory-room-review-r01/FactoryRoomReview');
const loadFactory = () => import('./components/lobby/factory/FactoryLobby');
const loadArrival = () => import('./components/lobby/prototype/ArrivalPrototype');
const LearningGalleryRoute = React.lazy(loadGallery);
const FactoryRoomReview = React.lazy(loadOfficeReview);
const FactoryLobby = React.lazy(async () => ({ default: (await loadFactory()).FactoryLobby }));
const ArrivalPrototype = React.lazy(loadArrival);
const ProductionPathFinalReport = React.lazy(() => import('./components/report/ProductionPathFinalReport'));
const TabletBatchDesk = tabletBatchBuildEnabled ? React.lazy(() => import('./features/tablet-batch-r01/TabletBatchDesk')) : null;
const CertificateVerificationPage = React.lazy(() => import('./components/report/CertificateVerificationPage'));

// ─── Halaman Login ───────────────────────────────────────────────────────
function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const reviewReturn = runtimeConfig.profile === 'AUTHENTICATED_STAGING'
    && location.state?.returnTo === HYGIENE_ENTRY_REVIEW_PATH;
  const { login, isLoading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Email dan password tidak boleh kosong');
      return;
    }

    if (/Mobi|Android|iPhone/i.test(navigator.userAgent)) {
      try {
        if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen().catch(() => { });
        }
      } catch (err) { }
    }

    try {
      await login(email, password);
      navigate(reviewReturn ? HYGIENE_ENTRY_REVIEW_PATH : '/lobby', { replace: true });
    } catch (err: any) {
      setError(err.message || 'Terjadi kesalahan saat login');
    }
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100dvh',
      padding: '20px',
      boxSizing: 'border-box',
      fontFamily: 'sans-serif',
      backgroundColor: '#f3f4f6'
    }}>
      <div style={{
        border: '1px solid #e5e7eb',
        padding: '2rem',
        borderRadius: '12px',
        backgroundColor: 'white',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
        width: '100%',
        maxWidth: '320px',
        boxSizing: 'border-box'
      }}>
        <h1 style={{ marginTop: 0, textAlign: 'center', color: '#1f2937' }}>PharmVR Login</h1>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <label htmlFor="email" style={{ fontWeight: '600' }}>Email:</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Masukkan Email"
              style={{ padding: '0.6rem', borderRadius: '6px', border: '1px solid #d1d5db' }}
              disabled={isLoading}
            />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <label htmlFor="password" style={{ fontWeight: '600' }}>Password:</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan Password"
              style={{ padding: '0.6rem', borderRadius: '6px', border: '1px solid #d1d5db' }}
              disabled={isLoading}
            />
          </div>
          {error && <span style={{ color: '#ef4444', fontSize: '0.85rem' }}>{error}</span>}
          <button
            type="submit"
            disabled={isLoading}
            style={{
              padding: '0.8rem',
              backgroundColor: isLoading ? '#9ca3af' : '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              fontWeight: 'bold',
              cursor: isLoading ? 'not-allowed' : 'pointer'
            }}
          >
            {isLoading ? 'Memuat...' : 'Masuk ke Simulasi'}
          </button>
        </form>
      </div>
    </div>
  );
}

type GateStatus = 'checking' | 'login_required' | 'session_expired' | 'access_denied' | 'explorer' | 'backend_unavailable' | 'session_conflict' | 'transition_uncertain' | 'allowed';

const MAIN_APP_BASE_URL = runtimeConfig.mainAppBaseUrl;
function openStudentProgress(){
  const destination=studentTrainingDestination(MAIN_APP_BASE_URL,'progress');
  if(destination)window.location.assign(destination);
}
const FACTORY_PRETEST_REDIRECT_ENABLED = runtimeConfig.profile !== 'AUTHENTICATED_STAGING';
const PRODUCTION_KIT_DEMO_PATH = '/dev/production-kit-demo';

const getSceneSlugFromPath = (pathname: string): string | null => {
  if (isLobbyAreaPath(pathname)) return 'lobby';
  if (pathname === '/warehouse' || pathname === '/gudang') return 'warehouse';
  const match = pathname.match(/^\/scene\/(.+)$/);
  return match ? resolveSceneSlug(match[1]) ?? match[1] : null;
};

function WebXRAccessPanel({
  status,
  reason,
  access,
  onRetry,
  onClearSession,
}: {
  status: Exclude<GateStatus, 'allowed'>;
  reason?: string;
  access?: WebxrAccess;
  onRetry: () => void;
  onClearSession: () => void;
}) {
  const title = {
    checking: 'Checking session...',
    login_required: 'Login required',
    session_expired: 'Session expired',
    access_denied: 'Akses belum tersedia',
    explorer: 'PharmVR Explorer',
    backend_unavailable: 'Backend unavailable',
    session_conflict:'Masih ada sesi aktif',transition_uncertain:'Status sesi belum pasti',
  }[status];

  const message = {
    checking: 'Memeriksa sesi PharmVR...',
    login_required: 'Silakan login melalui aplikasi PharmVR untuk membuka simulasi VR.',
    session_expired: 'Sesi Anda sudah berakhir. Silakan login ulang melalui aplikasi PharmVR.',
    access_denied: reason || 'Anda belum berhak membuka ruang pembelajaran resmi.',
    explorer: 'Akses ruang pembelajaran resmi memerlukan persetujuan kelas di aplikasi PharmVR.',
    backend_unavailable: reason || 'Backend belum dapat dihubungi. Coba lagi beberapa saat.',
    session_conflict:'Pilih sesi yang ingin dibuka.',transition_uncertain:'Periksa sesi aktif sebelum melanjutkan.',
  }[status];
  const demoLinks = access ? getExplorerDemoLinks(access) : [];
  const navigate = useNavigate();
  const location = useLocation();
  const hygieneLogin = runtimeConfig.profile === 'AUTHENTICATED_STAGING'
    && location.pathname === HYGIENE_ENTRY_REVIEW_PATH
    && (status === 'login_required' || status === 'session_expired');

  return (
    <div style={{
      minHeight: '100dvh',
      display: 'grid',
      placeItems: 'center',
      padding: 24,
      boxSizing: 'border-box',
      background: 'linear-gradient(135deg, #08111f 0%, #111827 100%)',
      color: '#e5eefb',
      fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    }}>
      <div style={{
        width: 'min(440px, 100%)',
        border: '1px solid rgba(14, 165, 233, 0.28)',
        background: 'rgba(15, 23, 42, 0.94)',
        borderRadius: 12,
        padding: 24,
        boxShadow: '0 24px 80px rgba(0, 0, 0, 0.35)',
      }}>
        <h1 style={{ margin: '0 0 10px', fontSize: 24 }}>{title}</h1>
        <p style={{ margin: '0 0 18px', lineHeight: 1.5, color: '#bfd0e6' }}>{message}</p>
        {status === 'explorer' && (
          demoLinks.length ? (
            <ul>{demoLinks.map(({ href, title }) => <li key={href}><a href={href}>{title}</a></li>)}</ul>
          ) : <p>Belum ada demo yang disetujui untuk Explorer.</p>
        )}
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {hygieneLogin && <button type="button"
            onClick={() => navigate('/login', { state: { returnTo: HYGIENE_ENTRY_REVIEW_PATH } })}
            style={{ minHeight: 48, padding: '10px 14px', borderRadius: 8, border: 0,
              background: '#06b6d4', color: '#03121c', fontWeight: 700, cursor: 'pointer' }}>
            Masuk WebXR untuk Hygiene
          </button>}
          <button
            type="button"
            onClick={() => window.location.assign(MAIN_APP_BASE_URL)}
            style={{ padding: '10px 14px', borderRadius: 8, border: 0, background: '#06b6d4', color: '#03121c', fontWeight: 700, cursor: 'pointer' }}
          >
            Back to main app
          </button>
          <button
            type="button"
            onClick={onRetry}
            style={{ padding: '10px 14px', borderRadius: 8, border: '1px solid #334155', background: '#162033', color: '#e2e8f0', fontWeight: 700, cursor: 'pointer' }}
          >
            Retry
          </button>
          <button
            type="button"
            onClick={onClearSession}
            style={{ padding: '10px 14px', borderRadius: 8, border: '1px solid #334155', background: 'transparent', color: '#cbd5e1', fontWeight: 700, cursor: 'pointer' }}
          >
            Clear session
          </button>
        </div>
      </div>
    </div>
  );
}

type GateResult = {
  trainingFinish?:TrainingFinishChoice;
  transition?:TransitionPrompt;
  subjectId?:string;
  key: string;
  accountContext: string;
  sessionContext: string;
  status: GateStatus;
  reason?: string;
  access?: WebxrAccess;
};

/** Read-only reconciliation. CURRENT may revoke authority for legacy/nonresumable data; reverify after it. */
async function inspectSessionTransition(seed:TransitionPrompt):Promise<TransitionPrompt>{
 const b=seed.binding;
 const sameActor=()=>apiClient.getAuthDiagnostics().hasToken&&apiClient.getIdentityGeneration()===b.identity&&apiClient.getAccountContext()===b.account&&getSceneSlugFromPath(lobbyGatePath(window.location.pathname))===b.target;
 if(!sameActor())throw Error('Akses akun berubah. Periksa kembali melalui aplikasi PharmVR.');
 const response=await WebxrSessionService.getCurrentSession();
 if(!sameActor())throw Error('Akses akun berubah.');
 // Observe expected diagnostic invalidation; it does not install execution authority.
 const context=apiClient.getAuthorizationContext();
 const stable=()=>sameActor()&&apiClient.getAuthorizationContext()===context;
 const user=readWebxrSubject(await AuthService.getMe());
 if(!stable()||!user||String(user.id)!==b.actor)throw Error('Akun yang diperiksa berubah.');
 const access=readWebxrAccess(user,await AuthService.getAccess());
 if(!stable()||access.kind!=='official')throw Error('Akses pembelajaran belum tersedia.');
 apiClient.setOfficialSceneAccess(context,true);
 await useSceneStore.getState().loadBackendScenes();
 if(!stable())throw Error('Akses ruang berubah.');
 const store=useSceneStore.getState(),scene=store.backendScenes.find(item=>item.canonical_slug===b.target||item.slug===b.target);
 if(store.sceneRegistrySource!=='backend'||!scene||scene.is_locked!==false||!Object.prototype.hasOwnProperty.call(SCENE_ROUTES,b.target))throw Error('Ruang belum tersedia.');
 const readiness=await(b.target==='qc_lab'?readQCReadiness():b.target==='qa_office'?readQaReadiness():VrReadinessService.getLaunchReadiness(b.target));
 if(!stable())throw Error('Akses ruang berubah.');
 const decision=lobbyAccessDecision('backend',scene,readiness?.success===true?readiness.data:undefined);
 const moduleKey=targetModuleKey(scene,readiness?.success===true?readiness.data:undefined);
 if(!decision.action||!moduleKey)throw Error('Prasyarat atau identitas modul ruang belum dapat dipastikan.');
 const session=projectOwnedCurrent(response);
 return{binding:{...b,authority:context,moduleKey},session,uncertain:!session,reason:session?'Pilih untuk melanjutkan sesi aktif, kembali, atau meminta perpindahan.':'Sesi aktif belum dapat dipastikan. Pemeriksaan ini tidak menutup atau membuka sesi.'};
}

function WebXRAuthGate({ children }: { children: React.ReactNode }) {
  const navigate=useNavigate();
  const pendingTransition=React.useRef<TransitionPrompt|null>(null),transitionInFlight=React.useRef(false),gateRun=React.useRef(0),inspectRun=React.useRef(0);
  const [transitionBusy,setTransitionBusy]=useState(false),[transitionError,setTransitionError]=useState('');
  const approvedWorld=React.useRef<{identity:number;account:string;subject:string}>();
  const [confirming,setConfirming]=useState(false);
  const [finishBusy,setFinishBusy]=useState(false),[finishError,setFinishError]=useState('');
  const location = useLocation();
  const identity = useSyncExternalStore(apiClient.subscribeAuthorization, apiClient.getIdentityGeneration);
  const accountContext = useSyncExternalStore(apiClient.subscribeAuthorization, apiClient.getAccountContext);
  const sessionContext = useSyncExternalStore(apiClient.subscribeAuthorization, apiClient.getAuthorizationContext);
  const [result, setResult] = useState<GateResult>();
  const [retryKey, setRetryKey] = useState(0);
  const contextChoice=useSyncExternalStore(subscribeVrChoice,getVrChoice);
  useEffect(()=>{cancelInvalidVrChoice();},[sessionContext,identity,accountContext]);
  const { search, key: locationKey } = location;
  const pathname = lobbyGatePath(location.pathname);
  const sceneSlug = getSceneSlugFromPath(pathname);
  const publicLobby=isPublicLobbyRoute(location.pathname,location.state)||runtimeConfig.profile==='AUTHENTICATED_STAGING'&&
    isPublicLearningGalleryRoute(location.pathname,location.search,location.state);
  const requiresSession = Boolean(sceneSlug && sceneSlug !== 'lobby');
  const routeKey = pathname === PREMIUM_LOBBY_PATH ? PREMIUM_LOBBY_PATH : locationKey;
  const key = JSON.stringify([identity, routeKey, pathname, search, retryKey, publicLobby?'public-lobby':'protected']);

  useEffect(() => {
    const run=++gateRun.current,intent=pendingTransition.current;pendingTransition.current=null;
    let confirmedReplacement:string|null=null;
    let cancelled = false;
    const isCurrentRoute = () => !cancelled
      && apiClient.getIdentityGeneration() === identity
      && lobbyGatePath(window.location.pathname) === pathname && window.location.search === search;
    let verifiedSubject:string|undefined;
    const settle = (status: GateStatus, reason?: string, access?: WebxrAccess, transition?:TransitionPrompt, trainingFinish?:TrainingFinishChoice) => {
      if (isCurrentRoute()) setResult({
        key, status, reason, access,transition,trainingFinish,subjectId:verifiedSubject,
        accountContext: apiClient.getAccountContext(),
        sessionContext: apiClient.getAuthorizationContext(),
      });
    };
    const checkAccess = async () => {
      try {
        if(publicLobby){
          approvedWorld.current=undefined;
          apiClient.invalidateAuthorization();
          apiClient.setOfficialSceneAccess(apiClient.getAuthorizationContext(),false);
          // Consume an explicit handoff, without querying identity, catalog or progress.
          await apiClient.bootstrapAuthFromUrl();
          settle('allowed');return;
        }
        await apiClient.bootstrapAuthFromUrl();
        if (!isCurrentRoute()) return;
        const auth = apiClient.getAuthDiagnostics();
        if (!auth.hasToken) {
          if (auth.handoffExchange !== 'pending') settle('login_required');
          return;
        }

        if(intent){
          if(!intent.session||!canReplaceCurrent(intent.binding.target,intent.session)||intent.binding.identity!==apiClient.getIdentityGeneration()||intent.binding.account!==apiClient.getAccountContext()||intent.binding.authority!==apiClient.getAuthorizationContext()||intent.binding.target!==sceneSlug){settle('access_denied','Konteks sesi berubah. Periksa kembali sebelum memilih.');return;}
          const fresh=await inspectSessionTransition(intent);
          if(!isCurrentRoute())return;
          if(!fresh.session||!sameCurrent(intent.session,fresh.session)||fresh.binding.moduleKey!==intent.binding.moduleKey||!canReplaceCurrent(intent.binding.target,fresh.session)){
            settle(fresh.uncertain?'transition_uncertain':'session_conflict',undefined,undefined,{...fresh,reason:'Informasi sesi berubah. Periksa pilihan berikut sebelum mengonfirmasi lagi.'});return;
          }
          confirmedReplacement=fresh.session.id;
        }
        apiClient.invalidateAuthorization();
        const context = apiClient.getAuthorizationContext();
        let technical:TechnicalTrainingScope|null=null;
        apiClient.setOfficialSceneAccess(context, false);
        const ensureCurrent = () => {
          if (!isCurrentRoute()) return false;
          if (apiClient.getAuthorizationContext() === context && (!technical || technicalTrainingScopeValid(technical))) return true;
          settle('access_denied', 'Akses berubah. Periksa kembali sebelum melanjutkan.');
          return false;
        };
        const user = readWebxrSubject(await AuthService.getMe());
        if (!ensureCurrent()) return;
        if (!user) {
          settle('access_denied', 'WebXR memerlukan akun aktif dengan email terverifikasi.');
          return;
        }
        verifiedSubject=String(user.id);
        const resumeIntent=location.state?.sessionResumeIntent;
        if(intent&&verifiedSubject!==intent.binding.actor){settle('access_denied','Akun berubah. Perpindahan tidak dijalankan.');return;}
        if(resumeIntent&&(resumeIntent.scene!==sceneSlug||resumeIntent.actor!==verifiedSubject||!positiveSessionId(resumeIntent.id))){settle('access_denied','Pilihan sesi untuk dilanjutkan tidak sesuai.');return;}
        const accessResponse=await AuthService.getAccess(),access=readWebxrAccess(user,accessResponse);
        if (!ensureCurrent()) return;
        technical=sceneSlug==='training_room'?readTechnicalTrainingAccess(user,accessResponse):null;
        if (access.kind !== 'official'&&!technical) {
          settle(access.kind === 'explorer' ? 'explorer' : 'access_denied', undefined, access);
          return;
        }

        const {technical_learning_access:_technicalProjection,...ordinaryUser}=user;
        localStorage.setItem('pharmvr_user', JSON.stringify(ordinaryUser));
        if(technical){if(!apiClient.setTechnicalTrainingAccess(context,technical)){settle('access_denied','Izin Training teknis berubah.');return;}}
        else apiClient.setOfficialSceneAccess(context, true);

        // Bind the registry to this check instead of using a prior actor's catalog.
        const accountAtCheck = apiClient.getAccountContext();
        if (sceneSlug || pathname === LEARNING_GALLERY_PATH) await useSceneStore.getState().loadBackendScenes();
        if (!isCurrentRoute()) return;
        if (apiClient.getAccountContext() !== accountAtCheck) {
          settle('access_denied', 'Akses akun berubah. Periksa kembali.');
          return;
        }
        if (!sceneSlug && pathname.startsWith('/scene/')) {
          settle('access_denied', 'Ruang tidak ditemukan.');
          return;
        }
        if (!sceneSlug || sceneSlug === 'lobby') {
          settle('allowed');
          return;
        }
        if (!ensureCurrent()) return;

        const store = useSceneStore.getState();
        const scene = store.backendScenes.find((item) => item.canonical_slug === sceneSlug || item.slug === sceneSlug);
        if (!Object.prototype.hasOwnProperty.call(SCENE_ROUTES, sceneSlug)
          || store.sceneRegistrySource !== 'backend' || !scene || scene.is_locked !== false) {
          settle('access_denied', 'Ruang ini belum tersedia untuk akun Anda.');
          return;
        }

        if(technical&&(sceneSlug!==technical.scene_slug||scene.module?.id!==technical.module_id)){
          settle('access_denied','Ruang atau modul tidak sesuai izin Training teknis.');return;
        }
        // A lost FINISH reply never restores stale world authority. Only this fresh me/access gate
        // may reconcile the previously attempted own training session before considering a new START.
        if (sceneSlug === 'training_room' && hasTrainingFinishAttempt(verifiedSubject)) {
          const completion = await inspectTrainingFinish(verifiedSubject!, context);
          if (!ensureCurrent()) return;
          if (completion && completion !== 'active') { settle('access_denied', completion.reason, access, undefined, completion); return; }
        }
        const readiness = await (sceneSlug === 'qc_lab' ? readQCReadiness() : sceneSlug === 'qa_office' ? readQaReadiness() : VrReadinessService.getLaunchReadiness(sceneSlug));
        if (!ensureCurrent()) return;
        const decision = lobbyAccessDecision('backend', scene, readiness?.success === true ? readiness.data : undefined);
        if (!decision.action) {
          settle('access_denied', decision.reason);
          return;
        }

        if(intent&&targetModuleKey(scene,readiness?.data)!==intent.binding.moduleKey){settle('access_denied','Identitas modul berubah. Perpindahan tidak dijalankan.');return;}
        if(resumeIntent&&decision.action!=='resume'){settle('access_denied','Sesi yang dipilih tidak lagi dapat dilanjutkan. Tidak ada sesi baru yang dibuka.');return;}
        let resumeId: string | null = null;
        if (decision.action === 'resume'&&!confirmedReplacement) {
          resumeId = getCurrentResumeId(await WebxrSessionService.getCurrentSession(), sceneSlug);
          if (!ensureCurrent()) return;
          if (!resumeId||(resumeIntent&&resumeId!==String(resumeIntent.id))) {
            settle('access_denied', 'Sesi pada ruang ini belum dapat dilanjutkan. Periksa kembali melalui aplikasi utama.');
            return;
          }
        }
        let vrContext:VrContextAdmission|undefined;
        if(sceneSlug==='training_room'){
          const moduleKey=targetModuleKey(scene,readiness?.data),sceneId=positiveSessionId(scene.id),moduleId=positiveSessionId(scene.module?.id),moduleSlug=scene.module?.slug;
          if(!moduleKey||!sceneId||!moduleId||!moduleSlug)throw Error('Identitas modul untuk konteks VR belum lengkap.');
          let saved;
          if(resumeId){
            const detail=await WebxrSessionService.getSessionDetail(resumeId);
            if(!ensureCurrent())return;
            saved=detail?.success===true?readSavedVrContext(detail.data,{sessionId:resumeId,sceneId,moduleId}):null;
            if(!saved)throw Error('Konteks asli sesi belum dapat dibaca.');
          }
          vrContext=await prepareVrContext({identity,account:accountAtCheck,authority:context,actor:verifiedSubject!,scene:sceneSlug,moduleId,moduleSlug},
            ()=>isCurrentRoute()&&apiClient.getAuthorizationContext()===context&&apiClient.getAccountContext()===accountAtCheck&&!document.hidden,
            ()=>apiClient.request('/me/obe-contexts',{method:'GET',cache:'no-store'}),saved??undefined,technical??undefined);
          if(!ensureCurrent())return;
        }
        await store.selectScene(sceneSlug);
        if (!ensureCurrent()) return;
        const started = await sessionManager.startSession(sceneSlug, {resumeId:confirmedReplacement?null:resumeId,...(confirmedReplacement?{replaceSessionId:confirmedReplacement}:{}),...(vrContext?{vrContext}:{})});
        if (!isCurrentRoute()) return;
        if(!started&&verifiedSubject&&apiClient.getIdentityGeneration()===identity&&apiClient.getAccountContext()===accountAtCheck&&apiClient.getAuthDiagnostics().hasToken){
          const failure=sessionManager.getLastStartFailure(sceneSlug),moduleKey=targetModuleKey(scene,readiness?.data);
          if(moduleKey&&(failure?.code==='vr_active_session_conflict'||failure?.uncertain||(confirmedReplacement&&!failure))){
            const seed:TransitionPrompt={binding:{identity,account:accountAtCheck,authority:apiClient.getAuthorizationContext(),actor:verifiedSubject,target:sceneSlug,moduleKey},session:null,uncertain:failure?.code!=='vr_active_session_conflict',reason:'Hasil permintaan belum dapat dipastikan. Periksa sesi aktif; permintaan tidak akan diulang otomatis.'};
            if(failure?.code==='vr_active_session_conflict'){
              const prompt=await inspectSessionTransition(seed);if(!isCurrentRoute())return;
              settle(prompt.uncertain?'transition_uncertain':'session_conflict',undefined,undefined,prompt);
            }else settle('transition_uncertain',undefined,undefined,seed);
            return;
          }
        }
        const session = sessionManager.getCurrentSession();
        if (!started || apiClient.getAuthorizationContext() !== context
          || session.mode !== 'backend' || !session.interactionAuthorized || session.sceneSlug !== sceneSlug) {
          settle('access_denied', 'Backend belum mengizinkan sesi untuk ruang ini.');
          return;
        }
        settle('allowed');
      } catch (error: unknown) {
        const status = (error as { status?: number } | null)?.status;
        if (error instanceof VrContextError) settle('access_denied',error.message);
        else if (status === 401) settle('session_expired');
        else if(intent)settle('access_denied','Sesi atau prasyarat berubah. Periksa kembali sebelum berpindah.');
        else if (status && [403, 404, 409, 422].includes(status)) settle('access_denied');
        else settle('backend_unavailable');
      } finally {if(run===gateRun.current){transitionInFlight.current=false;setTransitionBusy(false);}}
    };

    void checkAccess();
    return () => { cancelled = true; cancelInvalidVrChoice(); };
  }, [identity, key, pathname, sceneSlug, search, publicLobby]);

  const current = result?.key === key ? result : undefined;
  const accessChanged = current?.status === 'allowed' && (
    current.accountContext !== accountContext || (requiresSession && current.sessionContext !== sessionContext)
  );
  const status = publicLobby ? 'allowed' : accessChanged ? 'access_denied' : current?.status ?? 'checking';
  useEffect(()=>{if(['login_required','session_expired','access_denied','explorer'].includes(status))clearBookmark();},[status]);
  useEffect(()=>{setConfirming(false);},[current?.transition]);
  if(!publicLobby&&status==='allowed'&&current?.subjectId)approvedWorld.current={identity,account:accountContext,subject:current.subjectId};
  const held=approvedWorld.current;
  const choosingContext=Boolean(contextChoice&&contextChoice.valid());
  const keepWorld=publicLobby||choosingContext||Boolean(held&&held.identity===identity&&held.account===accountContext&&apiClient.getAuthDiagnostics().hasToken&&!['login_required','session_expired','explorer'].includes(status));
  const renderGate=(overlay:React.ReactNode,title=status==='checking'?'Memeriksa akses':'Akses belum tersedia',text=current?.reason??'Ruang berikutnya menunggu pemeriksaan akun dan sesi.',actions:SpatialAction[]=[
    {id:'retry',label:'Periksa kembali',disabled:status==='checking',run:()=>setRetryKey(value=>value+1)},
    {id:'back',label:'Factory Lobby',run:()=>navigate(FACTORY_LOBBY_PATH,{state:{factoryReturnPortal:portals.find(p=>p.scene===sceneSlug)?.id}})},
  ])=>{
    // Reports and other non-XR children retain their existing admission behavior.
    const persistent=React.isValidElement(children)&&children.type===VRWorldContainer;
    if(!persistent)return status==='allowed'?<PresentationIdentity.Provider value={current?.subjectId??null}>{children}</PresentationIdentity.Provider>:overlay;
    return <><PublicLobbyContext.Provider value={publicLobby}><PresentationIdentity.Provider value={!publicLobby&&keepWorld?held?.subject??null:null}>
      <WorldAdmission.Provider value={{allowed:status==='allowed',title,text,actions}}>{keepWorld?children:null}</WorldAdmission.Provider>
    </PresentationIdentity.Provider></PublicLobbyContext.Provider>{status!=='allowed'&&!choosingContext&&<div style={{position:'fixed',inset:0,zIndex:10000}}>{overlay}</div>}</>;
  };
  if(sceneSlug==='training_room'&&current?.trainingFinish&&current.accountContext===accountContext&&current.sessionContext===sessionContext&&apiClient.getAuthDiagnostics().hasToken&&status!=='allowed'){
    const choice=current.trainingFinish;
    const openPosttest=async()=>{if(finishBusy)return;setFinishBusy(true);setFinishError('');try{if(!await openTrainingPosttest())setFinishError('Posttest belum dapat diverifikasi. Periksa akses kembali.');}catch{setFinishError('Hasil belum dapat dibaca. Tidak ada sesi atau nilai baru yang dibuat.');}finally{setFinishBusy(false);}};
    const retry=()=>{setFinishError('');setRetryKey(value=>value+1);};
    const actions:SpatialAction[]=[...(choice.kind==='ready'?[{id:'posttest',label:'Lanjut ke posttest',disabled:finishBusy,run:()=>{void openPosttest();}}]:[]),{id:'retry',label:'Periksa kembali',disabled:finishBusy,run:retry},{id:'back',label:'Lihat progres di Student',run:()=>{const url=studentTrainingDestination(MAIN_APP_BASE_URL,'progress');if(url)window.location.assign(url);}}];
    return renderGate(<div style={{minHeight:'100vh',display:'grid',placeItems:'center',background:'#0b1423',color:'#e2e8f0',padding:20}}><section style={{width:'min(600px,100%)',padding:24,border:'1px solid #164b64',borderRadius:16,background:'#0f172a'}}>
      <h1>Sesi VR tersimpan</h1><p>{finishError||choice.reason}</p><p>Ini penyelesaian sesi, bukan nilai posttest atau kelulusan.</p>
      <div style={{display:'flex',gap:12,flexWrap:'wrap'}}>{actions.map(action=><button key={action.id} disabled={action.disabled} onClick={action.run} style={{minHeight:48,padding:'10px 16px',borderRadius:10,border:'1px solid #64748b',background:'#163d51',color:'#fff'}}>{action.label}</button>)}</div>
    </section></div>,'Sesi VR tersimpan',finishError||choice.reason,actions);
  }
  if(current?.transition&&status!=='allowed'){

    const prompt=current.transition,b=prompt.binding;
    const actorStillCurrent=()=>apiClient.getAuthDiagnostics().hasToken&&apiClient.getIdentityGeneration()===b.identity&&apiClient.getAccountContext()===b.account&&getSceneSlugFromPath(lobbyGatePath(window.location.pathname))===b.target;
    const inspect=async()=>{
      if(transitionInFlight.current||!actorStillCurrent())return;transitionInFlight.current=true;setTransitionBusy(true);setTransitionError('');const request=++inspectRun.current;
      try{const fresh=await inspectSessionTransition(prompt);if(request!==inspectRun.current||!actorStillCurrent())return;setResult({...current,status:fresh.uncertain?'transition_uncertain':'session_conflict',transition:fresh,accountContext:fresh.binding.account,sessionContext:fresh.binding.authority});}
      catch{if(request===inspectRun.current&&actorStillCurrent())setTransitionError('Sesi atau prasyarat belum dapat diperiksa. Tidak ada perpindahan yang dijalankan.');}
      finally{if(request===inspectRun.current){transitionInFlight.current=false;setTransitionBusy(false);}}
    };
    const confirm=()=>{
      if(transitionInFlight.current)return;
      if(!actorStillCurrent()||apiClient.getAuthorizationContext()!==b.authority||!canReplaceCurrent(b.target,prompt.session)||prompt.uncertain){setTransitionError('Konteks berubah. Periksa sesi aktif sebelum mengonfirmasi.');return;}
      transitionInFlight.current=true;setTransitionBusy(true);setTransitionError('');++inspectRun.current;pendingTransition.current=prompt;setRetryKey(value=>value+1);
    };
    const resume=()=>{const session=prompt.session;if(!actorStillCurrent()||!session||!canResumeCurrent(session)||!session.knownScene)return;navigate(SCENE_ROUTES[session.knownScene].route,{state:{sessionResumeIntent:{scene:session.knownScene,id:session.id,actor:b.actor}}});};
    const back=()=>{if(transitionInFlight.current)return;++inspectRun.current;pendingTransition.current=null;const portal=portals.find(item=>item.scene===b.target);navigate(FACTORY_LOBBY_PATH,{state:{factoryReturnPortal:portal?.id}});};
    const replace=canReplaceCurrent(b.target,prompt.session)&&!prompt.uncertain;
    const choices:SpatialAction[]=confirming&&replace?[
      {id:'confirm',label:'Ya, pindah sesi',disabled:transitionBusy,run:confirm},
      {id:'cancel',label:'Batal',disabled:transitionBusy,run:()=>setConfirming(false)},
    ]:[
      ...(canResumeCurrent(prompt.session)?[{id:'resume',label:'Lanjutkan sesi aktif',disabled:transitionBusy,run:resume}]:[]),
      ...(replace?[{id:'choose',label:'Pindah ke '+knownSceneTitle(b.target),disabled:transitionBusy,run:()=>setConfirming(true)}]:[]),
      {id:'inspect',label:'Periksa sesi aktif',disabled:transitionBusy,run:()=>{void inspect();}},
      {id:'back',label:'Factory Lobby',disabled:transitionBusy,run:back},
    ];
    return renderGate(<SessionTransitionPanel prompt={prompt} busy={transitionBusy} error={transitionError} onInspect={()=>{void inspect();}} onResume={resume} onConfirm={confirm} onBack={back} confirmState={{value:confirming,set:setConfirming}}/>,confirming?'Pindah ke '+knownSceneTitle(b.target)+'?':'Pilihan sesi aktif',confirming?'Sesi sebelumnya akan ditutup sebagai terinterupsi. Riwayat tetap disimpan; draf halaman dapat hilang. Akses akan diperiksa kembali.':transitionError||prompt.reason+' Sesi aktif: '+knownSceneTitle(prompt.session?.knownScene??null),choices);
  }
  if (status !== 'allowed') {
    return renderGate(
      <WebXRAccessPanel
        status={status}
        reason={accessChanged ? 'Akses berubah. Periksa kembali sebelum melanjutkan.' : current?.reason}
        access={current?.access}
        onRetry={() => setRetryKey((value) => value + 1)}
        onClearSession={() => {
          clearBookmark();apiClient.clearToken();
          setRetryKey((value) => value + 1);
        }}
      />
    );
  }

  return renderGate(null);
}

// ─── Permission Button (iOS) ────────────────────────────────────────────
function PermissionButton() {
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const ios = /iPad|iPhone|iPod/i.test(navigator.userAgent)
      || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
    if (ios && typeof DeviceOrientationEvent !== 'undefined' &&
      typeof (DeviceOrientationEvent as any).requestPermission === 'function') {
      setIsIOS(true);
    }
  }, []);

  const requestPermission = async () => {
    try {
      const res = await (DeviceOrientationEvent as any).requestPermission();
      if (res === 'granted') {
        alert("Izin sensor diberikan! Silakan coba tombol VR lagi.");
        setIsIOS(false);
      } else {
        alert("Izin sensor ditolak.");
      }
    } catch (e) {
      alert("Gagal meminta izin: " + e);
    }
  };

  if (!isIOS) return null;

  return (
    <button
      onClick={requestPermission}
      style={{
        position: 'absolute',
        top: '20px',
        right: '20px',
        zIndex: 2000,
        padding: '12px 20px',
        backgroundColor: '#0ea5e9',
        color: 'white',
        border: 'none',
        borderRadius: '8px',
        fontWeight: 'bold',
        boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
      }}
    >
      Aktifkan Sensor VR (iOS)
    </button>
  );
}

// ─── ViraChat Wrapper ───────────────────────────────────────────────────
function ViraChatWrapper() {
  const isViraChatOpen = useAppStore(state => state.isViraChatOpen);
  const setViraChatOpen = useAppStore(state => state.setViraChatOpen);
  return (
    <ViraChatUI
      isOpen={isViraChatOpen}
      onOpen={() => setViraChatOpen(true)}
      onClose={() => setViraChatOpen(false)}
    />
  );
}

// ─── 3D World Container ─────────────────────────────────────────────────
/**
 * Komponen ini merender PharmVRXRCanvas (Canvas + XR) SATU KALI.
 * Di dalamnya, SceneRouter membaca URL dan menampilkan scene yang sesuai.
 * 
 * Saat user pindah scene (klik gate, navigate, dsb):
 *   1. URL berubah (React Router)
 *   2. SceneRouter membaca URL baru
 *   3. Scene lama di-unmount, scene baru di-mount
 *   4. Canvas dan XR session TETAP hidup → VR tidak putus!
 */
const checkPublicGalleryEntry=async():Promise<DoorDecision>=>({state:'ready',reason:'Gallery terbuka untuk semua pengunjung.'});

function VRWorldContainer() {
  const publicLobby=React.useContext(PublicLobbyContext);
  const publicControls=usePublicLobbyControls(publicLobby);
  const spatialViewing=useAppStore(s=>s.isVRActive||s.platform==='cardboard');
  const admission=React.useContext(WorldAdmission),worldAllowed=admission.allowed;
  const location = useLocation();
  const navigate = useNavigate();
  const premium = isPremiumLobbyPath(location.pathname);
  const factoryPreview=runtimeConfig.profile==='AUTHENTICATED_STAGING'
    ?readFactoryAdminPreview(location.pathname,location.search):undefined;
  const reviewRoom:FactoryReviewRoom|null=runtimeConfig.profile!=='AUTHENTICATED_STAGING'||!isFactoryLobbyPath(location.pathname)?null:
    factoryPreview!==undefined?factoryPreview?.room??null:
    isFactoryReviewRoom(location.state?.factoryReviewRoom)?location.state.factoryReviewRoom:null;
  const qualityPreview=reviewRoom==='qc'||reviewRoom==='qa';
  const factory = isFactoryLobbyPath(location.pathname) && !reviewRoom && factoryPreview===undefined;
  const inLobby = premium || isFactoryLobbyPath(location.pathname);
  const hygieneReview = runtimeConfig.profile === 'AUTHENTICATED_STAGING' && location.pathname === HYGIENE_ENTRY_REVIEW_PATH;
  const stagePresentation = runtimeConfig.profile === 'AUTHENTICATED_STAGING';
  const galleryPreview=React.useMemo(
    ()=>readGalleryAdminPreview(location.pathname,location.search),[location.pathname,location.search],
  );
  const publicGallery=stagePresentation&&isPublicLearningGalleryRoute(location.pathname,location.search,location.state);
  const galleryPreviewRequested=!publicGallery&&galleryPreview!==undefined;

  const [motionPlaying,setMotionPlaying] = React.useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const learningGallery = worldAllowed && stagePresentation && (location.pathname === LEARNING_GALLERY_PATH || (premium && location.state?.learningGallery === true));
  const authority = useSyncExternalStore(apiClient.subscribeAuthorization, apiClient.getAuthorizationContext);
  const [technicalCard,setTechnicalCard]=useState<{scope:TechnicalTrainingScope;identity:number;account:string;authority:string}|null>(null);
  const [technicalBusy,setTechnicalBusy]=useState(false),[technicalError,setTechnicalError]=useState('');
  const normalHandoff=apiClient.getAuthDiagnostics().handoffExchange==='success';
  const technicalEntryScope=publicLobby&&premium&&worldAllowed&&normalHandoff&&technicalCard?.identity===apiClient.getIdentityGeneration()
    &&technicalCard.account===apiClient.getAccountContext()&&technicalCard.authority===authority&&technicalTrainingScopeValid(technicalCard.scope)?technicalCard.scope:null;
  useEffect(()=>{
    let cancelled=false,timer:ReturnType<typeof setTimeout>|undefined;
    setTechnicalCard(null);setTechnicalError('');
    if(!publicLobby||!premium||!worldAllowed||!normalHandoff||!apiClient.getAuthDiagnostics().hasToken)return;
    const identity=apiClient.getIdentityGeneration(),account=apiClient.getAccountContext(),context=apiClient.getAuthorizationContext();
    const current=()=>!cancelled&&!document.hidden&&isPremiumLobbyPath(window.location.pathname)&&isPublicLobbyRoute(window.location.pathname,window.history.state?.usr)&&apiClient.getAuthDiagnostics().hasToken&&identity===apiClient.getIdentityGeneration()&&account===apiClient.getAccountContext()&&context===apiClient.getAuthorizationContext();
    const read=async()=>{
      try{
        const user=readWebxrSubject(await AuthService.getMe());if(!current()||!user)return;
        const response=await AuthService.getAccess();if(!current())return;
        const scope=readTechnicalTrainingAccess(user,response);if(!scope)return;
        setTechnicalCard({scope,identity,account,authority:context});
        timer=setTimeout(()=>{if(!cancelled)setTechnicalCard(null);},Math.min(2147483647,Date.parse(scope.expires_at)-Date.now()));
      }catch{if(current())setTechnicalCard(null);}
    };
    const visibility=()=>{if(document.hidden){setTechnicalCard(null);if(timer)clearTimeout(timer);}else void read();};
    document.addEventListener('visibilitychange',visibility);void read();
    return()=>{cancelled=true;if(timer)clearTimeout(timer);document.removeEventListener('visibilitychange',visibility);};
  },[publicLobby,premium,worldAllowed,normalHandoff,authority]);
  const reviewPermit = React.useRef<{mode:typeof OWNER_DRAFT_MODE;room:FactoryReviewRoom;authority:string}>();
  const reviewAttempt = React.useRef(0);
  const reviewMode = factoryPreview||location.state?.factoryReviewMode===OWNER_DRAFT_MODE?OWNER_DRAFT_MODE:null;
  const reviewEntryPose = React.useMemo(() => readFactoryReviewPose(location.state?.factoryReviewEntryPose), [location.state]);
  React.useEffect(() => { reviewPermit.current=undefined; ++reviewAttempt.current; }, [authority]);
  const sceneSlug = getSceneSlugFromPath(location.pathname);
  const productionRoom = isProductionRoom(sceneSlug);
  const trainingReturn = worldAllowed && sceneSlug === 'training_room' ? (() => {
    const title = 'Ruang Orientasi PharmVR';
    if (location.state?.fromLearningGallery === true) {
      return { title, label: 'Kembali ke Learning Gallery', run: () => navigate(LEARNING_GALLERY_PATH) };
    }
    if (location.state?.fromLearningGallery === false) {
      return { title, label: 'Kembali ke Lobby Premium', run: () => navigate(PREMIUM_LOBBY_PATH, {state:{returnFromTraining:true}}) };
    }
    return { title, label: 'Kembali ke persiapan Student', run: () => {
      const registry = useSceneStore.getState();
      const room = registry.sceneRegistrySource === 'backend' && registry.backendScenes.find(item => item.canonical_slug === 'training_room');
      const url = studentTrainingDestination(MAIN_APP_BASE_URL,'preparation',room ? room.module?.slug : undefined);
      if(url) window.location.assign(url);
    }};
  })() : undefined;
  const fromScene = portals.find(portal => portal.scene && portal.scene === sceneSlug
    && portal.id === location.state?.factoryPortal);
  const entryPose = React.useMemo(() => {
    const returned = portals.find(portal => (portal.scene||portal.id==='rnd') && portal.id === location.state?.factoryReturnPortal);
    return returned ? returned.id==='rnd'?rdSafeFactoryReturnPose(location.state?.factoryReturnPose):sceneReturnPose(returned) : factoryConnectionPose(location.state?.factoryArrivalPose,true);
  }, [location.state]);
  const returnPose = React.useMemo(() => factoryConnectionPose(location.state?.premiumArrivalPose,false), [location.state]);

  const changeLobbyArea = React.useCallback((destination: 'atrium' | 'factory', pose?: LobbyPose) => {
    if (destination === 'factory') navigate(FACTORY_LOBBY_PATH, {state: {factoryArrivalPose: pose}});
    else navigate(PREMIUM_LOBBY_PATH, {state: {fromFactory: true, premiumArrivalPose: pose}});
  }, [navigate]);
  const returnToPremium = React.useCallback((pose: LobbyPose) => changeLobbyArea('atrium', pose), [changeLobbyArea]);
  const checkLobbyScene = React.useCallback(async (slug?: string, department = false): Promise<DoorDecision> => {
    if(publicLobby){const denial=await checkPublicLobbyActor();if(denial)return denial;}
    const context = apiClient.getAuthorizationContext();
    const store = useSceneStore.getState();
    const room = slug && store.backendScenes.find(item => (item.canonical_slug || item.slug) === slug);
    if (!slug || store.sceneRegistrySource !== 'backend' || !room) {
      return {state: 'unavailable', reason: 'Ruang belum tersedia untuk akun ini.'};
    }
    if (room.is_locked !== false) return {state: 'locked', reason: 'Terkunci · periksa prasyarat di aplikasi utama.'};
    const readiness = await (slug === 'qc_lab' ? readQCReadiness() : slug === 'qa_office' ? readQaReadiness() : VrReadinessService.getLaunchReadiness(slug));
    if (apiClient.getAuthorizationContext() !== context || !apiClient.getAuthDiagnostics().hasToken) {
      return {state: 'locked', reason: 'Akses akun berubah.'};
    }
    const data = readiness?.success === true ? readiness.data : undefined;
    if (department && slug === 'hygiene' && runtimeConfig.profile === 'AUTHENTICATED_STAGING') {
      return hygieneEntryDecision(store.sceneRegistrySource, room, data);
    }
    const decision = lobbyAccessDecision('backend', room, data);
    const moduleSlug = department && factoryPretestModule(room, data);
    if (moduleSlug) {
      if (!FACTORY_PRETEST_REDIRECT_ENABLED) {
        return {state: 'locked', reason: 'Pretest resmi belum tersedia di staging. Pintu tetap terkunci sampai akses dikonfirmasi.'};
      }
      return {state: 'pretest', moduleSlug, reason: 'Selesaikan pretest di Student Web, lalu periksa akses kembali.'};
    }
    return {state: decision.action ? 'ready' : 'locked', reason: decision.reason};
  }, [publicLobby]);
  const checkDepartment = React.useCallback(async (portal: Portal): Promise<DoorDecision> => {
    const request=++reviewAttempt.current, context=apiClient.getAuthorizationContext();
    reviewPermit.current=undefined;
    const reviewTarget=portal.id==='rnd'?'rnd':factoryReviewRoomForScene(portal.scene);
    if(publicLobby&&reviewTarget){const denial=await checkPublicLobbyActor();if(denial)return denial;}
    if(runtimeConfig.profile==='AUTHENTICATED_STAGING'&&reviewTarget){
      const live=()=>request===reviewAttempt.current&&apiClient.getAuthorizationContext()===context&&apiClient.getAuthDiagnostics().hasToken;
      try {
        const work=boundedOwnerReview(signal=>inspectFactoryReviewActor(live,signal));
        const actor=await work.result;
        if(!live()||actor==='denied')return {state:'locked',reason:'Akses akun berubah. Periksa kembali.'};
        if(actor==='owner'){
          reviewPermit.current={mode:OWNER_DRAFT_MODE,room:reviewTarget,authority:context};
          return {state:'ready',reason:'Review Owner — DRAF / DATA DEMO — belum tersedia untuk pelatihan resmi.'};
        }
      } catch { return {state:'locked',reason:'Akses review belum dapat diverifikasi.'}; }
    }
    if(portal.id==='rnd')return {state:'unavailable',reason:'R&D masih berupa draf lokal untuk review Owner staging. Akses pelatihan resmi belum tersedia.'};
    return checkLobbyScene(portal.scene,true);
  }, [checkLobbyScene,publicLobby]);
  const openDepartmentPretest = React.useCallback((moduleSlug: string) => {
    if (!FACTORY_PRETEST_REDIRECT_ENABLED && moduleSlug !== 'hygiene') return;
    if (!apiClient.getAuthDiagnostics().hasToken || apiClient.getAuthorizationContext() !== authority) return;
    const url = factoryPretestUrl(MAIN_APP_BASE_URL, moduleSlug);
    if (url) window.location.assign(url);
  }, [authority]);
  const checkOwnerGalleryPreview=React.useCallback(async (signal?:AbortSignal):Promise<DoorDecision>=>{
    const locked={state:'locked',reason:'Pratinjau memerlukan akses Owner staging yang masih aktif.'} as const;
    if(!galleryPreview||signal?.aborted)return galleryPreview===null?{state:'locked',reason:'Pilihan ruang atau mode pratinjau belum tersedia.'}:locked;
    const account=apiClient.getAccountContext(),path=location.pathname,search=location.search;
    const live=()=>!signal?.aborted&&!document.hidden&&window.location.pathname===path&&window.location.search===search&&
      apiClient.getAuthorizationContext()===authority&&apiClient.getAccountContext()===account&&
      !!apiClient.getToken()&&apiClient.getToken()===localStorage.getItem('pharmvr_token');
    if(!live())return locked;
    const work=boundedOwnerReview(request=>inspectFactoryReviewActor(live,request));
    signal?.addEventListener('abort',work.cancel,{once:true});
    try{const role=await work.result;return role==='owner'&&live()?{state:'ready',reason:'Pratinjau lokal Owner.'}:locked;}
    finally{signal?.removeEventListener('abort',work.cancel);}
  },[galleryPreview,authority,location.pathname,location.search]);
  const checkTrainingAccess = React.useCallback(async (): Promise<DoorDecision> => {
    if (!authority || apiClient.getAuthorizationContext() !== authority || !apiClient.getAuthDiagnostics().hasToken)
      return {state: 'locked', reason: 'Masuk melalui aplikasi PharmVR untuk memeriksa akses dan pretest ruangan.'};
    if (productionRoom) {
      const current=sessionManager.getCurrentSession();
      if (current.sceneSlug!==sceneSlug || current.mode!=='backend' || !current.interactionAuthorized)
        return {state:'locked',reason:'Sesi produksi sudah berubah. Buka kembali ruang melalui Lobby Pabrik.'};
      const response=await WebxrSessionService.getCurrentSession(),data=response?.data;
      return response?.success===true&&data?.resumable===true&&String(data.session_id)===String(current.sessionId)
        &&data.scene?.slug===sceneSlug&&['starting','playing','in_progress'].includes(String(data.status))
        ?{state:'ready',reason:'Sesi produksi terverifikasi.'}
        :{state:'locked',reason:'Sesi produksi belum dapat dilanjutkan. Periksa kembali melalui Lobby Pabrik.'};
    }
    if(sceneSlug==='qa_office') {
      const decision=await checkLobbyScene('qa_office',true);if(decision.state!=='ready')return decision;
      const current=sessionManager.getCurrentSession();
      if(current.sceneSlug!=='qa_office'||!current.interactionAuthorized)return {state:'locked',reason:'Sesi QA perlu diperiksa melalui Factory.'};
      const response=await WebxrSessionService.getCurrentSession(),data=response?.data;
      return response?.success===true&&data?.resumable===true&&String(data.session_id)===String(current.sessionId)&&data.scene?.slug==='qa_office'&&['starting','playing','in_progress'].includes(String(data.status))
        ?{state:'ready',reason:'Akses dan sesi QA terverifikasi.'}:{state:'locked',reason:'Sesi QA berubah. Kembali melalui Factory.'};
    }
    if(sceneSlug==='qc_lab') {
      const decision=await checkLobbyScene('qc_lab',true);
      if(decision.state!=='ready')return decision;
      const current=sessionManager.getCurrentSession();
      if(current.sceneSlug!=='qc_lab'||!current.interactionAuthorized)return {state:'locked',reason:'Sesi QC perlu diperiksa kembali melalui Factory.'};
      const response=await WebxrSessionService.getCurrentSession();
      const data=response?.data;
      return response?.success===true&&data?.resumable===true&&String(data.session_id)===String(current.sessionId)&&data.scene?.slug==='qc_lab'&&['starting','playing','in_progress'].includes(String(data.status))
        ?{state:'ready',reason:'Akses dan sesi QC terverifikasi.'}:{state:'locked',reason:'Sesi QC berubah. Kembali melalui Factory.'};
    }
    if(hygieneReview)return checkLobbyScene('hygiene',true);
    if(qualityPreview||reviewRoom==='engineering'||reviewRoom==='warehouse'||reviewRoom==='secondary_packing'||reviewRoom==='rnd')return boundedOwnerReview(signal=>checkFactoryRoomReview(reviewRoom,reviewMode,()=>apiClient.getAuthorizationContext()===authority&&apiClient.getAuthDiagnostics().hasToken,signal)).result;
    return checkLobbyScene('training_room');
  }, [authority, checkLobbyScene,reviewRoom,reviewMode,sceneSlug,hygieneReview,qualityPreview,productionRoom]);
  const accountPresentation=useNormalPresentation(stagePresentation&&worldAllowed?(learningGallery?'learning':reviewRoom==='warehouse'||reviewRoom==='secondary_packing'||reviewRoom==='rnd'?'review':factory?'factory':hygieneReview||qualityPreview||reviewRoom==='engineering'||sceneSlug==='qc_lab'||sceneSlug==='qa_office'||productionRoom?'review':premium?'lobby':null):null,galleryPreviewRequested?checkOwnerGalleryPreview:checkTrainingAccess);
  const presentation={...accountPresentation,controls:publicLobby?publicControls:accountPresentation.controls};
  const resumed=presentation.initial;
  const lobbyResume=React.useMemo(()=>resumed?.room==='lobby'?resumed.pose:undefined,[resumed]);
  const factoryResume=React.useMemo(()=>resumed?.room==='factory'?resumed.pose:undefined,[resumed]);
  const learningResume=React.useMemo(()=>resumed&&['gallery','training','lab'].includes(resumed.room)?{position:[resumed.pose.x,1.65,resumed.pose.z] as [number,number,number],yaw:resumed.pose.yaw,pitch:resumed.pose.pitch}:undefined,[resumed]);
  const saveLobby=React.useCallback((pose:{x:number;z:number;yaw:number;pitch?:number})=>presentation.save('lobby',{...pose,pitch:pose.pitch??0}),[presentation.save]);
  const saveFactory=React.useCallback((pose:LobbyPose)=>presentation.save('factory',pose),[presentation.save]);
  const saveLearning=React.useCallback((pose:{position:[number,number,number];yaw:number;pitch?:number},step:number)=>{const p={x:pose.position[0],z:pose.position[2],yaw:pose.yaw,pitch:pose.pitch??0};presentation.save(presentation.learningRoom(p),p,step);},[presentation.save]);
  const enterTraining = React.useCallback(() => {
    if(stagePresentation){navigate(LEARNING_GALLERY_PATH);return;}
    if (!apiClient.getAuthDiagnostics().hasToken || apiClient.getAuthorizationContext() !== authority) return;
    navigate(SCENE_ROUTES.training_room.route, {state: {fromLearningGallery: true}});
  }, [authority, navigate, stagePresentation]);
  const enterOfficialTraining=React.useCallback(async():Promise<DoorDecision>=>{
    const context=apiClient.getAuthorizationContext(),technicalEntry=Boolean(technicalEntryScope),subject=technicalEntryScope?String(technicalEntryScope.subject_id):presentation.subject;
    const current=()=>worldAllowed&&apiClient.getAuthDiagnostics().hasToken&&apiClient.getAuthorizationContext()===context
      &&!document.hidden&&!isPresentationPaused()&&(technicalEntry?publicLobby&&premium&&isPremiumLobbyPath(window.location.pathname)&&isPublicLobbyRoute(window.location.pathname,window.history.state?.usr)&&technicalEntryScope&&technicalTrainingScopeValid(technicalEntryScope)
        :learningGallery&&(window.location.pathname===LEARNING_GALLERY_PATH||isPremiumLobbyPath(window.location.pathname)&&window.history.state?.usr?.learningGallery===true));
    if(publicGallery&&!technicalEntry){
      const {pathname,search}=window.location;
      if(!current())return {state:'locked',reason:'Masuk melalui Student untuk membuka Ruang Orientasi resmi.'};
      const decision=await checkTrainingAccess();
      if(!current()||window.location.pathname!==pathname||window.location.search!==search||!isPublicLearningGalleryRoute(pathname,search,window.history.state?.usr))
        return {state:'locked',reason:'Akses berubah. Periksa kembali Ruang Orientasi.'};
      if(decision.state==='ready')navigate(SCENE_ROUTES.training_room.route,{state:{fromLearningGallery:true}});
      return decision;
    }
    if(!subject||!current())return {state:'locked',reason:'Akun atau akses berubah. Periksa kembali sebelum membuka sesi Training.'};
    try {
      const user=readWebxrSubject(await AuthService.getMe());
      if(!current()||!user||String(user.id)!==subject)return {state:'locked',reason:'Identitas akun berubah. Sesi Training tidak dibuka.'};
      const response=await AuthService.getAccess(),access=readWebxrAccess(user,response),technical=technicalEntry?readTechnicalTrainingAccess(user,response):null;
      if(!current()||(technicalEntry?!technical:access.kind!=='official'))return {state:'locked',reason:'Akses belajar belum diizinkan. Sesi Training tidak dibuka.'};
      if(technical&&!apiClient.setTechnicalTrainingAccess(context,technical))return {state:'locked',reason:'Izin Training teknis berubah.'};
      await useSceneStore.getState().loadBackendScenes();
      if(!current())return {state:'locked',reason:'Akses berubah. Periksa sesi Training kembali.'};
      let decision:DoorDecision;
      if(technical){
        const store=useSceneStore.getState(),room=store.backendScenes.find(item=>(item.canonical_slug||item.slug)===technical.scene_slug);
        if(store.sceneRegistrySource!=='backend'||!room||room.module?.id!==technical.module_id)return {state:'locked',reason:'Modul Training teknis tidak cocok.'};
        const readiness=await VrReadinessService.getLaunchReadiness(technical.scene_slug);if(!current()||!technicalTrainingScopeValid(technical))return {state:'locked',reason:'Izin Training teknis berubah.'};
        const result=lobbyAccessDecision('backend',room,readiness?.success===true?readiness.data:undefined);
        decision={state:result.action?'ready':'locked',reason:result.reason};
      }else decision=await checkTrainingAccess();
      if(!current())return {state:'locked',reason:'Akses berubah. Sesi Training tidak dibuka.'};
      if(decision.state!=='ready')return decision;
      navigate(SCENE_ROUTES.training_room.route,{state:{fromLearningGallery:!technicalEntry}});
      return decision;
    } catch {return {state:'locked',reason:'Akses sesi Training belum dapat diverifikasi. Tidak ada sesi baru yang diasumsikan.'};}
  },[learningGallery,worldAllowed,authority,presentation.subject,checkTrainingAccess,navigate,technicalEntryScope,publicLobby,premium,publicGallery]);
  const openTechnicalTraining=async()=>{
    if(technicalBusy||!technicalEntryScope)return;
    setTechnicalBusy(true);setTechnicalError('');
    try{const result=await enterOfficialTraining();if(result.state!=='ready')setTechnicalError(result.reason||'Training belum tersedia.');}
    finally{setTechnicalBusy(false);}
  };
  const enterDepartment = React.useCallback((scene: FactoryScene, portal: DepartmentId, pose?: LobbyPose) => {
    if (!apiClient.getAuthDiagnostics().hasToken || apiClient.getAuthorizationContext() !== authority) return;
    const permit=reviewPermit.current;reviewPermit.current=undefined;
    const reviewTarget=factoryReviewRoomForScene(scene);
    if(runtimeConfig.profile==='AUTHENTICATED_STAGING'&&reviewTarget&&permit?.mode===OWNER_DRAFT_MODE&&permit.room===reviewTarget&&permit.authority===authority){
      navigate(FACTORY_LOBBY_PATH,{state:{factoryReviewMode:OWNER_DRAFT_MODE,factoryReviewRoom:reviewTarget,factoryReviewEntryPose:reviewTarget==='warehouse'||reviewTarget==='secondary_packing'?undefined:pose,factoryPortal:portal}});
      return;
    }
    if (scene === 'hygiene' && runtimeConfig.profile === 'AUTHENTICATED_STAGING') {
      navigate(HYGIENE_ENTRY_REVIEW_PATH, {state: {factoryPortal: portal}});
      return;
    }
    navigate(SCENE_ROUTES[scene].route, {state: {factoryPortal: portal}});
  }, [authority, navigate]);
  const enterReviewDepartment=React.useCallback((room:'rnd',pose?:LobbyPose)=>{
    const permit=reviewPermit.current;reviewPermit.current=undefined;
    if(runtimeConfig.profile!=='AUTHENTICATED_STAGING'||room!=='rnd'||!apiClient.getAuthDiagnostics().hasToken||apiClient.getAuthorizationContext()!==authority||permit?.mode!==OWNER_DRAFT_MODE||permit.room!=='rnd'||permit.authority!==authority)return;
    navigate(FACTORY_LOBBY_PATH,{state:{factoryReviewMode:OWNER_DRAFT_MODE,factoryReviewRoom:'rnd',factoryPortal:'rnd',factoryReviewEntryPose:readFactoryReviewPose(pose)}});
  },[authority,navigate]);
  const sharedHud=worldAllowed&&stagePresentation&&((premium||factory||learningGallery)&&!reviewRoom&&!hygieneReview||reviewRoom==='warehouse'||reviewRoom==='secondary_packing'||reviewRoom==='rnd');
  return (
    <SceneDeviceProvider active={sharedHud||Boolean(getVrChoice())} controls={presentation.controls} error={presentation.error}><VrContextChoiceUI>{contextUI=><div style={{ width: '100%', height: '100dvh', backgroundColor: '#0f172a', position: 'relative' }}>
      <PermissionButton />
      {technicalEntryScope&&!spatialViewing&&<section data-lobby-ui data-lobby-technical-training aria-label="Training teknis" style={{position:'absolute',right:'1rem',bottom:'7rem',zIndex:80,width:'min(21rem,calc(100% - 2rem))',padding:'1rem',borderRadius:16,background:'#123747',color:'#edf7fa',boxShadow:'0 5px 22px #0004'}}>
        <strong>Training teknis</strong><p style={{margin:'.4rem 0 .7rem'}}>Data sintetis · Belum dinilai. Hanya kelas/RPS dan ruang yang diizinkan.</p>
        <PremiumActionButton disabled={technicalBusy} onAction={()=>{void openTechnicalTraining();}}>{technicalBusy?'Memeriksa akses…':'Mulai Training teknis'}</PremiumActionButton>
        {technicalError&&<p role="status">{technicalError}</p>}
      </section>}
      <div hidden={hygieneReview&&spatialViewing}><PresentationControls value={presentation.controls} error={presentation.error} lobbyControls={premium&&!learningGallery} productionRoom={productionRoom} presenterManaged={sharedHud} note={sceneSlug==='qa_office'?'Tampilan QA dijeda. Kasus sintetis ini hanya draf lokal, belum tersimpan di Laravel. Refresh menghapus draf; waktu sesi resmi tetap berjalan.':sceneSlug==='qc_lab'?'Tampilan QC dijeda. Draf LIMS hanya di memori halaman ini; refresh memulai kasus sintetis baru. Waktu sesi resmi tetap berjalan.':reviewRoom==='engineering'?'Tampilan Engineering dijeda. Draf WO tetap di memori selama halaman terbuka; refresh belum menyimpan aktivitas Engineering ke Laravel.':undefined}/></div>
      {worldAllowed&&!inLobby && !learningGallery && !hygieneReview && sceneSlug!=='qc_lab' && sceneSlug!=='qa_office' && <EnterVRPanel />}
      <LearningGalleryRoute key={galleryPreviewRequested?'owner-preview:'+location.search:'normal-gallery'}
        onOfficialTraining={galleryPreviewRequested?undefined:enterOfficialTraining} enabled={stagePresentation} active={learningGallery} authorityContext={publicGallery?null:authority}
        publicExplore={publicGallery} ownerPreview={galleryPreviewRequested} previewMode={galleryPreviewRequested?galleryPreview?.mode:undefined}
        checkAccess={galleryPreviewRequested?checkOwnerGalleryPreview:checkTrainingAccess}
        initialPose={galleryPreviewRequested?(galleryPreview?galleryLabPreviewPose(galleryPreview.room):undefined):learningResume}
        initialView={galleryPreviewRequested?(galleryPreview?.room==='gallery'||galleryPreview?.room==='training'?galleryPreview.room:galleryPreview?'lab':undefined):resumed?.room==='lab'?'lab':resumed?.room==='training'?'training':'gallery'}
        initialDraftStep={galleryPreviewRequested?undefined:resumed?.draftStep} onPresentation={galleryPreviewRequested?undefined:saveLearning}
        onReturn={() => navigate(PREMIUM_LOBBY_PATH, {state: {returnFromTraining: true}})}
        renderWorld={(learningWorld,learningCovered,learningUI) => <AuthenticatedHygieneReview active={worldAllowed&&hygieneReview} onBack={() => navigate(FACTORY_LOBBY_PATH,{state:{factoryReturnPortal:'production'}})} renderWorld={hygieneWorld => <FactoryRoomReview room={worldAllowed?reviewRoom:null} mode={reviewMode} previewMode={factoryPreview?.mode} authority={authority} initialPose={factoryPreview===undefined?reviewEntryPose:undefined}
        onReturn={pose => navigate(FACTORY_LOBBY_PATH, {state: {factoryReturnPortal: reviewRoom,...(reviewRoom==='rnd'&&pose?{factoryReturnPose:pose}:{})}})}
        renderWorld={(officeWorld, officeCovered,officeUI) => <FactoryLobby active={worldAllowed&&factory} initialPose={factoryResume??entryPose} probe={saveFactory} authorityContext={authority} checkAccess={checkDepartment}
        onReturn={returnToPremium} onEnter={enterDepartment} onEnterReview={runtimeConfig.profile==='AUTHENTICATED_STAGING'?enterReviewDepartment:undefined} returningFromReview={location.state?.factoryReturnPortal==='rnd'?'rnd':undefined} onPretest={openDepartmentPretest}
        renderWorld={(factoryWorld, factoryCovered,factoryUI) =>
          <ArrivalPrototype initialPose={lobbyResume} probe={saveLobby} active={worldAllowed&&premium && !learningGallery} returningFromFactory={premium && location.state?.fromFactory === true} returnPose={returnPose}
            returningFromTraining={premium && location.state?.returnFromTraining === true}
            onChangeArea={changeLobbyArea} loadProgress={runtimeConfig.apiEnabled?loadArrivalProgress:undefined} onOpenStudentProgress={runtimeConfig.apiEnabled?openStudentProgress:undefined} presentationError={presentation.error} presentationControls={presentation.controls} motionPlaying={motionPlaying} onToggleMotion={()=>setMotionPlaying(value=>!value)}
            checkTrainingAccess={stagePresentation?checkPublicGalleryEntry:checkTrainingAccess} onEnterTraining={enterTraining}
            onTrainingPreparation={stagePresentation&&publicLobby?()=>{const url=studentTrainingDestination(MAIN_APP_BASE_URL,'preparation');if(url)window.location.assign(url);}:undefined}
            renderWorld={(arrival, {covered,sceneUI}) => <PharmVRXRCanvas sceneUI={contextUI??sceneUI} roomUI={officeUI??factoryUI??learningUI} sceneOwnsUI={reviewRoom==='warehouse'||reviewRoom==='secondary_packing'||reviewRoom==='rnd'} compactSpatial={worldAllowed&&hygieneReview} sceneManagedMovement={qualityPreview||sceneSlug==='qc_lab'||sceneSlug==='qa_office'} hostedDepartment={sceneSlug==='qa_office'||reviewRoom==='qa'?'qa':undefined} presentationControls={presentation.controls} arrival={!worldAllowed?<group name="WebXR.AdmissionBlocked"><color attach="background" args={['#102e47']}/>{!contextUI&&<SceneSpatialPanel id={'admission-'+admission.title} title={admission.title} text={admission.text} modal actions={admission.actions}/>}</group>:hygieneWorld ?? officeWorld ?? (stagePresentation && premium?<LobbyExhibitMotion enabled={!learningGallery} playing={motionPlaying}>{learningWorld ?? factoryWorld ?? arrival}</LobbyExhibitMotion>:learningWorld ?? factoryWorld ?? arrival)}
              arrivalFade={worldAllowed&&(covered || factoryCovered || officeCovered || learningCovered)} sceneReturn={trainingReturn??(worldAllowed&&fromScene&&sceneSlug!=='qc_lab'&&sceneSlug!=='qa_office'?{title:SCENE_ROUTES[sceneSlug!]?.title??'PharmVR',label:'Factory Lobby',run:()=>navigate(FACTORY_LOBBY_PATH,{state:{factoryReturnPortal:fromScene.id}})}:undefined)}/>}/>
        }/>}/>}/>}/>

      {worldAllowed&&factoryPreview===null&&<div className="fr-review-access"><section role="status"><h1>Pilihan pratinjau belum tersedia</h1><button onClick={()=>navigate(FACTORY_LOBBY_PATH)}>Kembali ke Lobby Pabrik</button></section></div>}
      {worldAllowed&&fromScene && sceneSlug!=='qc_lab' && sceneSlug!=='qa_office' && <button className="r06-scene-return" onClick={() =>
        navigate(FACTORY_LOBBY_PATH, {state: {factoryReturnPortal: fromScene.id}})}>Kembali ke Factory Lobby</button>}
      {trainingReturn&&!spatialViewing&&<button className="r06-scene-return training-scene-return" data-lobby-ui onClick={trainingReturn.run}>{trainingReturn.label}</button>}
      {worldAllowed&&!inLobby && !learningGallery && !hygieneReview && sceneSlug!=='qc_lab' && sceneSlug!=='qa_office' && <>
        <ModeSelector />
        <ViraChatWrapper />
        <InteractionHints />
        <TeleportFade />
        <ViraSubtitles />
      </>}
    </div>}</VrContextChoiceUI></SceneDeviceProvider>
  );
}

// ─── Routing ─────────────────────────────────────────────────────────────
/**
 * MainContent menentukan apakah menampilkan Login atau VR World.
 * 
 * Semua route VR (/lobby, /scene/*, /warehouse, /gudang) 
 * merender VRWorldContainer yang SAMA → Canvas tidak pernah unmount.
 */
function MainContent() {
  const navigate = useNavigate();
  const location = useLocation();
  usePlatformDetection();

  // Dev-only sandbox bypass. Real /scene/* training routes must keep WebXRAuthGate.
  const isProductionKitDemoRoute = import.meta.env.DEV && location.pathname === PRODUCTION_KIT_DEMO_PATH;
  const rndReleaseMode=releaseMachineLearning&&location.pathname===rndLearningPath?'learning'
    :releaseMachineAssessment&&location.pathname===rndAssessmentPath?'assessment':null;
  const isVRRoute = (runtimeConfig.profile === 'AUTHENTICATED_STAGING' && (location.pathname === LEARNING_GALLERY_PATH || location.pathname === HYGIENE_ENTRY_REVIEW_PATH)) || isLobbyAreaPath(location.pathname) ||
    location.pathname.startsWith('/scene/')&&!rndReleaseMode ||
    location.pathname === '/warehouse' ||
    location.pathname === '/gudang' ||
    isProductionKitDemoRoute;

  useEffect(() => {
    if (location.pathname === '/' || location.pathname === '') {
      navigate('/login');
    }
  }, [navigate, location.pathname]);

  useEffect(() => {
    if (isVRRoute) void Promise.allSettled([loadGallery(), loadOfficeReview(), loadFactory(), loadArrival()]);
  }, [isVRRoute]);

  return (
    <>
        {/* Login Page */}
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/report/production-path" element={<WebXRAuthGate><React.Suspense fallback={<p role="status">Memuat laporan…</p>}>
          <ProductionPathFinalReport />
        </React.Suspense></WebXRAuthGate>} />
        {TabletBatchDesk&&<Route path="/batch/tablet" element={<WebXRAuthGate><React.Suspense fallback={<p role="status">Memuat riwayat batch…</p>}>
          <TabletBatchDesk />
        </React.Suspense></WebXRAuthGate>} />}
        <Route path="/verify/certificate/:certificateId" element={<React.Suspense fallback={<p role="status">Memuat sertifikat…</p>}>
          <CertificateVerificationPage />
        </React.Suspense>} />
        <Route path="/" element={<div style={{ textAlign: 'center', padding: '50px' }}>Memuat...</div>} />

        {/* Semua route VR mengarah ke VRWorldContainer yang sama */}
        <Route path={PREMIUM_LOBBY_PATH} element={null} />
        <Route path={FACTORY_LOBBY_PATH} element={null} />
        {runtimeConfig.profile === 'AUTHENTICATED_STAGING' && <Route path={LEARNING_GALLERY_PATH} element={null} />}
        <Route path="/scene/:slug" element={null} />
        {runtimeConfig.profile === 'AUTHENTICATED_STAGING' && <Route path={HYGIENE_ENTRY_REVIEW_PATH} element={null}/>}
        <Route path="/warehouse" element={null} />
        <Route path="/gudang" element={null} />
        {import.meta.env.DEV && <Route path={PRODUCTION_KIT_DEMO_PATH} element={null} />}

        <Route path="*" element={<LoginPage />} />
      </Routes>

      {RndReleaseRoute&&rndReleaseMode&&<React.Suspense fallback={<p role="status">Memuat R&D…</p>}>
        <RndReleaseRoute key={rndReleaseMode} mode={rndReleaseMode}/>
      </React.Suspense>}

      {/* VR World — satu Canvas persisten untuk semua scene */}
      {isVRRoute && <React.Suspense fallback={<p role="status">Memuat ruang simulasi…</p>}>
        {isProductionKitDemoRoute
          ? <VRWorldContainer />
          : <WebXRAuthGate><VRWorldContainer /></WebXRAuthGate>}
      </React.Suspense>}
    </>
  );
}

export default function App() {
  const [showSplash, setShowSplash] = useState(true);

  if (showSplash) {
    return <SplashScreen onFinish={() => setShowSplash(false)} />;
  }

  return (
    <BrowserRouter>
      <MainContent />
    </BrowserRouter>
  );
}
