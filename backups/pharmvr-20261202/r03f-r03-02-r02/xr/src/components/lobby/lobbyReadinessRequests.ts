import {lobbyAccessDecision,LobbyReadiness} from './lobbyAccess';
import type {SceneData} from '../../stores/useSceneStore';
/** Request freshness only. Identity is an opaque in-memory value; never logged or persisted. */
export type LobbyRequestContext = { identity: unknown; registry: unknown; source: string; selected: string };
export type LobbyRequestResult<T> = { kind:'current'; value:T } | { kind:'stale' } | { kind:'error' } | { kind:'missing-context' };
export function createLobbyReadinessRequests(readContext:()=>LobbyRequestContext) {
  let revision=0;
  return {
    invalidate(){revision++;},
    async run<T>(operation:(current:()=>boolean)=>Promise<T>):Promise<LobbyRequestResult<T>> {
      const id=++revision, start={...readContext()};
      if(!start.identity || start.source !== 'backend') return {kind:'missing-context'};
      const current=()=>{const now=readContext();return id===revision && !!now.identity && now.identity===start.identity && now.registry===start.registry && now.source===start.source && now.selected===start.selected;};
      try {const value=await operation(current);return current()?{kind:'current',value}:{kind:'stale'};}
      catch {return current()?{kind:'error'}:{kind:'stale'};}
    },
  };
}

/** Read-only readiness first, existing final guard second. Never starts/resumes a session itself. */
export async function resolveLobbyEntry(source:string, scene:SceneData,
  fetchReadiness:()=>Promise<{success?:boolean;data?:LobbyReadiness}>,
  finalGuard:()=>Promise<{allowed:boolean;reason?:string}>, current:()=>boolean, enter:boolean) {
  const response=await fetchReadiness();
  const snapshot=response?.success===true?response.data:undefined;
  const decision=lobbyAccessDecision(source,scene,snapshot);
  if(!current()||!enter||!decision.allowed)return {snapshot,decision,enterAllowed:false};
  const access=await finalGuard();
  return {snapshot,decision:access.allowed?decision:{...decision,allowed:false,action:null,reason:access.reason||'Akses ditolak pada pemeriksaan terakhir.'},enterAllowed:current()&&access.allowed};
}
