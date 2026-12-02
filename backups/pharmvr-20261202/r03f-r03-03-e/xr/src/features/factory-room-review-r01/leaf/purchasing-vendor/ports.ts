import type {DraftInput, Snapshot} from './domain.js';
import type {PlanInput} from './schedule.js';

/** The host supplies an existing session; this addon neither logs in nor starts a second XR session. */
export interface PRPort {
  load(): Promise<Snapshot>;
  calculate(code: string, eventId: string): Promise<Snapshot>;
  validate(input: DraftInput, eventId: string, excludePR?: string): Promise<Snapshot>;
  saveDraft(input: DraftInput, idempotencyKey: string): Promise<Snapshot>;
  updateDraft(prId: string, version: number, input: DraftInput, idempotencyKey: string): Promise<Snapshot>;
  submit(prId: string, version: number, idempotencyKey: string): Promise<Snapshot>;
  viewStatus(prId: string, eventId: string): Promise<Snapshot>;
  saveReflection(text: string, eventId: string): Promise<Snapshot>;
  hintUsed(eventId: string): Promise<Snapshot>;
  revisePlan(input: PlanInput, version: number, key: string): Promise<Snapshot>;
  submitPlan(version: number, key: string): Promise<Snapshot>;
  revoke(): void;
}
export interface PreviewPersistence { read(key: string): string | null; write(key: string, value: string): void }
export const browserPreviewPersistence = (storage: Storage): PreviewPersistence => ({
  read: key => storage.getItem(key), write: (key, value) => storage.setItem(key, value),
});
