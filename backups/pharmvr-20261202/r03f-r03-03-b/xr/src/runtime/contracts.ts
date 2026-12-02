import type { ReactNode } from 'react';
import type { DeviceMode } from '../utils/deviceMode';
import type { CapturedRuntimeIdentity } from './versionIdentity';
import type { InteractionEngine } from '../interaction/InteractionEngine';
import type { InputIntent } from '../interaction/contracts';
import type { ComponentDescriptor } from '../inspection/componentContracts';
import type { InspectionView } from '../inspection/ComponentInspectionEngine';

export type ShellPresentation = 'desktop' | 'mobile' | 'xr' | 'cardboard';
export type SemanticStatus = 'information' | 'success' | 'warning' | 'error';

export interface SceneMetadata {
  readonly slug: string;
  readonly title: string;
  readonly version: CapturedRuntimeIdentity;
}

export interface ObjectiveState {
  readonly label: string;
  readonly currentActivity: string;
  readonly state: 'active' | 'ready';
  /** Procedure display only; never official backend learning progress. */
  readonly stepProgress?: { readonly current: number; readonly total: number };
}

export interface CurrentActivityState {
  readonly step: string;
  readonly available: boolean;
}

export interface OverlayState {
  readonly notification?: { readonly status: SemanticStatus; readonly message: string };
  readonly inspector?: ReactNode;
  readonly inspectorTitle?: string;
  readonly caption?: string;
  readonly overlay?: ReactNode;
}

export type QuickActionId = 'hint' | 'documents' | 'notes' | 'pause' | 'exit' | 'focus' | 'inspect';
export interface QuickActionSlot {
  readonly id: QuickActionId;
  readonly label: string;
  readonly onActivate?: () => void;
  readonly disabled?: boolean;
}

export interface RuntimeContext {
  readonly scene: SceneMetadata;
  readonly objective: ObjectiveState;
  readonly activity: CurrentActivityState;
  readonly overlays?: OverlayState;
  readonly sessionPresentation?: { readonly stateLabel?: string; readonly elapsedLabel?: string };
  readonly quickActions?: readonly QuickActionSlot[];
  /** Optional simulation sound controls; presentation only, outside immersive HTML. */
  readonly audioControls?: ReactNode;
  /** Local focus presentation; CANCEL restores WORLD without a learning/evidence action. */
  readonly focusPresentation?: {
    readonly objectLabel: string;
    readonly exitAction: 'CANCEL';
    readonly onExit: () => void;
  };
  /** Screen-space inspection UI; the engine still owns INSPECTION context and transform bounds. */
  readonly inspectionPresentation?: {
    readonly component: ComponentDescriptor;
    readonly view: InspectionView;
    /** Scene adapter names the parent; the action remains EXIT_INSPECTION. */
    readonly returnTargetLabel: string;
    readonly onInput: (intent: InputIntent) => void;
  };
  /** Local input/presentation only; never an official evidence sink. */
  readonly interaction?: InteractionEngine;
}

export interface DeviceContext {
  readonly detectedMode: DeviceMode;
  readonly isXRPresenting: boolean;
}

export function selectShellPresentation(device: DeviceContext): ShellPresentation {
  if (device.isXRPresenting) return 'xr';
  if (device.detectedMode === 'cardboard') return 'cardboard';
  if (device.detectedMode === 'mobile') return 'mobile';
  return 'desktop';
}
