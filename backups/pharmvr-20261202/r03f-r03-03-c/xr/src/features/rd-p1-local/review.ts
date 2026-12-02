export const REVIEW_SESSION = '@wave5-local-review';
export const reviewBase = '/__phvr/wave5';
export type ReviewSession = { authorized: boolean; mode: 'learning'|'assessment'; trialId: string|null };

export async function reviewRequest(action: 'session'|'redeem'|'assessment'|'finish', body?: object): Promise<ReviewSession> {
  if (!import.meta.env.DEV || location.origin!=='http://127.0.0.1:8800') throw new Error('Review hanya tersedia melalui launcher lokal.');
  const response=await fetch(reviewBase+'/'+action,{
    method:body?'POST':'GET',headers:body?{'Content-Type':'application/json'}:undefined,
    body:body?JSON.stringify(body):undefined,credentials:'same-origin',cache:'no-store',redirect:'error',
    signal:AbortSignal.timeout(15000),
  });
  const packet=await response.json().catch(()=>null);
  if(!response.ok || typeof packet?.authorized!=='boolean' || !['learning','assessment'].includes(packet.mode))
    throw new Error(typeof packet?.error==='string'?packet.error:'Sesi review belum tersedia.');
  return packet as ReviewSession;
}
