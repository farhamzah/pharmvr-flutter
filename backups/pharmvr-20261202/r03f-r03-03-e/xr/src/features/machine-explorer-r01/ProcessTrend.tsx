import { useEffect, useState } from 'react';
import type { ProcessObservation } from './assessment';
import { hsgResponse, type HsgState } from './hsgModel';

export function useLocalObservations(state: HsgState, enabled: boolean) {
  const [values, setValues] = useState<ProcessObservation[]>([]);
  const response = hsgResponse(state);
  const time = Math.floor(state.blend_s + state.dose_s + state.wet_s);
  useEffect(()=>{
    if (!enabled || time === 0) {
      setValues(previous=>previous.length?[]:previous);
      return;
    }
    setValues(previous=>{
      const last=previous[previous.length-1];
      if(last?.elapsed_s===time&&last.phase===state.phase)return previous;
      return [...previous.slice(-47),{elapsed_s:time,phase:state.phase,actual:response.actual}];
    });
  },[enabled,time,state.phase]);
  return values;
}

const units = {
  binder_added_ml:{label:'Volume pengikat',unit:'mL'},
  drive_load_nm:{label:'Torsi penggerak',unit:'N·m'},
  impeller_rpm:{label:'Putaran impeler',unit:'rpm'},
};
type Metric=keyof typeof units;

export function ProcessTrend({ observations }: { observations: readonly ProcessObservation[] }) {
  const [metric,setMetric]=useState<Metric>('binder_added_ml');
  const values=observations.filter(row=>Number.isFinite(row.actual[metric]));
  const max=Math.max(1,...values.map(row=>Number(row.actual[metric])));
  return <details className="ph4-details ph5-trend">
    <summary>Tren proses sintetis</summary>
    <label>Besaran<select aria-label="Besaran tren" value={metric} onChange={e=>setMetric(e.target.value as Metric)}>
      {Object.entries(units).map(([id,field])=><option key={id} value={id}>{field.label} · {field.unit}</option>)}
    </select></label>
    {values.length===0?<p>Belum ada rekaman aktual.</p>:<>
      <div className="ph5-bars" aria-hidden="true">
        {values.map((row,index)=><div key={index}><i style={{height:Math.max(3,Number(row.actual[metric])*100/max)+'%'}}/></div>)}
      </div>
      <table><caption>Rekaman terbaru</caption><thead><tr><th>Waktu (s)</th><th>{units[metric].label} ({units[metric].unit})</th></tr></thead>
        <tbody>{values.slice(-6).map((row,index)=><tr key={index}><td>{row.elapsed_s}</td><td>{row.actual[metric]}</td></tr>)}</tbody>
      </table>
    </>}
  </details>;
}
