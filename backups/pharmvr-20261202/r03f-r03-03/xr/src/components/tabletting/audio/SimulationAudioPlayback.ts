import {TablettingSpatialAudio} from './TablettingSpatialAudio';
import {loadRecordedAudio} from './recordedAudio';
import type {SoundKind} from './tablettingSoundSynthesis';

export type PlaybackState='idle'|'loading'|'active'|'blocked'|'error'|'unsupported';
/** Scene-owned activation, retry and cancellation. User gesture calls resume before any async asset work. */
export class SimulationAudioPlayback{
 context:AudioContext|null=null;engine:TablettingSpatialAudio|null=null;
 private loading:Promise<void>|null=null;private disposed=false;private abort:AbortController|null=null;
 constructor(private readonly factory:()=>AudioContext,
  private readonly changed:(state:PlaybackState)=>void,
  private readonly initialized:(engine:TablettingSpatialAudio)=>void,
  private readonly loader:(c:BaseAudioContext,s?:AbortSignal)=>Promise<ReadonlyMap<SoundKind,AudioBuffer>>=loadRecordedAudio){}
 async activate():Promise<void>{
  if(this.disposed)return;
  try{
   if(!this.context){this.context=this.factory();this.context.onstatechange=()=>{if(this.engine&&!this.disposed)this.changed(this.context?.state==='running'?'active':'blocked');};}
   const context=this.context;
   // Start/resume immediately in the trusted input handler; do not defer this until fetch resolves.
   const resumed=context.state==='running'?Promise.resolve():context.resume();
   if(!this.engine&&!this.loading){
    this.changed('loading');this.abort=new AbortController();
    this.loading=this.loader(context,this.abort.signal).then(buffers=>{
     if(this.disposed)return;
     this.engine=new TablettingSpatialAudio(context,buffers);this.initialized(this.engine);
    }).finally(()=>{this.loading=null;});
   }
   await Promise.all([resumed,this.loading]);
   if(!this.disposed)this.changed(context.state==='running'?'active':'blocked');
  }catch{if(!this.disposed)this.changed(!this.context?'unsupported':this.context.state==='suspended'?'blocked':'error');}
 }
 dispose(){if(this.disposed)return;this.disposed=true;this.abort?.abort();this.engine?.dispose();this.engine=null;
  if(this.context){this.context.onstatechange=null;void this.context.close().catch(()=>{});}this.context=null;}
}
