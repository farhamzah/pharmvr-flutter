
import { readWebxrSubject, readWebxrAccess, readTechnicalTrainingAccess, technicalTrainingScopeValid } from '../../../core/auth/webxrAccess';
import { ApiRequestError, apiClient } from '../../../services/api/apiClient';
import {apiFetch} from '../../../core/config/runtime';
import {useEffect,useState,useSyncExternalStore} from 'react';
import {progressFields,type ProgressField,type ProgressSnapshot,type ProgressView} from './arrivalProgress';

const asRecord = (value: unknown): Record<string, unknown> | undefined =>
  value !== null && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : undefined;

const displayText = (value: unknown) =>
  typeof value === 'string' && value.trim() ? value.trim().slice(0, 120) : undefined;

const positiveId = (value: unknown) => {
  if (typeof value === 'number') return Number.isSafeInteger(value) && value > 0 ? String(value) : undefined;
  return typeof value === 'string' && /^[1-9]\d*$/.test(value) ? value : undefined;
};

function recordedAssessment(value: unknown) {
  switch (value) {
    case 'passed': return 'Lulus tercatat';
    case 'failed': return 'Belum lulus';
    case 'completed': return 'Selesai tercatat';
    case 'in_progress': return 'Sedang dikerjakan';
    default: return undefined;
  }
}

type MonitorEndpoint='/auth/me'|'/auth/access'|'/vr/status'|'/education/modules?type=module'|'/vr/modules/training_room/launch-readiness'|`/modules/${string}/readiness`;
type MonitorModule={id:string;slug:string;title?:string};

const canonicalModuleSlug=(value:unknown):value is string=>
  typeof value==='string'&&value.length<=120&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);

function catalogRows(response:unknown){
  const catalog=asRecord(response);
  return catalog?.success!==false&&Array.isArray(catalog?.data)?catalog.data.map(asRecord)
    .filter(row=>row?.type==='module'&&positiveId(row.training_module_id)):undefined;
}

function liveModule(response:unknown){
  const status=ownData(response);
  return positiveId(status?.active_session_id)?asRecord(status?.active_module_summary):undefined;
}

function trackedJourney(row:Record<string,unknown>|undefined){
  const journey=asRecord(row?.journey);
  return Boolean(recordedAssessment(asRecord(journey?.pre_test)?.status)
    ||recordedAssessment(asRecord(journey?.post_test)?.status)
    ||asRecord(journey?.vr_sim)?.status==='completed');
}

/** Use one actual module from the account's catalog. Without a unique match, keep module results unknown. */
function selectMonitorModule(active:Record<string,unknown>|undefined,rows:ReturnType<typeof catalogRows>):MonitorModule|undefined{
  const activeId=positiveId(active?.id);
  if(!rows||active&&!activeId)return;
  const candidates=activeId?rows.filter(row=>positiveId(row?.training_module_id)===activeId):rows.filter(trackedJourney);
  const matches=new Map<string,MonitorModule>();
  for(const row of candidates){
    const id=positiveId(row?.training_module_id),slug=row?.slug;
    if(!id||!canonicalModuleSlug(slug))return;
    matches.set(id+'/'+slug,{id,slug,title:displayText(row?.title)});
  }
  if(matches.size===1)return matches.values().next().value;
}

function ownData(response:unknown){
  const envelope=asRecord(response);
  return envelope?.success===true?asRecord(envelope.data):undefined;
}

function ownStudentProgress(response:unknown,selected:MonitorModule|undefined){
  const data=ownData(response),module=asRecord(data?.module),id=positiveId(module?.id);
  if(!selected||module?.slug!==selected.slug||!id||id!==selected.id)return;
  const entry=asRecord(data?.learning_progress);
  const progress=positiveId(entry?.module_id)===id
    && (entry?.availability==='available'||entry?.availability==='partial')?entry:undefined;
  const percent=progress?.completion_percentage;
  return {
    id,
    title:displayText(module.title)??selected.title,
    progress,
    pretest:recordedAssessment(progress?.pre_test_status),
    posttest:recordedAssessment(progress?.post_test_status),
    vrCompleted:progress?.vr_status==='completed'&&progress.vr_completed===true&&data?.vr_completed===true,
    percent:typeof percent==='number'&&Number.isInteger(percent)&&percent>=0&&percent<=100?percent:undefined,
  };
}

