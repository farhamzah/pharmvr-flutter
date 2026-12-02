import type {SoundKind} from './tablettingSoundSynthesis';

/** Local CC0 field recordings. These are not recordings of a pharmaceutical tablet press. */
export const RECORDED_AUDIO = Object.freeze([
 Object.freeze({kind:'drive',path:'/assets/audio/tabletting/recorded-lathe.mp3',start:5,duration:10,loop:true}),
 Object.freeze({kind:'hvac',path:'/assets/audio/tabletting/recorded-ventilation.mp3',start:10,duration:10,loop:true}),
 Object.freeze({kind:'tablet',path:'/assets/audio/tabletting/recorded-tablets.mp3',start:0,duration:.16,loop:false}),
] as const);

/** Mono, bounded RMS/peak and a crossfaded loop seam; never amplify silence/nonfinite data. */
export function prepareRecording(decoded:AudioBuffer,start:number,duration:number,loop:boolean,context:BaseAudioContext):AudioBuffer{
 const rate=decoded.sampleRate;
 if(!decoded.length||!Number.isFinite(rate)||rate<8000||decoded.numberOfChannels<1)throw new Error('Invalid recording');
 let offset=Math.min(decoded.length-1,Math.max(0,Math.floor(start*rate)));
 const length=Math.min(decoded.length-offset,Math.max(1,Math.round(duration*rate)));
 const channels=Array.from({length:decoded.numberOfChannels},(_,i)=>decoded.getChannelData(i));
 if(!loop){ // Choose a real tablet-contact window, rather than a silent opening of the recording.
  let best=-1;
  for(let at=0;at+length<=decoded.length;at+=Math.max(1,Math.floor(length/4))){
   let energy=0;for(let i=0;i<length;i++){const v=channels.reduce((sum,c)=>sum+c[at+i],0)/channels.length;energy+=v*v;}
   if(energy>best){best=energy;offset=at;}
  }
 }
 const samples=new Float32Array(length);let peak=0,energy=0;
 for(let i=0;i<length;i++){
  const v=channels.reduce((sum,c)=>sum+c[offset+i],0)/channels.length;
  if(!Number.isFinite(v))throw new Error('Invalid recording samples');samples[i]=v;peak=Math.max(peak,Math.abs(v));energy+=v*v;
 }
 const rms=Math.sqrt(energy/length);if(rms<.00001||peak===0)throw new Error('Recording is silent');
 const gain=Math.min(8,(loop?.22:.26)/rms,.85/peak);for(let i=0;i<length;i++)samples[i]*=gain;
 let output=samples;
 if(loop){
  const fade=Math.min(Math.floor(rate*.08),Math.floor(length/4));
  output=samples.slice(0,length-fade);
  for(let i=0;i<fade;i++){const t=fade<=1?1:i/(fade-1);output[i]=samples[length-fade+i]*(1-t)+samples[i]*t;}
 }else{
  const fade=Math.max(1,Math.floor(rate*.004));for(let i=0;i<length;i++)output[i]*=Math.min(1,i/fade,(length-1-i)/fade);
 }
 const buffer=context.createBuffer(1,output.length,rate);buffer.getChannelData(0).set(output);return buffer;
}

/** One load per scene AudioContext. Only packaged local files; failed assets are visible, never a silent substitute. */
export async function loadRecordedAudio(context:BaseAudioContext,signal?:AbortSignal):Promise<ReadonlyMap<SoundKind,AudioBuffer>>{
 const entries=await Promise.all(RECORDED_AUDIO.map(async asset=>{
  const response=await fetch(asset.path,{signal,credentials:'omit'});
  if(!response.ok)throw new Error('Audio asset unavailable');
  const decoded=await context.decodeAudioData(await response.arrayBuffer());
  return [asset.kind,prepareRecording(decoded,asset.start,asset.duration,asset.loop,context)] as const;
 }));
 return new Map(entries);
}
