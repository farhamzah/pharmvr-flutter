import {BOOKMARK_MAX_AGE, bookmarkStorage, validPose, type ResumePose} from '../player-resume-r01/checkpoint';

const key = 'pharmvr.rnd.navigation-review.pose.v1';

export function readRdReviewPose(): ResumePose | undefined {
  try {
    const value = JSON.parse(bookmarkStorage()?.getItem(key) ?? 'null');
    const now = Date.now();
    if (value?.version !== 1 || !validPose(value.pose)
      || !Number.isFinite(value.savedAt) || value.savedAt > now || now - value.savedAt > BOOKMARK_MAX_AGE) return;
    const {x,z,yaw,pitch} = value.pose;
    return {x,z,yaw,pitch};
  } catch { return; }
}

export function saveRdReviewPose(pose: ResumePose) {
  if (!validPose(pose)) return;
  try { bookmarkStorage()?.setItem(key,JSON.stringify({version:1,savedAt:Date.now(),pose})); } catch {}
}
