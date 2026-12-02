import React from 'react';
import type { HygieneStep } from '../../stores/useHygieneStore';
import { HYGIENE_MODEL_STEPS, LEARNING_STAGES, MODE_POLICY, nextLearningStage } from './learningPresentation';
import type { LearningMode, LearningStage } from './learningPresentation';
import './HygieneLearningPanel.css';

export interface HygieneLearningProps {
  stage: LearningStage; setStage: (stage: LearningStage) => void;
  mode: LearningMode; setMode: (mode: LearningMode) => void;
  modelIndex: number; setModelIndex: (index: number) => void;
  currentStep: HygieneStep; observed: readonly string[];
  feedback: string | null; clearFeedback: () => void;
  reflection: string; setReflection: (value: string) => void;
  onDecision: (choice: 'review' | 'continue') => void;
  qa: boolean;
}

const stageTitle: Record<LearningStage, string> = {
  OBJECTIVE: 'Tujuan', BRIEFING: 'Orientasi', MODELING: 'Amati demonstrasi',
  GUIDED_PRACTICE: 'Latihan terbimbing', INDEPENDENT_PRACTICE: 'Latihan mandiri',
  DECISION: 'Tinjau keputusan', DEBRIEF: 'Ulas proses', REFLECTION: 'Refleksi Anda', RESULT: 'Langkah berikutnya',
};

