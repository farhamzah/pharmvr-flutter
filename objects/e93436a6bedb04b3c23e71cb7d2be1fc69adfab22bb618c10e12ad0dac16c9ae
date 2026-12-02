import {technicalTrainingScopeValid,technicalSelectorMatches,technicalSavedProjectionMatches,type TechnicalTrainingScope} from '../../core/auth/webxrAccess';
import type {VrSelector} from '../../features/obe-vr-context-r01/context';
import { apiFetch, runtimeConfig } from '../../core/config/runtime';
/**
 * PharmVR API Client & Services
 * Handles communication with Laravel Backend
 * Location: e:\Flutter\pharmvrpro\backend
 */

const BASE_URL = runtimeConfig.apiBaseUrl;
const ALLOW_DEV_RAW_TOKEN = import.meta.env.DEV && import.meta.env.VITE_ALLOW_DEV_RAW_TOKEN === 'true';

type AuthTokenSource = 'handoff_token' | 'url' | 'localStorage' | 'none';
type HandoffExchangeStatus = 'not_used' | 'pending' | 'success' | 'failed';

export class ApiUnauthorizedError extends Error {
  status = 401;

  constructor(message = 'Backend unauthorized. Please login again.') {
    super(message);
    this.name = 'ApiUnauthorizedError';
  }
}

export class ApiRequestError extends Error {
  constructor(message: string, public status: number, public details?: unknown) {
    super(message);
    this.name = 'ApiRequestError';
  }
}

class ApiClient {
  private token: string | null = null;
  private tokenSource: AuthTokenSource = 'none';
  private tokenLoadedFromUrl = false;
  private pendingHandoffToken: string | null = null;
  private handoffExchange: HandoffExchangeStatus = 'not_used';
  private authGeneration = 0;
  private authorityGeneration = 0;
  private accountGeneration = 0;
  private officialSceneAccessContext: string | null = null;
  private technicalTrainingAccess: {scope:TechnicalTrainingScope;authority:string;account:string;identity:number}|null=null;
  private readonly authorizationListeners = new Set<() => void>();
  private readGenerations = new Map<string, number>();
  private readonly offlineQueue: readonly never[] = [];

  public getAuthorizationContext = (): string =>
    JSON.stringify([BASE_URL, this.authGeneration, this.authorityGeneration]);

  public getIdentityGeneration = () => this.authGeneration;
  public getAccountContext = () => JSON.stringify([this.authGeneration, this.accountGeneration]);

  public setOfficialSceneAccess(context: string, allowed: boolean) {
    if (context !== this.getAuthorizationContext()) return;
    this.officialSceneAccessContext = allowed && this.token ? this.getAccountContext() : null;
    if(allowed)this.technicalTrainingAccess=null;
  }

  public setTechnicalTrainingAccess(context:string,scope:TechnicalTrainingScope):boolean {
    if(context!==this.getAuthorizationContext()||!this.token||!technicalTrainingScopeValid(scope))return false;
    this.officialSceneAccessContext=null;
    this.technicalTrainingAccess={scope,authority:context,account:this.getAccountContext(),identity:this.getIdentityGeneration()};return true;
  }
  public getTechnicalTrainingAccess():TechnicalTrainingScope|null {
    const bound=this.technicalTrainingAccess;
    return bound&&this.token&&bound.authority===this.getAuthorizationContext()&&bound.account===this.getAccountContext()&&bound.identity===this.getIdentityGeneration()&&technicalTrainingScopeValid(bound.scope)?bound.scope:null;
  }

  public subscribeAuthorization = (listener: () => void) => {
    this.authorizationListeners.add(listener);
    return () => { this.authorizationListeners.delete(listener); };
  };

  public invalidateAuthorization() {
    this.technicalTrainingAccess=null;
    this.authorityGeneration++;
    this.authorizationListeners.forEach((listener) => listener());
  }

  constructor() {
    this.token = this.getTokenFromSource();

  }

