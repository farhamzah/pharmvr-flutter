import type {StationId} from './types';
import type {OperationMaterialState} from './operationMaterials';
import './operationMaterial.css';

export type {OperationMaterialState} from './operationMaterials';

const grain='#ce985b',light='#ecd4a1',liquid='#66a6b1',teal='#396963',shell='#d5e4dd',ink='#315650';
const grains=Array.from({length:18},(_,i)=>({x:12+(i*41%68),y:23+(i*17%19),r:1.7+(i%3)*.45}));
function Powder({sample,grainBed=false}:{sample?:boolean;grainBed?:boolean}){
  return <><path d={sample?'M9 32 Q42 64 84 32':'M6 21 12 46 83 46 89 21'} fill="none" stroke={ink} strokeWidth="2.5"/>
    <g className="operation-powder-motion">{grains.map((g,i)=><circle key={i} cx={g.x} cy={sample?g.y+1:g.y} r={grainBed?g.r*1.35:g.r} fill={i%3?grain:teal}/>)}</g></>;
}
function CapsuleDiagram({form}:{form:OperationMaterialState['form']}){
  const opened=form==='separated'||form==='dosed';
  return <>{[0,1,2].map(i=><g key={i} transform={'translate('+(19+28*i)+' 0)'+(form==='shell'?' rotate('+[-17,24,-12][i]+' 0 26)':'')}>
    <path d="M-6 25 H6 V37 Q6 44 0 44 Q-6 44 -6 37Z" fill={form==='dosed'?light:shell} stroke={ink} strokeWidth="1.8"/>
    {form==='dosed'&&<g fill={grain}><circle cx="-2" cy="36" r="1.8"/><circle cx="2" cy="33" r="1.6"/></g>}
    <g transform={opened?'translate(0 -10)':undefined}><path d="M-7 27 V19 Q-7 12 0 12 Q7 12 7 19 V27Z" fill={teal} stroke={ink} strokeWidth="1.8"/></g>
  </g>)}</>;
}
function ParticleDiagram({form}:{form:OperationMaterialState['form']}){
  if(form==='liquid')return <><path d="M26 7V44H69V7" fill="none" stroke={ink} strokeWidth="3"/><path d="M28 24 Q39 18 49 23 T67 22 V42H28Z" fill={liquid}/></>;
  if(form==='atomized')return <><path d="M21 4H38V10L32 14H26L21 10Z" fill={teal}/>
    <g className="operation-droplet-motion" fill={liquid}>{Array.from({length:10},(_,i)=><circle key={i} cx={29+(i%4-1.3)*(3+Math.floor(i/3)*3)} cy={17+i*2} r={2.1-i*.08}/>)}</g>
    <path d="M61 13H87L83 29L74 40L64 29Z" fill="none" stroke={ink} strokeWidth="2.1"/><path d="M52 25H60" stroke={teal} strokeWidth="2.5"/></>;
  return <><path d="M15 9 20 39 32 46 H62L75 36 80 9 M35 39V16 M57 39V16" fill="none" stroke={ink} strokeWidth="2"/>
    <path d="M46 40V10M41 17L46 10L51 17 M66 18V32L70 28" stroke={liquid} strokeWidth="2.3" fill="none"/>
    <g className="operation-powder-motion">{grains.slice(0,13).map((g,i)=><circle key={i} cx={23+g.x*.61} cy={12+g.y*.54} r="2.5" fill={grain}/>)}</g></>;
}
function TabletDiagram({form}:{form:OperationMaterialState['form']}){
  const coated=form==='coated'||form==='dry-coat',wet=form==='wet';
  return <><path d="M8 20Q18 63 83 37L89 22" fill="none" stroke={ink} strokeWidth="2.4"/>
    <g className="operation-bed-motion">{[0,1,2,3,4,5].map(i=><ellipse key={i} cx={22+(i%3)*22+(i>2?5:0)} cy={29+Math.floor(i/3)*7} rx="8" ry="4.8" fill={coated?'#dcac79':light} stroke={coated||wet?teal:grain} strokeWidth={coated?2.4:1.4}/>)}</g>
    {wet&&<g fill={liquid} className="operation-droplet-motion">{[0,1,2,3,4].map(i=><circle key={i} cx={34+i*6} cy={7+i%3*4} r="2"/>)}</g>}</>;
}
function Visual({material,machine}:{material:OperationMaterialState;machine:StationId}){
  const {form}=material;
  switch(form){
    case 'empty':return <path d="M12 16 17 41 H78L84 16" fill="none" stroke={ink} strokeWidth="2.5"/>;
    case 'powder':case 'sample':return <Powder sample={form==='sample'}/>;
    case 'granules':case 'particles':return <Powder sample={form==='particles'} grainBed/>;
    case 'index':return <>{Array.from({length:8},(_,i)=>{const a=i*Math.PI/4-Math.PI/2;
      const x=47+28*Math.cos(a),y=26+17*Math.sin(a);
      return <circle key={i} cx={x} cy={y} r="4.5" stroke={ink} strokeWidth="1.5" fill={i<(material.index??0)?teal:shell}/>;
    })}<text x="47" y="29" textAnchor="middle" fontSize="9" fill={ink}>{material.index??0}/8</text></>;
    case 'shell':case 'separated':case 'oriented':case 'dosed':case 'capsule':return <CapsuleDiagram form={form}/>;
    case 'liquid':case 'atomized':case 'circulation':return <ParticleDiagram form={form}/>;
    case 'coated':if(machine==='wurster')return <Powder sample grainBed/>;return <TabletDiagram form={form}/>;
    case 'core':case 'dry-coat':case 'wet':return <TabletDiagram form={form}/>;
  }
}
export function OperationMaterial({machine,material}:{machine:StationId;material:OperationMaterialState}){
  return <figure className="operation-material-05c" data-operation-material={machine} data-phase={material.phase} data-form={material.form}
    data-moving={material.moving} data-record-id={material.recorded?.id} data-index={material.index} data-previous={material.previous||undefined}>
    <svg viewBox="0 0 96 52" aria-hidden="true"><Visual machine={machine} material={material}/></svg>
    <figcaption><strong>Bahan pada tahap ini</strong><span>{material.description}</span></figcaption>
  </figure>;
}