export function HygieneLearningPanel(props: HygieneLearningProps) {
  const { stage, setStage, mode, setMode, modelIndex, setModelIndex, currentStep, observed,
    feedback, clearFeedback, reflection, setReflection, onDecision, qa } = props;
  const policy = MODE_POLICY[mode];
  const [hintOpen, setHintOpen] = React.useState(false);
  const [minimized, setMinimized] = React.useState(true);
  const [playing, setPlaying] = React.useState(false);
  React.useEffect(() => { if (stage !== 'OBJECTIVE') { setMinimized(false);
    window.dispatchEvent(new Event('phvr-hygiene-learning-open')); } }, [stage]);

  React.useEffect(() => {
    if (!playing || stage !== 'MODELING') return;
    if (modelIndex === HYGIENE_MODEL_STEPS.length - 1) { setPlaying(false); return; }
    const timer = window.setInterval(() => setModelIndex(Math.min(modelIndex + 1, HYGIENE_MODEL_STEPS.length - 1)), 2600);
    return () => window.clearInterval(timer);
  }, [playing, stage, modelIndex, setModelIndex]);

  const advance = () => {
    if (stage === 'MODELING' && mode === 'GUIDED' && modelIndex < HYGIENE_MODEL_STEPS.length - 1) return;
    setPlaying(false);
    setStage(nextLearningStage(stage));
  };

  return <section className={`hygiene-learning ${minimized ? 'is-minimized' : ''}`}
    data-learning-stage={stage} data-learning-mode={mode} aria-label="Perjalanan belajar Hygiene">
    <header>
      <div><small>HYGIENE · {qa ? 'SIMULASI QA NONRESMI' : 'PEMBELAJARAN'}</small><h2>{stageTitle[stage]}</h2></div>
      <button type="button" onClick={() => { if(minimized) window.dispatchEvent(new Event('phvr-hygiene-learning-open')); setMinimized(!minimized); }} aria-expanded={!minimized} aria-label={minimized ? 'Buka panel belajar' : 'Kecilkan panel belajar'}>{minimized ? 'Buka' : '−'}</button>
    </header>
    {!minimized && <div className="hygiene-learning-body">
      <div className="hygiene-learning-progress" aria-label="Tahap belajar">
        {LEARNING_STAGES.map((item, index) => <span key={item} className={item === stage ? 'active' : ''} title={stageTitle[item]}>{index + 1}</span>)}
      </div>
      <fieldset className="hygiene-modes"><legend>Mode belajar</legend>
        {(['GUIDED', 'PRACTICE', 'CHALLENGE'] as const).map(item =>
          <button type="button" key={item} aria-pressed={mode === item} onClick={() => { setMode(item); setHintOpen(false); }}>
            {item === 'GUIDED' ? 'Terbimbing' : item === 'PRACTICE' ? 'Latihan' : 'Tantangan'}
          </button>)}
      </fieldset>
      {stage === 'OBJECTIVE' && <p>Kenali stasiun higiene, lakukan urutan latihan yang tersedia, lalu tinjau kesiapan sebelum menuju Gowning. Penyelesaian latihan bukan ukuran penguasaan.</p>}
      {stage === 'BRIEFING' && <p>Masuk dari pintu awal. Wastafel berada di sisi kiri; cermin pemeriksaan di sisi kanan. Dekati alat untuk melihat aksi yang tersedia. Inspeksi keran hanya untuk mengenali komponennya.</p>}
      {stage === 'MODELING' && <div className="hygiene-modeling">
        <p>Peragaan tindakan pada stasiun: <strong>{HYGIENE_MODEL_STEPS[modelIndex]}</strong></p>
        <p>Penjelasan alasan ahli menunggu validasi konten. Peragaan ini tidak menjalankan prosedur Anda.</p>
        <div className="hygiene-learning-actions">
          <button type="button" onClick={() => setPlaying(!playing)}>{playing ? 'Jeda' : 'Putar'}</button>
          <button type="button" onClick={() => { setPlaying(false); setModelIndex(0); }}>Ulang dari awal</button>
          <button type="button" onClick={() => { setPlaying(false); setModelIndex(Math.min(modelIndex + 1, HYGIENE_MODEL_STEPS.length - 1)); }}>Tahap berikut</button>
        </div>
      </div>}
      {(stage === 'GUIDED_PRACTICE' || stage === 'INDEPENDENT_PRACTICE') && <>
        <p>Tahap prosedur lokal: <strong>{currentStep}</strong>. Lakukan sendiri tindakan pada stasiun. Perubahan tahap ini belum menyatakan bukti diterima backend.</p>
        {policy.hints === 'proactive' && <p className="hygiene-hint">Ikuti penanda tindakan di alat dan panel prosedur.</p>}
        {policy.hints === 'on-request' && <button type="button" onClick={() => setHintOpen(!hintOpen)}>{hintOpen ? 'Sembunyikan petunjuk' : 'Minta petunjuk'}</button>}
        {hintOpen && policy.hints === 'on-request' && <p className="hygiene-hint">Periksa tahapan yang belum selesai pada panel prosedur.</p>}
        {policy.hints === 'minimal' && <p>Petunjuk jawaban disembunyikan pada mode Tantangan. Kontrol akses tetap tersedia.</p>}
      </>}
      {stage === 'DECISION' && <>
        <p>Jika sebuah bagian urutan terlewat, apa tindak lanjut Anda? Ini latihan keputusan lokal, bukan asesmen resmi.</p>
        <div className="hygiene-learning-actions">
          <button type="button" onClick={() => onDecision('review')}>Tinjau bagian yang terlewat</button>
          <button type="button" onClick={() => onDecision('continue')}>Lanjut tanpa meninjau</button>
        </div>
        {feedback && <p role="status" className="hygiene-feedback">{feedback} Tinjau urutan yang tersedia, lalu coba lagi bila perlu. Alasan domain menunggu validasi konten.</p>}
        {feedback && <button type="button" onClick={clearFeedback}>Tutup umpan balik</button>}
      </>}
      {stage === 'DEBRIEF' && <div className="hygiene-debrief">
        <p><strong>Yang teramati di perangkat ini:</strong> {observed.length ? observed.join(' → ') : 'Belum ada tindakan lokal yang teramati.'}</p>
        <p><strong>Mengapa penting:</strong> Hubungkan tindakan Anda dengan tujuan higiene. Alasan ahli masih menunggu validasi konten.</p>
        <p><strong>Rujukan proses:</strong> {HYGIENE_MODEL_STEPS.join(' → ')}. Ini label tindakan dari prototipe, bukan SOP tervalidasi.</p>
        <p><strong>Pembanding ahli:</strong> Skrip ahli belum tersedia. Bandingkan urutan, lalu jelaskan sendiri keputusan Anda.</p>
        <p><strong>Bukti resmi:</strong> Hanya status sesi dari backend yang berwenang; daftar di atas adalah observasi lokal.</p>
      </div>}
      {stage === 'REFLECTION' && <label className="hygiene-reflection">Apa yang akan Anda periksa kembali sebelum Gowning?
        <textarea value={reflection} onChange={event => setReflection(event.target.value)} rows={4} placeholder="Tulis pemikiran Anda sendiri" />
        <small>Disimpan hanya selama halaman ini terbuka; bukan bukti atau jawaban otomatis.</small>
      </label>}
      {stage === 'RESULT' && <p>Periksa kesiapan pada prosedur. Jika selesai, gunakan penyelesaian sesi yang telah tersedia. Hasil resmi dan akses Gowning tetap berasal dari backend dan Post-Test di aplikasi utama.</p>}
      <footer className="hygiene-learning-actions">
        {stage !== 'OBJECTIVE' && <button type="button" onClick={() => { setPlaying(false); setStage(LEARNING_STAGES[LEARNING_STAGES.indexOf(stage) - 1]); }}>Kembali</button>}
        {stage !== 'RESULT' && <button type="button" onClick={advance} disabled={stage === 'MODELING' && mode === 'GUIDED' && modelIndex < HYGIENE_MODEL_STEPS.length - 1}>
          {stage === 'MODELING' && policy.canSkipModeling ? 'Lanjut / lewati' : 'Lanjut'}
        </button>}
      </footer>
    </div>}
  </section>;
}
