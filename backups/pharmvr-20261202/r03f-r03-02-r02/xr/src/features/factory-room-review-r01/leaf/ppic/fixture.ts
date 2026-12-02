import type {Mode, Snapshot} from './domain.js';
import {initialPlan} from './schedule.js';

/** Authored test values, never production data or values transcribed from the concept image. */
export function syntheticFixture(mode: Mode = 'TRAINING', session = 'SIM-PPIC-E-001', user = 'SIM-PPIC-OFFICER'): Snapshot {
  return {
    source: 'LOCAL_SYNTHETIC_PREVIEW', contract: 'PHVR_PPIC_R02_PROPOSED_V1',
    context: {user_id: user, class_id: 'SIM-CLASS-001', session_id: session, scenario_id: 'SIM-TAB-001', mode, role: 'PPIC_OFFICER', authority_epoch: 'preview-1'},
    capabilities: ['CREATE_PR', 'EDIT_PR', 'SUBMIT_PR', 'VIEW_PR', 'RECORD_LEARNING'],
    order: {batch_id: 'SIM-TAB-001', scenario_date: '2026-11-15', quantity_tablets: 100000, plan_version: 1, batch_quality_status: 'QUARANTINE'},
    materials: [
      {material_code:'RM-BINDER', material_name:'Pengikat sintetis', material_type:'RM', uom:'kg', required_qty:12.5, safety_stock:.5, min_order_qty:5, purchase_multiple:5, lead_time_days:7, need_by_date:'2026-11-22', operation:'WEIGHING'},
      {material_code:'RM-FILLER', material_name:'Pengisi sintetis', material_type:'RM', uom:'kg', required_qty:30, safety_stock:0, min_order_qty:5, purchase_multiple:5, lead_time_days:5, need_by_date:'2026-11-22', operation:'WEIGHING'},
      {material_code:'PM-CARTON', material_name:'Karton latihan', material_type:'PM', uom:'pcs', required_qty:1000, safety_stock:20, min_order_qty:100, purchase_multiple:100, lead_time_days:9, need_by_date:'2026-11-24', operation:'SECONDARY_PACKAGING'},
      {material_code:'PM-LEAFLET', material_name:'Leaflet latihan', material_type:'PM', uom:'pcs', required_qty:1000, safety_stock:0, min_order_qty:100, purchase_multiple:100, lead_time_days:9, need_by_date:'2026-11-24', operation:'SECONDARY_PACKAGING'},
      {material_code:'PM-FOIL', material_name:'Foil latihan', material_type:'PM', uom:'kg', required_qty:7, safety_stock:0, min_order_qty:1, purchase_multiple:1, lead_time_days:4, need_by_date:'2026-11-23', operation:'PRIMARY_PACKAGING'},
    ],
    lots: [
      {lot_id:'BINDER-R', material_code:'RM-BINDER', quantity:6, allocated:2, uom:'kg', quality_status:'RELEASED', expiry_date:'2027-01-31', warehouse_received:true},
      {lot_id:'EXCIPIENT-LOT-Q', material_code:'RM-BINDER', quantity:10, allocated:0, uom:'kg', quality_status:'QUARANTINE', expiry_date:'2027-01-31', warehouse_received:true},
      {lot_id:'BINDER-EXP', material_code:'RM-BINDER', quantity:3, allocated:0, uom:'kg', quality_status:'RELEASED', expiry_date:'2026-11-20', warehouse_received:true},
      {lot_id:'BINDER-REJECT', material_code:'RM-BINDER', quantity:1, allocated:0, uom:'kg', quality_status:'REJECTED', expiry_date:'2027-01-31', warehouse_received:true},
      {lot_id:'FILLER-R', material_code:'RM-FILLER', quantity:40, allocated:5, uom:'kg', quality_status:'RELEASED', expiry_date:'2027-01-31', warehouse_received:true},
      {lot_id:'CARTON-LOT-S', material_code:'PM-CARTON', quantity:600, allocated:100, uom:'pcs', quality_status:'RELEASED', expiry_date:'2027-01-31', warehouse_received:true},
      {lot_id:'CARTON-INBOUND', material_code:'PM-CARTON', quantity:400, allocated:0, uom:'pcs', quality_status:'RELEASED', expiry_date:'2027-01-31', warehouse_received:false},
      {lot_id:'LEAFLET-ALLOC', material_code:'PM-LEAFLET', quantity:1000, allocated:1000, uom:'pcs', quality_status:'RELEASED', expiry_date:'2027-01-31', warehouse_received:true},
      {lot_id:'FOIL-R', material_code:'PM-FOIL', quantity:8, allocated:0, uom:'kg', quality_status:'RELEASED', expiry_date:'2027-01-31', warehouse_received:true},
    ],
    requisitions: [{
      pr_id:'SIM-PR-EXISTING-PM', pr_number:'SIM-PR-PM-0001', scenario_id:'SIM-TAB-001', batch_id:'SIM-TAB-001', requester_id:user,
      class_id:'SIM-CLASS-001', session_id:session, version:3, mode, approval_state:'APPROVED', procurement_state:'PO_LINKED',
      need_by_date:'2026-11-24', priority:'NORMAL', reason:'Leaflet belum tersedia untuk order latihan; kebutuhan telah diajukan.',
      created_at:'2026-11-15T01:00:00Z', updated_at:'2026-11-15T01:20:00Z',
      lines:[{material_code:'PM-LEAFLET', material_type:'PM', uom:'pcs', requested_qty:1000, required_qty:1000, usable_released_unallocated_qty:0, shortage_qty:1000}],
      po:{reference:'SIM-PO-001', eta:'2026-11-26', created_by_role:'PURCHASING'},
      receipt:{status:'NOT_RECEIVED', received_qty:0, usable_received_qty:0, lot_id:null}, qc_state:'NOT_STARTED', quality_status:'NOT_RECEIVED',
      approval_trail:[
        {event:'SUBMITTED',actor_role:'PPIC_OFFICER',actor_id:user,at:'2026-11-15T01:00:00Z',comment:'Pengajuan PR sintetis'},
        {event:'APPROVED',actor_role:'PR_APPROVER',actor_id:'SIM-APPROVER-01',at:'2026-11-15T01:10:00Z',comment:'Disetujui oleh peran berbeda pada fixture'},
        {event:'PO_LINKED',actor_role:'PURCHASING',actor_id:'SIM-PURCHASING-01',at:'2026-11-15T01:20:00Z',comment:'PO dan ETA disediakan Purchasing pada fixture'},
      ],
    }],
    engineering: {resource:'FBD-01', status:'MAINTENANCE', start:'2026-11-22T10:00:00Z', end:'2026-11-22T14:00:00Z'},
    events: [], reflection: '', plan:initialPlan(),
  };
}
