import '../features/learner/application/production_journey_provider.dart';

String sceneProgressLabel(LearnerScene scene) {
  if (scene.contractError || scene.unlocked == null) {
    return 'Status belum tersedia';
  }
  if (scene.unlocked == false) return 'Terkunci';
  // Present the current activity separately from historical assessment facts.
  if (scene.vrStatus == 'in_progress') return 'Sesi VR berlangsung';
  if (scene.moduleCompleted == true) return 'Modul selesai';
  if (scene.posttestPassed == true) return 'Posttest lulus';
  return switch (scene.vrStatus) {
    'completed' => 'Sesi VR selesai',
    'in_progress' => 'Sesi VR berlangsung',
    'not_started' when scene.pretestCompleted == true => 'Pretest selesai',
    'not_started' => 'Tersedia',
    _ => 'Status belum tersedia',
  };
}

String sceneAssessmentLabel(LearnerScene scene) {
  if (scene.contractError || scene.unlocked == null) {
    return 'Status belum tersedia';
  }
  if (scene.posttestPassed == true) return 'Posttest lulus';
  if (scene.pretestCompleted == true) return 'Pretest selesai';
  if (scene.pretestCompleted == false) return 'Pretest belum selesai';
  return 'Status belum tersedia';
}

String nextActivityLabel(LearnerScene scene) => switch (scene.nextAction) {
  'take_pretest' => 'Mulai pretest',
  'launch_vr' => 'Periksa kesiapan VR',
  'continue_vr' => 'Tinjau sesi VR aktif',
  'take_posttest' => 'Lanjutkan posttest',
  'retake_posttest' => 'Tinjau opsi pengulangan',
  'completed' when scene.posttestPassed == true => 'Posttest lulus',
  _ => 'Status belum tersedia',
};

String vrStatusLabel(String? value) => switch (value) {
  'in_progress' => 'Sesi VR berlangsung',
  'completed' => 'Sesi VR selesai',
  'not_started' => 'Sesi VR belum dimulai',
  'failed' => 'Sesi VR berakhir',
  _ => 'Status belum tersedia',
};

String attemptStatusLabel(String? value) => switch (value) {
  'completed' => 'Pengerjaan selesai',
  'passed' => 'Pengerjaan lulus',
  'failed' => 'Pengerjaan tidak lulus',
  'not_started' => 'Belum ada pengerjaan',
  'in_progress' => 'Sedang dikerjakan',
  _ => 'Status belum tersedia',
};

String certificateStatusLabel(String? value) => switch (value) {
  'issued' => 'Sertifikat diterbitkan',
  'eligible' => 'Memenuhi syarat sertifikat',
  'not_eligible' => 'Sertifikat belum tersedia',
  _ => 'Status belum tersedia',
};

String readinessReasonLabel(String? value) => switch (value) {
  'pretest_required' => 'Selesaikan pretest sebelum memulai sesi baru.',
  'previous_scene_posttest_required' =>
    'Lulus posttest ruang sebelumnya sebelum memulai ruang ini.',
  'quest3_not_connected' => 'Hubungkan Quest 3 untuk melanjutkan dengan Quest.',
  _ => 'Detail kesiapan belum tersedia. Muat ulang status.',
};

String resourceTypeLabel(String? value) => switch (value) {
  'video' => 'Video',
  'document' || 'pdf' => 'Dokumen',
  _ => 'Materi',
};

String studentPretestLabel(bool? complete) => switch (complete) {
  true => 'Pretest selesai',
  false => 'Pretest belum selesai',
  null => 'Status pretest belum tersedia',
};

String studentPosttestLabel(bool? passed) => switch (passed) {
  true => 'Posttest lulus',
  false => 'Posttest belum lulus',
  null => 'Status posttest belum tersedia',
};
