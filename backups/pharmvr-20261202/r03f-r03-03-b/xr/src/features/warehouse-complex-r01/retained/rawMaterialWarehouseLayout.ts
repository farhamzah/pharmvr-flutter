export const rawMaterialWarehouseSceneSlug = 'raw_material_warehouse';

export const rawMaterialWarehouseRoomBounds = {
  minX: -25,
  maxX: 25,
  minY: 0,
  maxY: 8.2,
  minZ: -17.5,
  maxZ: 17.5,
};

export const rawMaterialWarehousePlayableBounds = {
  minX: -23.8,
  maxX: 23.8,
  minZ: -16.2,
  maxZ: 16.2,
};

export const rawMaterialWarehouseSpawnPosition: [number, number, number] = [-18.5, 1.72, 12.5];

export const rawMaterialWarehouseTeleportPoints = [
  { id: 'entry', label: 'ENTRY', position: [-18.5, 0.04, 12.5] as [number, number, number] },
  { id: 'receiving', label: 'RECEIVING', position: [-16.0, 0.04, -11.0] as [number, number, number] },
  { id: 'quarantine', label: 'QUARANTINE', position: [-15.0, 0.04, -3.8] as [number, number, number] },
  { id: 'sampling', label: 'QC SAMPLE', position: [-12.0, 0.04, 5.6] as [number, number, number] },
  { id: 'released', label: 'RELEASED RACKS', position: [4.5, 0.04, 0.0] as [number, number, number] },
  { id: 'fefo', label: 'FEFO / STOCK', position: [15.0, 0.04, -8.4] as [number, number, number] },
  { id: 'reject-hold', label: 'REJECT / HOLD', position: [-18.4, 0.04, 8.0] as [number, number, number] },
  { id: 'dispatch', label: 'DISPENSING', position: [18.0, 0.04, 11.5] as [number, number, number] },
];

