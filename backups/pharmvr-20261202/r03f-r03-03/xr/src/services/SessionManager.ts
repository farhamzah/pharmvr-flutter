import {parseVrSelector,readSavedVrContext,sameSavedVrContext,sameVrSelector,type VrContextAdmission} from '../features/obe-vr-context-r01/context';
import {captureTrainingRule} from '../features/obe-training-r01/trainingFinishContract';
import {installTrainingStart,rememberTrainingFinish} from '../features/obe-training-r01/trainingFinishHandoff';
import {positiveSessionId,startFailure,type StartFailure} from '../features/session-transition-r01/sessionTransition';
import { apiClient, WebxrSessionService, TelemetryService } from './api/apiClient';
import { useSceneStore } from '../stores/useSceneStore';
import { resolveSceneSlug } from '../data/sceneSlug';
import { isLiveWebglQa, QA_SESSION_STATE } from '../qa/liveWebglQaMode';
import { clearTabletSceneIntent, intendedTabletBatch } from '../features/tablet-batch-r01/tabletBatchIntent';
import {
  LATEST_COMPLETION_SUMMARY_STORAGE_KEY,
  enrichCompletionSummaryWithProductionPath,
} from '../utils/productionPathSummary';

export type ObservedStepResult =
  | { success: true; completionId: string; sessionId: string; sceneSlug: string; stepSlug: string; actorId: string }
  | { success: false; error: string };

export type SessionAdmission={resumeId:string|null;replaceSessionId?:string|null;vrContext?:VrContextAdmission};

export class SessionManager {
  private static instance: SessionManager;
  private lastStartFailure:{scene:string;identity:number;account:string;failure:StartFailure}|null=null;
  public getLastStartFailure(scene:string):StartFailure|null {const value=this.lastStartFailure;return value&&value.scene===scene&&value.identity===apiClient.getIdentityGeneration()&&value.account===apiClient.getAccountContext()?value.failure:null;}
  private sessionId: number | string | null = null;
  private sceneSlug: string | null = null;
  private isLocalDevMode: boolean = false;
  private startTime: number = 0;
  private startGeneration = 0;
  private activeContext: string | null = null;
  private startSessionInFlight: { key: string; promise: Promise<boolean> } | null = null;
  private evidenceInFlight: Map<string, Promise<unknown>> = new Map();
  private recentEvidence: Map<string, number> = new Map();
  private evidenceQueue: Promise<unknown> = Promise.resolve();
  
  private sceneActivities = new Set<Promise<void>>();
  private unacknowledgedSteps = new Map<string, { sessionId: number | string; slug: string; score: number; mistakes: number }>();
  private finishInFlight: Promise<any> | null = null;

  private observedStep: {
    key: string;
    actorId?: string;
    completionId?: string;
    inFlight?: Promise<ObservedStepResult>;
  } | null = null;

  private totalScore: number = 0;
  private mistakes: number = 0;
  private completedSteps: Set<string> = new Set();
  
  private constructor() {}

  public static getInstance(): SessionManager {
    if (!SessionManager.instance) {
      SessionManager.instance = new SessionManager();
    }
    return SessionManager.instance;
  }

  /**
   * Check if we have a meaningful auth token (not null, not empty).
   */
  /**
   * Check if we should skip backend entirely.
   * Local scene/session fallback is only available in DEV and only when the
   * developer explicitly enables VITE_ALLOW_LOCAL_FALLBACK=true.
   */
  private shouldUseLocalDevSession(): boolean {
    const auth = apiClient.getAuthDiagnostics();

    return import.meta.env.DEV
      && import.meta.env.VITE_ALLOW_LOCAL_FALLBACK === 'true'
      && !auth.hasToken
      && auth.handoffExchange !== 'pending'
      && auth.handoffExchange !== 'success';
  }

  private authorizationContext(): string {
    return apiClient.getAuthorizationContext();
  }

  public hasActiveAuthorization(): boolean {
    return Boolean(this.sessionId && this.activeContext !== null
      && this.activeContext === this.authorizationContext());
  }

  private revokeActiveAuthorization() { this.activeContext = null; }

