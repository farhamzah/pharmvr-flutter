/**
 * ViraSpeechService.ts
 * 
 * Layanan Text-to-Speech untuk Vira AI Assistant.
 * Prioritas suara: wanita Indonesia, lalu suara wanita lain yang dikenal.
 * Aman terhadap browser yang tidak mendukung Speech Synthesis.
 */

export interface SpeechConfig {
  rate: number;
  pitch: number;
  volume: number;
  lang: string;
}

const VIRA_SPEECH_CONFIG: SpeechConfig = {
  lang: 'id-ID',
  rate: 0.95,
  pitch: 1.0,
  volume: 1.0,
};

// Fungsi untuk memperbaiki pelafalan (Pronunciation) singkatan dan tempo
function preprocessTextForTTS(text: string): string {
  let processed = text;

  // === AKRONIM & NAMA PRODUK (sesuai permintaan) ===
  // PharmVR → Pharm-Vi-Ar (dengan jeda alami antar suku kata)
  processed = processed.replace(/PharmVR/gi, 'Pharm, Vi Ar');
  processed = processed.replace(/\bVR\b/g, 'Vi Ar');

  // GMP → Ji-em-Pi
  processed = processed.replace(/\bGMP\b/g, 'Ji em Pi');

  // CPOB → Ce-Pe-O-Be
  processed = processed.replace(/\bCPOB\b/g, 'Ce Pe O Be');

  // Singkatan lainnya
  processed = processed.replace(/\bQC\b/g, 'Kyu Si');
  processed = processed.replace(/\bQA\b/g, 'Kyu Ei');
  processed = processed.replace(/\bPPIC\b/g, 'Pe Pe Ai Si');
  processed = processed.replace(/\bHVAC\b/g, 'Ech Vi Ei Si');
  processed = processed.replace(/\bBPOM\b/g, 'Be Pe O Em');
  processed = processed.replace(/\bAPD\b/g, 'A Pe De');
  processed = processed.replace(/\bAHU\b/g, 'A Ha U');
  processed = processed.replace(/\bISO\b/g, 'Ai Es O');

  // === TEMPO: Tambahkan jeda natural setelah tanda baca ===
  // Titik (.) → jeda panjang + kapital berikutnya terbaca alami
  processed = processed.replace(/\.\s+/g, '. ');
  // Koma (,) → jeda pendek
  processed = processed.replace(/,\s+/g, ', ');

  return processed;
}

// Web Speech does not expose gender. Use recognized voice names or an explicit label.
const femaleIndonesianVoices = [
  /\bgadis(?:neural)?\b/i,
  /\bdamayanti\b/i,
  /\bsari(?:neural)?\b/i,
  /\bgoogle bahasa indonesia\b/i,
  /\bid-id-(?:standard|wavenet|neural2)-[ad]\b/i,
  /\b(?:female|wanita|perempuan)\b/i,
];
const femaleFallbackVoices = [
  /\b(?:zira|samantha|hazel|karen|victoria|serena|moira|tessa)\b/i,
  /\b(?:female|wanita|perempuan)\b/i,
];
const maleVoice = /\b(?:ardi(?:neural)?|arif|cahya|david|mark|daniel|male|pria|laki)\b/i;
const indonesian = /^(?:id|in)(?:[-_]|$)/i;

let isMutedState = false;
let cancelVoiceWait: (() => void) | undefined;
let cancelSpeech: (() => void) | undefined;

/**
 * Memeriksa apakah browser mendukung Speech Synthesis.
 */
export function isTTSSupported(): boolean {
  return typeof window !== 'undefined' && Boolean(window.speechSynthesis);
}

function findPreferredVoice(voices: SpeechSynthesisVoice[], preferences: RegExp[]) {
  for (const preferred of preferences) {
    const matching = voices.filter(voice => preferred.test(voice.name + ' ' + voice.voiceURI));
    const selected = matching.find(voice => voice.localService) ?? matching[0];
    if (selected) return selected;
  }
}

function selectBestVoice(voices: SpeechSynthesisVoice[]) {
  const candidates = voices.filter(voice => !maleVoice.test(voice.name + ' ' + voice.voiceURI));
  return findPreferredVoice(candidates.filter(voice => indonesian.test(voice.lang)), femaleIndonesianVoices)
    ?? findPreferredVoice(candidates.filter(voice => !indonesian.test(voice.lang)), femaleFallbackVoices);
}

export function hasViraVoice(): boolean {
  return isTTSSupported() && Boolean(selectBestVoice(window.speechSynthesis.getVoices()));
}

