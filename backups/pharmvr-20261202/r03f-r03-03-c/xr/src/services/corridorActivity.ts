import { createSceneActivityRun } from './sceneActivityRun';

// Existing teleport locations: From Airlock -> Corridor Overview -> Weighing Door.
// The tolerance is a navigation hit area, not a CPOB limit or passing grade.
const waypoints = [[0, 4], [0, 0], [0, -4.8]] as const;
export function createCorridorActivity() {
  const activity = createSceneActivityRun('production_corridor');
  let next = 0;
  let token: ReturnType<typeof activity.capture> = null;
  return {
    observePosition(x: number, z: number) {
      if (!activity.isCurrent(token)) { next = 0; token = activity.capture(); }
      if (!token || next >= waypoints.length || !Number.isFinite(x) || !Number.isFinite(z)) return;
      const [wx, wz] = waypoints[next];
      if (Math.hypot(x - wx, z - wz) > 0.75) return;
      next++;
      if (next === waypoints.length) activity.mark('path', [], ['follow_personnel_path']);
    },
    // Explicit participant acknowledgement; does not assert QA release or a fabricated status.
    acknowledgeLineClearance() { return activity.mark('line_clearance', [], ['check_line_clearance']); },
  };
}