  private async resumeActiveSession(canonicalSlug: string): Promise<boolean> {
    if (!(await this.startSession(canonicalSlug))) return false;
    const context = this.activeContext;
    const generation = this.startGeneration;
    try {
      const response = await WebxrSessionService.getCurrentSession();
      if (!this.hasActiveAuthorization() || context !== this.activeContext || generation !== this.startGeneration) return false;
      const current = response?.data;
      if (response?.success !== true || current?.resumable !== true
        || String(current?.session_id) !== String(this.sessionId)
        || current?.scene?.slug !== canonicalSlug
        || !['starting', 'playing', 'in_progress'].includes(String(current?.status))) {
        this.revokeActiveAuthorization();
        return false;
      }
      this.completedSteps = new Set<string>(Array.isArray(current.completed_steps) ? current.completed_steps : []);
      return true;
    } catch {
      if (generation === this.startGeneration) this.revokeActiveAuthorization();
      return false;
    }
  }

  private devLog(message: string, data?: unknown) {
    if (!import.meta.env.DEV) return;
    if (data === undefined) {
      console.info(message);
    } else {
      console.info(message, data);
    }
  }

  private async delay(ms: number) {
    await new Promise(resolve => setTimeout(resolve, ms));
  }

  private isRateLimitError(error: unknown): boolean {
    const message = error instanceof Error ? error.message : String(error ?? '');
    return message.includes('429') || message.toLowerCase().includes('too many');
  }

  private evidenceTargetFromPayload(payload: any): string {
    const target = payload?.hotspot_id
      ?? payload?.checklist_item_id
      ?? payload?.warning_id
      ?? payload?.answer_id
      ?? payload?.action
      ?? payload?.step_slug
      ?? payload?.scene_slug
      ?? 'scene';

    return String(target);
  }

  private evidenceKey(kind: string, name: string, payload: any = {}) {
    return [
      this.sessionId ?? 'no-session',
      this.sceneSlug ?? payload?.scene_slug ?? 'no-scene',
      kind,
      name,
      this.evidenceTargetFromPayload(payload),
    ].join(':');
  }

  private enqueueEvidence<T>(
    key: string,
    send: () => Promise<T>,
    options: { retryOnRateLimit?: boolean; duplicateTtlMs?: number; queueDelayMs?: number } = {},
  ): Promise<T | undefined> {
    const context = this.activeContext;
    const generation = this.startGeneration;
    const valid = () => this.hasActiveAuthorization() && context === this.activeContext && generation === this.startGeneration;
    const guardedSend = async () => {
      if (!valid()) throw new Error('Session authorization changed before mutation.');
      try {
        const result = await send();
        if (!valid()) throw new Error('Stale session mutation response.');
        return result;
      } catch (error) {
        const failure = error as { status?: number; details?: { code?: string } };
        const validationOnly = failure.status === 422 && failure.details?.code !== 'vr_session_not_active';
        if (generation === this.startGeneration && !validationOnly && !this.isRateLimitError(error)) this.revokeActiveAuthorization();
        throw error;
      }
    };
    const now = Date.now();
    const duplicateTtlMs = options.duplicateTtlMs ?? 1200;
    const recentAt = this.recentEvidence.get(key);

    if (this.evidenceInFlight.has(key)) {
      this.devLog('[EvidenceQueue] deduped in-flight', key);
      return this.evidenceInFlight.get(key) as Promise<T | undefined>;
    }

    if (recentAt && now - recentAt < duplicateTtlMs) {
      this.devLog('[EvidenceQueue] deduped recent', key);
      return Promise.resolve(undefined);
    }

    const queued = this.evidenceQueue
      .catch(() => undefined)
      .then(async () => {
        await this.delay(options.queueDelayMs ?? 120);
        try {
          const result = await guardedSend();
          this.recentEvidence.set(key, Date.now());
          this.devLog('[EvidenceQueue] sent', key);
          return result;
        } catch (error) {
          if (options.retryOnRateLimit !== false && this.isRateLimitError(error)) {
            this.devLog('[EvidenceQueue] retry after 429', key);
            await this.delay(900);
            const result = await guardedSend();
            this.recentEvidence.set(key, Date.now());
            return result;
          }

          throw error;
        }
      })
      .finally(() => {
        this.evidenceInFlight.delete(key);
      });

    this.evidenceInFlight.set(key, queued);
    this.evidenceQueue = queued.catch(() => undefined);

    return queued;
  }

  public createLocalDevSession(sceneSlug: string) {
    this.sessionId = `local-dev-${Date.now()}`;
    this.sceneSlug = sceneSlug;
    this.startTime = Date.now();
    this.totalScore = 0;
    this.mistakes = 0;
    this.completedSteps.clear();
    this.evidenceInFlight.clear();
    this.recentEvidence.clear();
    this.isLocalDevMode = true;
    this.activeContext = this.authorizationContext();
    console.info(`[SessionManager] DEV mode — local dev session for: ${sceneSlug}`);
  }

