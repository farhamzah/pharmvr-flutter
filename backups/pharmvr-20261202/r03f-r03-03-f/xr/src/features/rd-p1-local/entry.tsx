import {useCallback,useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {BrowserRouter} from 'react-router-dom';
import {configureTextBuilder} from 'troika-three-text';
import WebXRPolyfill from 'webxr-polyfill';
import localFont from 'gl-matrix/docs/fonts/OpenSans-Regular-webfont.woff?url';
import PharmVRXRCanvas from '../../components/xr/PharmVRXRCanvas';
import {SceneDeviceProvider} from '../../components/scene-ui/SceneDeviceControls';
import RdSharedHost from '../rd-complex-r01/RdSharedHost';
import {clearInput} from '../rd-complex-r01/store';
import {setPresentationPaused} from '../player-resume-r01/presentationPause';
import {useAppStore} from '../../stores/useAppStore';
import {useDeviceModeStore} from '../../stores/useDeviceModeStore';
import {isLocalPilotEnabled,pilotRequest,type PilotState} from './api';
import {REVIEW_SESSION,reviewRequest,type ReviewSession} from './review';
import '../../components/lobby/prototype/arrival.css';
import './pilot.css';

const enabled = isLocalPilotEnabled();
const oneEntry = enabled && location.pathname==='/review-wave5.html';
const ticket = oneEntry ? new URLSearchParams(location.hash.slice(1)).get('review') : null;
if (ticket) history.replaceState(null,'',location.pathname);
const requestedMode = enabled ? oneEntry||location.pathname==='/machine-explorer.html'?'wave4':new URLSearchParams(location.search).get('learning') : null;
const machineMode = requestedMode === 'wave4' ? 'learning' : requestedMode === 'wave4-assessment' ? 'assessment' : undefined;
const wave3 = requestedMode === 'wave3' || machineMode === 'learning';
if (enabled) {
  configureTextBuilder({defaultFontURL:localFont});
  if (!navigator.xr) new WebXRPolyfill({allowCardboardOnDesktop:false});
  const platform = matchMedia('(pointer:coarse)').matches ? 'mobile' : 'desktop';
  useAppStore.setState({platform});
  useDeviceModeStore.getState().setDeviceMode(platform);
}

function LocalPilot() {
  const [draft,setDraft] = useState('');
  const [token,setToken] = useState('');
  const [guest,setGuest] = useState(false);
  const [resumeDraft,setResumeDraft] = useState('');
  const [saved,setSaved] = useState<PilotState | null>(null);
  const [walk,setWalk] = useState(false);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  const [paused,setPaused] = useState(false);
  const [covered,setCovered] = useState(false);
  const [review,setReview] = useState<ReviewSession|null>(null);
  const reviewAssessment = oneEntry && review?.mode==='assessment' && Boolean(saved);
  const runtimeMode = reviewAssessment ? 'assessment' : machineMode;
  const pause = useCallback(() => {setPresentationPaused(true);setPaused(true);clearInput();},[]);
  const resume = useCallback(() => {setPresentationPaused(false);setPaused(false);clearInput();},[]);
  const disconnect = useCallback(() => {resume();setToken('');setGuest(false);setSaved(null);setCovered(false);},[resume]);
  const live = useCallback(() => enabled && Boolean(token||guest||reviewAssessment) && !document.hidden,[token,guest,reviewAssessment]);
  async function bindReviewer(next:ReviewSession) {
    if(next.mode==='assessment'&&next.trialId) {
      setSaved(await pilotRequest(REVIEW_SESSION,'/'+next.trialId));
      setGuest(false);
    }
    setReview(next);
  }
  useEffect(()=>{
    if(!oneEntry)return;
    let current=true;
    setBusy(true);
    void (ticket?reviewRequest('redeem',{ticket}).catch(()=>reviewRequest('session')):reviewRequest('session')).then(next=>{
      if(current)return bindReviewer(next);
    }).catch(error=>{if(current)setError(error instanceof Error?error.message:'Sesi review belum tersedia.');})
      .finally(()=>{if(current)setBusy(false);});
    return ()=>{current=false;};
  },[]);
  async function switchReview() {
    if(!oneEntry||!review?.authorized||busy)return;
    setBusy(true);setError('');
    try {
      if(reviewAssessment) {
        const next=await reviewRequest('finish',{});
        setSaved(null);setReview(next);setGuest(true);
      } else {
        await bindReviewer(await reviewRequest('assessment',{}));
      }
    } catch(reason) {
      setError(reason instanceof Error?reason.message:'Sesi belum dapat diganti.');
    } finally {setBusy(false);}
  }
  const connect = async () => {
    const input=draft.trim();
    if (!input || busy) return;
    setError('');
    setBusy(true);
    try {
      const previous=resumeDraft.trim() ? await pilotRequest(input,'/'+resumeDraft.trim()) : null;
      if (previous?.viewer_role && previous.viewer_role!=='student') throw new Error('Akses mahasiswa diperlukan.');
      if (machineMode==='assessment'&&previous?.mode!=='assessment') throw new Error('ID sesi Assessment diperlukan.');
      setSaved(previous);
      setDraft('');
      setResumeDraft('');
      setToken(input);
    } catch {
      setError(machineMode==='assessment'?'Assessment memerlukan sesi aktif milik mahasiswa.':'Percobaan sebelumnya tidak dapat dimuat dengan token mahasiswa ini.');
    } finally {
      setBusy(false);
    }
  };
  if (!enabled) return <main className="pilot-entry"><h1>Kasus lokal tidak tersedia</h1></main>;
  if (oneEntry&&!guest&&!reviewAssessment) return <main className="pilot-entry">
    <section className="w5-entry-card">
      <span className="rd-eyebrow">Pilot lokal · PharmVR</span>
      <h1>Review mesin R&amp;D</h1>
      <p>Buka ruang untuk memeriksa HSG dan alat lainnya. Assessment menggunakan sesi terpisah yang dibuat oleh launcher.</p>
      <button type="button" data-testid="machine-guest" disabled={busy} onClick={()=>setGuest(true)}>Masuk ruang R&amp;D</button>
      {review?.authorized&&<button type="button" disabled={busy} onClick={()=>{void switchReview();}}>Mulai Assessment HSG</button>}
      {error&&<p role="alert">{error}</p>}
    </section>
  </main>;
  if (!token&&!guest&&!reviewAssessment) return <main className="pilot-entry">
    <form onSubmit={event => {event.preventDefault();void connect();}}>
      <span className="rd-eyebrow">R&amp;D · S05 → S06</span>
      <h1>{machineMode ? 'R&D · Industrial Machine Explorer' : wave3 ? 'R&D · Stasiun latihan terintegrasi' : 'Granulasi basah dan evaluasi sampel'}</h1>
      {machineMode==='learning'&&<button data-testid="machine-guest" type="button" onClick={()=>setGuest(true)}>Buka Explorer HSG</button>}
      <p>Masuk memakai token mahasiswa fixture Laravel lokal. Nilai yang dihasilkan berupa draf pada data sintetis.</p>
      <label>Token mahasiswa fixture <input data-testid="pilot-token" type="password" autoComplete="off" value={draft}
        onChange={event => setDraft(event.target.value)} required maxLength={200}/></label>
      <label>{machineMode==='assessment'?'ID sesi Assessment':'ID percobaan sebelumnya (opsional)'} <input data-testid="pilot-resume-trial" autoComplete="off" value={resumeDraft} required={machineMode==='assessment'}
        onChange={event => setResumeDraft(event.target.value)} maxLength={36} pattern="[a-fA-F0-9]{8}-[a-fA-F0-9]{4}-[a-fA-F0-9]{4}-[a-fA-F0-9]{4}-[a-fA-F0-9]{12}"/></label>
      {resumeDraft&&<label className="pilot-checkbox"><input data-testid="pilot-resume-walk" type="checkbox" checked={walk}
        onChange={event => setWalk(event.target.checked)}/>Mulai dari Pilot dan berjalan ke ruang pengujian</label>}
      {error&&<p role="alert">{error}</p>}
      <button data-testid="pilot-connect" type="submit" disabled={busy}>{busy?'Memeriksa percobaan…':resumeDraft?'Lanjutkan percobaan':'Buka ruang Pilot'}</button>
    </form>
  </main>;
  return <main className="rd-shell">
    {oneEntry&&review?.authorized&&<div className="w5-review-switch">
      <button disabled={busy} type="button" onClick={()=>{void switchReview();}}>
        {reviewAssessment?'Akhiri sesi Assessment':'Mulai Assessment HSG'}
      </button>
      {error&&<p role="alert">{error}</p>}
    </div>}
    <SceneDeviceProvider active controls={{paused,checking:false,pause,resume}}>
      <PharmVRXRCanvas arrival={<RdSharedHost key={reviewAssessment?'review-assessment':'review-learning'}
        localPilotToken={reviewAssessment?REVIEW_SESSION:token||undefined} localPilotTrial={saved} localWave3Preview={wave3}
        localMachinePreview={runtimeMode} localMachineGuest={guest} localWave5Review={oneEntry}
        localPilotStart={!runtimeMode&&!walk&&saved&&['receive','testing','interpretation','complete'].includes(saved.stage)?'testing':'pilot'}
        live={live} onReturn={disconnect} onCovered={setCovered}/>}
        arrivalFade={covered} sceneOwnsUI />
    </SceneDeviceProvider>
  </main>;
}

createRoot(document.getElementById('root')!).render(<BrowserRouter><LocalPilot/></BrowserRouter>);
