import type {SpatialAction} from '../../components/scene-ui/SceneSpatialPanel';
import type {OperationInput} from './activityTypes';

/** Mirrors the same instrument choices and step interval used by the screen HMI. */
export function spatialInstrumentActions(
  input: OperationInput, raw: string, set: (value: string) => void,
): SpatialAction[] {
  if(input.kind==='choice'){
    return input.options.map(option=>({
      id:'value-'+option.id,
      label:(raw===option.id?'✓ ':'')+option.label,
      run:()=>set(option.id),
    }));
  }
  const stepCount=Math.floor((input.max-input.min)/input.step+.000001);
  const parsed=raw.trim()?Number(raw.replace(',','.')):NaN;
  const index=Number.isFinite(parsed)?Math.round((parsed-input.min)/input.step):null;
  const valueAt=(at:number)=>String(Number((input.min+input.step*Math.max(0,Math.min(stepCount,at))).toFixed(8)));
  const actions:SpatialAction[]=[
    {id:'value-minimum',label:'Setel '+valueAt(0),disabled:index===0,run:()=>set(valueAt(0))},
    {id:'value-less',label:'− '+input.step,disabled:index===null||index<=0,run:()=>set(valueAt((index??0)-1))},
    {id:'value-more',label:'+ '+input.step,disabled:index===null||index>=stepCount,run:()=>set(valueAt((index??0)+1))},
  ];
  if(stepCount>=16){
    const fiveSteps=String(Number((input.step*5).toFixed(8)));
    actions.push(
      {id:'value-less-five',label:'− '+fiveSteps,disabled:index===null||index<=0,run:()=>set(valueAt((index??0)-5))},
      {id:'value-more-five',label:'+ '+fiveSteps,disabled:index===null||index>=stepCount,run:()=>set(valueAt((index??0)+5))},
    );
  }
  return actions;
}