/**
 * Memulai bicara.
 */
function performSpeak(
  text: string,
  voice: SpeechSynthesisVoice,
  onStart?: () => void,
  onEnd?: () => void
): void {
  const synthesis = window.speechSynthesis;
  const utterance = new SpeechSynthesisUtterance(preprocessTextForTTS(text));
  utterance.voice = voice;
  utterance.lang = voice.lang || VIRA_SPEECH_CONFIG.lang;
  utterance.rate = VIRA_SPEECH_CONFIG.rate;
  utterance.pitch = VIRA_SPEECH_CONFIG.pitch;
  utterance.volume = VIRA_SPEECH_CONFIG.volume;

  // Chrome Bug Fix: SpeechSynthesis berhenti setelah ~15 detik jika tab idle.
  // Solusi: pause() + resume() setiap 10 detik selama sedang berbicara.
  let keepalive: ReturnType<typeof setInterval> | undefined;
  let started = false;
  let ended = false;
  const finish = (notify: boolean) => {
    if (ended) return;
    ended = true;
    clearInterval(keepalive);
    cancelSpeech = undefined;
    utterance.onstart = utterance.onend = utterance.onerror = null;
    if (started) window.dispatchEvent(new CustomEvent('vira-speak-end'));
    if (notify) onEnd?.();
  };

  // Dispatch event global untuk audio ducking musik lobi
  utterance.onstart = () => {
    if (started || ended) return;
    started = true;
    keepalive = setInterval(() => {
      if (synthesis.speaking) { synthesis.pause(); synthesis.resume(); }
    }, 10000);
    window.dispatchEvent(new CustomEvent('vira-speak-start', { detail: { text } }));
    onStart?.();
  };
  utterance.onend = () => finish(true);
  utterance.onerror = () => finish(true);
  cancelSpeech = () => finish(false);
  synthesis.speak(utterance);
}

/**
 * Fungsi utama: Vira berbicara.
 * Menangani delay async loading voices pada Chrome.
 */
export function speakVira(
  text: string,
  onStart?: () => void,
  onEnd?: () => void
): void {
  stopVira();
  if (!isTTSSupported() || isMutedState) {
    onEnd?.();
    return;
  }

  const synthesis = window.speechSynthesis;
  const voice = selectBestVoice(synthesis.getVoices());
  if (voice) {
    performSpeak(text, voice, onStart, onEnd);
    return;
  }

  const finishLoad = (available?: SpeechSynthesisVoice) => {
    cancelVoiceWait?.();
    if (available) performSpeak(text, available, onStart, onEnd);
    else onEnd?.();
  };
  const voicesChanged = () => {
    const available = selectBestVoice(synthesis.getVoices());
    if (available) finishLoad(available);
  };
  const timeout = window.setTimeout(() => finishLoad(selectBestVoice(synthesis.getVoices())), 800);
  cancelVoiceWait = () => {
    window.clearTimeout(timeout);
    synthesis.removeEventListener('voiceschanged', voicesChanged);
    cancelVoiceWait = undefined;
  };
  synthesis.addEventListener('voiceschanged', voicesChanged);
}

/**
 * Menghentikan suara Vira.
 */
export function stopVira(): void {
  cancelVoiceWait?.();
  cancelSpeech?.();
  if (isTTSSupported()) {
    window.speechSynthesis.cancel();
  }
}

/**
 * Mute Vira (suara berhenti, chat tetap jalan).
 */
export function muteVira(): void {
  isMutedState = true;
  stopVira();
}

/**
 * Unmute Vira.
 */
export function unmuteVira(): void {
  isMutedState = false;
}

/**
 * Mendapatkan status mute saat ini.
 */
export function isViraMuted(): boolean {
  return isMutedState;
}

/**
 * Menampilkan semua suara yang tersedia di browser (untuk debugging).
 */
export function listAvailableVoices(): void {
  if (!isTTSSupported()) {
    console.warn('[Vira TTS] Speech Synthesis tidak didukung.');
    return;
  }
  const voices = window.speechSynthesis.getVoices();
  console.group('[Vira TTS] Daftar Suara Tersedia:');
  voices
    .filter(v => v.lang.startsWith('id') || v.lang.startsWith('ID'))
    .forEach(v => console.log(`✅ ${v.name} (${v.lang})`));
  console.log('--- Semua suara ---');
  voices.forEach(v => console.log(`  ${v.name} (${v.lang})`));
  console.groupEnd();
}