/** The launch check resolves the canonical module under the server's existing technical grant. */
function technicalMonitorModule(response:unknown,moduleId:number):MonitorModule|undefined{
  const module=asRecord(ownData(response)?.module);
  const id=positiveId(module?.id);
  if(module&&id===String(moduleId)&&canonicalModuleSlug(module.slug)){
    return {id,slug:module.slug,title:displayText(module.title)};
  }
}

function projectTechnicalProgress(
  identity:Record<string,unknown>,selected:MonitorModule|undefined,response:unknown,expiresAt:number,
):ProgressView{
  const result=ownStudentProgress(response,selected),progress=result?.progress;
  const data:ProgressSnapshot={
    name:displayText(identity.name),
    module:result?.title??selected?.title,
    activity:result?.percent===undefined?undefined:'Progres uji teknis '+result.percent+'%',
    pretest:result?.pretest,
    posttest:result?.posttest,
    history:result?.vrCompleted&&result.title?'VR tercatat selesai · '+result.title:undefined,
  };
  const unavailableFields:ProgressField[]=[];
  if(!selected)unavailableFields.push('module');
  if(result?.percent===undefined)unavailableFields.push('activity');
  if(typeof progress?.pre_test_status!=='string')unavailableFields.push('pretest');
  if(typeof progress?.post_test_status!=='string')unavailableFields.push('posttest');
  if(typeof progress?.vr_completed!=='boolean')unavailableFields.push('history');
  return {status:unavailableFields.length?'partial':'ready',data,unavailableFields,technicalAccessExpiresAt:expiresAt};
}

/** Show verified read models independently. A missing section does not establish a zero or a grade. */
export function projectArrivalProgress(
  identity:Record<string,unknown>,accessResponse:unknown,statusResponse:unknown,moduleResponse:unknown,
  selected:MonitorModule|undefined,studentResponse:unknown,
):ProgressView{
  const entitlement=ownData(accessResponse),memberships=entitlement?.memberships;
  const classes=Array.isArray(memberships)?memberships.map(value=>displayText(asRecord(value)?.name)).filter(Boolean):[];
  const data:ProgressSnapshot={
    name:displayText(identity.name),
    classroom:classes.length?[...new Set(classes)].join(', '):undefined,
  };
  const status=ownData(statusResponse);
  const active=liveModule(statusResponse);
  const activeModuleId=positiveId(active?.id),activeTitle=displayText(active?.title);
  const student=ownStudentProgress(studentResponse,selected);
  const studentMatches=Boolean(student&&(!active||activeModuleId===student.id));
  data.module=activeTitle??(!active?student?.title??selected?.title:undefined);
  const sessionPercent=active?.progress;
  if((active?.status==='starting'||active?.status==='playing')&&typeof sessionPercent==='number'&&Number.isFinite(sessionPercent)&&sessionPercent>=0&&sessionPercent<=100){
    data.activity='Kemajuan sesi aktif '+sessionPercent+'%';
  }else if(studentMatches&&student?.percent!==undefined){
    data.activity='Progres modul '+student.percent+'%';
  }
  const rows=catalogRows(moduleResponse),modules=rows??[];
  const completed=modules
    .filter(row=>asRecord(asRecord(row?.journey)?.vr_sim)?.status==='completed')
    .map(row=>displayText(row?.title)).filter(Boolean);
  if(student?.vrCompleted&&student.title)completed.push(student.title);
  if(completed.length)data.history='VR tercatat selesai · '+[...new Set(completed)].join(', ');
  const activeModule=activeModuleId?modules.find(row=>positiveId(row?.training_module_id)===activeModuleId):undefined;
  const selectedModule=selected?modules.find(row=>positiveId(row?.training_module_id)===selected.id):undefined;
  const matchingModule=active?activeModule:selectedModule;
  const journey=asRecord(matchingModule?.journey);
  data.pretest=(studentMatches?student?.pretest:undefined)??recordedAssessment(asRecord(journey?.pre_test)?.status);
  data.posttest=(studentMatches?student?.posttest:undefined)??recordedAssessment(asRecord(journey?.post_test)?.status);

  const unavailableFields:ProgressField[]=[];
  if(!status)unavailableFields.push('module','activity');
  if(!rows){
    if(!studentMatches||!student?.pretest)unavailableFields.push('pretest');
    if(!studentMatches||!student?.posttest)unavailableFields.push('posttest');
    unavailableFields.push('history');
  }
  return {status:!status||!rows||Boolean(selected&&!student)?'partial':'ready',data,unavailableFields};
}

