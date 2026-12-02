import type {Ledger} from './ledger';
import {METHODS,type StationId} from './methods';

/** Read-only projection for scientific review. The source ledger retains its exact historic observations. */
export const evidenceMapVersion='R03-D-C-MEASUREMENT/1';
const mapping={
 S06:['S06-R04','S06-R05'],
 S09:['S09-R03','S09-R04'],
 S12:['S12-R02','S12-R05'],
} as const;
export function candidateEvidence(ledger:Ledger){
 return ledger.tests.flatMap(test=>{
  const sample=ledger.samples.find(s=>s.id===test.sampleId);
  if(!sample||sample.source.provenance==='stability-local'||!test.raw||!test.result||test.status==='digunakan')return [];
  const station:StationId=test.station,module=METHODS[station].module;
  return [{
   mappingVersion:evidenceMapVersion,testId:test.id,sourceId:test.sourceId,sampleId:sample.id,originLot:sample.source.originLot,parent:sample.source.parent,
   form:sample.source.form,station,module,mode:test.mode??null,methodVersion:test.methodVersion,datasetId:test.datasetId??null,observationOrigin:test.observationOrigin??null,
   raw:{...test.raw},rawUnits:Object.fromEntries(METHODS[station].fields.map(f=>[f.key,f.unit||null])),values:test.result.values.map(v=>({...v})),series:test.result.series?.map(p=>({...p})),interpretation:test.interpretation??null,
   rubricCandidates:module==='S12'&&station!=='dissolution'?[]:[...mapping[module]],authority:'local-training' as const,expertValidation:'pending' as const,
   serverEvidence:'unlinked' as const,official:false as const,
  }];
 });
}
