type Listener = () => void;
let paused = false;
const listeners = new Set<Listener>();
export const isPresentationPaused = () => paused;
export const subscribePresentationPause = (listener: Listener) => {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
};
export function setPresentationPaused(value: boolean) {
  if (paused === value) return;
  paused = value;
  // The existing controllers already release every held input on blur.
  if (typeof window !== 'undefined') window.dispatchEvent(new Event('blur'));
  if (value && typeof speechSynthesis !== 'undefined') speechSynthesis.cancel();
  listeners.forEach(listener => listener());
}

/** A short presentation transition counts visible, unpaused time only. */
export function presentationTimeout(callback: () => void, milliseconds: number): number {
  let remaining = milliseconds, previous = performance.now();
  const timer = window.setInterval(() => {
    const now = performance.now();
    if (!paused && !document.hidden) remaining -= Math.min(now - previous, 100);
    previous = now;
    if (remaining <= 0) { window.clearInterval(timer); callback(); }
  }, 30);
  return timer;
}
