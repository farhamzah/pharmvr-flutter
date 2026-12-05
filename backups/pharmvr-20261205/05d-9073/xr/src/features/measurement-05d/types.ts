import type {StationId} from '../analytical-c/methods';
export type {Example, Lesson, Motion, Stage} from '../mechanism-05c/types';
export type {RecordedMeasurement as MeasurementRecord} from './measurementRecord';

export type MeasurementId = StationId | 'intake' | 'lims';