  public async startSession(sceneSlug: string, admission?: SessionAdmission): Promise<boolean> {
    if(admission?.replaceSessionId!=null&&(!positiveSessionId(admission.replaceSessionId)||admission.resumeId!==null))return false;
    if (isLiveWebglQa()) return false;
    const canonicalSlug = resolveSceneSlug(sceneSlug) ?? sceneSlug;
    const context = this.authorizationContext();
    const key = JSON.stringify([context, canonicalSlug, this.sessionId, this.sceneSlug, admission]);
    if (this.startSessionInFlight?.key === key) return this.startSessionInFlight.promise;
    const generation = ++this.startGeneration;
    this.lastStartFailure=null;
    this.revokeActiveAuthorization();
    const promise = this.startSessionInternal(canonicalSlug, context, generation, admission);
    this.startSessionInFlight = { key, promise };
    try { return await promise; }
    finally {
      if (this.startSessionInFlight?.promise === promise) this.startSessionInFlight = null;
    }
  }

  private async startSessionInternal(
    canonicalSlug: string, context: string, generation: number, admission?: SessionAdmission,
  ): Promise<boolean> {
    const identity=apiClient.getIdentityGeneration(),account=apiClient.getAccountContext();
    const current = () => generation === this.startGeneration && context === this.authorizationContext();
    if (this.shouldUseLocalDevSession()) {
      this.createLocalDevSession(canonicalSlug);
      return true;
    }
    if (!apiClient.getAuthDiagnostics().hasToken) return false;
    try {
      const vr = admission?.vrContext;
      if (vr && (canonicalSlug !== 'training_room' || vr.binding.scene !== canonicalSlug || vr.binding.identity !== identity
        || vr.binding.account !== account || vr.binding.authority !== context || !/^[1-9][0-9]*$/.test(vr.binding.actor)
        || (vr.selector !== null && !parseVrSelector(vr.selector)))) return false;
      if (vr) {
        const registry=useSceneStore.getState(),targets=registry.backendScenes.filter(s=>(s.canonical_slug||s.slug)===canonicalSlug);
        if(registry.sceneRegistrySource!=='backend'||targets.length!==1||positiveSessionId(targets[0].module?.id)!==vr.binding.moduleId||targets[0].module?.slug!==vr.binding.moduleSlug)return false;
      }
      // Replacement is optional and supplied only after the gate's explicit confirmation.
      const tabletBatch = intendedTabletBatch(canonicalSlug);
      const res = await WebxrSessionService.startSession(canonicalSlug,admission?.replaceSessionId??null,vr?.selector,tabletBatch);
      if (!current()) return false;
      const data = res?.data;
      const id = data?.session_id;
      const validId = (typeof id === 'number' && Number.isSafeInteger(id) && id > 0)
        || (typeof id === 'string' && /^[1-9][0-9]*$/.test(id));
      if (res?.success !== true || data?.resumable !== true || !validId
        || (data?.scene?.slug && data.scene.slug !== canonicalSlug)) return false;
      // Route admission also needs a complete server context before installing authorization.
      if (admission && (data.scene?.slug !== canonicalSlug
        || !['starting', 'playing'].includes(data.session_status)
        || (admission.resumeId !== null && String(id) !== admission.resumeId))) return false;
      const registered = useSceneStore.getState();
      const trainingScenes = registered.sceneRegistrySource === 'backend' ? registered.backendScenes.filter(s => (s.canonical_slug || s.slug) === 'training_room') : [];
      const trainingCapture = canonicalSlug === 'training_room' ? await captureTrainingRule(data, trainingScenes.length === 1 ? trainingScenes[0] : null) : null;
      if (!current()) return false;
      let savedContext;
      if (vr) {
        if (!trainingCapture || trainingCapture.moduleId !== vr.binding.moduleId || trainingCapture.moduleSlug !== vr.binding.moduleSlug) return false;
        savedContext = readSavedVrContext(data, trainingCapture);
        if (!savedContext || !sameVrSelector(savedContext.selector, vr.selector) || (vr.saved && savedContext.fingerprint !== vr.saved.fingerprint)) return false;
        const detail = await WebxrSessionService.getSessionDetail(String(id));
        if (!current() || detail?.success !== true || !sameSavedVrContext(detail.data, trainingCapture, savedContext)) return false;
      }
      const sameSession = this.sessionId === id && this.sceneSlug === canonicalSlug;
      this.sessionId = id;
      this.sceneSlug = canonicalSlug;
      this.startTime = data.started_at ? Date.parse(data.started_at) || Date.now() : Date.now();
      if (!sameSession) {
        this.totalScore = 0;
        this.mistakes = 0;
        this.completedSteps = new Set<string>(Array.isArray(data.completed_steps) ? data.completed_steps : []);
        this.evidenceInFlight.clear();
        this.recentEvidence.clear();
      }
      this.isLocalDevMode = false;
      this.activeContext = context;
      installTrainingStart(trainingCapture, this.getTrainingRequestContext(),savedContext);
      if (tabletBatch) clearTabletSceneIntent(canonicalSlug, tabletBatch);
      return true;
    } catch (error) {
      if (generation === this.startGeneration) this.revokeActiveAuthorization();
      if(generation===this.startGeneration&&identity===apiClient.getIdentityGeneration()&&account===apiClient.getAccountContext()){const failure=startFailure(error);this.lastStartFailure={scene:canonicalSlug,identity,account,failure};console.error('Failed to start WebXR session',{status:failure.status,code:failure.code});}
      return false;
    }
  }

