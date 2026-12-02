/** Versioned learner documents. Offline demonstrations keep their original storage keys. */
export type Documents=Record<string,string>;
type Pending={command_id:string;expected_revision:number;documents:Documents};
export type Binding={owner:string;session:string;revision:number;documents:Documents;saved:string;pending?:Pending;conflict?:boolean};
const bindingKey='pharmvr.elnsync.f/1',tokenKey='pharmvr.elnsync.auth/1';
const prefix='pharmvr.rnd.b03.local.v1.archive.';
const keys=new Set(['pharmvr.formulation.d/1','pharmvr.rnd.b03.local.v1','pharmvr.rnd.analytical.c.v1','pharmvr.rd.archive.e/1','pharmvr.pilot.b07.formulator.v1']);
export const allowed=(k:string)=>keys.has(k)||k.startsWith(prefix);
const emit=()=>window.dispatchEvent(new Event('pharmvr:eln-sync'));
const text=(d:Documents)=>JSON.stringify(Object.entries(d).sort(([a],[b])=>a.localeCompare(b)));
export const binding=():Binding|null=>typeof sessionStorage==='undefined'?null:JSON.parse(sessionStorage.getItem(bindingKey)??'null');
function set(b:Binding){sessionStorage.setItem(bindingKey,JSON.stringify(b));emit();}
export function unsaved(b:Binding){return text(b.documents)!==b.saved||!!b.pending;}
function storageWrite(k:string,v:string|null){
 const b=binding();if(!b||!allowed(k)){if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);return;}
 if(v===null)delete b.documents[k];else b.documents[k]=v;set(b);
}
export const workspaceStorage={
 getItem(k:string):string|null{const b=binding();return b&&allowed(k)?b.documents[k]??null:localStorage.getItem(k);},
 setItem(k:string,v:string){storageWrite(k,v);},removeItem(k:string){storageWrite(k,null);},
 get length(){const b=binding();return b?Object.keys(b.documents).length:localStorage.length;},
 key(i:number):string|null{const b=binding();return b?Object.keys(b.documents)[i]??null:localStorage.key(i);}
};
export const canConnect=()=>location.protocol==='https:'||['localhost','127.0.0.1','[::1]'].includes(location.hostname);
async function request(path:string,token:string|null,body?:unknown){
 if(!canConnect())throw Error('Koneksi akun memerlukan HTTPS atau pratinjau lokal.');
 const res=await fetch('/api/v1/'+path,{method:body===undefined?'GET':'POST',credentials:'omit',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(15000),
  headers:{Accept:'application/json',...(token?{Authorization:'Bearer '+token}:{}),...(body===undefined?{}:{'Content-Type':'application/json'})},body:body===undefined?undefined:JSON.stringify(body)});
 if(res.status===409)throw Object.assign(Error('Revisi berbeda pada perangkat lain. Simpan salinan draf sebelum memuat versi server.'),{code:409});
 if(!res.ok)throw Error(res.status===401||res.status===404&&/^me\/rnd-workspace\/[a-f0-9-]{36}/.test(path)?'Sesi akun berakhir. Masuk kembali.':res.status===403?'Akun ini tidak memiliki akses ke jurnal mahasiswa.':res.status===422?'Format dokumen belum dapat disimpan.':'Layanan jurnal belum tersedia ('+res.status+').');
 return res.json();
}
export async function connect(email:string,password:string){
 const before=binding();
 const login=await request('auth/login',null,{email,password,device_name:'PharmVR R&D'});
 const token=login.data?.token;if(typeof token!=='string')throw Error('Autentikasi mahasiswa gagal.');
 const opened=await request('me/rnd-workspace/open',token,{});
 if(opened.schema!=='PHVR-ELN-WORKSPACE/1'||opened.official_grade!==false||!opened.owner)throw Error('Identitas jurnal server belum terkonfirmasi.');
 if(before && before.owner!==opened.owner)throw Error('Tutup jurnal akun sebelumnya sebelum mengganti akun.');
 if(before&&unsaved(before)){
  if(before.pending){ // Its first send may have reached the server even if the reply was lost.
   if(text(opened.documents)===text(before.pending.documents)&&opened.revision===before.pending.expected_revision+1){
    before.saved=text(before.pending.documents);before.revision=opened.revision;delete before.pending;
   }else if(opened.revision===before.pending.expected_revision){delete before.pending;}
   else before.conflict=true;
  }
  before.session=opened.session;before.conflict=!!before.conflict||before.revision!==opened.revision;
  sessionStorage.setItem(tokenKey,token);set(before);
 }else{
  sessionStorage.setItem(tokenKey,token);
  set({owner:opened.owner,session:opened.session,revision:opened.revision,documents:opened.documents,saved:text(opened.documents)});
 }
}
let sending=false;
export async function sync(){
 const current=binding();if(!current||!unsaved(current)||current.conflict||sending)return;
 sending=true;
 try{
  const pending=current.pending??{command_id:crypto.randomUUID(),expected_revision:current.revision,documents:{...current.documents}};
  if(!current.pending){current.pending=pending;set(current);}
  const result=await request('me/rnd-workspace/'+current.session+'/revisions',sessionStorage.getItem(tokenKey),pending);
  const live=binding();if(!live||live.session!==current.session||live.pending?.command_id!==pending.command_id)return;
  live.saved=text(pending.documents);live.revision=result.revision;delete live.pending;
  if(result.head!==result.revision)live.conflict=true;set(live);
 }catch(e){
  if((e as {code?:number}).code===409){const live=binding();if(live&&live.session===current.session){live.conflict=true;set(live);}}
  throw e;
 }finally{sending=false;}
}
export async function restore(discard:boolean){
 const before=binding();if(!before)return;
 if(unsaved(before)&&!discard)throw Error('Salin draf lokal, lalu konfirmasi penggantian.');
 const remote=await request('me/rnd-workspace/'+before.session,sessionStorage.getItem(tokenKey));
 const live=binding();if(!live||live.session!==before.session||text(live.documents)!==text(before.documents))throw Error('Catatan berubah selama pemulihan.');
 set({owner:remote.owner,session:remote.session,revision:remote.revision,documents:remote.documents,saved:text(remote.documents)});location.reload();
}
export async function closeWorkspace(){
 const b=binding();if(b&&unsaved(b))throw Error('Selesaikan penyimpanan atau konflik sebelum menutup jurnal.');
 const t=sessionStorage.getItem(tokenKey);if(t)await request('auth/logout',t,{});
 sessionStorage.removeItem(bindingKey);sessionStorage.removeItem(tokenKey);location.reload();
}
