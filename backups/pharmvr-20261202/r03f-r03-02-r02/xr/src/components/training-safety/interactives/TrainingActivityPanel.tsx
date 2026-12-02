import React, { useEffect, useRef, useState } from 'react';
import { Html } from '@react-three/drei';
import './trainingActivityPanel.css';
import { useXR } from '@react-three/xr';
import { useAppStore } from '../../../stores/useAppStore';
import { TrainingModeSelector, TrainingPracticeTask, type TrainingModeControlsProps } from './TrainingModeControls';
import { assessmentUnavailable, trainingModeLabels } from './trainingRoomModes';
import {studentTrainingDestination} from '../../../features/obe-training-r01/trainingNavigation';
import { useFrame } from '@react-three/fiber';
import { sessionManager } from '../../../services/SessionManager';
import { apiClient, WebxrSessionService } from '../../../services/api/apiClient';
import { runtimeConfig } from '../../../core/config/runtime';
import {beginTrainingFinish,confirmTrainingFinishReadback,openTrainingPosttest} from '../../../features/obe-training-r01/trainingFinishHandoff';
import { trainingContentEnabled, playbackCovered, trainingActivityContent as content, trainingRequiredSteps as steps } from './trainingActivityContent';

// The overlay stays at the edge of the viewport while the player looks around the room.
const viewportCenter: NonNullable<React.ComponentProps<typeof Html>['calculatePosition']> = (_, __, size) => [size.width / 2, size.height / 2];
const keepOverlayVisible = () => {};
const id = (v: unknown) => (typeof v === 'number' && Number.isSafeInteger(v) && v > 0) || (typeof v === 'string' && /^[1-9][0-9]*$/.test(v));
export function validTrainingDetail(response: any, sessionId: string, finished: boolean): boolean {
  const d = response?.data;
  return response?.success === true && String(d?.session_id) === sessionId && d?.scene === 'training_room'
    && d?.completion_verified === finished && Array.isArray(d?.step_completions)
    && (finished ? d?.status === 'completed' && Boolean(d?.completed_at) && d?.completion_facts != null && typeof d.completion_facts === 'object' && !Array.isArray(d.completion_facts)
      : ['starting', 'playing', 'in_progress'].includes(d?.status) && d?.completed_at == null);
}
export function confirmedTrainingSteps(response: any): string[] {
  const rows = response?.data?.step_completions ?? [];
  return steps.filter(slug => rows.filter((r: any) => r?.step === slug && id(r?.completion_id)).length === 1);
}

type FinishReceipt = { sessionId: string; context: string; actor: string; requestContext: string };
export function canAcceptTrainingFinish(receipt: FinishReceipt, retained: FinishReceipt | null,
  requestContext: string, authContext: string, currentSession: { sessionId: unknown; retainedSessionId?: unknown }): boolean {
  return receipt === retained && receipt.requestContext === requestContext && receipt.context === authContext
    && Object.prototype.hasOwnProperty.call(currentSession, 'retainedSessionId') && currentSession.sessionId == null && currentSession.retainedSessionId == null;
}