  // Called only by actual scene activities, never inferred from generic telemetry.
  public trackSceneStepComplete(sceneSlug: string, stepSlug: string): Promise<void> {
    if (isLiveWebglQa()) return Promise.resolve();
    const activity = (async () => {
      const currentId = this.sessionId;
      if (currentId && this.sceneSlug !== sceneSlug) return;
      if (!currentId && !(await this.startSession(sceneSlug))) return;
      if (this.sceneSlug !== sceneSlug || (currentId && this.sessionId !== currentId)) return;
      await this.trackStepComplete(stepSlug);
    })();
    this.sceneActivities.add(activity);
    void activity.finally(() => this.sceneActivities.delete(activity));
    return activity;
  }

  public async trackStepComplete(stepSlug: string, score: number | { kind: 'observe'; sceneSlug: 'training_room' } = 0, mistakeCount: number = 0) {
    if (isLiveWebglQa()) return;
    if (typeof score !== 'number') return this.trackObservedStep(stepSlug, score.sceneSlug);
    if (!this.hasActiveAuthorization()) return;
    const sessionId = this.sessionId!;
    const operationGeneration = this.startGeneration;

    if (this.completedSteps.has(stepSlug)) {
      this.devLog('[EvidenceQueue] deduped completed step', stepSlug);
      return;
    }
    
    const timeSeconds = Math.floor((Date.now() - this.startTime) / 1000); 
    const key = this.evidenceKey('step', stepSlug, { step_slug: stepSlug });
    this.unacknowledgedSteps.set(key, { sessionId, slug: stepSlug, score, mistakes: mistakeCount });
    
    // In local dev mode, log only — do NOT call backend
    if (this.isLocalDevMode) {
      this.completedSteps.add(stepSlug);
      this.unacknowledgedSteps.delete(key);
      this.totalScore += score;
      console.log(`[Tracking] Step Complete: ${stepSlug} | Score: ${score} | Mistakes: ${mistakeCount}`);
      return;
    }

    try {
      await this.enqueueEvidence(key, async () => {
        const result = await WebxrSessionService.stepComplete(sessionId, stepSlug, score, timeSeconds, mistakeCount);
        if (result?.success !== true || result?.data?.step_slug !== stepSlug || !result?.data?.completion_id) {
          throw new Error('Step evidence has not been acknowledged by the backend.');
        }
        this.unacknowledgedSteps.delete(key);
        if (operationGeneration === this.startGeneration && this.hasActiveAuthorization() && this.sessionId === sessionId && !this.completedSteps.has(stepSlug)) {
          this.completedSteps.add(stepSlug);
          this.totalScore += score;
        }
        return result;
      });
    } catch (e) {
      console.error(`Failed to track step completion: ${stepSlug}`, e);
    }
  }

