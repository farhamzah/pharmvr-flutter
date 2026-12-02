import { ApiRequestError, apiClient } from './apiClient';
import { validateSceneLayout } from '../../utils/validateSceneLayout';
import type { JsonObject, VrSceneLayout } from '../../types/vrSceneLayout';

const REQUEST_TIMEOUT_MS = 5000;

type BackendSceneLayoutEnvelope = {
  success?: boolean;
  data?: {
    scene_slug?: string;
    title?: string;
    template_key?: string;
    version?: number | string;
    layout_json?: Partial<VrSceneLayout> & { contentKey?: string };
    metadata_json?: JsonObject;
  } | null;
};

export type VrSceneLayoutSource =
  | 'local'
  | 'remote'
  | 'remote_invalid_fallback'
  | 'remote_failed_fallback';

export type VrSceneLayoutFetchStatus =
  | 'not_started'
  | 'remote_loaded'
  | 'remote_invalid'
  | 'remote_failed';

export type VrSceneLayoutFetchResult = {
  layout: VrSceneLayout | null;
  source: VrSceneLayoutSource;
  fetchStatus: VrSceneLayoutFetchStatus;
  reason: string;
  validationWarnings: string[];
};

function warnDev(message: string, detail?: unknown) {
  if (!import.meta.env.DEV) return;

  if (detail) {
    console.warn(`[VR Scene Layout] ${message}`, detail);
    return;
  }

  console.warn(`[VR Scene Layout] ${message}`);
}

function normalizeSceneLayout(
  sceneSlug: string,
  envelope: BackendSceneLayoutEnvelope,
): VrSceneLayoutFetchResult {
  const data = envelope?.data;
  const layoutJson = data?.layout_json;

  if (!envelope?.success || !data || !layoutJson || typeof layoutJson !== 'object') {
    return {
      layout: null,
      source: 'remote_invalid_fallback',
      fetchStatus: 'remote_invalid',
      reason: 'Remote layout response did not include a valid layout_json object.',
      validationWarnings: [],
    };
  }

  const metadata = {
    ...(layoutJson.metadata ?? {}),
    ...(data.metadata_json ?? {}),
  };

  if (typeof layoutJson.contentKey === 'string') {
    metadata.contentKey = layoutJson.contentKey;
  }

  const normalized: VrSceneLayout = {
    sceneSlug: String(layoutJson.sceneSlug ?? data.scene_slug ?? sceneSlug),
    title: String(layoutJson.title ?? data.title ?? 'VR Scene Layout'),
    templateKey: String(layoutJson.templateKey ?? data.template_key ?? 'unknown_template'),
    version: String(layoutJson.version ?? data.version ?? 'remote'),
    locale: typeof layoutJson.locale === 'string' ? layoutJson.locale : undefined,
    roomBounds: layoutJson.roomBounds,
    components: Array.isArray(layoutJson.components) ? layoutJson.components : [],
    learningFlow: Array.isArray(layoutJson.learningFlow) ? layoutJson.learningFlow : [],
    metadata,
  };

  const validation = validateSceneLayout(normalized);
  const sceneMatches = normalized.sceneSlug === sceneSlug;

  if (!sceneMatches) {
    warnDev(`Rejected remote layout for ${sceneSlug}: sceneSlug mismatch (${normalized.sceneSlug}).`);
    return {
      layout: null,
      source: 'remote_invalid_fallback',
      fetchStatus: 'remote_invalid',
      reason: `Remote layout sceneSlug mismatch: ${normalized.sceneSlug}.`,
      validationWarnings: validation.warnings,
    };
  }

  if (!validation.valid) {
    warnDev(`Rejected invalid remote layout for ${sceneSlug}.`, validation.errors);
    return {
      layout: null,
      source: 'remote_invalid_fallback',
      fetchStatus: 'remote_invalid',
      reason: `Remote layout validation failed: ${validation.errors.slice(0, 3).join(' | ')}`,
      validationWarnings: validation.warnings,
    };
  }

  if (validation.warnings.length > 0) {
    warnDev(`Remote layout for ${sceneSlug} has validation warnings.`, validation.warnings);
  }

  return {
    layout: normalized,
    source: 'remote',
    fetchStatus: 'remote_loaded',
    reason: 'Remote backend layout loaded and validated.',
    validationWarnings: validation.warnings,
  };
}

export async function fetchVrSceneLayoutResult(sceneSlug: string): Promise<VrSceneLayoutFetchResult> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const payload: BackendSceneLayoutEnvelope = await apiClient.request(`/vr/scenes/${encodeURIComponent(sceneSlug)}/layout`, {
      method: 'GET',
      signal: controller.signal,
    });
    const result = normalizeSceneLayout(sceneSlug, payload);

    if (!result.layout) {
      warnDev(`Using local fallback layout for ${sceneSlug}.`, result.reason);
    }

    return result;
  } catch (error) {
    warnDev(`Remote layout request failed for ${sceneSlug}; using local fallback.`, error);
    return {
      layout: null,
      source: 'remote_failed_fallback',
      fetchStatus: 'remote_failed',
      reason: error instanceof ApiRequestError
        ? `Remote layout endpoint returned HTTP ${error.status}.`
        : error instanceof Error ? error.message : 'Remote layout request failed.',
      validationWarnings: [],
    };
  } finally {
    window.clearTimeout(timeout);
  }
}

export async function fetchVrSceneLayout(sceneSlug: string): Promise<VrSceneLayout | null> {
  const result = await fetchVrSceneLayoutResult(sceneSlug);

  return result.layout;
}
