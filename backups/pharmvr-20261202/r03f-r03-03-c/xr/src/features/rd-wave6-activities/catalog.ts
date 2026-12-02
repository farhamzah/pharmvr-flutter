import type { ActivityDefinition } from './activityTypes';
import { caseIdentity } from './caseIdentity';
import { foundationActivities } from './foundationActivities';
import { pilotActivities } from './pilotActivities';
import { qualityActivities } from './qualityActivities';
import { specialActivities } from './specialActivities';

export type ActivityId = keyof typeof caseIdentity;
export const activityCatalog: Record<ActivityId, ActivityDefinition> = {
  ...foundationActivities,
  ...pilotActivities,
  ...qualityActivities,
  ...specialActivities,
};

const activityIds = Object.keys(activityCatalog) as ActivityId[];
export function lookupActivity(id: string | null): ActivityId | null {
  return id !== null && activityIds.includes(id as ActivityId) ? id as ActivityId : null;
}

export function wave6ActivitiesForRoom(area: string) {
  return activityIds.filter(id => activityCatalog[id].area === area)
    .map(id => ({ id, label: activityCatalog[id].title }));
}

export { caseIdentity };