  // Explicit self-reported observation. Numeric/evaluative callers retain the legacy path.
  private async trackObservedStep(stepSlug: string, sceneSlug: string): Promise<ObservedStepResult> {
    const failure = (error: string): ObservedStepResult => ({ success: false, error });
    if (stepSlug !== 'view_cpob_poster' || sceneSlug !== 'training_room'
      || isLiveWebglQa() || this.isLocalDevMode || !this.hasActiveAuthorization()
      || this.sceneSlug !== sceneSlug) return failure('Sesi Training belum terotorisasi.');
    const sessionId = this.sessionId!;
    const context = this.activeContext;
    const generation = this.startGeneration;
    const valid = () => this.hasActiveAuthorization() && this.activeContext === context
      && this.startGeneration === generation && this.sessionId === sessionId && this.sceneSlug === sceneSlug;
    const key = JSON.stringify([context, generation, sessionId, sceneSlug, stepSlug]);
    if (this.observedStep?.key === key && this.observedStep.inFlight) return this.observedStep.inFlight;
    if (this.observedStep?.key !== key) this.observedStep = { key };
    const receipt = this.observedStep;
    const positiveId = (id: unknown) => typeof id === 'number' && Number.isSafeInteger(id) && id > 0
      || typeof id === 'string' && /^[1-9][0-9]*$/.test(id);
    const assertCurrent = () => { if (!valid()) throw new Error('Otorisasi sesi berubah. Periksa akses kembali.'); };
    const work = (async (): Promise<ObservedStepResult> => {
      try {
        const identity = await apiClient.request('/auth/me', { method: 'GET', cache: 'no-store' });
        assertCurrent();
        if (identity?.success !== true || !positiveId(identity?.data?.id)) throw new Error('Identitas belum terverifikasi.');
        const actorId = String(identity.data.id);
        if (receipt.actorId && receipt.actorId !== actorId) throw new Error('Identitas berubah.');
        receipt.actorId = actorId;
        if (!receipt.completionId) {
          const timeSeconds = Math.floor((Date.now() - this.startTime) / 1000);
          if (!Number.isFinite(this.startTime) || this.startTime <= 0 || !Number.isSafeInteger(timeSeconds) || timeSeconds < 0) {
            throw new Error('Waktu sesi tidak valid.');
          }
          const ack = await this.enqueueEvidence(this.evidenceKey('observe', stepSlug), async () => {
            const response = await WebxrSessionService.stepComplete(sessionId, stepSlug, undefined, timeSeconds, undefined);
            assertCurrent();
            if (response?.success !== true || response?.data?.step_slug !== stepSlug || !positiveId(response?.data?.completion_id)) {
              throw new Error('Tanda terima aktivitas tidak cocok.');
            }
            return response;
          }, { retryOnRateLimit: false, duplicateTtlMs: 0 });
          assertCurrent();
          if (!ack) throw new Error('Tanda terima aktivitas belum tersedia.');
          receipt.completionId = String(ack.data.completion_id);
        }
        const current = await apiClient.request('/vr/webxr/sessions/current', { method: 'GET', cache: 'no-store' });
        assertCurrent();
        if (current?.success !== true || current?.data?.resumable !== true
          || String(current?.data?.session_id) !== String(sessionId) || current?.data?.scene?.slug !== sceneSlug
          || current?.data?.completion_verified !== false || !Array.isArray(current?.data?.completed_steps)
          || !current.data.completed_steps.includes(stepSlug)) {
          throw new Error('Otorisasi sesi tidak lagi cocok.');
        }
        // A POST acknowledgement alone is not the saved-state UI oracle.
        const readback = await WebxrSessionService.getSessionDetail(sessionId);
        assertCurrent();
        const detail = readback?.data;
        const matching = Array.isArray(detail?.step_completions)
          ? detail.step_completions.filter((row: any) => row?.step === stepSlug && positiveId(row?.completion_id)
            && String(row.completion_id) === receipt.completionId) : [];
        if (readback?.success !== true || String(detail?.session_id) !== String(sessionId)
          || detail?.scene !== sceneSlug || !['starting', 'playing', 'in_progress'].includes(detail?.status)
          || detail?.completed_at != null || detail?.completion_verified !== false || matching.length !== 1) throw new Error('Penyimpanan belum terverifikasi. Coba lagi.');
        const owner = await apiClient.request('/auth/me', { method: 'GET', cache: 'no-store' });
        assertCurrent();
        if (owner?.success !== true || String(owner?.data?.id) !== actorId) throw new Error('Identitas readback tidak cocok.');
        this.completedSteps.add(stepSlug);
        return { success: true, completionId: receipt.completionId!, sessionId: String(sessionId), sceneSlug, stepSlug, actorId };
      } catch (error) {
        return failure(error instanceof Error ? error.message : 'Penyimpanan belum terverifikasi.');
      }
    })();
    receipt.inFlight = work;
    try { return await work; }
    finally { if (receipt.inFlight === work) receipt.inFlight = undefined; }
  }

  // TRAINING_MINIMUM_V2_BEGIN: additive; existing authority/observe/finish unchanged.
  private trainingActivityContext = '';
  private trainingActivityReceipts = new Map<string, {
    key: string; actorId?: string; completionId?: string; inFlight?: Promise<ObservedStepResult>;
  }>();

  public getTrainingRequestContext(): string {
    return JSON.stringify([this.authorizationContext(), this.startGeneration]);
  }