  private getTokenFromSource(): string | null {
    // 1. Check URL handoff (?handoff_token=...)
    const urlParams = new URLSearchParams(window.location.search);
    if (!runtimeConfig.apiEnabled) {
      this.cleanAuthParamsFromUrl(urlParams);
      return null;
    }
    const handoffToken = urlParams.get('handoff_token');
    if (handoffToken) {
      this.pendingHandoffToken = handoffToken;
      this.tokenSource = 'handoff_token';
      this.handoffExchange = 'pending';
      this.cleanAuthParamsFromUrl(urlParams);
      if (import.meta.env.DEV) {
        console.info('[PharmVR Auth] Handoff token loaded from URL. Waiting for backend exchange.');
      }
      return null;
    }

    // 2. Check URL query (?token=...) only for explicit local development.
    const queryToken = urlParams.get('token');
    if (queryToken) {
      if (!ALLOW_DEV_RAW_TOKEN) {
        this.cleanAuthParamsFromUrl(urlParams);
        this.tokenSource = 'none';
        console.warn('[PharmVR Auth] Ignored raw URL token. Raw tokens are disabled outside explicit dev mode.');
        return null;
      }

      this.setToken(queryToken);
      this.tokenSource = 'url';
      this.tokenLoadedFromUrl = true;
      this.cleanAuthParamsFromUrl(urlParams);
      if (import.meta.env.DEV) {
        console.info('[PharmVR Auth] Token loaded from URL and stored in localStorage.');
      }
      return queryToken;
    }

    // 3. Check LocalStorage (treat empty string as null)
    const stored = localStorage.getItem('pharmvr_token');
    if (stored && stored.trim().length > 0) {
      this.tokenSource = 'localStorage';
      return stored;
    }

    this.tokenSource = 'none';
    return null;
  }

  public setToken(token: string) {
    this.authGeneration++;
    this.invalidateAuthorization();
    if (!token || token.trim().length === 0) {
      this.token = null;
      this.tokenSource = 'none';
      localStorage.removeItem('pharmvr_token');
    } else {
      this.token = token;
      if (this.tokenSource === 'none') {
        this.tokenSource = 'localStorage';
      }
      localStorage.setItem('pharmvr_token', token);
    }
  }

  public getToken() { return this.token; }

  public clearToken() {
    this.authGeneration++;
    this.invalidateAuthorization();
    this.token = null;
    this.tokenSource = 'none';
    this.tokenLoadedFromUrl = false;
    localStorage.removeItem('pharmvr_token');
    localStorage.removeItem('pharmvr_user');
  }

  public getAuthDiagnostics() {
    return {
      hasToken: Boolean(this.token),
      tokenSource: this.tokenSource,
      tokenLoadedFromUrl: this.tokenLoadedFromUrl,
      handoffExchange: this.handoffExchange,
      backendBaseUrl: BASE_URL,
      useBackendInDev: import.meta.env.VITE_USE_BACKEND === 'true',
    };
  }

