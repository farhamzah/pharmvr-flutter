import type { HygieneStep } from '../stores/useHygieneStore';
import type { RuntimeContext } from './contracts';
import { captureRuntimeIdentity } from './versionIdentity';

// Adapter metadata only. Current server-side completion-rule snapshot remains authoritative.
const identity = captureRuntimeIdentity({
  packageKey: 'pharmvr-webxr', packageVersion: 'w1-foundation.1',
  sceneSlug: 'hygiene', sceneVersion: 'legacy-hygiene.1',
  contentVersionRef: null, evidenceVersionRef: null,
});

export function hygieneRuntimeContext(step: HygieneStep): RuntimeContext {
  return {
    scene: { slug: 'hygiene', title: 'Hygiene', version: identity },
    objective: { label: 'Hygiene', currentActivity: step, state: step === 'READY' ? 'ready' : 'active' },
    activity: { step, available: true },
  };
}
