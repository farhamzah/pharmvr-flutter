export type Vector3 = [number, number, number];

export type JsonPrimitive = string | number | boolean | null;
export type JsonValue = JsonPrimitive | JsonValue[] | { [key: string]: JsonValue };
export type JsonObject = { [key: string]: JsonValue };

export type VrSceneComponentType =
  | 'learning_panel'
  | 'cms_panel'
  | 'hotspot_marker'
  | 'checklist_panel'
  | 'status_board'
  | 'wall_sign'
  | 'floor_arrow'
  | 'pressure_gauge'
  | 'hvac_diffuser'
  | 'return_grille'
  | 'equipment_island'
  | 'cleanroom_door'
  | 'cleaning_station'
  | 'waste_bin'
  | 'qa_qc_checkpoint'
  | 'mini_review_panel'
  | 'reflection_panel'
  | 'completion_panel';

export type VrComponentCategory =
  | 'architecture'
  | 'content'
  | 'equipment'
  | 'flow'
  | 'interaction'
  | 'learning'
  | 'monitoring'
  | 'safety';

export type Transform3 = {
  position: Vector3;
  rotation?: Vector3;
  scale?: Vector3;
};

export type VrSceneInteraction = {
  eventName?: string;
  evidenceEventType?: string;
  actionLabel?: string;
  requiredForCompletion?: boolean;
  unlocksStep?: string;
};

export type VrSceneComponent = {
  id: string;
  type: VrSceneComponentType;
  variant?: string;
  title?: string;
  subtitle?: string;
  body?: string;
  transform: Transform3;
  style?: JsonObject;
  content?: JsonObject;
  interaction?: VrSceneInteraction;
  rules?: JsonObject;
  sortOrder?: number;
  isActive?: boolean;
};

export type VrLearningFlowStep = {
  id: string;
  title: string;
  subtitle?: string;
  requiredComponentIds?: string[];
  evidenceEventTypes?: string[];
  sortOrder: number;
};

export type VrSceneRoomBounds = {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  minZ: number;
  maxZ: number;
};

export type VrSceneLayout = {
  sceneSlug: string;
  title: string;
  templateKey: string;
  version: string;
  locale?: string;
  roomBounds?: VrSceneRoomBounds;
  components: VrSceneComponent[];
  learningFlow: VrLearningFlowStep[];
  metadata?: JsonObject;
};