  public async bootstrapAuthFromUrl(): Promise<void> {
    if (!this.pendingHandoffToken) return;

    const handoffToken = this.pendingHandoffToken;
    this.pendingHandoffToken = null;
    this.handoffExchange = 'pending';
    const context = this.getAuthorizationContext();

    try {
      const response = await apiFetch('/auth/webxr/exchange', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({ handoff_token: handoffToken }),
      });
      const data = await response.json().catch(() => null);
      if (context !== this.getAuthorizationContext()) return;

      if (!response.ok || !data?.success || !data?.data?.token) {
        throw new Error(data?.message || 'Failed to exchange WebXR handoff token.');
      }

      this.tokenSource = 'handoff_token';
      this.setToken(data.data.token);
      this.handoffExchange = 'success';
      if (data.data.user) {
        const {technical_learning_access: _technicalProjection, ...ordinaryUser} = data.data.user;
        localStorage.setItem('pharmvr_user', JSON.stringify(ordinaryUser));
      }

      if (import.meta.env.DEV) {
        console.info('[PharmVR Auth] Handoff token exchanged successfully.');
      }
    } catch (error) {
      if (context !== this.getAuthorizationContext()) return;
      this.handoffExchange = 'failed';
      this.tokenSource = 'none';
      this.setToken('');
      console.warn('[PharmVR Auth] Handoff token exchange failed.', error);
    }
  }

  private cleanAuthParamsFromUrl(urlParams: URLSearchParams) {
    urlParams.delete('handoff_token');
    urlParams.delete('token');
    const query = urlParams.toString();
    const cleanUrl = `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`;
    window.history.replaceState(window.history.state, document.title, cleanUrl);
  }

  async request(endpoint: string, options: any = {}) {
    const technicalAtStart=this.technicalTrainingAccess,technical=this.getTechnicalTrainingAccess();
    const technicalRequest=/^\/(?:vr\/(?:webxr\/sessions|modules)(?:[/?]|$)|me\/obe-contexts(?:[?]|$)|modules\/[^/]+\/readiness(?:[?]|$))/.test(endpoint);
    if(technicalAtStart&&technicalRequest&&!technical){this.invalidateAuthorization();throw new ApiRequestError('Izin Training teknis berubah atau berakhir.',403,{code:'TECHNICAL_ACCESS_DENIED'});}
    const scopedCatalogRead=Boolean(technical&&(!options.method||options.method==='GET')&&/^\/vr\/scenes(?:\/training_room(?:\/(?:steps|content|layout))?)?(?:\?[^#]*)?$/.test(endpoint));
    if(technical&&endpoint==='/vr/webxr/sessions/start'){
      let body;try{body=JSON.parse(options.body);}catch{throw new ApiRequestError('Konteks Training teknis wajib disertakan.',422,{code:'TECHNICAL_INPUT_INVALID'});}
      if(body?.scene_slug!==technical.scene_slug||!technicalSelectorMatches(technical,body?.learning_context))throw new ApiRequestError('Pilihan Training teknis tidak sesuai izin.',403,{code:'TECHNICAL_ACCESS_DENIED'});
    }
    const protectedScene = /^\/vr\/scenes(?:[/?]|$)/.test(endpoint);
    if (protectedScene && (!this.token || this.officialSceneAccessContext !== this.getAccountContext() && !scopedCatalogRead)) {
      throw new ApiRequestError('Official learning access is required.', 403, { code: 'OFFICIAL_ACCESS_REQUIRED' });
    }
    // Optional own-context rollout: its 404 is not a denial of existing room rights.
    const optionalOwnContext = endpoint === '/me/obe-contexts' && (!options.method || options.method === 'GET');
    const optionalSceneContent = /^\/vr\/scenes\/[^/]+\/(?:layout|content)(?:\?|$)/.test(endpoint);
    const context = this.getAuthorizationContext();
    const isRead = !options.method || options.method === 'GET';
    const readGeneration = (this.readGenerations.get(endpoint) ?? 0) + 1;
    if (isRead) this.readGenerations.set(endpoint, readGeneration);
    const headers = {
      'Content-Type': 'application/json', 'Accept': 'application/json',
      ...options.headers,
      ...(this.token ? { 'Authorization': `Bearer ${this.token}` } : {}),
    };
    const ensureCurrent = () => {
      if(technicalAtStart&&technicalRequest&&(this.technicalTrainingAccess!==technicalAtStart||!this.getTechnicalTrainingAccess())){
        this.invalidateAuthorization();throw new ApiRequestError('Izin Training teknis berubah atau berakhir.',403,{code:'TECHNICAL_ACCESS_DENIED'});
      }
      if (context !== this.getAuthorizationContext()
        || (isRead && this.readGenerations.get(endpoint) !== readGeneration)) {
        throw new Error('Stale authorization context; re-evaluate the current identity.');
      }
    };
    // No automatic offline replay of authenticated mutations under a later identity.
    let response: Response;
    try {
      response = await apiFetch(endpoint, {
        ...options, ...(protectedScene && isRead ? { cache: 'no-store' } : {}), headers,
      });
    } catch (error) {
      if (!optionalSceneContent && context === this.getAuthorizationContext()) this.invalidateAuthorization();
      throw error;
    }
    ensureCurrent();
    const data = await response.json().catch(() => null);
    ensureCurrent();
    if (!response.ok) {
      if (response.status === 401) this.clearToken();
      else if ([403, 409].includes(response.status) || (response.status === 404 && !optionalSceneContent && !optionalOwnContext)
        || (response.status === 422 && data?.errors?.code === 'vr_session_not_active')) {
        // An account denial also closes official surfaces without an active session.
        if (response.status === 403 && (!data?.errors?.code || data.errors.code === 'OFFICIAL_ACCESS_REQUIRED')) {
          this.accountGeneration++;
        }
        this.invalidateAuthorization();
      }
      throw new ApiRequestError(data?.message || 'API request failed', response.status, data?.errors);
    }
    if (!data || typeof data !== 'object') {
      if (!optionalSceneContent) this.invalidateAuthorization();
      throw new Error('Malformed API response.');
    }
    if (endpoint === '/vr/webxr/sessions/current' && (!data.data || data.data.resumable !== true)) this.invalidateAuthorization();
    if(technical&&/^\/vr\/webxr\/sessions\/(?:start|current|[1-9][0-9]*)$/.test(endpoint)&&!technicalSavedProjectionMatches(technical,data.data)){
      this.invalidateAuthorization();throw new ApiRequestError('Konteks tersimpan Training teknis tidak sesuai izin.',403,{code:'TECHNICAL_ACCESS_DENIED'});
    }
    return data;
  }

}

export const apiClient = new ApiClient();

/**
 * Scene Registry Service
 */
export const SceneService = {
  async getScenes() {
    return apiClient.request('/vr/scenes', { method: 'GET', cache: 'no-store' });
  },
  async getScene(slug: string) {
    return apiClient.request(`/vr/scenes/${slug}`, { method: 'GET' });
  },
  async getSceneSteps(slug: string) {
    return apiClient.request(`/vr/scenes/${slug}/steps`, { method: 'GET' });
  }
};

export const SceneContentService = {
  async getSceneContent(sceneSlug: string, locale = 'id', contentKey?: string) {
    const query = new URLSearchParams({ locale });
    if (contentKey) {
      query.set('content_key', contentKey);
    }

    return apiClient.request(`/vr/scenes/${sceneSlug}/content?${query.toString()}`, { method: 'GET' });
  }
};

export const VrReadinessService = {
  async getLaunchReadiness(moduleSlug: string) {
    return apiClient.request(`/vr/modules/${moduleSlug}/launch-readiness`, { method: 'GET', cache: 'no-store' });
  }
};

/**
 * WebXR Session Lifecycle Service
 */
export const WebxrSessionService = {
  async startSession(sceneSlug: string, replaceSessionId: number | string | null = null, learningContext?: VrSelector | null, tabletBatch?: string) {
    return apiClient.request('/vr/webxr/sessions/start', {
      method: 'POST',
      body: JSON.stringify({
        scene_slug: sceneSlug,
        ...(learningContext ? {learning_context: learningContext} : {}),
        ...(tabletBatch ? {tablet_batch_id: tabletBatch} : {}),
        ...(replaceSessionId ? { replace_session_id: replaceSessionId } : {}),
        device_info: {
          userAgent: navigator.userAgent,
          platform: navigator.platform
        }
      })
    });
  },
  async getCurrentSession() {
    return apiClient.request('/vr/webxr/sessions/current', { method: 'GET', cache: 'no-store' });
  },
  async stepComplete(sessionId: number | string, stepSlug: string, score: number | undefined, timeSeconds: number, mistakesCount: number | undefined = score === undefined ? undefined : 0) {
    return apiClient.request(`/vr/webxr/sessions/${sessionId}/step-complete`, {
      method: 'POST',
      body: JSON.stringify({
        step_slug: stepSlug,
        score,
        time_seconds: timeSeconds,
        mistakes_count: mistakesCount
      })
    });
  },
  async getSessionDetail(sessionId: number | string) {
    return apiClient.request(`/vr/webxr/sessions/${sessionId}`, { method: 'GET', cache: 'no-store' });
  },
  async storeMistake(sessionId: number | string, mistakeType: string, stepSlug?: string, penaltyPoints: number = 0) {
    return apiClient.request(`/vr/webxr/sessions/${sessionId}/mistakes`, {
      method: 'POST',
      body: JSON.stringify({
        mistake_type: mistakeType,
        step_slug: stepSlug,
        timestamp: new Date().toISOString(),
        penalty_points: penaltyPoints
      })
    });
  },
  async finishSession(
    sessionId: number | string,
    totalScore: number,
    durationSeconds: number,
    stepsCompleted: number,
    totalSteps: number,
    totalMistakes: number,
    completionSummary: Record<string, any> = {}
  ) {
    return apiClient.request(`/vr/webxr/sessions/${sessionId}/finish`, {
      method: 'POST',
      body: JSON.stringify({
        total_score: totalScore,
        duration_seconds: durationSeconds,
        steps_completed: stepsCompleted,
        total_steps: totalSteps,
        total_mistakes: totalMistakes,
        completion_summary: completionSummary
      })
    });
  }
};

/**
 * Telemetry Service
 */
export const TelemetryService = {
  async trackEvent(sessionId: number | string, eventType: string, eventCategory: string = 'telemetry', payload: any = {}) {
    return apiClient.request(`/vr/webxr/sessions/${sessionId}/events`, {
      method: 'POST',
      body: JSON.stringify({
        event_type: eventType,
        event_category: eventCategory,
        timestamp: new Date().toISOString(),
        payload: {
          ...payload,
          browser: navigator.userAgent,
          platform: 'webxr'
        }
      })
    });
  }
};

/**
 * Auth Service
 */
export const AuthService = {
  async getMe() {
    return apiClient.request('/auth/me', { method: 'GET', cache: 'no-store' });
  },
  async getAccess() {
    return apiClient.request('/auth/access', { method: 'GET', cache: 'no-store' });
  },
};

/**
 * AI Service
 */
export const AIService = {
  async chat(question: string, context: string = 'warehouse_gmp') {
    return apiClient.request('/ai/chat', {
      method: 'POST',
      body: JSON.stringify({ question, context })
    });
  }
};
