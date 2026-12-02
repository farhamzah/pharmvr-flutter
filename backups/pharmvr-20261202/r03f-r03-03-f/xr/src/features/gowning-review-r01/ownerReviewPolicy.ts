/** Owner-only nonpersistent staging presentation. This never grants official scene/session authority. */
export const GOWNING_REVIEW_PATH='/review/gowning-r02/index.html';
export const APPROVED_OWNER_EMAIL_SHA256='a9e5deaba8a12121b202efa25982c4512c6e0456db40256c6bfc9314918026fb';
type Data=Record<string,unknown>;
function record(v:unknown):Data|null{return v!==null&&typeof v==='object'&&!Array.isArray(v)?v as Data:null;}
export function ownerReviewDecision(profile:string,origin:string,me:unknown,access:unknown,emailSha256:string):boolean{
 const m=record(me),a=record(access),user=m?.success===true?record(m.data):null,rights=a?.success===true?record(a.data):null;
 return profile==='AUTHENTICATED_STAGING'&&origin==='https://xr-staging.pharmvr.cloud'
 &&!!user&&Number.isSafeInteger(user.id)&&Number(user.id)>0&&typeof user.email==='string'&&!!user.email
 &&user.role==='super_admin'&&(!('account_status'in user)||user.account_status==='active')
 &&emailSha256===APPROVED_OWNER_EMAIL_SHA256
 &&!!rights&&rights.account_status==='active'&&rights.access_tier==='staff'
 &&rights.official_learning_allowed===true&&rights.demo_access===false;
}
export async function emailFingerprint(value:unknown):Promise<string>{
 if(typeof value!=='string')return'';const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value));
 return Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('');
}
