export type NormalRoom = 'lobby'|'factory'|'gallery'|'training'|'lab';
export type ResumeRoom = NormalRoom|'gowning'|'corridor'|'tabletting-review';
export type ResumePose = {x:number;z:number;yaw:number;pitch:number};
export type Bookmark = {version:1;subject:string;room:ResumeRoom;pose:ResumePose;savedAt:number;draftStep?:number};
export const BOOKMARK_KEY = 'pharmvr.presentation.bookmark.v1';
export const BOOKMARK_MAX_AGE = 12*60*60*1000;
const rooms:readonly string[] = ['lobby','factory','gallery','training','lab','gowning','corridor','tabletting-review'];
type ReadStorage = Pick<Storage,'getItem'|'removeItem'>;
type WriteStorage = Pick<Storage,'setItem'>;
const subjectValid = (value:unknown):value is string => typeof value === 'string' && /^[1-9][0-9]*$/.test(value);
export function validPose(value:unknown):value is ResumePose {
  if (!value || typeof value !== 'object') return false;
  const p = value as ResumePose;
  return [p.x,p.z,p.yaw,p.pitch].every(v=>typeof v==='number'&&Number.isFinite(v))
    && Math.abs(p.x)<100 && Math.abs(p.z)<150 && Math.abs(p.yaw)<=Math.PI+.001 && Math.abs(p.pitch)<=1.25;
}
export function bookmarkStorage():Storage|undefined { try { return window.sessionStorage; } catch { return; } }
export function clearBookmark(storage:ReadStorage|undefined=bookmarkStorage()) { try { storage?.removeItem(BOOKMARK_KEY); } catch {} }
export function readBookmark(subject:string,storage:ReadStorage|undefined=bookmarkStorage(),now=Date.now()):Bookmark|undefined {
  try {
    const raw=storage?.getItem(BOOKMARK_KEY); if(!raw)return;
    const value=JSON.parse(raw);
    if(value.version!==1 || !subjectValid(subject) || value.subject!==subject || !rooms.includes(value.room)
      || !validPose(value.pose) || !Number.isFinite(value.savedAt) || value.savedAt>now+60000 || now-value.savedAt>BOOKMARK_MAX_AGE) {
      clearBookmark(storage); return;
    }
    // Reconstruct the allowlist. Never hydrate arbitrary state, auth, scores, completion or door grants.
    const result:Bookmark={version:1,subject,room:value.room,pose:{x:value.pose.x,z:value.pose.z,yaw:value.pose.yaw,pitch:value.pose.pitch},savedAt:value.savedAt};
    if(Number.isInteger(value.draftStep)&&value.draftStep>=0&&value.draftStep<=4)result.draftStep=value.draftStep;
    return result;
  } catch { clearBookmark(storage); return; }
}
export function writeBookmark(subject:string,room:ResumeRoom,pose:ResumePose,draftStep?:number,
    storage:WriteStorage|undefined=bookmarkStorage(),now=Date.now()):boolean {
  if(!subjectValid(subject)||!rooms.includes(room)||!validPose(pose)||!Number.isFinite(now))return false;
  const value:Bookmark={version:1,subject,room,pose:{x:pose.x,z:pose.z,yaw:pose.yaw,pitch:pose.pitch},savedAt:now};
  if(Number.isInteger(draftStep)&&draftStep!>=0&&draftStep!<=4)value.draftStep=draftStep;
  try { storage?.setItem(BOOKMARK_KEY,JSON.stringify(value));return Boolean(storage); } catch { return false; }
}
