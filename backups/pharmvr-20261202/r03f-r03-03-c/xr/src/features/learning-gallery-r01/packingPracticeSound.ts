import {useEffect} from 'react';

export function usePackingMachineSound(enabled:boolean,cadence:number){
 useEffect(()=>{
  if(!enabled||!window.AudioContext)return;
  let audio:AudioContext;
  try{audio=new AudioContext();}catch{return;}
  const motor=audio.createOscillator(),motorFilter=audio.createBiquadFilter();
  const pulse=audio.createOscillator(),modulator=audio.createOscillator(),beat=audio.createGain(),output=audio.createGain();
  motor.type='triangle';motor.frequency.value=53+cadence*.48;
  motorFilter.type='lowpass';motorFilter.frequency.value=460;
  pulse.type='triangle';pulse.frequency.value=160+cadence;
  modulator.frequency.value=Math.max(1,cadence/17);
  const depth=audio.createGain();depth.gain.value=.30;
  modulator.connect(depth).connect(beat.gain);
  beat.gain.value=.42;
  motor.connect(motorFilter).connect(output);pulse.connect(beat).connect(output);
  output.gain.value=.017;output.connect(audio.destination);
  [motor,pulse,modulator].forEach(node=>node.start());
  void audio.resume().catch(()=>{});
  return()=>{[motor,pulse,modulator].forEach(node=>node.stop());void audio.close().catch(()=>{});};
 },[enabled,cadence]);
}