  public async trackTrainingActivity(stepSlug: string): Promise<ObservedStepResult> {
    const sceneSlug = 'training_room';
    const order = ['view_cpob_poster', 'watch_safety_video', 'complete_safety_checklist', 'sign_attendance'];
    const index = order.indexOf(stepSlug);
    const failure = (error: string): ObservedStepResult => ({ success: false, error });
    if (index < 1
      || isLiveWebglQa() || this.isLocalDevMode || !this.hasActiveAuthorization()
      || this.sceneSlug !== sceneSlug) return failure('Sesi Training belum terotorisasi.');
    const sessionId = this.sessionId!;
    const context = this.activeContext;
    const generation = this.startGeneration;
    const valid = () => this.hasActiveAuthorization() && this.activeContext === context
      && this.startGeneration === generation && this.sessionId === sessionId && this.sceneSlug === sceneSlug;
    const key = JSON.stringify([context, generation, sessionId, sceneSlug, stepSlug]);
    if (this.trainingActivityContext !== JSON.stringify([context, generation, sessionId])) {
      this.trainingActivityReceipts.clear();
      this.trainingActivityContext = JSON.stringify([context, generation, sessionId]);
    }
    const previous = this.trainingActivityReceipts.get(key);
    if (previous?.inFlight) return previous.inFlight;
    const receipt = previous ?? { key };
    this.trainingActivityReceipts.set(key, receipt);
    const positiveId = (id: unknown) => typeof id === 'number' && Number.isSafeInteger(id) && id > 0
      || typeof id === 'string' && /^[1-9][0-9]*$/.test(id);
    const assertCurrent = () => { if (!valid()) throw new Error('Otorisasi sesi berubah. Periksa akses kembali.'); };
    const work = (async (): Promise<ObservedStepResult> => {
      try {
        const identity = await apiClient.request('/auth/me', { method: 'GET', cache: 'no-store' });
        assertCurrent();
        if (identity?.success !== true || !positiveId(identity?.data?.id)) throw new Error('Identitas belum terverifikasi.');
        const actorId = String(identity.data.id);
        if (receipt.actorId && receipt.actorId !== actorId) throw new Error('Identitas berubah.');
        receipt.actorId = actorId;
        // Client sequence guard is presentation policy, not a backend order guarantee.
        const before = await WebxrSessionService.getSessionDetail(sessionId);
        assertCurrent();
        const rows = before?.data?.step_completions;
        if (before?.success !== true || String(before?.data?.session_id) !== String(sessionId)
          || before?.data?.scene !== sceneSlug || before?.data?.completion_verified !== false
          || !['starting', 'playing', 'in_progress'].includes(before?.data?.status)
          || before?.data?.completed_at != null || !Array.isArray(rows)
          || !order.slice(0, index).every(slug => rows.filter((row: any) => row?.step === slug && positiveId(row?.completion_id)).length === 1)) {
          throw new Error('Aktivitas sebelumnya belum terbaca dari backend.');
        }
        if (!receipt.completionId) {
          const timeSeconds = Math.floor((Date.now() - this.startTime) / 1000);
          if (!Number.isFinite(this.startTime) || this.startTime <= 0 || !Number.isSafeInteger(timeSeconds) || timeSeconds < 0) {
            throw new Error('Waktu sesi tidak valid.');
          }
          const ack = await this.enqueueEvidence(this.evidenceKey('training-activity', stepSlug), async () => {
            const response = await WebxrSessionService.stepComplete(sessionId, stepSlug, undefined, timeSeconds, undefined);
            assertCurrent();
            if (response?.success !== true || response?.data?.step_slug !== stepSlug || !positiveId(response?.data?.completion_id)) {
              throw new Error('Tanda terima aktivitas tidak cocok.');
            }
            return response;
          }, { retryOnRateLimit: false, duplicateTtlMs: 0 });
          assertCurrent();
          if (!ack) throw new Error('Tanda terima aktivitas belum tersedia.');
          receipt.completionId = String(ack.data.completion_id);
        }
        const current = await apiClient.request('/vr/webxr/sessions/current', { method: 'GET', cache: 'no-store' });
        assertCurrent();
        if (current?.success !== true || current?.data?.resumable !== true
          || String(current?.data?.session_id) !== String(sessionId) || current?.data?.scene?.slug !== sceneSlug
          || current?.data?.completion_verified !== false || !Array.isArray(current?.data?.completed_steps)
          || !current.data.completed_steps.includes(stepSlug)) {
          throw new Error('Otorisasi sesi tidak lagi cocok.');
        }
        // A POST acknowledgement alone is not the saved-state UI oracle.
        const readback = await WebxrSessionService.getSessionDetail(sessionId);
        assertCurrent();
        const detail = readback?.data;
        const matching = Array.isArray(detail?.step_completions)
          ? detail.step_completions.filter((row: any) => row?.step === stepSlug && positiveId(row?.completion_id)
            && String(row.completion_id) === receipt.completionId) : [];
        if (readback?.success !== true || String(detail?.session_id) !== String(sessionId)
          || detail?.scene !== sceneSlug || !['starting', 'playing', 'in_progress'].includes(detail?.status)
          || detail?.completed_at != null || detail?.completion_verified !== false || matching.length !== 1
          || detail.step_completions.filter((row: any) => row?.step === stepSlug).length !== 1) throw new Error('Penyimpanan belum terverifikasi. Coba lagi.');
        const owner = await apiClient.request('/auth/me', { method: 'GET', cache: 'no-store' });
        assertCurrent();
        if (owner?.success !== true || String(owner?.data?.id) !== actorId) throw new Error('Identitas readback tidak cocok.');
        this.completedSteps.add(stepSlug);
        return { success: true, completionId: receipt.completionId!, sessionId: String(sessionId), sceneSlug, stepSlug, actorId };
      } catch (error) {
        return failure(error instanceof Error ? error.message : 'Penyimpanan belum terverifikasi.');
      }
    })();
    receipt.inFlight = work;
    try { return await work; }
    finally { if (receipt.inFlight === work) receipt.inFlight = undefined; }
  }

