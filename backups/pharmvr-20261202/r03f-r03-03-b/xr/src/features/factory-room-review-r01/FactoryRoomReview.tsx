import {lazy,Suspense,useEffect,useRef,useState,useSyncExternalStore,type ReactNode} from 'react';
import {apiClient} from '../../services/api/apiClient';
import {useAppStore} from '../../stores/useAppStore';
import type {LobbyPose} from '../../components/lobby/factory/factoryLayout';
import type {DoorDecision} from '../../components/lobby/factory/FactoryHud';
import {boundedOwnerReview,checkFactoryRoomReview,REVIEW_RECHECK_MS,type FactoryReviewRoom} from './reviewAccess';
import './review.css';
import type {SceneUIModel} from '../../components/scene-ui/sceneUI';
import {SceneXRPresenter} from '../../components/scene-ui/SceneXRPresenter';
import {releaseMachineLearning} from '../rd-wave6-release/config';
const Office=lazy(()=>import('./OfficeReviewWorld'));
const Engineering=lazy(()=>import('./EngineeringReviewWorld'));
const Warehouse=lazy(()=>import('../warehouse-complex-r01'));
const Secondary=lazy(()=>import('../secondary-factory-r01/SecondarySharedHost'));
const Rnd=lazy(()=>import('../rd-complex-r01/RdSharedHost'));
const QC=lazy(()=>import('../qc-complex-r02/QCHostWorld').then(m=>({default:m.QCPreviewWorld})));
const QA=lazy(()=>import('../qa-complex-r01/HostedWorld').then(m=>({default:m.QaPreviewWorld})));
const Notice=lazy(()=>import('./OfficeReviewWorld').then(m=>({default:m.OfficeReviewNotice})));
type Props={room:FactoryReviewRoom|null;mode:unknown;previewMode?:'free'|'scenario';authority:string;initialPose?:LobbyPose;onReturn:(pose?:LobbyPose)=>void;renderWorld:(world:ReactNode,covered:boolean,ui?:SceneUIModel)=>ReactNode};
type Result={room:FactoryReviewRoom;mode:unknown;authority:string;account:string;entry:number;decision:DoorDecision};
/** Valid periodic renewal preserves the room instance, local draft, pose and Canvas. */
export default function FactoryRoomReview({room,mode,previewMode,authority,initialPose,onReturn,renderWorld}:Props){
  const account=useSyncExternalStore(apiClient.subscribeAuthorization,apiClient.getAccountContext);
  const [retry,setRetry]=useState(0),[covered,setCovered]=useState(false),[result,setResult]=useState<Result>();
  const [parkedEntry,setParkedEntry]=useState<number>();
  const keepsDraft=room==='warehouse'||room==='secondary_packing';
  const request=useRef(0),entry=useRef(0),previous=useRef<string>(),current=useRef({room,mode,previewMode,authority,account});
  current.current={room,mode,previewMode,authority,account};
  const signature=JSON.stringify([room,mode,previewMode,authority,account]);
  if(previous.current!==signature){previous.current=signature;entry.current++;request.current++;}
  const entryKey=entry.current;
  useEffect(()=>{
    setCovered(false);if(!room)return;
    let disposed=false,checking=false,verified=false,timer:number|undefined,active:{cancel:()=>void}|undefined;
    const tokenUnchanged=()=>!!apiClient.getToken()&&apiClient.getToken()===localStorage.getItem('pharmvr_token');
    const identityCurrent=()=>!disposed&&current.current.room===room&&current.current.mode===mode&&current.current.previewMode===previewMode&&current.current.authority===authority&&current.current.account===account
      &&apiClient.getAuthorizationContext()===authority&&apiClient.getAccountContext()===account&&tokenUnchanged();
    const close=(reason='Izin review berubah. Periksa kembali.',park=false)=>{
      ++request.current;window.clearTimeout(timer);active?.cancel();active=undefined;checking=false;
      if(!park)verified=false;
      if(!disposed){
        setParkedEntry(park?entryKey:undefined);
        setResult({room,mode,authority,account,entry:entryKey,decision:{state:'locked',reason}});
      }
    };
    const check=async()=>{
      if(checking||keepsDraft&&document.hidden)return;window.clearTimeout(timer);
      if(!identityCurrent()){close();return;}
      checking=true;const generation=++request.current;
      const live=()=>identityCurrent()&&generation===request.current;
      const work=boundedOwnerReview(signal=>checkFactoryRoomReview(room,mode,live,signal));active=work;
      try{
        const decision=await work.result;if(!live())return;
        if(decision.state!=='ready'){close(decision.reason);return;}
        verified=true;
        setParkedEntry(undefined);
        setResult({room,mode,authority,account,entry:entryKey,decision});
        timer=window.setTimeout(()=>{void check();},REVIEW_RECHECK_MS);
      }catch{if(!disposed&&generation===request.current)close('Akses review belum dapat diverifikasi. Periksa kembali.');}
      finally{if(active===work){active=undefined;checking=false;}}
    };
    setResult(undefined);void check();
    const focus=()=>{if(!document.hidden)void check();};
    const visibility=()=>{
      if(!document.hidden){focus();return;}
      if(keepsDraft&&verified&&identityCurrent()){
        // Retain this tab's draft while the rendered scene and input remain closed.
        close('Akses ruang diperiksa kembali ketika tab dibuka.',true);
      }else close();
    };
    const storage=(event:StorageEvent)=>{if(event.key===null||event.key==='pharmvr_token'||event.key==='pharmvr_user')close();};
    const unsubscribe=apiClient.subscribeAuthorization(()=>close());
    window.addEventListener('focus',focus);document.addEventListener('visibilitychange',visibility);window.addEventListener('storage',storage);
    return()=>{disposed=true;++request.current;window.clearTimeout(timer);active?.cancel();unsubscribe();window.removeEventListener('focus',focus);document.removeEventListener('visibilitychange',visibility);window.removeEventListener('storage',storage);};
  },[room,mode,previewMode,authority,account,entryKey,retry,keepsDraft]);
  const fresh=result?.room===room&&result.mode===mode&&result.authority===authority&&result.account===account&&result.entry===entryKey;
  const qualityRoom=room==='qc'||room==='qa';
  const ready=Boolean(room&&fresh&&result.decision.state==='ready'&&(!qualityRoom||previewMode));
  const parked=keepsDraft&&parkedEntry===entryKey;
  const live=()=>Boolean(room&&fresh&&result?.decision.state==='ready'&&current.current.room===room&&current.current.mode===mode&&current.current.previewMode===previewMode&&current.current.authority===authority&&current.current.account===account
    &&apiClient.getAuthorizationContext()===authority&&apiClient.getAccountContext()===account&&apiClient.getAuthDiagnostics().hasToken&&(!keepsDraft||!document.hidden));
  const immersive=useAppStore(s=>s.isVRActive||s.platform==='cardboard');
  const title=parked?(room==='warehouse'?'Memeriksa akses gudang':'Memeriksa akses pengemasan sekunder'):fresh?'Akses review belum tersedia':'Memeriksa izin review';
  const reason=fresh?result.decision.reason:'Review Owner terpisah dari izin pelatihan resmi.';
  const notice=<Notice title={title} reason={reason} onReturn={onReturn} onRetry={fresh?()=>setRetry(x=>x+1):undefined}/>;
  const content=!room?null:<Suspense fallback={<group name="FactoryOfficeReview.Loading"/>}>
    {room==='warehouse'?(ready||parked?<Warehouse key={room+':'+entryKey} active={ready} hosted previewMode={previewMode} live={live} onReturn={onReturn} renderWorld={(world,_covered,ui)=><>{world}{ui&&<SceneXRPresenter model={ui} deviceOnly/>}</>}/>:notice):
     room==='secondary_packing'?(ready||parked?<Secondary key={room+':'+entryKey} active={ready} live={live} onReturn={onReturn} onCovered={setCovered}/>:notice):
     ready?(room==='qc'||room==='qa')?(previewMode&&
      (room==='qc'?<QC key={entryKey} preview={{mode:previewMode,live,onReturn}}/>:
        <QA key={entryKey} preview={{mode:previewMode,live,onReturn}}/>)):room==='rnd'?<Rnd key={room+':'+entryKey} freePreview={previewMode==='free'} releaseMode={releaseMachineLearning?'learning':undefined} initialPose={initialPose} live={live} onReturn={onReturn} onCovered={setCovered}/>:room==='engineering'?<Engineering key={room+':'+entryKey} freePreview={previewMode==='free'} room={room} initialPose={initialPose} live={live} onReturn={onReturn} onCovered={setCovered}/>:<Office key={room+':'+entryKey} room={room} initialPose={initialPose} live={live} onReturn={onReturn} onCovered={setCovered}/>
      :notice}
  </Suspense>;
  return <>{renderWorld(content,covered)}{room&&!ready&&!immersive&&<div className="fr-review-access"><section role="status">
    <h1>{qualityRoom?('Pratinjau '+room.toUpperCase()+' · '):''}{title}</h1><p>{reason}</p><button onClick={()=>onReturn()}>Kembali ke Factory</button>{fresh&&<button onClick={()=>setRetry(x=>x+1)}>Periksa kembali</button>}
  </section></div>}</>;
}
