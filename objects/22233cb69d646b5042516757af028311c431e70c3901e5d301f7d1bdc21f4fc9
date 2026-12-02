export type XRPhase='checking'|'ready'|'starting'|'active'|'unsupported'|'failed';
export type XRSessionView={phase:XRPhase;message:string;ending:boolean;input:'controller'|'gaze'|'none';supported:boolean};
export type XRSessionEnvironment={secure:()=>boolean;system:()=>XRSystem|undefined;start:()=>Promise<XRSession|undefined>;stop:()=>Promise<void>;recover:()=>void};
export const BASIC_VR_OPTIONS:XRSessionInit={requiredFeatures:['local'],optionalFeatures:['local-floor','bounded-floor','hand-tracking','layers']};
/** Uses XR5's existing session owner; never retries by opening a second immersive session. */
export class XRSessionLifecycle{
 private view:XRSessionView={phase:'checking',message:'Memeriksa dukungan immersive VR…',ending:false,input:'none',supported:false};
 private listeners=new Set<()=>void>();
 private generation=0;private pending=false;private disposed=false;private supported=false;
 private session:XRSession|null=null;private cleanup:()=>void=()=>{};private timer:ReturnType<typeof setTimeout>|undefined;
 constructor(private env:XRSessionEnvironment){}
 snapshot=()=>this.view;
 subscribe=(fn:()=>void)=>{this.listeners.add(fn);return()=>{this.listeners.delete(fn);};};
 private set(value:Partial<XRSessionView>){if(this.disposed)return;this.view={...this.view,...value};for(const fn of this.listeners)fn();}
 check=async()=>{
  if(this.pending||this.session)return;
  const generation=++this.generation;this.supported=false;this.set({phase:'checking',supported:false,message:'Memeriksa dukungan immersive VR…'});
  if(!this.env.secure()){this.supported=false;this.set({phase:'unsupported',message:'Immersive VR memerlukan HTTPS atau localhost yang aman. Lanjutkan di layar biasa.'});return;}
  const system=this.env.system();
  if(!system){this.supported=false;this.set({phase:'unsupported',message:'WebXR tidak tersedia di browser ini. Lanjutkan di layar biasa.'});return;}
  try{
   const supported=await system.isSessionSupported('immersive-vr');
   if(this.disposed||generation!==this.generation||this.pending||this.session)return;
   this.supported=supported;this.set({phase:supported?'ready':'unsupported',supported,message:supported?'Siap masuk VR. Arahkan controller dan tekan trigger.':'Perangkat immersive VR belum tersedia. Lanjutkan di layar biasa.'});
  }catch{if(generation===this.generation)this.set({phase:'failed',message:'Dukungan atau izin XR belum dapat diperiksa. Periksa kembali dari browser perangkat.'});}
 };
 enter=async()=>{
  if(this.disposed||this.pending||this.session||!this.supported||!this.env.secure())return;
  this.pending=true;++this.generation;this.set({phase:'starting',message:'Memulai immersive VR…',ending:false});
  try{
   // No await precedes start: requestSession stays within the user's activation.
   const session=await this.env.start();
   if(!session)throw Error('Sesi XR tidak terbentuk.');
   if(this.disposed){await session.end();return;}
   if(this.session!==session)this.bind(session);
   if(this.view.phase!=='active')this.timer=setTimeout(()=>{
    this.set({phase:'failed',message:'Renderer VR belum siap. Sesi dihentikan; coba lagi dari layar biasa.'});
    void this.env.stop().catch(()=>{}).finally(()=>{this.pending=false;});
   },12000);
  }catch(error){this.pending=false;this.set({phase:'failed',message:error instanceof Error?`Gagal masuk VR: ${error.message}. Periksa izin lalu coba lagi.`:'Gagal masuk VR. Lanjutkan di layar biasa atau coba lagi.'});}
 };
 private bind(session:XRSession){
  this.cleanup();this.session=session;
  const ended=()=>this.ended();
  const inputs=(event:XRInputSourcesChangeEvent)=>{
   const tracked=Array.from(session.inputSources).some(s=>s.targetRayMode==='tracked-pointer');
   this.set({input:tracked?'controller':'gaze',message:tracked?'VR aktif · ray controller dan trigger.':'VR aktif · controller tidak tersambung. Gunakan gaze atau Keluar VR.'});
   if(event.removed.length>0)this.env.recover();
  };
  const hidden=()=>{if(session.visibilityState!=='visible')this.env.recover();};
  session.addEventListener('end',ended);session.addEventListener('inputsourceschange',inputs);session.addEventListener('visibilitychange',hidden);
  this.cleanup=()=>{session.removeEventListener('end',ended);session.removeEventListener('inputsourceschange',inputs);session.removeEventListener('visibilitychange',hidden);};
 }
 presented=(session:XRSession)=>{
  if(this.disposed)return;
  if(this.session!==session)this.bind(session);
  clearTimeout(this.timer);this.pending=false;
  const tracked=Array.from(session.inputSources).some(s=>s.targetRayMode==='tracked-pointer');
  this.set({phase:'active',ending:false,input:tracked?'controller':'gaze',message:tracked?'VR aktif · ray controller dan trigger.':'VR aktif · gunakan gaze sampai controller tersambung.'});
 };
 ended=()=>{
  if(!this.session&&!this.pending&&this.view.phase!=='active')return;
  clearTimeout(this.timer);this.cleanup();this.cleanup=()=>{};this.session=null;this.pending=false;
  const failed=this.view.phase==='failed';
  this.set({phase:failed?'failed':this.supported?'ready':'unsupported',ending:false,input:'none',message:failed?this.view.message:'Sesi VR berakhir. Gunakan Masuk VR untuk masuk kembali.'});
  this.env.recover();
 };
 exit=async()=>{
  if(this.disposed||this.pending||!this.session)return;
  this.pending=true;this.set({ending:true,message:'Mengakhiri immersive VR…'});
  try{await this.env.stop();if(this.session)this.ended();}
  catch{this.pending=false;this.set({ending:false,message:'VR belum dapat diakhiri. Coba Keluar VR atau menu sistem headset.'});}
 };
 mount=()=>{this.disposed=false;};
 dispose=()=>{this.disposed=true;++this.generation;clearTimeout(this.timer);this.cleanup();if(this.session)void this.env.stop().catch(()=>{});this.session=null;this.listeners.clear();};
}
