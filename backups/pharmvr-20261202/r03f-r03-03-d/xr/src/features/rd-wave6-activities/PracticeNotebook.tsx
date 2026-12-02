import type {ActivityId} from './catalog';
import {comparisonReadings,comparisonSamples,compatibilityStudies,formulaComparisons,practiceLearning} from './practiceLearning';
import type {PracticeRun} from './practiceRun';

const number=new Intl.NumberFormat('id-ID',{maximumFractionDigits:3});

export function PracticeNotebook({id,run,open,toggle,study,setStudy,disabled}:{
  id:ActivityId; run?:PracticeRun; open:boolean; toggle:()=>void; study:number;
  setStudy:(index:number)=>void; disabled:boolean;
}) {
  const lesson=practiceLearning[id];
  if(!lesson)return null;
  const facts=run?.facts??{};
  const recorded=comparisonReadings(id,facts);
  const [a,b]=comparisonSamples(id);
  const comparison=compatibilityStudies[study];
  return <section className="w6-activity-card w9-notebook" aria-label="Lembar proses latihan" data-w9-notebook={id}>
    <button type="button" aria-expanded={open} onClick={toggle} disabled={disabled}>
      {open?'Tutup lembar proses':'Buka lembar proses'}
    </button>
    {open&&<div className="w9-notebook-body">
      <h3>{lesson.title}</h3><p>{lesson.note}</p>
      {id==='S01-FORM'&&<dl className="w6-reading-list">
        <div><dt>Label bahan model</dt><dd>{facts['ID bahan']??'SIM-FILL-A'}</dd></div>
        <div><dt>Lot pada wadah</dt><dd>{facts['Lot wadah']??'SIM-MAT-F17'}</dd></div>
        <div><dt>Dokumen penerimaan model</dt><dd>{facts['Dokumen pembanding']??'SIM-COA-F17'}</dd></div>
        {facts['Massa bersih (g)']!==undefined&&<div><dt>Massa bersih tercatat</dt><dd>{number.format(Number(facts['Massa bersih (g)']))} g</dd></div>}
      </dl>}
      {id==='S01-FORM'&&<details>
        <summary>Bandingkan formula granul, tablet, dan kapsul</summary>
        <dl className="w6-reading-list">{formulaComparisons.map(form=><div key={form.title}>
          <dt>{form.title} · {form.setting}</dt><dd>{form.check}</dd>
        </div>)}</dl>
      </details>}
      {id==='S02-COMPAT'&&<>
        <label className="w9-study">Jenis studi pembanding
          <select value={study} onChange={event=>setStudy(Number(event.target.value))} disabled={disabled}>
            {compatibilityStudies.map((option,index)=><option key={option.title} value={index}>{option.title}</option>)}
          </select>
        </label>
        <p><strong>{comparison.setting}</strong> {comparison.check}</p>
        <p className="w6-practice-note">Ketiga konteks menggunakan dataset sintetis dari kasus yang sama.</p>
      </>}
      {id==='S05-S06-WET-COMPARISON'&&<ol className="w9-route" aria-label="Alur granulasi basah">
        {['HSG','Ayakan basah','FBD','Mill dan ayakan kering','Alikuot ke meja uji'].map(step=><li key={step}>{step}</li>)}
      </ol>}
      {id==='S05-DRY-DIRECT'&&<ul className="w9-route" aria-label="Perbandingan rute">
        <li>Granulasi kering → pemadat rol → pita → mill dan ayakan</li>
        <li>Kempa langsung → persiapan umpan → tablet press</li>
      </ul>}
      {run&&(id==='S05-S06-WET-COMPARISON'||id==='S05-DRY-DIRECT')&&<p>Lot latihan {run.lotId}</p>}
      {recorded.length>0&&<table className="w6-comparison" aria-label="Pembacaan pasangan">
        <thead><tr><th scope="col">Pembacaan</th><th scope="col">{a}</th><th scope="col">{b}</th></tr></thead>
        <tbody>{recorded.map(row=><tr key={row.label}><th scope="row">{row.label}</th>
          <td>{number.format(row.a)} {row.unit}</td><td>{number.format(row.b)} {row.unit}</td></tr>)}</tbody>
      </table>}
      {id==='S06-FOUR-METHODS'&&<p>Laju alir = massa/waktu. Fraksi tertahan = massa tertahan/massa awal. Densitas = massa/volume.
        Rasio Hausner = densitas ketuk/densitas curah. Indeks Carr = 100 × (densitas ketuk − densitas curah)/densitas ketuk.
        Susut massa = 100 × (massa awal − massa akhir)/massa awal. Pembacaan memakai metode sintetis.</p>}
    </div>}
  </section>;
}
