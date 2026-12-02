import {AUDIO_ORIGINS,type AudioOrigin,type TablettingAudioEvent} from './audioContract';
import {synthesizeSound,type SoundKind} from './tablettingSoundSynthesis';
import {PRESS_VISUAL} from '../props/goldenTurret';

type Point=readonly [number,number,number];
export type AudioSettings=Readonly<{volume:number;muted:boolean;ambience:number;machine:number;voice:number}>;
const finiteVolume=(v:number)=>Number.isFinite(v)?Math.max(0,Math.min(1,v)):0;
function position(node:PannerNode,p:readonly number[]){node.positionX.value=p[0];node.positionY.value=p[1];node.positionZ.value=p[2];}
/** One scene-owned graph; bounded loop voices and cached locally generated buffers. */
export class TablettingSpatialAudio {
 private readonly master:GainNode;
 private readonly categories:{ambience:GainNode;machine:GainNode;voice:GainNode};
 private readonly buffers=new Map<SoundKind,AudioBuffer>();
 private readonly loops=new Map<string,{source:AudioBufferSourceNode;gain:GainNode;origin:AudioOrigin;active:boolean;level:number}>();
 private readonly nodes:AudioNode[]=[];
 private readonly shots=new Map<AudioBufferSourceNode,GainNode>();
 private readonly lastEvent=new Map<string,number>();
 private status='OFF'; private visible=true;private disposed=false;private rotation:number|null=null;
 private settings:AudioSettings={volume:.55,muted:false,ambience:.45,machine:.65,voice:.7};
 private readonly meter:AnalyserNode|null;
 private readonly meterSamples=new Float32Array(512);
 constructor(private readonly context:BaseAudioContext,recordings:ReadonlyMap<SoundKind,AudioBuffer>=new Map()){
  this.master=context.createGain();this.nodes.push(this.master);this.master.gain.value=0;this.master.connect(context.destination);
  this.meter=typeof context.createAnalyser==='function'?context.createAnalyser():null;
  if(this.meter){this.meter.fftSize=512;this.master.connect(this.meter);this.nodes.push(this.meter);}
  const category=()=>{const g=context.createGain();g.connect(this.master);this.nodes.push(g);return g;};
  this.categories={ambience:category(),machine:category(),voice:category()};
  // Create/cache once, never per frame or React render.
  for(const kind of ['hvac','drive','rotation','feed','deduster','extraction','vacuum','powered','compression','tablet','control','reject'] as const){
   const recorded=recordings.get(kind);if(recorded){this.buffers.set(kind,recorded);continue;}
   const samples=synthesizeSound(kind,context.sampleRate),buffer=context.createBuffer(1,samples.length,context.sampleRate);buffer.getChannelData(0).set(samples);this.buffers.set(kind,buffer);
  }
  this.loop('ROOM_HVAC','hvac','ROOM_HVAC',.18,'ambience');
  this.loop('PRESS_DRIVE','drive','PRESS_RUNNING',.70);
  this.loop('PRESS_ROTATION','rotation','PRESS_ROTATION',.12);
  this.loop('PRESS_FEED','feed','PRESS_FEED',.17);
  this.loop('PRESS_POWERED','powered','PRESS_POWERED',.06);
  this.loop('DEDUSTER_RUNNING','deduster','DEDUSTER_RUNNING',.22);
  this.loop('DUST_EXTRACTION','extraction','DUST_EXTRACTION',.19);
  this.loop('VACUUM_TRANSFER','vacuum','VACUUM_TRANSFER',.16);
  this.configure(this.settings);this.setState('OFF',true,false);
 }
 private panner(origin:AudioOrigin){
  const p=this.context.createPanner();p.panningModel='HRTF';p.distanceModel='inverse';p.refDistance=origin==='ROOM_HVAC'?3:1.35;p.maxDistance=14;p.rolloffFactor=origin==='ROOM_HVAC'?.45:1.3;
  position(p,AUDIO_ORIGINS[origin]);this.nodes.push(p);return p;
 }
 private loop(id:string,kind:SoundKind,origin:AudioOrigin,level:number,category:'machine'|'ambience'='machine'){
  const source=this.context.createBufferSource(),gain=this.context.createGain(),p=this.panner(origin);
  source.buffer=this.buffers.get(kind)!;source.loop=true;gain.gain.value=0;source.connect(gain).connect(p).connect(this.categories[category]);source.start();
  this.nodes.push(source,gain);this.loops.set(id,{source,gain,origin,active:false,level});
 }
 configure(settings:AudioSettings){
  if(this.disposed)return;this.settings={...settings};const now=this.context.currentTime;
  this.master.gain.setTargetAtTime(settings.muted?0:finiteVolume(settings.volume),now,.025);
  for(const category of ['ambience','machine','voice'] as const)this.categories[category].gain.setTargetAtTime(finiteVolume(settings[category]),now,.025);
 }
 setState(status:string,visible:boolean,transferActive:boolean){
  if(this.disposed)return;
  if(this.status!==status){this.rotation=null;this.lastEvent.clear();}
  this.status=status;this.visible=visible;
  const running=status==='RUNNING';
  for(const[id,loop]of this.loops){
   const active=visible&&(id==='ROOM_HVAC'||(id==='PRESS_POWERED'?(status==='READY'||running):id==='VACUUM_TRANSFER'?transferActive:running));
   if(loop.active!==active){loop.active=active;loop.gain.gain.cancelScheduledValues(this.context.currentTime);loop.gain.gain.setTargetAtTime(active?loop.level:0,this.context.currentTime,active?.15:.018);}
  }
 }
 listener(position:Point,forward:Point,up:Point){
  if(this.disposed||![...position,...forward,...up].every(Number.isFinite))return;
  const l=this.context.listener;const values=[['positionX',position[0]],['positionY',position[1]],['positionZ',position[2]],['forwardX',forward[0]],['forwardY',forward[1]],['forwardZ',forward[2]],['upX',up[0]],['upY',up[1]],['upZ',up[2]]] as const;
  for(const[key,value]of values)l[key].value=value;
 }
 signal(event:TablettingAudioEvent){
  if(this.disposed||!this.visible||this.settings.muted)return false;
  if(event==='HMI_START'||event==='HMI_STOP')return this.shot(event,'control',event,.16,.12);
  if(event==='METAL_DETECTOR_REJECT')return this.shot(event,'reject',event,.16,.4); // future explicit presentation hook; never in ACCEPT loop.
  if(this.status!=='RUNNING')return false;
  if(event==='TABLET_DISCHARGE')return this.shot(event,'tablet',event,.40,.18);
  if(event==='PRESS_COMPRESSION')return this.shot('MAIN_COMPRESSION','compression','MAIN_COMPRESSION',.24,.14);
  return false;
 }
 frame(rotation:number){
  if(this.disposed||this.status!=='RUNNING'||!Number.isFinite(rotation)){this.rotation=null;return;}
  const prior=this.rotation;this.rotation=rotation;if(prior===null||rotation<=prior)return;
  const pitch=2*Math.PI/PRESS_VISUAL.punchCount;
  for(const[id,angle,kind,level]of [['PRE_COMPRESSION',PRESS_VISUAL.preAngle,'compression',.16],['MAIN_COMPRESSION',PRESS_VISUAL.mainAngle,'compression',.24],['TABLET_DISCHARGE',PRESS_VISUAL.ejectAngle,'tablet',.40]] as const){
   if(Math.floor((rotation+angle)/pitch)>Math.floor((prior+angle)/pitch))this.shot(id,kind,id,level,id==='TABLET_DISCHARGE'?.18:.14);
  }
 }
 private shot(id:string,kind:SoundKind,origin:AudioOrigin,level:number,interval:number){
  if(this.disposed||!this.visible||this.settings.muted||this.shots.size>=8)return false;
  const now=this.context.currentTime;if(now-(this.lastEvent.get(id)??-Infinity)<interval)return false;
  this.lastEvent.set(id,now);const source=this.context.createBufferSource(),gain=this.context.createGain();
  // Panners are reusable per origin for transients; no per-tablet panner leak.
  let output=this.transientPanners.get(origin);if(!output){output=this.panner(origin);output.connect(this.categories.machine);this.transientPanners.set(origin,output);}
  source.buffer=this.buffers.get(kind)!;gain.gain.value=level;source.connect(gain).connect(output);this.shots.set(source,gain);
  source.onended=()=>{source.disconnect();gain.disconnect();this.shots.delete(source);};source.start();return true;
 }
 private readonly transientPanners=new Map<AudioOrigin,PannerNode>();
 outputLevel(){if(this.disposed||!this.meter)return 0;this.meter.getFloatTimeDomainData(this.meterSamples);let energy=0;for(const sample of this.meterSamples)energy+=sample*sample;return Math.sqrt(energy/this.meterSamples.length);}
 previewTablet(){return this.shot('AUDIO_PREVIEW','tablet','TABLET_DISCHARGE',.55,.3);}
 diagnostics(){return {contextState:this.context.state,status:this.status,muted:this.settings.muted,volume:finiteVolume(this.settings.volume),outputRms:this.outputLevel(),activeLoops:[...this.loops].filter(([,v])=>v.active).map(([id])=>id),loopCount:this.loops.size,activeShots:this.shots.size,bufferCount:this.buffers.size,disposed:this.disposed};}
 dispose(){if(this.disposed)return;this.disposed=true;this.master.gain.cancelScheduledValues(this.context.currentTime);this.master.gain.setValueAtTime(0,this.context.currentTime);
  for(const loop of this.loops.values())loop.source.stop();for(const [source,gain] of this.shots){source.stop();source.onended=null;source.disconnect();gain.disconnect();}this.shots.clear();
  this.nodes.forEach(n=>n.disconnect());this.buffers.clear();
 }
}
