import { MaterialData, MaterialType, MaterialStatus } from '../stores/useWarehouseStore';

const sampleNames = [
  'Paracetamol BP', 'Amoxicillin Trihydrate', 'Ibuprofen USP', 
  'Vitamin C (Ascorbic Acid)', 'Microcrystalline Cellulose', 
  'Magnesium Stearate', 'Lactose Monohydrate', 'PVC Blister Film', 
  'Aluminum Foil Roll', 'Empty Hard Gelatin Capsule'
];

const statuses: MaterialStatus[] = ['Approved', 'Approved', 'Approved', 'Quarantine', 'Under Test'];
const types: MaterialType[] = ['box', 'box', 'drum', 'ibc', 'wrapped', 'sack'];

export function generateDummyMaterials(rackId: string, bayCount: number): MaterialData[] {
  const materials: MaterialData[] = [];
  const levels = 4;
  
  for (let bay = 1; bay <= bayCount; bay++) {
    for (let level = 1; level <= levels; level++) {
      // 2 pallets per level in a 2.8m bay
      for (let pos = 1; pos <= 2; pos++) {
        // Skip some slots randomly to make it look realistic
        if (Math.random() > 0.85) continue;
        
        const locCode = `${rackId}-${bay.toString().padStart(2, '0')}-L${level}P${pos}`;
        const randName = sampleNames[Math.floor(Math.random() * sampleNames.length)];
        const isPackaging = rackId.includes('PKG');
        const randType = isPackaging ? 'wrapped' : types[Math.floor(Math.random() * types.length)];
        
        let status: MaterialStatus = 'Approved';
        if (rackId.includes('REJ')) status = 'Rejected';
        else if (rackId.includes('QUA')) status = 'Quarantine';
        else status = statuses[Math.floor(Math.random() * statuses.length)];

        materials.push({
          id: `MAT-${Math.floor(Math.random() * 100000)}`,
          name: randName,
          batchNo: `B${new Date().getFullYear()}${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`,
          status: status,
          expiry: `202${Math.floor(Math.random() * 5 + 4)}-${Math.floor(Math.random() * 11 + 1).toString().padStart(2, '0')}-01`,
          condition: rackId.includes('COLD') ? '2-8°C' : 'Room Temp < 25°C',
          type: randType,
          locationCode: locCode
        });
      }
    }
  }
  
  return materials;
}
