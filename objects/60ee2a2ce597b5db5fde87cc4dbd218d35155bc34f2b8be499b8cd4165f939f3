/** Input is intent. None of these types represents official learning evidence. */
export const INPUT_ACTIONS = Object.freeze([
  'MOVE', 'LOOK', 'ZOOM', 'RESET_VIEW', 'INTERACT', 'GRAB', 'FOCUS', 'INSPECT', 'EXIT_INSPECTION', 'DOCUMENT', 'MENU', 'PAUSE', 'CANCEL',
] as const);
export type InputAction = typeof INPUT_ACTIONS[number];
export type InputDevice = 'desktop' | 'mobile' | 'xr' | 'cardboard';
export type InteractionContext = 'WORLD' | 'FOCUS' | 'INSPECTION' | 'DOCUMENT' | 'MENU';
export type InteractionState = 'idle' | 'available' | 'hovered' | 'focused' | 'selected'
  | 'active' | 'disabled' | 'completed' | 'attention';
export interface InputIntent {
  readonly action: InputAction;
  readonly device: InputDevice;
  readonly phase: 'start' | 'change' | 'end';
  /** MOVE: x = right, y = backward; LOOK: adapter-space delta; ZOOM: y = signed distance delta. */
  readonly vector?: Readonly<{ x: number; y: number }>;
  readonly targetId?: string;
}
export interface InteractionAffordance {
  readonly id: string;
  readonly objectId: string;
  readonly actionId: string;
  readonly label: string;
  readonly action: InputAction;
  readonly accessibilityLabel: string;
  readonly icon?: string;
  readonly availability: 'available' | 'disabled';
  readonly disabledReason?: string;
  readonly priority: number;
  readonly context: InteractionContext;
  readonly maxDistance?: number;
  readonly distance?: number;
  readonly state: InteractionState;
}
export interface InteractionEvent {
  readonly event_id: string;
  readonly session_id: string | number | null;
  readonly scene_slug: string;
  readonly object_id: string;
  readonly action_id: string;
  readonly input_action: InputAction;
  readonly device: InputDevice;
  readonly context: InteractionContext;
  readonly state_before: InteractionState;
  readonly state_after: InteractionState;
  readonly sequence: number;
  readonly client_monotonic_ms: number;
  readonly runtime_identity_ref: string | null;
  readonly provenance: 'untrusted-client';
}
/** Future compatibility contract only; no authoring registry or database. */
export interface InteractableObjectDescriptor {
  readonly objectId: string;
  readonly objectType: string;
  readonly availableActions: readonly InputAction[];
  readonly currentState: InteractionState;
  readonly affordances: readonly InteractionAffordance[];
  readonly capabilities: readonly string[];
  readonly metadataRef: string | null;
}
