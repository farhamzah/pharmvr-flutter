import { useEffect, useRef, useState } from 'react';
import type { EntryAction } from './entryModel';

export type EntrySound = 'step' | 'locker' | 'seat' | 'footwear' | 'tap' | 'soap' | 'rub' | 'dry' | 'door';
const clips: Record<EntrySound, [number, number, number, number, string]> = {
  step: [126,.13,.073,86,'Langkah kaki'],
  locker: [1020,.27,.076,178,'Loker dan kait'],
  seat: [156,.29,.095,72,'Duduk di overbench'],
  footwear: [348,.23,.048,0,'Alas kaki'],
  tap: [1800,.10,.058,320,'Keran'],
  soap: [1240,.16,.052,0,'Pompa sabun'],
  rub: [1510,.61,.037,0,'Gosok dan bilas'],
  dry: [1690,.45,.037,0,'Pengering tangan'],
  door: [330,.64,.089,93,'Pintu bergeser'],
};
const actionSound: Record<EntryAction,EntrySound> = {
  openShoes:'locker',sit:'seat',storeShoes:'footwear',swing:'footwear',wear:'footwear',stand:'seat',
  openItems:'locker',storeItems:'locker',closeItems:'locker',
  tap:'tap',soap:'soap',rub:'rub',rinse:'rub',tapOff:'tap',dry:'dry',inspectExit:'door',
};

class EntryAudio {
  private out: GainNode;
  private water: GainNode;
  private samples: AudioBuffer;
  private bed: AudioBufferSourceNode;
  private wet: AudioBufferSourceNode;
  constructor(private ctx: AudioContext) {
    this.samples=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);
    const data=this.samples.getChannelData(0);
    let seed=6152;
    for(let i=0;i<data.length;i++) {
      seed=(Math.imul(1664525,seed)+1013904223)>>>0;
      data[i]=2*(seed/0xffffffff)-1;
    }
    this.out=ctx.createGain(); this.out.gain.value=0; this.out.connect(ctx.destination);
    this.water=ctx.createGain(); this.water.gain.value=0;
    const ambience=ctx.createGain(); ambience.gain.value=.014;
    this.bed=this.loop(156,'lowpass',ambience);
    this.wet=this.loop(1250,'bandpass',this.water);
  }
  private loop(hz:number,type:BiquadFilterType,gain:GainNode) {
    const source=this.ctx.createBufferSource(); source.buffer=this.samples; source.loop=true;
    const filter=this.ctx.createBiquadFilter(); filter.type=type; filter.frequency.value=hz;
    source.connect(filter).connect(gain).connect(this.out); source.start(); return source;
  }
  configure(active:boolean, running:boolean) {
    const now=this.ctx.currentTime;
    this.out.gain.setTargetAtTime(active?.52:0,now,.04);
    this.water.gain.setTargetAtTime(running?.091:0,now,.06);
  }
  play(name:EntrySound) {
    if(this.ctx.state!=='running') return;
    const [freq,len,level,tone]=clips[name], now=this.ctx.currentTime;
    const gain=this.ctx.createGain(),filter=this.ctx.createBiquadFilter(),source=this.ctx.createBufferSource();
    source.buffer=this.samples; filter.type='lowpass'; filter.frequency.value=freq;
    gain.gain.setValueAtTime(.0001,now); gain.gain.exponentialRampToValueAtTime(level,now+.027);
    gain.gain.exponentialRampToValueAtTime(.0001,now+len);
    source.connect(filter).connect(gain).connect(this.out); source.start(now,.15,len+.04);
    source.onended=()=>{source.disconnect();filter.disconnect();gain.disconnect();};
    if(tone) {
      const osc=this.ctx.createOscillator(), envelope=this.ctx.createGain();
      osc.type='triangle'; osc.frequency.setValueAtTime(tone,now);
      osc.frequency.exponentialRampToValueAtTime(tone*.60,now+len);
      envelope.gain.value=level*.13; envelope.gain.exponentialRampToValueAtTime(.0001,now+len);
      osc.connect(envelope).connect(this.out); osc.start(now);osc.stop(now+len+.025);
      osc.onended=()=>{osc.disconnect();envelope.disconnect();};
    }
  }
  dispose() {
    this.bed.stop(); this.wet.stop(); this.bed.disconnect(); this.wet.disconnect();
    this.out.disconnect(); void this.ctx.close().catch(()=>{});
  }
}

import {isPresentationPaused,subscribePresentationPause} from '../player-resume-r01/presentationPause';

export function useEntryAudio(water:boolean) {
  const [enabled,setEnabled]=useState(false);
  const [caption,setCaption]=useState('');
  const audio=useRef<EntryAudio>();
  const timer=useRef<number>();
  useEffect(()=>{
    const update=()=>audio.current?.configure(enabled&&!document.hidden&&!isPresentationPaused(),water);
    update(); document.addEventListener('visibilitychange',update);
    const unsubscribe=subscribePresentationPause(update);return ()=>{unsubscribe();document.removeEventListener('visibilitychange',update);};
  },[enabled,water]);
  useEffect(()=>()=>{audio.current?.dispose(); audio.current=undefined;window.clearTimeout(timer.current);},[]);
  function toggle() {
    if(enabled){setEnabled(false);return;}
    try {
      if(!audio.current){
        const ctx=new AudioContext();
        audio.current=new EntryAudio(ctx);
        void ctx.resume().catch(()=>{audio.current?.dispose();audio.current=undefined;setEnabled(false);setCaption('Audio belum tersedia.');});
      }
      setEnabled(true);
    } catch {setCaption('Audio belum tersedia.');}
  }
  function cue(name:EntrySound) {
    if(enabled&&!document.hidden&&!isPresentationPaused()) audio.current?.play(name);
    if(name==='step')return;
    setCaption(clips[name][4]);window.clearTimeout(timer.current);
    timer.current=window.setTimeout(()=>setCaption(''),1700);
  }
  return { enabled, toggle, caption, cue, action:(name:EntryAction)=>cue(actionSound[name]) };
}

