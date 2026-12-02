import {create} from 'zustand';
import type {AudioSettings} from '../components/tabletting/audio/TablettingSpatialAudio';
import type {PlaybackState} from '../components/tabletting/audio/SimulationAudioPlayback';
const clamp=(n:number)=>Number.isFinite(n)?Math.max(0,Math.min(1,n)):0;
export const useSimulationAudioStore=create<AudioSettings & {playback:PlaybackState;outputRms:number;setPlayback:(state:PlaybackState)=>void;setOutputRms:(value:number)=>void;setVolume:(value:number)=>void;toggleMute:()=>void}>(set=>({
 volume:.70,muted:false,ambience:.25,machine:.90,voice:.7,playback:'idle',outputRms:0,
 setPlayback:playback=>set({playback}),setOutputRms:outputRms=>set({outputRms:Number.isFinite(outputRms)?Math.max(0,outputRms):0}),
 setVolume:value=>set({volume:clamp(value)}),toggleMute:()=>set(s=>({muted:!s.muted})),
}));
