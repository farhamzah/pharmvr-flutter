import type { WorldPoint } from '../smartObjects/contracts';

export type ComponentCapability = 'INSPECTABLE' | 'EXPLODABLE';

/** Descriptive identity only; no official assessment/evidence fields. */
export interface ComponentDescriptor {
  readonly componentId: string;
  readonly equipmentId: string;
  readonly sceneSlug: string;
  readonly displayName: string;
  readonly shortDescription: string;
  readonly shortFunction?:string|null;
  readonly learningFocus?:string|null;
  readonly contentValidationStatus?:'VALIDATION_REQUIRED'|'VALIDATED';
  readonly functionSummary: string | null;
  /** Existing local equipment position, not a prescribed process parameter. */
  readonly inspectionAnchor: WorldPoint;
  readonly inspectionScale: number;
  readonly capabilities: readonly ComponentCapability[];
  readonly metadataRef: string | null;
  readonly contentRef: string | null;
  readonly tags: readonly string[];
}

const fields = new Set(['componentId','equipmentId','sceneSlug','displayName','shortDescription',
  'functionSummary','shortFunction','learningFocus','contentValidationStatus','inspectionAnchor','inspectionScale','capabilities','metadataRef','contentRef','tags']);
const unique = (items: readonly string[]) => new Set(items).size === items.length;

export function captureComponent(draft: ComponentDescriptor): ComponentDescriptor {
  if (Object.keys(draft).some(key => !fields.has(key))) throw new Error('Unknown component field');
  if (![draft.componentId,draft.equipmentId,draft.sceneSlug,draft.displayName,draft.shortDescription]
    .every(value => typeof value === 'string' && value.trim())) throw new Error('Component identity/content required');
  if (![draft.functionSummary,draft.metadataRef,draft.contentRef]
    .every(value => value === null || typeof value === 'string')) throw new Error('Invalid component reference/content');
  if (![draft.inspectionAnchor.x,draft.inspectionAnchor.y,draft.inspectionAnchor.z,draft.inspectionScale]
    .every(Number.isFinite) || draft.inspectionScale <= 0) throw new Error('Invalid inspection geometry');
  if (!unique(draft.capabilities) || !draft.capabilities.every(value => ['INSPECTABLE','EXPLODABLE'].includes(value))
    || !unique(draft.tags) || !draft.tags.every(tag => typeof tag === 'string' && tag.trim()))
    throw new Error('Invalid component taxonomy');
  if ([draft.shortFunction,draft.learningFocus].some(v=>v!==undefined&&v!==null&&typeof v!=='string') || (draft.contentValidationStatus!==undefined&&!['VALIDATION_REQUIRED','VALIDATED'].includes(draft.contentValidationStatus)))throw new Error('Invalid component validation content');
  return Object.freeze({
    componentId:draft.componentId, equipmentId:draft.equipmentId, sceneSlug:draft.sceneSlug,
    displayName:draft.displayName, shortDescription:draft.shortDescription,
    functionSummary:draft.functionSummary,
    ...(draft.contentValidationStatus===undefined?{}:{shortFunction:draft.shortFunction??null,learningFocus:draft.learningFocus??null,contentValidationStatus:draft.contentValidationStatus}),
    inspectionAnchor:Object.freeze({x:draft.inspectionAnchor.x,y:draft.inspectionAnchor.y,z:draft.inspectionAnchor.z}),
    inspectionScale:draft.inspectionScale,
    capabilities:Object.freeze([...draft.capabilities].sort()),
    metadataRef:draft.metadataRef, contentRef:draft.contentRef, tags:Object.freeze([...draft.tags].sort()),
  });
}

export const canonicalComponent = (draft: ComponentDescriptor) => JSON.stringify(captureComponent(draft));
