export type SoundKind='hvac'|'drive'|'rotation'|'feed'|'deduster'|'extraction'|'vacuum'|'powered'|'compression'|'tablet'|'control'|'reject';
/** Original seeded synthesis. Frequencies describe sound design, not machine specifications. */
export function synthesizeSound(kind:SoundKind,sampleRate:number):Float32Array {
 if(!Number.isFinite(sampleRate)||sampleRate<8000||sampleRate>192000)throw new RangeError('Audio sample rate');
 const transient=['compression','tablet','control','reject'].includes(kind),duration=kind==='reject'?.25:transient?.13:4;
 const data=new Float32Array(Math.round(duration*sampleRate));let seed=1591+kind.length*113,low=0;
 for(let i=0;i<data.length;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;const noise=seed/2147483648-1,t=i/sampleRate;
  low+=(kind==='hvac'?.025:.09)*(noise-low);
  const seam=Math.min(1,i/(sampleRate*.006),(data.length-1-i)/(sampleRate*.009));
  let v=0;
  switch(kind){
   case 'hvac':v=.17*low+.023*Math.sin(2*Math.PI*50*t);break;
   case 'drive':v=.28*Math.sin(2*Math.PI*70*t)+.06*Math.sin(2*Math.PI*140*t)+.025*low;break;
   case 'rotation':v=(.55+.12*Math.sin(2*Math.PI*4*t))*(.09*Math.sin(2*Math.PI*180*t)+.12*low);break;
   case 'feed':v=.15*low+.025*Math.sin(2*Math.PI*96*t);break;
   case 'deduster':v=.15*Math.sin(2*Math.PI*85*t)+.08*low;break;
   case 'extraction':v=.22*low+.019*Math.sin(2*Math.PI*110*t);break;
   case 'vacuum':v=.31*low+.028*Math.sin(2*Math.PI*210*t);break;
   case 'powered':v=.08*Math.sin(2*Math.PI*120*t);break;
   case 'compression':v=Math.exp(-t*45)*(.13*Math.sin(2*Math.PI*265*t)+.025*low);break;
   case 'tablet':v=Math.exp(-t*33)*(.13*low+.03*Math.sin(2*Math.PI*620*t));break;
   case 'control':v=Math.exp(-t*90)*(.08*noise+.09*Math.sin(2*Math.PI*350*t));break;
   case 'reject':v=.12*Math.sin(2*Math.PI*680*t)*Math.sin(Math.PI*t/duration);break;
  }
  data[i]=v*seam;
 }
 return data;
}
export const AUDIO_ASSET_MANIFEST=Object.freeze((['hvac','drive','rotation','feed','deduster','extraction','vacuum','powered','compression','tablet','control','reject'] as const).map(kind=>Object.freeze({
 filename:`buffer://${kind}`,source:'Original PharmVR local seeded synthesis: tablettingSoundSynthesis.ts',license:'Original project-authored; no third-party recording',kind,loop:!['compression','tablet','control','reject'].includes(kind),
})));
