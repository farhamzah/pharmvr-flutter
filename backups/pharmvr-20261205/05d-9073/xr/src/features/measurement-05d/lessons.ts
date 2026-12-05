import {METHODS, type Form} from '../analytical-c/methods';
import {powderPhysicalLessons} from './powderPhysicalLessons';
import {createPowderPhysical} from './powderPhysical';
import {analyticalLessons} from './analyticalLessons';
import {createAnalytical} from './analytical';
import {workflowLessons} from './workflowLessons';
import {createWorkflow} from './workflow';
import type {Lesson, MeasurementId, Motion} from './types';

export const measurementLessons:Record<MeasurementId,Lesson> = {
  ...powderPhysicalLessons, ...analyticalLessons, ...workflowLessons,
};

export function isMeasurementId(key:string):key is MeasurementId {
  return key==='intake'||key==='lims'||Object.prototype.hasOwnProperty.call(METHODS,key);
}

export function measurementMotion(id:MeasurementId,form?:Form):Motion {
  switch(id){
    case 'intake':case 'lims':return createWorkflow(id);
    case 'dissolution':case 'disintegration':case 'hplc':case 'uv':return createAnalytical(id,form);
    default:return createPowderPhysical(id,form);
  }
}