export type ArrivalProgressLoader=(live:()=>boolean,signal:AbortSignal)=>Promise<ProgressView>;

type Credential = number | 'guest' | 'hidden';
const idle:ProgressView={status:'idle'};

function currentCredential():Credential {
  if(document.hidden)return 'hidden';
  const token=apiClient.getToken();
  return token&&token===localStorage.getItem('pharmvr_token')?apiClient.getIdentityGeneration():'guest';
}

function subscribeToProgressAccount(notify:()=>void){
  const off=apiClient.subscribeAuthorization(notify);
  const storage=(event:StorageEvent)=>{if(event.key===null||event.key==='pharmvr_token')notify();};
  window.addEventListener('storage',storage);
  document.addEventListener('visibilitychange',notify);
  return ()=>{
    off();
    window.removeEventListener('storage',storage);
    document.removeEventListener('visibilitychange',notify);
  };
}

export const loadArrivalProgress:ArrivalProgressLoader=async(live,signal)=>{
  const credential=currentCredential(),account=apiClient.getAccountContext(),authority=apiClient.getAuthorizationContext();
  const token=apiClient.getToken();
  const current=()=>live()&&currentCredential()===credential&&apiClient.getToken()===token
    &&apiClient.getAccountContext()===account&&apiClient.getAuthorizationContext()===authority;
  if(!token||typeof credential!=='number'||!current())return {status:'sign_in'};

  const request=new AbortController();
  const cancel=()=>request.abort();
  signal.addEventListener('abort',cancel,{once:true});
  if(signal.aborted)cancel();
  const timeout=window.setTimeout(cancel,12000);

  // A bounded self-only GET must not be superseded by the Lobby's separate auth check.
  const read=async(endpoint:MonitorEndpoint):Promise<unknown>=>{
    if(!current()||request.signal.aborted)throw new Error('Monitor read cancelled.');
    const response=await apiFetch(endpoint,{method:'GET',cache:'no-store',signal:request.signal,
      headers:{Accept:'application/json',Authorization:'Bearer '+token}});
    if(!current())throw new Error('Monitor account changed.');
    if(response.status===401){
      apiClient.clearToken();
      throw new ApiRequestError('Session expired.',401);
    }
    if(!response.ok)throw new ApiRequestError('Monitor read failed.',response.status);
    const body:unknown=await response.json();
    if(!current())throw new Error('Monitor account changed.');
    return body;
  };
  const optional=(endpoint:MonitorEndpoint)=>read(endpoint).catch(()=>undefined);
  let verified:Record<string,unknown>|null=null;
  const restricted=():ProgressView=>({
    status:'restricted',
    accountName:verified&&current()?displayText(verified.name):undefined,
  });
  try{
    verified=readWebxrSubject(await read('/auth/me'));
    if(!verified)return {status:'restricted'};
    const accessResponse=await read('/auth/access');
    if(!current())return {status:'restricted'};
    const entitlement=ownData(accessResponse);
    const technical=asRecord(entitlement?.technical_learning_access);
    const subjectId=positiveId(verified.id);
    if([entitlement?.subject_id,technical?.subject_id].some(id=>id!==undefined&&positiveId(id)!==subjectId)){
      return {status:'restricted'};
    }
    if(readWebxrAccess(verified,accessResponse).kind!=='official'){
      const scope=readTechnicalTrainingAccess(verified,accessResponse);
      if(!scope)return restricted();
      const scopeCurrent=()=>current()&&technicalTrainingScopeValid(scope);
      const scopedRead=(endpoint:MonitorEndpoint)=>read(endpoint).catch(error=>{
        if(error instanceof ApiRequestError&&(error.status===401||error.status===403))throw error;
        return undefined;
      });
      const launch=await scopedRead('/vr/modules/training_room/launch-readiness');
      if(!scopeCurrent())return restricted();
      const module=technicalMonitorModule(launch,scope.module_id);
      const progress=module?await scopedRead(`/modules/${module.slug}/readiness`):undefined;
      if(!scopeCurrent())return restricted();
      return projectTechnicalProgress(verified,module,progress,Date.parse(scope.expires_at));
    }
    const [status,modules]=await Promise.all([optional('/vr/status'),optional('/education/modules?type=module')]);
    if(!current())return {status:'restricted'};
    const selected=selectMonitorModule(liveModule(status),catalogRows(modules));
    const student=selected?await optional(`/modules/${selected.slug}/readiness`):undefined;
    if(!current())return {status:'restricted'};
    return projectArrivalProgress(verified,accessResponse,status,modules,selected,student);
  }catch(error){
    if(error instanceof ApiRequestError&&error.status===401)return {status:'sign_in'};
    if(error instanceof ApiRequestError&&error.status===403)return restricted();
    if(verified&&current())return {status:'partial',data:{name:displayText(verified.name)},
      unavailableFields:progressFields.map(([field])=>field).filter(field=>field!=='name')};
    return {status:'unavailable'};
  }finally{
    window.clearTimeout(timeout);
    signal.removeEventListener('abort',cancel);
  }
};

