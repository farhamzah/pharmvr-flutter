/** Pure validation shared by Vite and the browser. Never supplies an endpoint default. */
export type DeploymentProfile = 'STATIC_PREVIEW' | 'AUTHENTICATED_STAGING' | 'PRODUCTION' | 'LOCAL_DEVELOPMENT';
export type EnvironmentInput = Record<string, unknown>;
export type ResolvedEnvironment = Readonly<{
  profile: DeploymentProfile;
  apiBaseUrl: string;
  mainAppBaseUrl: string;
  apiEnabled: boolean;
}>;

const productionHosts = new Set(['admin.pharmvr.cloud', 'pharmvr.cloud', 'www.pharmvr.cloud', 'xr.pharmvr.cloud', 'pharmvr.pro']);
const profiles: DeploymentProfile[] = ['STATIC_PREVIEW', 'AUTHENTICATED_STAGING', 'PRODUCTION', 'LOCAL_DEVELOPMENT'];

export function resolveEnvironment(input: EnvironmentInput, mode: string): ResolvedEnvironment {
  const fail = (key: string, reason: string): never => { throw new Error(`WebXR configuration: ${key} ${reason}.`); };
  const profile = input.VITE_DEPLOYMENT_PROFILE as DeploymentProfile;
  if (!profiles.includes(profile)) fail('VITE_DEPLOYMENT_PROFILE', 'must explicitly select a supported profile');
  if (mode === 'staging' && !['STATIC_PREVIEW', 'AUTHENTICATED_STAGING'].includes(profile)) fail('VITE_DEPLOYMENT_PROFILE', 'is incompatible with staging mode');
  if (input.DEV !== true && profile === 'LOCAL_DEVELOPMENT') fail('VITE_DEPLOYMENT_PROFILE', 'requires the Vite development server, not a mode name');
  const staging = profile === 'STATIC_PREVIEW' || profile === 'AUTHENTICATED_STAGING';
  if (staging && (input.VITE_ALLOW_DEV_RAW_TOKEN === 'true' || input.VITE_ALLOW_LOCAL_FALLBACK === 'true')) fail('staging flags', 'cannot enable raw tokens or local evidence fallback');
  const rndVisual = input.VITE_RND_EXPLORER_RELEASE === 'true';
  const rndAssessment = input.VITE_RND_ASSESSMENT_RELEASE === 'true';
  if ((rndVisual || rndAssessment) && profile !== 'AUTHENTICATED_STAGING') fail('R&D release flags', 'require authenticated staging');
  if (rndVisual && rndAssessment) fail('R&D release flags', 'must select one release surface per build');

  const parse = (key: string, api: boolean): string => {
    const raw = input[key];
    if (typeof raw !== 'string' || !raw || raw !== raw.trim() || /[\s\\]/.test(raw)) fail(key, 'must be an explicit absolute URL');
    let url: URL;
    try { url = new URL(raw as string); } catch { return fail(key, 'is malformed'); }
    if (url.username || url.password || url.search || url.hash) fail(key, 'cannot contain credentials, query or fragment');
    const host = url.hostname.toLowerCase().replace(/\.$/, '');
    const loopback = host === 'localhost' || host === '[::1]' || /^127(?:\.\d{1,3}){3}$/.test(host);
    if (url.protocol !== 'https:' && !(url.protocol === 'http:' && loopback && (profile === 'STATIC_PREVIEW' || profile === 'LOCAL_DEVELOPMENT'))) fail(key, 'requires HTTPS (HTTP only for explicit local preview/development)');
    if (profile === 'AUTHENTICATED_STAGING' && loopback) fail(key, 'cannot use a device-local loopback for authenticated staging');
    if (staging && productionHosts.has(host)) fail(key, 'targets a forbidden production host');
    const expectedPath = api ? '/api/v1' : '';
    if (url.pathname.replace(/\/$/, '') !== expectedPath || /%|\/\.{1,2}(?:\/|$)/.test((raw as string).slice((raw as string).indexOf('://') + 3))) fail(key, api ? 'must end exactly at /api/v1' : 'must be an origin without a path');
    return url.origin + expectedPath;
  };
  return Object.freeze({ profile, apiBaseUrl: parse('VITE_API_BASE_URL', true), mainAppBaseUrl: parse('VITE_MAIN_APP_BASE_URL', false), apiEnabled: profile !== 'STATIC_PREVIEW' });
}

export function resolveApiUrl(config: ResolvedEnvironment, endpoint: string): string {
  if (!config.apiEnabled) throw new Error('Static preview: API access is disabled.');
  if (!endpoint.startsWith('/') || endpoint.startsWith('//') || /[\\\r\n]/.test(endpoint)) throw new Error('Invalid API endpoint.');
  const url = new URL(config.apiBaseUrl + endpoint);
  if (url.origin !== new URL(config.apiBaseUrl).origin || !url.pathname.startsWith('/api/v1/') || url.hash || /(?:^|\/)\.\.(?:\/|$)/.test(decodeURIComponent(endpoint.split('?')[0]))) throw new Error('API endpoint is outside the configured base.');
  return url.href;
}
