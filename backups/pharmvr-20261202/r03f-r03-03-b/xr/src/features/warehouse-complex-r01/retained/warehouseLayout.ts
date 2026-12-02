export const warehouseSceneSlug = 'warehouse';

// The current warehouse slug represents finished goods staging after Secondary Packing.
// Future modules can split raw_material_warehouse, packaging_material_warehouse,
// and finished_goods_warehouse without changing this route.

export const warehouseRoomBounds = {
  minX: -14,
  maxX: 14,
  minY: 0,
  maxY: 6.2,
  minZ: -10,
  maxZ: 10,
};

export const warehousePlayableBounds = {
  minX: -13.2,
  maxX: 13.2,
  minZ: -9.2,
  maxZ: 9.2,
};

export const warehouseSpawnPosition: [number, number, number] = [-9.2, 1.72, 7.2];

export const warehouseTeleportPoints = [
  { id: 'entry', label: 'ENTRY', position: [-9.2, 0.04, 7.2] as [number, number, number] },
  { id: 'receiving', label: 'RECEIVING', position: [-8.4, 0.04, 1.6] as [number, number, number] },
  { id: 'quarantine', label: 'QUARANTINE', position: [-4.8, 0.04, -4.8] as [number, number, number] },
  { id: 'released', label: 'RELEASED', position: [2.8, 0.04, -4.8] as [number, number, number] },
  { id: 'dispatch', label: 'FG DISPATCH', position: [8.8, 0.04, 4.9] as [number, number, number] },
  { id: 'qa', label: 'QA/BMR', position: [5.6, 0.04, 7.1] as [number, number, number] },
];

