export type LearningMode = 'explorer' | 'training' | 'practice' | 'assessment';
export type LocalLearningMode = Exclude<LearningMode, 'assessment'>;
export const modes: readonly LearningMode[] = ['explorer', 'training', 'practice', 'assessment'];
export const titles: Record<LearningMode, string> = {
  explorer: 'Explorer', training: 'Training', practice: 'Practice', assessment: 'Assessment',
};

export type TeachingPart = {
  id: string; name_id: string; name_en: string; function?: string; principle?: string;
  relationships?: { part_id: string; relation: string }[];
  focus_hint?: { view: string; anchor: string; look_at: string };
  vira?: string; sources?: string[];
};
type Reference = { title: string; locator?: string; url: string };
type ParameterCard = { id: string; label: string; unit: string; relation: string; quality_considerations?: string[] };
type Demonstration = { id: string; part_ids: string[]; speech: string; learner_action: string };
export type TeachingPacket = {
  schema_version: string | number;
  machine_id: string;
  mode: LocalLearningMode;
  parts?: TeachingPart[];
  parameters?: ParameterCard[];
  process?: unknown;
  quality_risks?: unknown;
  references?: Record<string, Reference>;
  model_reference?: { primary: string; context: string; scale_status: string; dimension_status: string; material_notes?: string[] };
  industry_context?: string;
  learning_groups?: { id: string; title: string; content: string; visual: string }[];
  parameter_study?: {
    experiment_design: string;
    low_high_review: { parameter_id: string; relatively_low: string; relatively_high: string; verify: string }[];
  };
  demonstration?: Demonstration[];
  trials?: { id: string; task: string }[];
  hint_on_request?: { id: string; prompt: string }[];
  reflection?: string;
  articulation?: string[];
  vira?: { role: string; display_greeting?: string; opening: string };
};

export async function teachingPacket(mode: LocalLearningMode) {
  const url = learningMaterialUrl('hsg', mode);
  if (!url) return null;
  const response=await fetch(url,{credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(10000)});
  if(!response.ok)return null;
  const packet=await response.json() as TeachingPacket;
  if (packet.machine_id !== 'hsg' || packet.mode !== mode) throw new Error('Materi HSG tidak sesuai dengan mode.');
  return packet;
}
import { learningMaterialUrl } from '../rd-wave6-release/config';

