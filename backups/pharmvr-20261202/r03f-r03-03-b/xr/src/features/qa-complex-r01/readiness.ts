import {apiClient} from '../../services/api/apiClient';
/** Existing scene contract; returned module identity must match the backend registry. */
export function readQaReadiness(){return apiClient.request('/vr/scenes/qa_office/readiness',{method:'GET',cache:'no-store'});}
