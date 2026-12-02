import {useEffect,useRef,useState} from 'react';
import {isPresentationPaused,subscribePresentationPause} from '../../../features/player-resume-r01/presentationPause';
import {isTTSSupported,isViraMuted,speakVira,stopVira} from '../../../features/vira/ViraSpeechService';

const welcomeCaption='Selamat datang di PharmVR.';
// Joining the syllables keeps "vi" from being read as a Roman numeral.
const spokenWelcome='Selamat datang di farmviar.';
const activationEvents=['pointerup','click','keydown'] as const;

export function useLobbyWelcome(active:boolean){
 const [caption,setCaption]=useState('');
 const playAfterEnablingAudio=useRef<()=>void>();

 useEffect(()=>{
  if(!active){
   setCaption('');
   return;
  }

  let requested=false;
  let speakingOrWaiting=false;
  let captionTimer:number|undefined;
  const showCaption=()=>{
   window.clearTimeout(captionTimer);
   setCaption(welcomeCaption);
   captionTimer=window.setTimeout(()=>setCaption(''),4500);
  };
  const cancelWelcome=()=>{
   if(!speakingOrWaiting)return;
   speakingOrWaiting=false;
   stopVira();
  };
  const play=(fromInteraction=false)=>{
   if(requested||isViraMuted()||document.hidden||isPresentationPaused()||!isTTSSupported())return;
   if(!fromInteraction&&!navigator.userActivation?.hasBeenActive)return;
   requested=true;
   speakingOrWaiting=true;
   showCaption();
   speakVira(spokenWelcome,undefined,()=>{speakingOrWaiting=false;});
  };
  const onInteraction=(event:Event)=>{
   if(!event.isTrusted)return;
   if(event instanceof KeyboardEvent&&(event.repeat||event.key==='Escape'||event.altKey||event.ctrlKey||event.metaKey))return;
   play(true);
  };
  const updatePlayback=()=>{
   if(document.hidden||isPresentationPaused())cancelWelcome();
   else play();
  };

  showCaption();
  playAfterEnablingAudio.current=()=>play(true);
  for(const event of activationEvents)window.addEventListener(event,onInteraction,true);
  document.addEventListener('visibilitychange',updatePlayback);
  const unsubscribePause=subscribePresentationPause(updatePlayback);
  play();

  return ()=>{
   playAfterEnablingAudio.current=undefined;
   for(const event of activationEvents)window.removeEventListener(event,onInteraction,true);
   document.removeEventListener('visibilitychange',updatePlayback);
   unsubscribePause();
   window.clearTimeout(captionTimer);
   cancelWelcome();
  };
 },[active]);

 return {caption,playAfterEnablingAudio:()=>playAfterEnablingAudio.current?.()};
}
