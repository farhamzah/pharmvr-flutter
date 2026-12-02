import {apiClient} from '../../services/api/apiClient';

/** Existing canonical scene endpoint resolves its real backend module; never invent a module alias. */
export function readQCReadiness() {
  return apiClient.request('/vr/scenes/qc_lab/readiness', {method: 'GET', cache: 'no-store'});
}
