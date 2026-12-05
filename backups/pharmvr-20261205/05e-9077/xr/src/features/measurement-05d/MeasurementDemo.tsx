import {useCallback,useMemo,useState} from 'react';
import {placeBesideSpecimen} from '../rd-universal-entry/placeBesideSpecimen';
import {METHODS,type Form} from '../analytical-c/methods';
import {ProcessPresentation} from '../mechanism-05c/ProcessDemo';
import type {Reading} from '../mechanism-05c/types';
import {measurementLessons,measurementMotion} from './lessons';
import {formName,reasoning,SampleChart,teachingData} from './teachingData';
import type {MeasurementId,MeasurementRecord} from './types';
import './measurement.css';

type Props={station:MeasurementId;spatial:boolean;allowed?:()=>boolean;back:()=>void;room:()=>void;recorded?:MeasurementRecord};

const besideCapsule=placeBesideSpecimen('Measurement05D.Spatial');
function ReadingList({title,rows}:{title:string;rows:readonly Reading[]}){
  return <section><h3>{title}</h3><dl className="process-05c-readings">{rows.map((r,i)=><div key={i}><dt>{r.label}</dt><dd>{r.value}</dd></div>)}</dl></section>;
}

export function MeasurementDemo(props:Props){
  const workflow=props.station==='intake'||props.station==='lims';
  const method=props.station==='intake'||props.station==='lims'?undefined:METHODS[props.station];
  const [formIndex,setFormIndex]=useState(0);
  const form=method?.forms[formIndex]??method?.forms[0];
  const createMotion=useCallback(()=>measurementMotion(props.station,form),[props.station,form]);
  const dataset=useMemo(()=>{
    const station=props.station;
    if(station==='intake'||station==='lims'||props.recorded||!form)return;
    const d=teachingData(station,form);
    const content=<section className="measurement-example" data-measurement-dataset={station} data-form={form}>
      <h3>Contoh data latihan · {formName[form]}</h3><p>{d.source}</p>
      <ReadingList title="Pengamatan dalam dataset" rows={d.inputs}/>
      <p>{reasoning[station]}</p><ReadingList title="Hasil perhitungan" rows={d.outputs}/>
      {d.series&&<SampleChart station={station} points={d.series} fit={d.fit}/>}
    </section>;
    return {rows:d.rows,content};
  },[props.station,props.recorded,form]);
  const choices=method?.forms;
  const chart=props.recorded?.chart;
  const recordChart=chart&&<SampleChart station={chart.method} points={chart.points} fit={chart.fit} recordId={props.recorded?.id}/>;
  const switchForm=choices&&choices.length>1&&form?{
    label:'Sampel '+formName[form]+' · ganti ke '+formName[choices[(formIndex+1)%choices.length] as Form],
    next:()=>setFormIndex(i=>(i+1)%choices.length),
  }:undefined;
  return <ProcessPresentation {...props} lesson={measurementLessons[props.station]} createMotion={createMotion}
    measurement={{workflow,dataset,form:switchForm,recordChart,placePanel:props.station==='capsule'?besideCapsule:undefined}}/>;
}