export const rawMaterialWarehouseHotspotDefinitions = [
  {
    id: 'rm_receiving_area',
    position: [-16.35, 1.62, -9.95] as [number, number, number],
    title: 'Raw Material Receiving',
    shortDescription: 'Incoming drums and bags are checked against supplier documents.',
    description: 'Verify supplier document, receiving record, material code RM-001, batch RM-2406-A, container integrity, receiving label, and RECEIVED status before moving to quarantine.',
    cpobRelevance: 'Incoming raw materials require controlled receipt and documented identity before any warehouse movement.',
    riskIfIgnored: 'Wrong or damaged raw materials may enter the GMP flow and create mix-up or quality risk.',
    category: 'material' as const,
  },
  {
    id: 'rm_quarantine_zone',
    position: [-15.1, 1.62, -2.85] as [number, number, number],
    title: 'Quarantine Zone',
    shortDescription: 'Raw materials wait here until QC sampling and release are complete.',
    description: 'Yellow quarantine cards with material code, batch, date, and initials control movement. Quarantine material is not for use before QC release and cannot move to weighing/dispensing.',
    cpobRelevance: 'Quarantine prevents use of raw material before identity, sampling, testing, and QA/QC release.',
    riskIfIgnored: 'Using quarantined material can cause batch rejection or critical GMP deviation.',
    category: 'quality' as const,
  },
  {
    id: 'rm_qc_sampling_area',
    position: [-11.05, 1.62, 5.82] as [number, number, number],
    title: 'QC Sampling Area',
    shortDescription: 'Sampling booth/table for controlled sample withdrawal.',
    description: 'QC sampling must show quarantine status before sampling, sample container, sample thief/scoop, sample label, sampling log sheet, and SAMPLE TAKEN / QC TESTING status after sampling.',
    cpobRelevance: 'Sampling supports material identity testing and prevents uncontrolled material exposure.',
    riskIfIgnored: 'Uncontrolled sampling can contaminate material or break traceability.',
    category: 'ipc' as const,
  },
  {
    id: 'rm_released_zone',
    position: [5.35, 2.25, -1.18] as [number, number, number],
    title: 'Released Raw Material',
    shortDescription: 'Green status material ready for weighing/dispensing.',
    description: 'Released materials require QC Result: Pass, QA/QC release record, RELEASED status label, material identity, rack location REL-01-L01P1, and FEFO priority before dispensing transfer.',
    cpobRelevance: 'Only released raw materials may enter weighing or dispensing for production.',
    riskIfIgnored: 'Incorrect status handling can send unapproved material to production.',
    category: 'quality' as const,
  },
  {
    id: 'rm_reject_hold_zone',
    position: [-17.4, 1.55, 8.95] as [number, number, number],
    title: 'Rejected / Hold Zone',
    shortDescription: 'Restricted DO NOT USE area for rejected or held raw material.',
    description: 'Rejected and hold materials must show HOLD/REJECTED status label, QA hold note, hold reason such as QC FAILED or DAMAGED PACK, DO NOT USE tag, and restricted movement control.',
    cpobRelevance: 'GMP requires clear segregation of rejected and held materials to prevent accidental use.',
    riskIfIgnored: 'Rejected material may be dispensed into a production batch.',
    category: 'quality' as const,
  },
  {
    id: 'rm_fefo_board',
    position: [20.85, 2.05, -0.35] as [number, number, number],
    title: 'FEFO Board',
    shortDescription: 'Expiry priority for material issue.',
    description: 'FEFO priority board compares RM-001, RM-002, and RM-003 expiry dates so RM-001 EXP 2027-05 is issued first for transfer.',
    cpobRelevance: 'FEFO reduces expired or obsolete raw material risk.',
    riskIfIgnored: 'Older stock may expire while newer stock is used first.',
    category: 'documentation' as const,
  },
  {
    id: 'rm_stock_card',
    position: [15.7, 1.72, 11.15] as [number, number, number],
    title: 'Stock Card / Traceability',
    shortDescription: 'Material movement record for RM-001.',
    description: 'Stock card and documentation station record material code RM-001, batch RM-2406-A, quantity, location REL-01-L01P1, released status, issue date, and QA/QC checked signature.',
    cpobRelevance: 'Stock cards support full raw material traceability and reconciliation.',
    riskIfIgnored: 'Inventory mismatch can block investigation, recall, or dispensing decision.',
    category: 'documentation' as const,
  },
  {
    id: 'rm_temp_rh_monitor',
    position: [-22.35, 2.05, -1.15] as [number, number, number],
    title: 'Temperature / RH Monitor',
    shortDescription: 'Warehouse condition log is checked and signed.',
    description: 'Temperature and RH must remain within approved storage limits and be recorded in the warehouse condition log.',
    cpobRelevance: 'Environmental monitoring protects raw material quality and shelf life.',
    riskIfIgnored: 'Excursions may compromise material quality before production.',
    category: 'environment' as const,
  },
  {
    id: 'rm_transfer_to_weighing',
    position: [17.25, 1.58, 10.35] as [number, number, number],
    title: 'Transfer to Weighing / Dispensing',
    shortDescription: 'Released material is staged for controlled issue to dispensing.',
    description: 'Transfer note requires released status verified, FEFO priority checked, stock card updated, Temp/RH OK, and completed transfer note before weighing/dispensing.',
    cpobRelevance: 'Controlled transfer prevents mix-up between warehouse and dispensing operations.',
    riskIfIgnored: 'Wrong material or unreleased material may be weighed for production.',
    category: 'process' as const,
  },
];

export const rawMaterialWarehouseChecklistItems = [
  { id: 'receiving', label: 'Receiving document checked and status label applied' },
  { id: 'quarantine', label: 'Quarantine label verified - not for use' },
  { id: 'qc-sampling', label: 'QC sampling record and SAMPLE TAKEN status checked' },
  { id: 'released', label: 'QA/QC release label verified before use' },
  { id: 'reject-hold', label: 'Reject/hold document, reason, and segregation checked' },
  { id: 'fefo', label: 'FEFO priority checked' },
  { id: 'stock-card', label: 'Stock card updated with batch, quantity, location, status' },
  { id: 'temp-rh', label: 'Temperature/RH log checked' },
  { id: 'transfer', label: 'Transfer note to weighing/dispensing approved' },
];