  // TRAINING_MINIMUM_V2_END

  public async trackMistake(mistakeType: string, stepSlug?: string, penaltyPoints: number = 0) {
    if (isLiveWebglQa()) return;
    if (!this.hasActiveAuthorization()) return;
    const sessionId = this.sessionId!;
    const operationGeneration = this.startGeneration;

    
    // In local dev mode, log only — do NOT call backend
    if (this.isLocalDevMode) {
      this.mistakes += 1;
      this.totalScore = Math.max(0, this.totalScore - penaltyPoints);
      console.log(`[Tracking] Mistake: ${mistakeType} | Penalty: ${penaltyPoints}`);
      return;
    }

    try {
      await this.enqueueEvidence(
        this.evidenceKey('mistake', mistakeType, { step_slug: stepSlug ?? mistakeType }),
        async () => {
          const result = await WebxrSessionService.storeMistake(sessionId, mistakeType, stepSlug, penaltyPoints);
          if (result?.success !== true) throw new Error('Mistake telemetry has not been acknowledged.');
          if (operationGeneration === this.startGeneration && this.hasActiveAuthorization() && this.sessionId === sessionId) {
            this.mistakes += 1;
            this.totalScore = Math.max(0, this.totalScore - penaltyPoints);
          }
          return result;
        },
      );
    } catch (e) {
      console.error(`Failed to track mistake: ${mistakeType}`, e);
    }
  }

  public async trackEvent(eventType: string, payload: any = {}) {
    if (isLiveWebglQa()) return;
    if (!this.hasActiveAuthorization()) return;
    const sessionId = this.sessionId!;
    const operationGeneration = this.startGeneration;

    // In local dev mode, log only — do NOT call backend
    if (this.isLocalDevMode) {
      console.log(`[Tracking] Event: ${eventType}`, payload);
      return;
    }

    try {
      await this.enqueueEvidence(
        this.evidenceKey('event', eventType, payload),
        () => TelemetryService.trackEvent(sessionId, eventType, 'telemetry', payload),
      );
    } catch (e) {
      console.error(`Failed to track event: ${eventType}`, e);
    }
  }

  public async finishSession() {
    return this.completeCurrentScene();
  }

  public async completeCurrentScene(summary: Record<string, any> = {}) {
    if (isLiveWebglQa()) return { success: false, official_completion: false,
      completion_verified: false, qa_fixture: true, error: 'QA demo cannot finalize a VR session.' };
    if (this.finishInFlight) return this.finishInFlight;
    this.finishInFlight = this.completeCurrentSceneInternal(summary);
    try {
      return await this.finishInFlight;
    } finally {
      this.finishInFlight = null;
    }
  }

