import React, { useSyncExternalStore } from 'react';
import type { InteractionEngine } from './InteractionEngine';
import type { InputDevice } from './contracts';
import { affordanceAllowed } from './InteractionEngine';
import { actionKeyHint, discreteIntent } from './deviceAdapters';

const emptySubscribe = () => () => {};
const zero = () => 0;
const labels = { idle: 'Inaktif', available: 'Tersedia', hovered: 'Tersedia', focused: 'Terarah',
  selected: 'Dipilih', active: 'Memproses', disabled: 'Belum tersedia', completed: 'Selesai', attention: 'Perlu perhatian' };

/** Presentation and dispatch only. No score, evidence, or official completion service. */
export function InteractionPrompt({ engine, device }: { engine?: InteractionEngine; device: InputDevice }) {
  useSyncExternalStore(engine?.subscribe ?? emptySubscribe, engine?.getRevision ?? zero, engine?.getRevision ?? zero);
  const a = engine?.currentAffordance();
  if (!engine || device === 'xr' || device === 'cardboard') return null;
  const hint = a && actionKeyHint(a.action, device);
  const disabled = !a || !affordanceAllowed(a, engine.contexts.current) || a.state === 'active';
  return <>
    {a && <div data-shell-region="InteractionPrompt" className="phvr-interaction-prompt" data-interaction-state={a.state}>
      <button type="button" data-semantic-action={a.action} aria-label={a.accessibilityLabel}
        disabled={disabled} onClick={() => void engine.dispatch(discreteIntent(a.action, device, a.id))}>
        <span>{a.label}</span>{hint && <kbd aria-label={`Tombol ${hint}`}>{hint}</kbd>}
      </button>
      <span className="phvr-interaction-state">{labels[a.state]}{disabled && a.disabledReason ? ` · ${a.disabledReason}` : ''}</span>
    </div>}
    {engine.contexts.current !== 'WORLD' && <button type="button" aria-label="Kembali ke konteks sebelumnya"
      data-semantic-action="CANCEL" onClick={() => void engine.dispatch(discreteIntent('CANCEL', device))}>Kembali</button>}
  </>;
}