export function TrainingActivityPanel({ mode, onModeChange, practice, onPractice, canRecord }: TrainingModeControlsProps & { canRecord: () => boolean }) {
  const { isPresenting } = useXR();
  const platform = useAppStore(state => state.platform);
  const spatial = isPresenting || platform === 'cardboard';
  const contentEnabled = trainingContentEnabled(content, runtimeConfig, window.location.origin);
  const [open, setOpen] = useState(false);
  const [sessionKey, setSessionKey] = useState('');
  const [enabled, setEnabled] = useState(false);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState<string[]>([]);
  const [watched, setWatched] = useState(false);
  const [checks, setChecks] = useState<boolean[]>(content.checklist.map(() => false));
  const [participating, setParticipating] = useState(false);
  const [message, setMessage] = useState('Belum ada aktivitas baru yang dikirim.');
  const [finished, setFinished] = useState(false);
  const lock = useRef(false);
  const mounted = useRef(true);
  const identityKey = useRef('');
  const finishReceipt = useRef<FinishReceipt | null>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  useFrame(() => {
    const s = sessionManager.getCurrentSession();
    const context = apiClient.getAuthorizationContext();
    const key = JSON.stringify([context, sessionManager.getTrainingRequestContext(), s.sessionId, s.sceneSlug]);
    // Successful FINISH clears the active session; retain only its readback receipt.
    if (key !== identityKey.current) {
      identityKey.current = key; setSessionKey(key);
      if (!finishReceipt.current || finishReceipt.current.context !== context || finishReceipt.current.requestContext !== sessionManager.getTrainingRequestContext() || !('retainedSessionId' in s) || s.retainedSessionId != null) {
        finishReceipt.current = null; setFinished(false); setSaved([]); setWatched(false);
        setChecks(content.checklist.map(() => false)); setParticipating(false);
        setMessage('Verifikasi aktivitas sesi sebelum melanjutkan.');
      }
    }
    const allowed = s.sceneSlug === 'training_room' && s.mode === 'backend' && sessionManager.hasActiveAuthorization();
    setEnabled(old => old === allowed ? old : allowed);
  });
  const run = async (operation: () => Promise<void>) => {
    if (lock.current) return;
    lock.current = true; setBusy(true);
    try { await operation(); }
    catch { if (mounted.current) setMessage('Belum terverifikasi. Periksa akses, lalu coba lagi; tidak ada keberhasilan yang diasumsikan.'); }
    finally { lock.current = false; if (mounted.current) setBusy(false); }
  };
  const refresh = async () => {
    if (!sessionManager.hasActiveAuthorization()) throw Error('No authority');
    const s = sessionManager.getCurrentSession(), context = apiClient.getAuthorizationContext();
    if (s.sceneSlug !== 'training_room' || s.mode !== 'backend') throw Error('Wrong scene');
    const result = await WebxrSessionService.getSessionDetail(s.sessionId!);
    if (!mounted.current || context !== apiClient.getAuthorizationContext() || s.sessionId !== sessionManager.getCurrentSession().sessionId
      || !sessionManager.hasActiveAuthorization() || !validTrainingDetail(result, String(s.sessionId), false)) throw Error('Stale detail');
    const found = confirmedTrainingSteps(result); setSaved(found); return found;
  };
  const confirm = (step: string) => run(async () => {
    if (!canRecord() || !contentEnabled || !enabled || finished) return;
    if (step === steps[1] && (!watched || !content.video.src || !content.video.captions)) return;
    if (step === steps[2] && !checks.every(Boolean)) return;
    if (step === steps[3] && !participating) return;
    const key = identityKey.current;
    const result = await sessionManager.trackTrainingActivity(step);
    if (!mounted.current || key !== identityKey.current) return;
    if (!result.success) throw Error(result.error);
    await refresh();
    setMessage('Aktivitas tersimpan. Ikuti langkah berikutnya.');
  });
  const finish = () => run(async () => {
    if (!canRecord() || !contentEnabled || finished) return;
    let receipt = finishReceipt.current;
    if (!receipt) {
      const found = await refresh();
      if (!steps.every(s => found.includes(s))) throw Error('Required steps missing');
      const s = sessionManager.getCurrentSession(), context = apiClient.getAuthorizationContext();
      const requestContext = sessionManager.getTrainingRequestContext();
      const me = await apiClient.request('/auth/me', { method: 'GET', cache: 'no-store' });
      if (!canRecord() || me?.success !== true || !id(me?.data?.id) || context !== apiClient.getAuthorizationContext()
        || s.sessionId !== sessionManager.getCurrentSession().sessionId || !sessionManager.hasActiveAuthorization()) throw Error('Identity changed');
      if (!beginTrainingFinish(me.data.id, requestContext)) throw Error('Captured completion rule/module is unavailable.');
      const result = await sessionManager.completeCurrentScene();
      if (requestContext !== sessionManager.getTrainingRequestContext() || context !== apiClient.getAuthorizationContext() || result?.success !== true || result?.official_completion !== true
        || result?.completion_verified !== true || String(result?.session_id) !== String(s.sessionId)) throw Error('Finish unverified');
      receipt = { sessionId: String(s.sessionId), context, actor: String(me.data.id), requestContext };
      finishReceipt.current = receipt;
    }
    // Retry after a successful FINISH retries readback only, never FINISH again.
    const detail = await WebxrSessionService.getSessionDetail(receipt.sessionId);
    const me = await apiClient.request('/auth/me', { method: 'GET', cache: 'no-store' });
    if (!mounted.current || !canAcceptTrainingFinish(receipt, finishReceipt.current, sessionManager.getTrainingRequestContext(), apiClient.getAuthorizationContext(), sessionManager.getCurrentSession()) || me?.success !== true
      || String(me?.data?.id) !== receipt.actor || !validTrainingDetail(detail, receipt.sessionId, true)
      || !steps.every(s => confirmedTrainingSteps(detail).includes(s)) || !confirmTrainingFinishReadback(detail, receipt.actor)) throw Error('Finish readback unverified');
    setFinished(true); setMessage('Penyelesaian latihan tersimpan. Buka posttest atau lihat progres di Student.');
  });
  const close = () => { setOpen(false); launcher.current?.focus(); };
  const ready = enabled && contentEnabled && !busy && !finished;
  const toggle = () => {
    setOpen(!open);
    // Load the already saved poster step on demand using the existing owned-session readback.
    if (mode === 'learn' && !open && enabled && !finished && !finishReceipt.current && !lock.current) void run(async () => {await refresh();});
  };
  const progressUrl = finished ? studentTrainingDestination(runtimeConfig.mainAppBaseUrl, 'progress') : null;
  const nextGuidance = !saved.includes(steps[0])
    ? 'Dekati poster CPOB di dinding kiri. Buka satu topik dan pilih Saya sudah membaca.'
    : !saved.includes(steps[1]) ? 'Putar video hingga selesai, lalu konfirmasikan.'
    : !saved.includes(steps[2]) ? 'Tinjau dan konfirmasikan checklist.'
    : !saved.includes(steps[3]) ? 'Konfirmasikan partisipasi dalam sesi.'
    : finished ? 'Buka posttest atau tinjau progres di Student.' : 'Empat aktivitas tersimpan. Selesaikan sesi.';
  if (spatial) return null;
  return <Html fullscreen calculatePosition={viewportCenter} onOcclude={keepOverlayVisible} zIndexRange={[40, 30]} style={{ pointerEvents: 'none' }}>
    <section aria-label="Aktivitas Training" className="training-activity" data-lobby-ui data-open={open}
      onPointerDown={e => e.stopPropagation()} onPointerUp={e => e.stopPropagation()} onClick={e => e.stopPropagation()}
      onWheel={e => e.stopPropagation()} onKeyDown={e => { e.stopPropagation(); if (e.key === 'Escape') close(); }} onKeyUp={e => e.stopPropagation()}>
      <button ref={launcher} className="training-activity-launch" aria-expanded={open} aria-controls="training-activity-steps" onClick={toggle}>
        Aktivitas Training <span>{trainingModeLabels[mode]}{mode === 'learn' && saved.length > 0 ? ` · ${saved.length}/${steps.length}` : ''}</span>
      </button>
      {open && <div id="training-activity-steps" className="training-activity-steps" aria-label="Aktivitas Ruang Orientasi">
        <div className="training-activity-header">
          <h2>{mode === 'learn' ? 'Belajar Terpandu' : mode === 'practice' ? 'Praktik Mandiri' : 'Asesmen Kinerja'}</h2>
          <button className="training-activity-close" onClick={close}>Tutup</button>
        </div>
        <TrainingModeSelector mode={mode} onModeChange={onModeChange} disabled={busy} />
        {mode === 'practice' && <TrainingPracticeTask practice={practice} onPractice={onPractice} />}
        {mode === 'assessment' && <p>{assessmentUnavailable}</p>}
        {mode === 'learn' && <>
          <p>Kenali tujuan CPOB dan cara menyiapkan orientasi sebelum melanjutkan ke produksi.</p>
          <p className="training-next-action"><strong>Langkah berikutnya</strong> {nextGuidance}</p>
          <p>{content.status}</p>
          <ol className="training-activity-progress">
            {['Baca poster CPOB', 'Tonton video', 'Isi checklist', 'Konfirmasi partisipasi'].map((label, index) =>
              <li key={label}>{label} <span>{saved.includes(steps[index]) ? 'Tersimpan' : 'Belum terkonfirmasi'}</span></li>)}
          </ol>
          <button disabled={!enabled || busy} onClick={() => void run(async () => { await refresh(); setMessage('Progres latihan telah diperbarui.'); })}>Periksa catatan sesi</button>
          <h3>{content.video.title}</h3>
          {content.video.src && content.video.captions ? <video key={sessionKey} controls preload="metadata" style={{ width: '100%' }}
            onEnded={e => {
              const v = e.currentTarget;
              const covered = playbackCovered(v.duration, Array.from({ length: v.played.length }, (_, i) => [v.played.start(i), v.played.end(i)] as [number, number]));
              setWatched(covered);
              if (!covered) setMessage('Ada bagian video yang terlewat. Putar bagian tersebut sebelum mengonfirmasi.');
            }}
            onError={() => { setWatched(false); setMessage('Video tidak dapat dimuat; aktivitas tidak dapat diselesaikan.'); }}>
            <source src={content.video.src} type="video/mp4" /><track kind="captions" src={content.video.captions} srcLang="id" label="Bahasa Indonesia" default />
          </video> : <p>Video dan teks pendamping belum tersedia. Penyelesaian video terkunci.</p>}
          <button disabled={!ready || !watched || !saved.includes(steps[0])} onClick={() => void confirm(steps[1])}>Konfirmasi menonton video</button>
          <h3>Checklist CPOB — draf uji</h3>
          {content.checklist.map((text, i) => <label key={text} style={{ display: 'flex', minHeight: 48, alignItems: 'center', gap: 8 }}>
            <input type="checkbox" checked={checks[i]} disabled={busy || finished} onChange={e => setChecks(old => old.map((v, j) => i === j ? e.target.checked : v))} /><span style={{ minWidth: 0, overflowWrap: 'anywhere' }}>{text}</span></label>)}
          <button disabled={!ready || !checks.every(Boolean) || !saved.includes(steps[1])} onClick={() => void confirm(steps[2])}>Konfirmasi checklist</button>
          <h3>Partisipasi sesi — draf uji</h3>
          <label style={{ display: 'flex', minHeight: 48, alignItems: 'center' }}><input type="checkbox" checked={participating} disabled={busy || finished} onChange={e => setParticipating(e.target.checked)} /><span style={{ minWidth: 0, overflowWrap: 'anywhere' }}>{content.participation}</span></label>
          <button disabled={!ready || !participating || !saved.includes(steps[2])} onClick={() => void confirm(steps[3])}>Konfirmasi partisipasi sesi</button>
          <p>Progres diperbarui setelah catatan sesi dikonfirmasi server.</p>
          <button disabled={busy || finished || !contentEnabled || (!finishReceipt.current && (!enabled || !steps.every(s => saved.includes(s))))} onClick={() => void finish()}>Selesaikan sesi latihan</button>
          {finished && <button disabled={busy} onClick={() => void run(async () => { if (!finishReceipt.current || !canAcceptTrainingFinish(finishReceipt.current, finishReceipt.current, sessionManager.getTrainingRequestContext(), apiClient.getAuthorizationContext(), sessionManager.getCurrentSession()) || !await openTrainingPosttest()) setMessage('Posttest belum tersedia. Periksa kembali di Student.'); })}>Lanjut ke posttest Student</button>}
          {progressUrl&&<a className="training-progress-link" href={progressUrl}>Lihat progres di Student</a>}
          <p role="status" aria-live="polite">{message}</p>
        </>}
      </div>}
    </section>
  </Html>;
}