  private async completeCurrentSceneInternal(summary: Record<string, any>) {
    await Promise.all([...this.sceneActivities]);
    if (!this.hasActiveAuthorization() || !this.sessionId || !this.sceneSlug) {
      return { success: false, error: 'No active WebXR session.' };
    }

    const sessionId = this.sessionId!;
    const operationGeneration = this.startGeneration;
    const sceneSlug = this.sceneSlug;
    const context = this.activeContext;
    const generation = this.startGeneration;
    // Retry only activities actually performed for this session; never manufacture
    // missing rule steps at finish. The backend still decides completion.
    await this.evidenceQueue.catch(() => undefined);
    for (const pending of [...this.unacknowledgedSteps.values()]) {
      if (pending.sessionId === sessionId) {
        await this.trackStepComplete(pending.slug, pending.score, pending.mistakes);
      }
    }
    // Snapshot telemetry only after all queued acknowledgements have settled.
    await this.evidenceQueue.catch(() => undefined);
    if (!this.hasActiveAuthorization() || this.sessionId !== sessionId) {
      return { success: false, error: 'Active session changed before finish; retry for the current session.' };
    }
    const durationSeconds = Math.max(0, Math.floor((Date.now() - this.startTime) / 1000));
    const { currentSteps } = useSceneStore.getState();
    const requiredSteps = currentSteps.filter(s => s.is_required).length;
    const stepsCompleted = this.completedSteps.size;
    const totalScore = this.totalScore;
    const completionSummary = enrichCompletionSummaryWithProductionPath(sceneSlug, {
      ...summary,
      scene_slug: sceneSlug,
      completed_at: new Date().toISOString(),
      source: 'vrxr_client_telemetry',
      score_provenance: 'client_telemetry',
      completed_steps: [...this.completedSteps],
    });

    if (this.isLocalDevMode) {
      this.clearCompletedSession(sessionId);
      return { success: true, local: true, official_completion: false, completion_summary: completionSummary };
    }

    try {
      const res = await WebxrSessionService.finishSession(
        sessionId, totalScore, durationSeconds, stepsCompleted, requiredSteps, this.mistakes, completionSummary
      );
      if (!this.hasActiveAuthorization() || context !== this.activeContext || generation !== this.startGeneration) return { success: false, error: 'Stale finish response.' };
      if (res?.success !== true || res?.data?.status !== 'completed'
        || res?.data?.completion_verified !== true || String(res?.data?.session_id) !== String(sessionId)) {
        return { success: false, error: res?.message || 'Backend has not confirmed official completion.', errors: res?.errors };
      }

      rememberTrainingFinish(sessionId, res.data);
      // Client production-path metadata is telemetry; the backend facts are separate.
      const officialSummary = { ...res.data, client_telemetry: completionSummary, official_completion: true };
      if (typeof window !== 'undefined') {
        try {
          window.localStorage.setItem(LATEST_COMPLETION_SUMMARY_STORAGE_KEY, JSON.stringify(officialSummary));
        } catch {
          console.warn('[SessionManager] Unable to cache verified completion.');
        }
      }
      this.clearCompletedSession(sessionId);
      try {
        await useSceneStore.getState().loadBackendScenes();
      } catch {
        // A scene-list refresh failure does not undo a confirmed official result.
        console.warn('[SessionManager] Scene availability will refresh on the next request.');
      }
      return { ...res.data, success: true, official_completion: true };
    } catch (e) {
      return {
        success: false,
        error: e instanceof Error ? e.message : 'Failed to finish WebXR session.',
        errors: (e as { details?: unknown })?.details,
      };
    }
  }

  private clearCompletedSession(expectedSessionId: number | string) {
    // A delayed response must not clear a different session started in the meantime.
    if (this.sessionId !== expectedSessionId) return;
    this.revokeActiveAuthorization();
    this.sessionId = null;
    this.unacknowledgedSteps.clear();
    this.sceneSlug = null;
    this.isLocalDevMode = false;
    this.totalScore = 0;
    this.mistakes = 0;
    this.completedSteps.clear();
    this.evidenceInFlight.clear();
    this.recentEvidence.clear();
  }

  public getSessionId() {
    if (isLiveWebglQa()) return null;
    return this.hasActiveAuthorization() ? this.sessionId : null;
  }

  public getCurrentSession() {
    if (isLiveWebglQa()) return QA_SESSION_STATE;
    return {
      sessionId: this.hasActiveAuthorization() ? this.sessionId : null,
      retainedSessionId: this.sessionId,
      interactionAuthorized: this.hasActiveAuthorization(),
      sceneSlug: this.sceneSlug,
      startedAt: this.startTime ? new Date(this.startTime).toISOString() : null,
      mode: this.isLocalDevMode ? 'local-dev' : 'backend',
      syncStatus: this.isLocalDevMode ? 'pending_sync' : 'synced',
      totalScore: this.totalScore,
      mistakes: this.mistakes,
      completedSteps: [...this.completedSteps],
    };
  }
}

export const sessionManager = SessionManager.getInstance();
