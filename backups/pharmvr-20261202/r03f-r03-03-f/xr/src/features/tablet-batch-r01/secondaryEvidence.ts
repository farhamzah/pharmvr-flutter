import { RECIPE, countsFor, type State } from '../secondary-factory-r01/secondary/model';

export function secondaryEvidence(state: State) {
  if (!state.handover) throw new Error('Selesaikan rekonsiliasi dan serah terima Secondary Packing.');
  return {
    schema: 'PHVR-TABLET-HANDOVER-1', source_run_id: state.runId, scenario: state.scenario,
    training_reference: RECIPE.batch, source_revision: state.revision, packaging_cases: state.cases,
    counts: countsFor(state),
    units: state.units.map(({id,destination,leaflet})=>({id,destination,leaflet})),
    actions: state.events.filter(event=>event.accepted).map(event=>({
      sequence: event.sequence, kind: event.action==='ipc' ? 'ipc_'+event.payload.kind : event.action,
    })),
  };
}
