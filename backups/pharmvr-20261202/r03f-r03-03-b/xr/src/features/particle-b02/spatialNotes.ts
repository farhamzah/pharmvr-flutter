export type NoteRequest = {label:string; initial:string; accept:(text:string)=>void};
export function enterNote(label:string, initial:string, accept:(text:string)=>void) {
  window.dispatchEvent(new CustomEvent<NoteRequest>('pharmvr:formulator-note',{detail:{label,initial,accept}}));
}
export const canRunTrial = (mode:string) => ['Training','Practice','Assessment'].includes(mode);
export function requireTrialMode(mode:string) {
  if (!canRunTrial(mode)) throw Error('Pilih Training, Practice, atau Assessment untuk mencatat trial.');
}