/** Keep the monitor inactive elsewhere in the public Lobby and mask old account data before rendering. */
export function useArrivalProgress(open:boolean,load:ArrivalProgressLoader|undefined,refresh:number):ProgressView{
  const credential=useSyncExternalStore(subscribeToProgressAccount,currentCredential);
  const account=useSyncExternalStore(apiClient.subscribeAuthorization,apiClient.getAccountContext);
  const authority=useSyncExternalStore(apiClient.subscribeAuthorization,apiClient.getAuthorizationContext);
  const [result,setResult]=useState<{credential:number;account:string;authority:string;view:ProgressView}>();
  useEffect(()=>{
    setResult(undefined);
    if(!open||!load||typeof credential!=='number')return;
    const initialAccount=apiClient.getAccountContext(),initialAuthority=apiClient.getAuthorizationContext();
    let active=true;
    const request=new AbortController();
    const live=()=>active&&currentCredential()===credential;
    void Promise.resolve().then(async()=>{
      if(!live())return;
      const view=await load(live,request.signal);
      if(live())setResult({credential,account:initialAccount,authority:initialAuthority,view});
    }).catch(()=>{
      if(live())setResult({credential,account:initialAccount,authority:initialAuthority,view:{status:'unavailable'}});
    });
    return ()=>{active=false;request.abort();};
  },[open,load,credential,refresh]);
  const expiresAt=result&&'data' in result.view?result.view.technicalAccessExpiresAt:undefined;
  const accountName=result&&'data' in result.view?result.view.data.name:undefined;
  useEffect(()=>{
    if(expiresAt===undefined)return;
    let timer:number;
    const expire=()=>{
      const remaining=expiresAt-Date.now();
      if(remaining>0){
        timer=window.setTimeout(expire,Math.min(remaining,2147483647));
      }else{
        setResult(value=>value&&value===result?{...value,view:{status:'restricted',accountName}}:value);
      }
    };
    expire();
    return ()=>window.clearTimeout(timer);
  },[result,expiresAt,accountName]);
  if(!open||!load||credential==='hidden')return idle;
  if(credential==='guest')return {status:'sign_in'};
  if(result?.credential!==credential)return {status:'loading'};
  if('data' in result.view&&result.account!==account)return {status:'restricted'};
  if(result.view.status==='restricted'||expiresAt!==undefined){
    if(result.account!==account||result.authority!==authority)return {status:'restricted'};
    if(expiresAt!==undefined&&expiresAt<=Date.now())return {status:'restricted',accountName};
  }
  return result.view;
}
