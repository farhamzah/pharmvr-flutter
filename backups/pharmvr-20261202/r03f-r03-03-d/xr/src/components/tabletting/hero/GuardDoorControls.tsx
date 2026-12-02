import {TablettingScreenOverlay} from '../props/TablettingScreenOverlay';
import {useXR} from '@react-three/xr';
import {useTablettingStore} from '../../../stores/useTablettingStore';
import {useTabletPressSound} from '../audio/useTabletPressSound';
import {useTablettingPresentationStore} from '../props/tablettingPresentationStore';
import './guardDoor.css';
/** Educational interlock only; no assessment/evidence action. */
export function GuardDoorControls(){
  const {guardDoorState,status,errorFeedback,requestGuardOpen,requestGuardClose}=useTablettingStore();
  const {isPresenting}=useXR();
  const enableSound=useTabletPressSound();
  const contextInfoOpen=useTablettingPresentationStore(s=>s.contextInfoOpen);
  if(isPresenting||contextInfoOpen)return null;
  const moving=guardDoorState==='OPENING'||guardDoorState==='CLOSING';
  const guardInterlockSatisfied=guardDoorState==='CLOSED';
  return <TablettingScreenOverlay zIndex={12}>
    <details className="phvr-guard-controls" aria-label="Pintu pengaman simulasi" data-guard-state={guardDoorState}>
      <summary>Pintu pengaman · {guardDoorState==='CLOSED'?'Tertutup':guardDoorState==='OPEN'?'Terbuka':'Bergerak'}</summary>
      <div className="phvr-guard-buttons">
      <button type="button" disabled={moving} onClick={guardDoorState==='OPEN'?requestGuardClose:requestGuardOpen}>
        {guardDoorState==='OPEN'?'Tutup pintu pengaman':'Buka pintu pengaman'}
      </button>
      <button type="button" disabled={!guardInterlockSatisfied||status==='RUNNING'} onClick={()=>{enableSound();useTablettingStore.getState().startMachine();}}>START</button>
      <button type="button" onClick={()=>{enableSound('HMI_STOP');useTablettingStore.getState().stopMachine();}}>STOP</button>
      {errorFeedback&&<p role="status">{errorFeedback}</p>}
      <small>Model interlock edukasional</small>
      </div>
    </details>
  </TablettingScreenOverlay>;
}
