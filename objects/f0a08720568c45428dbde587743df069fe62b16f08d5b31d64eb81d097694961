/** Client package identity is descriptive only; Laravel owns published references. */
export interface RuntimeIdentityDraft {
  packageKey: string;
  packageVersion: string;
  sceneSlug: string;
  sceneVersion: string;
  contentVersionRef: string | null;
  evidenceVersionRef: string | null;
}

export interface CapturedRuntimeIdentity extends Readonly<RuntimeIdentityDraft> {
  readonly canonical: string;
  readonly descriptorHash: string;
  readonly publication: 'legacy-unpublished';
}

const fields = ['packageKey', 'packageVersion', 'sceneSlug', 'sceneVersion',
  'contentVersionRef', 'evidenceVersionRef'] as const;

export function canonicalRuntimeIdentity(draft: RuntimeIdentityDraft): string {
  const ordered: Record<string, string | null> = {};
  for (const field of fields) {
    const value = draft[field];
    if (value !== null && (typeof value !== 'string' || value.trim() === '')) {
      throw new Error(`Invalid runtime identity: ${field}`);
    }
    if (value === null && field !== 'contentVersionRef' && field !== 'evidenceVersionRef') {
      throw new Error(`Missing runtime identity: ${field}`);
    }
    ordered[field] = value;
  }
  return JSON.stringify(ordered);
}

/** Non-security checksum for local deterministic metadata; backend publication uses SHA-256. */
function fnv1a(value: string): string {
  let hash = 0x811c9dc5;
  for (const byte of new TextEncoder().encode(value)) {
    hash = Math.imul(hash ^ byte, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, '0');
}

export function captureRuntimeIdentity(draft: RuntimeIdentityDraft): CapturedRuntimeIdentity {
  const canonical = canonicalRuntimeIdentity(draft);
  const captured = JSON.parse(canonical) as RuntimeIdentityDraft;
  return Object.freeze({ ...captured, canonical, descriptorHash: fnv1a(canonical),
    publication: 'legacy-unpublished' as const });
}
