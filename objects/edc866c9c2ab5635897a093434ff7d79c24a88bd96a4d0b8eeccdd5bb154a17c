import type { InputAction, InteractionAffordance } from '../interaction/contracts';

export const SMART_OBJECT_TYPES = Object.freeze([
  'ENVIRONMENT', 'EQUIPMENT', 'COMPONENT', 'MATERIAL', 'DOCUMENT_STATION',
  'CONTROL', 'SAFETY', 'UTILITY', 'LEARNING_STATION',
] as const);
export type SmartObjectType = typeof SMART_OBJECT_TYPES[number];
export const SMART_CAPABILITIES = Object.freeze([
  'INTERACTABLE', 'INSPECTABLE', 'FOCUSABLE', 'GRABBABLE', 'OPERABLE',
  'DOCUMENT_PROVIDER', 'STATUS_PROVIDER', 'PROXIMITY_DISCOVERABLE',
] as const);
export type SmartCapability = typeof SMART_CAPABILITIES[number];
export type ObjectDomainState = 'AVAILABLE' | 'UNAVAILABLE' | 'ACTIVE' | 'INACTIVE'
  | 'LOCKED' | 'ATTENTION' | (string & {});
export type WorldPoint = Readonly<{ x: number; y: number; z: number }>;
export type SmartAffordance = Readonly<Pick<InteractionAffordance,
  'id' | 'actionId' | 'label' | 'accessibilityLabel' | 'action' | 'priority' | 'context'>>;

export interface SmartObjectDescriptor {
  readonly objectId: string;
  readonly objectType: SmartObjectType;
  readonly sceneSlug: string;
  readonly displayName: string;
  readonly capabilities: readonly SmartCapability[];
  readonly state: ObjectDomainState;
  readonly availableActions: readonly InputAction[];
  readonly affordances: readonly SmartAffordance[];
  readonly interactionProfile: Readonly<{
    anchor: WorldPoint;
    radiusMeters: number;
    exitBufferMeters: number;
  }>;
  readonly metadataRef: string | null;
  readonly contentRef: string | null;
  readonly versionRef: string | null;
  readonly tags: readonly string[];
}
export interface SmartObjectRuntimeState {
  readonly domainState: ObjectDomainState;
  readonly available: boolean;
}

const allowed = new Set([
  'objectId','objectType','sceneSlug','displayName','capabilities','state','availableActions',
  'affordances','interactionProfile','metadataRef','contentRef','versionRef','tags',
]);
const unique = (items: readonly string[]) => new Set(items).size === items.length;
const validRef = (value: unknown) => value === null || typeof value === 'string';
/** Only descriptive/authorable fields; unknown fields (including score/evidence slugs) are rejected. */
export function captureSmartObject(draft: SmartObjectDescriptor): SmartObjectDescriptor {
  if (Object.keys(draft).some(key => !allowed.has(key))) throw new Error('Unknown Smart Object field');
  if (!draft.sceneSlug?.trim() || !draft.objectId?.trim() || !draft.displayName?.trim()) throw new Error('Identity is required');
  if (!SMART_OBJECT_TYPES.includes(draft.objectType) || !draft.state?.trim()) throw new Error('Invalid object type/state');
  if (![draft.metadataRef,draft.contentRef,draft.versionRef].every(validRef)) throw new Error('Invalid reference');
  const capabilities = [...draft.capabilities].sort(), actions = [...draft.availableActions].sort();
  const tags = [...draft.tags].sort();
  if (!unique(capabilities) || !unique(actions) || !unique(tags)
    || !capabilities.every(item => SMART_CAPABILITIES.includes(item as SmartCapability))) throw new Error('Invalid/duplicate taxonomy');
  const { anchor, radiusMeters, exitBufferMeters } = draft.interactionProfile;
  if (![anchor.x,anchor.y,anchor.z,radiusMeters,exitBufferMeters].every(Number.isFinite)
    || radiusMeters <= 0 || exitBufferMeters < 0) throw new Error('Invalid proximity geometry');
  if (capabilities.includes('PROXIMITY_DISCOVERABLE') === false && draft.affordances.length > 0)
    throw new Error('Actionable Smart Object must be discoverable');
  const affordances = [...draft.affordances].sort((a,b) => a.id.localeCompare(b.id));
  if (!unique(affordances.map(a => a.id)) || affordances.some(a => !a.id?.trim() || !a.actionId?.trim()
    || !a.label?.trim() || !a.accessibilityLabel?.trim() || !actions.includes(a.action)
    || a.context !== 'WORLD' || !Number.isFinite(a.priority))) throw new Error('Invalid affordance');
  const copy: SmartObjectDescriptor = {
    objectId: draft.objectId, objectType: draft.objectType, sceneSlug: draft.sceneSlug,
    displayName: draft.displayName, capabilities: Object.freeze(capabilities) as readonly SmartCapability[],
    state: draft.state, availableActions: Object.freeze(actions) as readonly InputAction[],
    affordances: Object.freeze(affordances.map(a => Object.freeze({
      id:a.id, actionId:a.actionId, label:a.label, accessibilityLabel:a.accessibilityLabel,
      action:a.action, priority:a.priority, context:a.context,
    }))),
    interactionProfile: Object.freeze({ anchor:Object.freeze({x:anchor.x,y:anchor.y,z:anchor.z}),
      radiusMeters,exitBufferMeters }),
    metadataRef:draft.metadataRef, contentRef:draft.contentRef, versionRef:draft.versionRef,
    tags:Object.freeze(tags),
  };
  return Object.freeze(copy);
}
export const canonicalSmartObject = (value: SmartObjectDescriptor) => JSON.stringify(captureSmartObject(value));
