import { useEffect, useRef } from 'react';
import type { InteractionAffordance } from './contracts';
import type { InteractionEngine } from './InteractionEngine';
import { desktopAdapter } from './deviceAdapters';
import { activateLegacyRuntime } from './legacyBridge';

export function useLegacyInteraction(engine: InteractionEngine, descriptor: InteractionAffordance | null,
  invoke: () => void | Promise<void>) {
  const latest = useRef({ descriptor, invoke });
  latest.current = { descriptor, invoke };
  const id = descriptor?.id;
  useEffect(() => {
    if (!id) return;
    return engine.register(id, {
      read: () => latest.current.descriptor ?? { id, objectId: id, actionId: id, label: '',
        accessibilityLabel: '', action: 'INTERACT', availability: 'disabled', context: 'WORLD',
        state: 'disabled', priority: 0 },
      invoke: () => latest.current.invoke(),
    });
  }, [engine, id]);
  useEffect(() => { engine.changed(); }, [engine, descriptor]);
}

/** Scoped to the Hygiene pilot; no listeners are installed for other scenes. */
export function useLegacyInputRuntime(engine: InteractionEngine) {
  useEffect(() => {
    const deactivate = activateLegacyRuntime(engine);
    const keydown = (event: KeyboardEvent) => {
      const el = event.target instanceof Element ? event.target : null;
      const editing = Boolean(el?.closest('input, textarea, select, [contenteditable="true"]'));
      // Native HTML buttons handle Enter/Space themselves. Typing never activates a 3D action.
      const intent = desktopAdapter.key(event.code, { repeat: event.repeat, editing });
      if (!intent || (el?.closest('button, a') && intent.action !== 'CANCEL')) return;
      if (intent.action !== 'CANCEL' && intent.action !== 'INTERACT') return; // future capabilities unmounted
      event.preventDefault();
      void engine.dispatch(intent);
    };
    document.addEventListener('keydown', keydown);
    return () => { document.removeEventListener('keydown', keydown); deactivate(); };
  }, [engine]);
}
