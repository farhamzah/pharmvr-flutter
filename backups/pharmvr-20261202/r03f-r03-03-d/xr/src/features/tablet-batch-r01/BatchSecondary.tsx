import { useState } from 'react';
import { createSecondaryController, useSecondary } from '../secondary-factory-r01/secondary/controller';
import { stationChoices } from '../secondary-factory-r01/secondary/actions';
import { STATIONS } from '../secondary-factory-r01/secondary/navigation';
import { acceptedCount, RECIPE, type Station } from '../secondary-factory-r01/secondary/model';
import { secondaryEvidence } from './secondaryEvidence';

export function BatchSecondary({sending,submit}: {sending:boolean; submit:(values: object)=>void}) {
  const [controller] = useState(() => createSecondaryController(crypto.randomUUID(), 'Training', 'missing_leaflet'));
  const [station,setStation] = useState<Station>('clearance');
  const state = useSecondary(controller);
  return <section className="batch-card" aria-label="Secondary Packing" data-secondary-phase={state.phase}>
    <h2>Secondary Packing</h2>
    <p role="status">{state.feedback}</p>
    <p><strong>{acceptedCount(state)} karton baik</strong> dari target latihan {RECIPE.target} · {state.cases} case</p>
    <div className="batch-actions" role="group" aria-label="Stasiun Secondary">
      {(Object.keys(STATIONS) as Station[]).map(id=><button type="button" key={id}
        aria-pressed={station===id} onClick={()=>setStation(id)}>{STATIONS[id].label}</button>)}
    </div>
    <div className="batch-actions" role="group" aria-label="Tindakan stasiun">
      {stationChoices(state,station).map((choice,index)=><button type="button" key={choice.action.type+index}
        title={choice.detail} disabled={state.handover||sending} onClick={()=>controller.dispatch(choice.action)}>{choice.label}</button>)}
      {station==='hmi'&&<button type="button" disabled={state.machine!=='running'} onClick={()=>controller.dispatch({type:'cycle'})}>Proses satu karton</button>}
    </div>
    {state.handover&&<button type="button" className="batch-primary" disabled={sending}
      onClick={()=>submit(secondaryEvidence(state))}>Terbitkan BPR</button>}
  </section>;
}
