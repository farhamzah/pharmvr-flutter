import {SCENE_ROUTES} from '../../data/sceneRoutes';
import {resolveSceneSlug} from '../../data/sceneSlug';

const record=(value:unknown):Record<string,unknown>|null=>value!==null&&typeof value==='object'&&!Array.isArray(value)?value as Record<string,unknown>:null;
export const positiveSessionId=(value:unknown):string|null=>typeof value==='number'&&Number.isSafeInteger(value)&&value>0?String(value):typeof value==='string'&&/^[1-9][0-9]{0,18}$/.test(value)?value:null;
export type CurrentSessionProjection={id:string;sceneKey:string|null;knownScene:string|null;status:'starting'|'playing';resumable:boolean;completionVerified:false};
export type TransitionBinding={identity:number;account:string;authority:string;actor:string;target:string;moduleKey:string};
export type TransitionPrompt={binding:TransitionBinding;session:CurrentSessionProjection|null;uncertain:boolean;reason:string};
export type StartFailure={status:number|null;code:string|null;uncertain:boolean};
const knownCodes=new Set(['vr_active_session_conflict','vr_active_sessions_ambiguous','vr_session_state_conflict','vr_rule_snapshot_missing','vr_rule_snapshot_invalid','vr_session_snapshot_invalid','vr_session_not_active','vr_required_steps_unconfigured','vr_session_resume_not_allowed','OFFICIAL_ACCESS_REQUIRED']);
export function startFailure(error:unknown):StartFailure{
 const e=record(error),status=typeof e?.status==='number'&&Number.isFinite(e.status)?e.status:null;
 const code=record(e?.details)?.code;
 return{status,code:typeof code==='string'&&knownCodes.has(code)?code:null,uncertain:status===null||status>=500||status===408};
}
/** CURRENT is owned by the authenticated endpoint. A null response never means global absence. */
export function projectOwnedCurrent(response:unknown):CurrentSessionProjection|null{
 const outer=record(response),data=record(outer?.data);if(outer?.success!==true||!data)return null;
 const id=positiveSessionId(data.session_id);
 if(!id||typeof data.resumable!=='boolean'||data.completion_verified!==false||!['starting','playing'].includes(String(data.status)))return null;
 if(data.platform!==undefined&&data.platform!=='webxr')return null;
 if(data.scene!==null&&!record(data.scene))return null;
 const slug=record(data.scene)?.slug;
 const sceneKey=typeof slug==='string'&&/^[a-z][a-z0-9_-]{0,79}$/.test(slug)?slug:null;
 const canonical=sceneKey?resolveSceneSlug(sceneKey):null;
 const knownScene=canonical&&Object.prototype.hasOwnProperty.call(SCENE_ROUTES,canonical)&&SCENE_ROUTES[canonical].type!=='lobby'?canonical:null;
 return{id,sceneKey,knownScene,status:data.status as 'starting'|'playing',resumable:data.resumable,completionVerified:false};
}
export const canResumeCurrent=(current:CurrentSessionProjection|null)=>Boolean(current?.knownScene&&current.resumable);
/** Unknown old scene and resumable=false do not waive or replace the server's transition checks. */
export function canReplaceCurrent(target:string,current:CurrentSessionProjection|null){
 return Boolean(current&&positiveSessionId(current.id)&&current.completionVerified===false&&Object.prototype.hasOwnProperty.call(SCENE_ROUTES,target)&&SCENE_ROUTES[target].type!=='lobby'&&current.knownScene!==target);
}
export function sameCurrent(a:CurrentSessionProjection,b:CurrentSessionProjection){return a.id===b.id&&a.sceneKey===b.sceneKey&&a.status===b.status&&a.completionVerified===b.completionVerified;}
export function targetModuleKey(scene:unknown,readiness:unknown):string|null{
 const registry=record(record(scene)?.module),ready=record(record(readiness)?.module),id=positiveSessionId(registry?.id),slug=registry?.slug;
 if(!id||typeof slug!=='string'||!/^[a-z][a-z0-9_-]{0,99}$/.test(slug)||positiveSessionId(ready?.id)!==id||ready?.slug!==slug)return null;
 return JSON.stringify([id,slug]);
}
export const knownSceneTitle=(scene:string|null)=>scene&&Object.prototype.hasOwnProperty.call(SCENE_ROUTES,scene)?SCENE_ROUTES[scene].title:'Ruang sesi aktif belum teridentifikasi';
