import type { SceneData } from '../../stores/useSceneStore';
export type LobbyStatus = 'unknown' | 'locked' | 'available' | 'in_progress' | 'completed';
export type LobbyReadiness = {
  module_slug?: string; scene_slug?: string; next_action?: string; vr_status?: string;
  module?: { id?: number | string; slug?: string } | null;
  can_launch_vr?: boolean; eligible_to_launch?: boolean; is_unlocked?: boolean;
  scene_unlocked?: boolean; vr_completed?: boolean; pretest_completed?: boolean;
  access_mode?: 'student' | 'instructor'; locked_reason?: string | null;
  blocking_reasons?: string[]; recommended_next_action?: string;
};
export type LobbyDecision = { allowed: boolean; status: LobbyStatus; action: 'start' | 'resume' | null; reason: string };
export const LOBBY_STATUS_LABEL: Record<LobbyStatus,string> = {
  unknown:'Belum tersedia', locked:'Terkunci', available:'Tersedia', in_progress:'Sedang berjalan', completed:'Selesai',
};
const decision = (status: LobbyStatus, reason: string, action: LobbyDecision['action'] = null): LobbyDecision => ({status, reason, action, allowed: action !== null});
const positiveModuleId = (value: unknown): string | null => {
  if (typeof value === 'number') return Number.isSafeInteger(value) && value > 0 ? String(value) : null;
  return typeof value === 'string' && /^[1-9][0-9]*$/.test(value) ? value : null;
};
/** Training and QC bind to their actual backend registry modules; mapping alone never grants entry. */
function matchesReadinessContext(scene: SceneData, r: LobbyReadiness, slug: string): boolean {
  if (r.scene_slug !== slug) return false;
  if (slug !== 'training_room' && slug !== 'qc_lab' && slug !== 'qa_office') return r.module_slug === slug;
  const module = scene.module;
  const id = positiveModuleId(module?.id);
  return scene.canonical_slug === slug && id !== null
    && typeof module?.slug === 'string' && module.slug.trim().length > 0
    && r.module_slug === module.slug && r.module?.slug === module.slug
    && positiveModuleId(r.module?.id) === id;
}
/** Conservative presentation of LearningReadinessService.forModule, not a new entry authority.
 * continue_vr is emitted after unlocked/pretest/active-session checks; launch flags describe NEW starts.
 * Actual session ownership/platform/resumability stays with AppGate + SessionManager + backend START.
 */
export function lobbyAccessDecision(source:string, scene?:SceneData, r?:LobbyReadiness):LobbyDecision {
  if(source !== 'backend' || !scene) return decision('unknown','Status akun belum tersedia. Buka PharmVR melalui aplikasi utama.');
  if(scene.is_locked === true) return decision('locked',scene.required_previous_scene_title ? `Prasyarat: ${scene.required_previous_scene_title}. Periksa aplikasi utama.` : 'Akses ditolak oleh status modul akun.');
  if(!r) return decision('unknown','Kesiapan belum diperiksa. Pilih Periksa akses.');
  const slug=scene.canonical_slug || scene.slug;
  if(!slug || !matchesReadinessContext(scene, r, slug)) return decision('unknown','Konteks kesiapan belum sesuai dengan ruang yang dipilih. Periksa kembali.');
  if(r.is_unlocked === false || r.scene_unlocked === false) return decision('locked','Ruang belum diizinkan oleh backend.');
  if(r.is_unlocked !== true || r.scene_unlocked !== true || !Array.isArray(r.blocking_reasons)) return decision('unknown','Respons kesiapan belum lengkap. Periksa kembali melalui aplikasi utama.');
  const blocked=r.blocking_reasons.length > 0;
  const flagsComplete=typeof r.can_launch_vr === 'boolean' && typeof r.eligible_to_launch === 'boolean';
  const sameFlags=r.can_launch_vr === r.eligible_to_launch;
  const complete=r.vr_completed === true || r.vr_status === 'completed';
  // The payload does not advertise VR retake authority. Completion is not a new-start grant.
  if(complete) {
    if(r.next_action === 'launch_vr' || r.next_action === 'continue_vr' || r.can_launch_vr === true || r.eligible_to_launch === true)
      return decision('unknown','Status selesai dan tindakan yang direkomendasikan tidak konsisten. Periksa aplikasi utama.');
    return decision('completed','Simulasi telah selesai. Lihat aktivitas berikutnya atau pengulangan yang diizinkan di aplikasi utama.');
  }
  if(r.next_action === 'continue_vr') {
    if(r.vr_status === 'in_progress' && flagsComplete && sameFlags && r.can_launch_vr === false && !blocked && r.pretest_completed === true)
      return decision('in_progress','Lanjutkan melalui pemeriksaan sesi resmi.', 'resume');
    // Laravel may retain the learner pretest reminder for an authorized instructor resume.
    // This only exposes resume intent; CURRENT and backend START still decide the session.
    if ((slug === 'training_room' || slug === 'qc_lab' || slug === 'qa_office') && scene.is_locked === false
      && r.access_mode === 'instructor' && r.vr_status === 'in_progress'
      && r.vr_completed === false && r.can_launch_vr === false && r.eligible_to_launch === false
      && r.pretest_completed === false && r.locked_reason === 'pretest_required'
      && r.blocking_reasons.length === 1 && r.blocking_reasons[0] === 'pretest_required')
      return decision('in_progress','Lanjutkan melalui pemeriksaan sesi resmi.', 'resume');
    return decision('unknown','Kesiapan melanjutkan sesi belum dapat dipastikan. Periksa kembali.');
  }
  if(r.vr_status === 'in_progress') return decision('unknown','Sesi tercatat berjalan, tetapi izin melanjutkan belum terkonfirmasi.');
  if(r.next_action === 'launch_vr') {
    if(flagsComplete && sameFlags && r.can_launch_vr === true && !blocked && r.pretest_completed === true && ['not_started','failed'].includes(r.vr_status ?? ''))
      return decision('available','Mulai melalui pemeriksaan aplikasi.', 'start');
    return decision('unknown','Respons izin mulai tidak konsisten atau belum lengkap. Periksa aplikasi utama.');
  }
  // Laravel can retain the learner pretest recommendation for an already eligible instructor.
  // Offer the normal START check only for that exact response.
  if (
    scene.is_locked === false
    && r.access_mode === 'instructor'
    && r.next_action === 'take_pretest'
    && r.pretest_completed === false
    && r.locked_reason === 'pretest_required'
    && r.blocking_reasons.length === 1 && r.blocking_reasons[0] === 'pretest_required'
    && r.can_launch_vr === true && r.eligible_to_launch === true
    && r.vr_completed === false && (r.vr_status === 'not_started' || r.vr_status === 'failed')
  ) {
    return decision('available','Mulai melalui pemeriksaan aplikasi.', 'start');
  }
  if(blocked || r.can_launch_vr === false || r.eligible_to_launch === false || r.next_action === 'locked')
    return decision('locked','Ikuti aktivitas berikutnya yang ditentukan aplikasi utama.');
  return decision('unknown','Tindakan berikutnya belum dapat dipastikan. Periksa aplikasi utama.');
}
export function lobbySceneStatus(source:string, scene?:SceneData, readiness?:LobbyReadiness):LobbyStatus {
  return lobbyAccessDecision(source,scene,readiness).status;
}
