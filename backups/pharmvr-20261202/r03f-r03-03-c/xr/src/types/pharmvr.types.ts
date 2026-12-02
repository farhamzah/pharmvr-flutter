/**
 * PharmVR Core Type Definitions
 * Central type registry for the entire WebXR application.
 * All shared types should be defined or re-exported from here.
 */

// ─── USER & AUTH ─────────────────────────────────────────────────────────────

export type UserRole = 'student' | 'lecturer' | 'admin' | 'superadmin';

export interface PharmVRUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}

// ─── DEVICE & PLATFORM ──────────────────────────────────────────────────────

export type DeviceType = 'desktop' | 'mobile_cardboard' | 'headset_vr';

// ─── SYNC & OFFLINE ─────────────────────────────────────────────────────────

export type SyncStatus = 'synced' | 'pending_sync' | 'sync_failed' | 'conflict_detected';

// ─── TRACKING EVENTS ────────────────────────────────────────────────────────

export type TrackingEventType =
  | 'SCENE_STARTED'
  | 'SCENE_COMPLETED'
  | 'HOTSPOT_OPENED'
  | 'HOTSPOT_COMPLETED'
  | 'TASK_STARTED'
  | 'TASK_COMPLETED'
  | 'WRONG_OBJECT_SELECTED'
  | 'WRONG_SEQUENCE'
  | 'HINT_USED'
  | 'IPC_SUBMITTED'
  | 'CRITICAL_MISTAKE'
  | 'REFLECTION_SUBMITTED'
  | 'TELEPORT_USED';

export interface TrackingEvent {
  uuid: string;
  userId: number | null;
  sessionId: number | null;
  sceneId: string;
  eventType: TrackingEventType;
  timestamp: string;
  deviceType: DeviceType;
  syncStatus: SyncStatus;
  payload?: Record<string, unknown>;
}

// ─── PEDAGOGY: CAMIL ────────────────────────────────────────────────────────

export interface CamilConfig {
  /** Sense of "being there" in the virtual environment */
  presence: string;
  /** User's ability to act and make decisions */
  agency: string;
  /** Intrinsic motivation through gamification/narrative */
  motivation: string;
  /** Managed cognitive load through scaffolding */
  cognitiveLoad: string;
  /** Learner's ability to monitor own progress */
  selfRegulation: string;
}

// ─── PEDAGOGY: TPACK ────────────────────────────────────────────────────────

export interface TpackConfig {
  /** Content Knowledge – CPOB/GMP domain knowledge */
  CK: string[];
  /** Pedagogical Knowledge – teaching strategies */
  PK: string[];
  /** Technological Knowledge – XR/interactive technology */
  TK: string[];
}

// ─── PEDAGOGY: COGNITIVE APPRENTICESHIP ─────────────────────────────────────

export interface CognitiveApprenticeshipConfig {
  /** Expert demonstration by Vira or system */
  modeling: string;
  /** Guided support during tasks */
  coaching: string;
  /** Temporary assistance that fades */
  scaffolding: string;
  /** Learner explains reasoning */
  articulation: string;
  /** Learner reviews own performance */
  reflection: string;
  /** Free exploration after mastery */
  exploration: string;
}

// ─── SCENE CONFIG ───────────────────────────────────────────────────────────

export interface SceneConfig {
  sceneId: string;
  moduleId: string;
  title: string;
  route: string;
  order: number;
  isProductionPath: boolean;
  requiredPreviousSceneId: string | null;
  passingScore: number;
  learningObjectives: string[];
  cpobAspects: string[];
  camil: CamilConfig;
  tpack: TpackConfig;
  cognitiveApprenticeship: CognitiveApprenticeshipConfig;
  hotspotIds: string[];
  taskIds: string[];
  ipcIds: string[];
}

// ─── HOTSPOT CONFIG ─────────────────────────────────────────────────────────

export interface HotspotConfig {
  id: string;
  sceneId: string;
  position: [number, number, number];
  title: string;
  description: string;
  cpobRelevance: string;
  riskIfIgnored: string;
  category: 'coved_corner' | 'pressure_cascade' | 'hvac' | 'room_class'
    | 'temperature_humidity' | 'particle_count' | 'filter' | 'material'
    | 'equipment_status' | 'calibration' | 'cleaning' | 'logbook'
    | 'building_sanitation' | 'equipment_sanitation' | 'documentation' | 'general';
}

// ─── TASK CONFIG ────────────────────────────────────────────────────────────

export interface TaskConfig {
  id: string;
  sceneId: string;
  title: string;
  description: string;
  order: number;
  isRequired: boolean;
  expectedDurationSeconds: number;
  scoreWeight: number;
  hints: string[];
}
