/**
 * Airlock Audio Service
 * Handles sound effects for the Personnel Air Lock scene.
 * Uses placeholders and fails silently if files are missing.
 */

const sounds: Record<string, HTMLAudioElement | null> = {};

export type AirlockSound = 'doorOpen' | 'doorClose' | 'beep' | 'warning' | 'vira';

export function playAirlockSound(name: AirlockSound) {
  try {
    let audio = sounds[name];
    
    if (!audio) {
      // Map logic to local audio assets if they exist in /public/audio/
      // Using placeholders for now
      audio = new Audio(`/audio/airlock_${name}.mp3`);
      sounds[name] = audio;
    }
    
    audio.currentTime = 0;
    audio.volume = 0.5;
    
    // Play with catch to avoid "User Interacted" errors in some browsers
    audio.play().catch(() => {
      // console.warn(`Audio ${name} could not be played. Check if file exists and user interacted with the page.`);
    });
  } catch (err) {
    // Silent fail
  }
}
