import React,{useEffect,useRef,useState} from 'react';
import {useAppStore} from '../../stores/useAppStore';
export function useLobbyAmbient(){
 const ref=useRef<HTMLAudioElement|null>(null);const[on,setOn]=useState(false),[available,setAvailable]=useState(true);const muted=useAppStore(s=>s.isMuted);
 useEffect(()=>{const a=new Audio('/assets/audio/lobby-ambient.mp3');a.loop=true;a.volume=.1;a.preload='none';const fail=()=>{setAvailable(false);setOn(false);};a.addEventListener('error',fail);ref.current=a;return()=>{a.removeEventListener('error',fail);a.pause();a.src='';ref.current=null;};},[]);
 useEffect(()=>{if(ref.current)ref.current.muted=muted;},[muted]);
 const toggle=()=>{const a=ref.current;if(!a||!available)return;if(on){a.pause();setOn(false);}else a.play().then(()=>setOn(true)).catch(()=>setAvailable(false));};
 return {on,available,toggle,muted};
}
export default function LobbyAudioToggle(){const a=useLobbyAmbient();return <button onClick={a.toggle} disabled={!a.available}>{!a.available?'Audio tidak tersedia':a.on?'Matikan audio suasana':'Aktifkan audio suasana'}</button>;}
