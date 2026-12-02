import type {MachineEducation} from '../rd-wave7-machines/useMachineEducation';

export default function EquipmentLearningCards({cards}: {cards:readonly MachineEducation[]}) {
  if(cards.length===0)return null;
  return <details className="w6-activity-card" aria-label="Kartu alat dari ruang praktik">
    <summary>Kartu alat terkait</summary>
    {cards.map(card=><details key={card.title}>
      <summary>{card.title}</summary>
      <dl className="w6-reading-list">
        {Object.entries(card.componentPurpose).map(([name,purpose])=><div key={name}><dt>{name}</dt><dd>{purpose}</dd></div>)}
      </dl>
      {card.cutawayFocus?.length ? <ul>{card.cutawayFocus.map(item=><li key={item}>{item}</li>)}</ul> : null}
      <p>{card.vira}</p>
      <ul>{card.hmi.map(item=><li key={item.readout}>{item.readout} · {item.unitPolicy}</li>)}</ul>
      {card.practice.length>0&&<ol>{card.practice.map(item=><li key={item}>{item}</li>)}</ol>}
      {card.references?.length ? <p>
        {card.references.map(ref=><a key={ref.url} href={ref.url} target="_blank" rel="noreferrer">{ref.title}<br/></a>)}
      </p> : null}
    </details>)}
  </details>;
}