export const warehouseHotspotDefinitions = [
  {
    id: 'warehouse-receiving-dock',
    position: [-10.8, 1.45, 2.6] as [number, number, number],
    title: 'Finished Goods Staging',
    shortDescription: 'Receive PACK-001 finished cartons from Secondary Packing.',
    description: 'Verify finished goods transfer label, batch PACK-001 identity, seal integrity, pallet condition, and quantity before QA status assignment.',
    cpobRelevance: 'Finished goods must enter storage through controlled transfer with documented batch traceability.',
    riskIfIgnored: 'Unverified finished goods can create mix-up, missing reconciliation, or incorrect release status.',
    category: 'material' as const,
  },
  {
    id: 'warehouse-quarantine-zone',
    position: [-6.8, 1.55, -5.7] as [number, number, number],
    title: 'Hold for QA Zone',
    shortDescription: 'Hold finished goods before QA release.',
    description: 'Products remain physically segregated while QA review, BMR/BPR checks, and release decision are pending.',
    cpobRelevance: 'Quarantine prevents dispatch of products before formal release.',
    riskIfIgnored: 'Premature distribution of unreleased product can become a critical GMP deviation.',
    category: 'quality' as const,
  },
  {
    id: 'warehouse-released-zone',
    position: [2.1, 1.55, -5.7] as [number, number, number],
    title: 'QA Released Staged Goods',
    shortDescription: 'QA released goods ready for dispatch planning.',
    description: 'Released finished goods are stored in a dedicated zone with QA release label, batch identity, and stock card cross-check.',
    cpobRelevance: 'Released and quarantined goods must remain separated and traceable.',
    riskIfIgnored: 'Status mix-up can send the wrong batch to dispatch.',
    category: 'quality' as const,
  },
  {
    id: 'warehouse-hold-reject-zone',
    position: [10.2, 1.4, -5.4] as [number, number, number],
    title: 'Hold / Rejected Area',
    shortDescription: 'Restricted storage for hold or rejected goods.',
    description: 'Rejected or hold finished goods are physically separated with restricted access, red/yellow status labels, and do-not-dispatch control.',
    cpobRelevance: 'GMP requires segregation of rejected and held products to prevent accidental distribution.',
    riskIfIgnored: 'Rejected goods may be mixed with saleable stock.',
    category: 'quality' as const,
  },
  {
    id: 'warehouse-temp-rh-monitor',
    position: [-12.9, 2.2, -1.1] as [number, number, number],
    title: 'Temperature / RH Monitor and Log',
    shortDescription: 'Storage condition monitoring record.',
    description: 'Monitor temperature and relative humidity against approved finished goods staging limits, then verify the Temp/RH log sheet is signed and in range.',
    cpobRelevance: 'Storage conditions must remain within registered product requirements.',
    riskIfIgnored: 'Excursions may affect product quality and shelf-life.',
    category: 'environment' as const,
  },
  {
    id: 'warehouse-fefo-fifo-board',
    position: [12.7, 2.0, 0.3] as [number, number, number],
    title: 'FEFO / FIFO Control',
    shortDescription: 'Dispatch by expiry and receipt order.',
    description: 'Use FEFO/FIFO board to prioritize PACK-001 by expiry, receipt date, dispatch priority, and staging location.',
    cpobRelevance: 'Good distribution practice requires controlled stock rotation.',
    riskIfIgnored: 'Older or shorter-expiry stock may be left behind and become obsolete.',
    category: 'documentation' as const,
  },
  {
    id: 'warehouse-stock-card',
    position: [5.4, 1.5, 7.6] as [number, number, number],
    title: 'Stock Card / Inventory Log',
    shortDescription: 'Batch traceability and stock movement record.',
    description: 'Record PACK-001 quantity received, date received, location code, QA status, dispatch quantity, balance, and checked signature.',
    cpobRelevance: 'Inventory records support traceability and reconciliation.',
    riskIfIgnored: 'Stock discrepancy can delay recall, investigation, or dispatch decision.',
    category: 'documentation' as const,
  },
  {
    id: 'warehouse-dispatch-staging',
    position: [10.4, 1.45, 5.5] as [number, number, number],
    title: 'Dispatch Readiness Station',
    shortDescription: 'Prepare released goods for transfer.',
    description: 'Dispatch staging verifies QA released status, stock card, FEFO sequence, dispatch note, transfer label, and readiness to move to finished goods warehouse.',
    cpobRelevance: 'Only released, correctly labeled, and traceable finished goods may be dispatched.',
    riskIfIgnored: 'Incorrect batch dispatch may cause market complaint or recall.',
    category: 'process' as const,
  },
  {
    id: 'warehouse-cleaning-line-clearance',
    position: [-1.2, 1.65, 8.8] as [number, number, number],
    title: 'Cleaning and Line Clearance',
    shortDescription: 'Staging readiness before transfer.',
    description: 'Confirm clean floor, clear aisles, pest-control readiness, and no leftover mixed stock before receiving finished cartons into staging.',
    cpobRelevance: 'Staging sanitation and clearance prevent contamination and mix-up.',
    riskIfIgnored: 'Poor housekeeping increases contamination, damage, and product mix-up risk.',
    category: 'safety' as const,
  },
  {
    id: 'warehouse-bmr-release-desk',
    position: [8.0, 1.45, 7.7] as [number, number, number],
    title: 'QA Release and Documentation Station',
    shortDescription: 'Release decision, logs, and transfer documents.',
    description: 'Check BMR/BPR, finished goods transfer note, warehouse logbook, stock card, QA release stamp, status label change from hold to released, and dispatch authorization.',
    cpobRelevance: 'Finished goods release depends on complete QA documentation and traceability.',
    riskIfIgnored: 'Incomplete documentation can block release or permit unauthorized dispatch.',
    category: 'documentation' as const,
  },
];

export const warehouseChecklistItems = [
  { id: 'line-clearance', label: 'Staging area line clearance verified' },
  { id: 'batch-identity', label: 'PACK-001 finished goods received from Secondary Packing' },
  { id: 'status-label', label: 'QA release decision and status label checked' },
  { id: 'stock-card', label: 'Stock card and warehouse logbook completed' },
  { id: 'fefo', label: 'FEFO/FIFO dispatch priority checked' },
  { id: 'reject-hold', label: 'Rejected / hold segregation checked' },
  { id: 'storage-condition', label: 'Temperature/RH log checked and in range' },
  { id: 'dispatch', label: 'Dispatch note and readiness verified' },
];

export const warehouseLearningFlow = [
  'Vira briefing',
  'Inspect finished goods staging room status',
  'Receive finished goods from Secondary Packing',
  'Verify batch identity and transfer document',
  'Assign QA hold / released / reject status',
  'Check temperature and RH monitoring',
  'Review FEFO/FIFO stock card',
  'Prepare dispatch staging',
  'Complete BMR / stock documentation',
  'Mini-review and reflection',
  'Scene completed',
];
