import {useCallback,useMemo,useState} from 'react';
import {InstancedMesh,Matrix4,Mesh,Vector3} from 'three';
import type {SpatialPlacement} from '../../components/scene-ui/SceneSpatialPanel';
import {METHODS,type Form} from '../analytical-c/methods';
import {ProcessPresentation} from '../mechanism-05c/ProcessDemo';
import type {Reading} from '../mechanism-05c/types';
import {measurementLessons,measurementMotion} from './lessons';
import {formName,reasoning,SampleChart,teachingData} from './teachingData';
import type {MeasurementId,MeasurementRecord} from './types';
import './measurement.css';

type Props={station:MeasurementId;spatial:boolean;allowed?:()=>boolean;back:()=>void;room:()=>void;recorded?:MeasurementRecord};

// Reserve a horizontal field of view for the capsule, both pans and their base.
// The specimen is re-framed at each measurement step, independently of the operator's head.
const besideCapsule:SpatialPlacement=(panel,eye,scene,fit,initial)=>{
  const specimen=scene.getObjectByName('Measurement05D.Spatial');
  if(!specimen){if(initial)fit();return;}
  specimen.updateWorldMatrix(true,true);
  const forward=specimen.getWorldPosition(new Vector3()).sub(eye);forward.y=0;
  if(forward.lengthSq()<.0001){if(initial)fit();return;}
  forward.normalize();
  const right=forward.clone().cross(new Vector3(0,1,0)),point=new Vector3(),matrix=new Matrix4(),instance=new Matrix4();
  const origin=panel.getWorldPosition(new Vector3()),side=origin.clone().sub(eye).dot(right)<0?-1:1;
  const azimuth=(p:Vector3)=>Math.atan2(side*p.dot(right),p.dot(forward));
  let edge=0;
  specimen.traverseVisible(mesh=>{
    if(!(mesh instanceof Mesh))return;
    if(!mesh.geometry.boundingBox)mesh.geometry.computeBoundingBox();
    const b=mesh.geometry.boundingBox;
    if(!b||b.isEmpty())return;
    const count=mesh instanceof InstancedMesh?mesh.count:1;
    for(let n=0;n<count;n++){
      if(mesh instanceof InstancedMesh){
        mesh.getMatrixAt(n,instance);
        if(Math.abs(instance.determinant())<1e-12)continue;
        matrix.multiplyMatrices(mesh.matrixWorld,instance);
      }else matrix.copy(mesh.matrixWorld);
      for(const x of [b.min.x,b.max.x])for(const y of [b.min.y,b.max.y])for(const z of [b.min.z,b.max.z]){
        point.set(x,y,z).applyMatrix4(matrix).sub(eye);
        if(point.dot(forward)>.05)edge=Math.max(edge,azimuth(point));
      }
    }
  });
  let innerEdge=Math.PI;
  for(const x of [-.98,.98])for(const y of [-1.06,.96]){
    panel.localToWorld(point.set(x,y,0)).sub(eye);
    innerEdge=Math.min(innerEdge,azimuth(point));
  }
  if(!initial&&innerEdge>edge+.13)return;
  const distance=1.95,angle=edge+Math.atan2(.98*.66,distance)+.19;
  const at=eye.clone().addScaledVector(forward,distance*Math.cos(angle)).addScaledVector(right,side*distance*Math.sin(angle));
  at.y=eye.y-.08;
  panel.position.copy(panel.parent?panel.parent.worldToLocal(at):at);
  panel.lookAt(eye);panel.scale.setScalar(.66);panel.updateWorldMatrix(true,true);
  fit();
};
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
