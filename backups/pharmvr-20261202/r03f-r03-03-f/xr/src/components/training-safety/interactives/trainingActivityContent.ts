/** Draft UI content only. Changing approval requires a reviewed content release. */
export const trainingActivityContent = {
  status: 'BELUM DISAHKAN — KONTEN UJI, BUKAN MATERI UAT/PENELITIAN',
  approved: false as boolean,
  technicalUat: false as boolean,
  video: { src: '' as string, captions: '' as string, title: 'Video keselamatan — menunggu materi yang disahkan' },
  checklist: ['Saya telah meninjau materi APD.', 'Saya telah meninjau materi evakuasi.',
    'Saya telah meninjau materi larangan.', 'Saya telah meninjau materi SOP.',
    'Saya telah meninjau materi kontak darurat.'],
  participation: 'Saya mengonfirmasi partisipasi saya dalam sesi ini. Ini bukan presensi akademik resmi.',
};

export const trainingRequiredSteps = ['view_cpob_poster', 'watch_safety_video',
  'complete_safety_checklist', 'sign_attendance'] as const;

// Observed local playback ranges are not backend-validated learning evidence.
export function playbackCovered(duration: number, ranges: Array<[number, number]>): boolean {
  if (!Number.isFinite(duration) || duration <= 0 || ranges.length === 0) return false;
  let end = 0;
  for (const [a, b] of [...ranges].sort((a, b) => a[0] - b[0])) {
    if (!Number.isFinite(a) || !Number.isFinite(b) || a < 0 || b < a || a > end + 0.05) return false;
    end = Math.max(end, b);
  }
  return end >= duration - 0.05;
}

/** A build-only technical content permission; never grants API/session authority. */
export function trainingContentEnabled(content: { approved: boolean; technicalUat: boolean },
  config: { profile: string; apiBaseUrl: string; mainAppBaseUrl: string }, servingOrigin: string): boolean {
  if (content.approved) return true;
  return content.technicalUat === true && config.profile === 'AUTHENTICATED_STAGING'
    && config.apiBaseUrl === 'https://api-staging.pharmvr.cloud/api/v1'
    && config.mainAppBaseUrl === 'https://student-staging.pharmvr.cloud'
    && servingOrigin === 'https://xr-staging.pharmvr.cloud';
}
