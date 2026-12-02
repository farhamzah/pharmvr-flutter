import React from 'react';
import { Box, Text, Plane } from '@react-three/drei';
import { Interactive } from '@react-three/xr';
import { useWarehouseStore } from '../../../stores/useWarehouseStore';

export function MaterialInfoPanel() {
  const selectedMaterial = useWarehouseStore(state => state.selectedMaterial);
  const setSelectedMaterial = useWarehouseStore(state => state.setSelectedMaterial);

  if (!selectedMaterial) return null;

  const handleClose = () => {
    setSelectedMaterial(null);
  };

  const statusColor = 
    selectedMaterial.status === 'Approved' ? '#22c55e' : 
    selectedMaterial.status === 'Quarantine' ? '#eab308' : 
    selectedMaterial.status === 'Rejected' ? '#ef4444' : '#3b82f6';

  return (
    <group position={[0, 1.5, -2.5]}>
      <Interactive onSelect={handleClose}>
        <group onClick={handleClose}>
          {/* Glass Panel Background */}
          <Box args={[1.4, 0.9, 0.02]}>
            <meshStandardMaterial color="#051218" transparent opacity={0.75} roughness={0.1} />
          </Box>
          <Box args={[1.41, 0.91, 0.01]} position={[0, 0, -0.01]}>
            <meshBasicMaterial color="#38bdf8" transparent opacity={0.3} />
          </Box>

          {/* Header */}
          <Plane args={[1.3, 0.1]} position={[0, 0.35, 0.02]}>
            <meshBasicMaterial color="#0ea5e9" transparent opacity={0.2} />
          </Plane>
          <Text position={[-0.6, 0.35, 0.03]} fontSize={0.05} color="#38bdf8" fontWeight="bold" anchorX="left">
            INSPEKSI MATERIAL
          </Text>

          {/* Close Button - More VR Friendly */}
          <Interactive onSelect={handleClose}>
            <group position={[0.6, 0.35, 0.03]} onClick={handleClose}>
              <Box args={[0.1, 0.08, 0.01]}>
                <meshBasicMaterial color="#ef4444" />
              </Box>
              <Text fontSize={0.03} color="white" fontWeight="bold">CLOSE</Text>
            </group>
          </Interactive>

          {/* Content - Compact Layout */}
          <group position={[-0.6, 0.2, 0.03]}>
            <Text fontSize={0.03} color="#94a3b8" anchorX="left">Nama Material:</Text>
            <Text position={[0, -0.06, 0]} fontSize={0.05} color="#f8fafc" fontWeight="bold" anchorX="left">{selectedMaterial.name}</Text>
            
            <Text position={[0, -0.18, 0]} fontSize={0.03} color="#94a3b8" anchorX="left">Nomor Batch:</Text>
            <Text position={[0, -0.24, 0]} fontSize={0.045} color="#f8fafc" anchorX="left">{selectedMaterial.batchNo}</Text>

            <Text position={[0.65, -0.18, 0]} fontSize={0.03} color="#94a3b8" anchorX="left">Kondisi Simpan:</Text>
            <Text position={[0.65, -0.24, 0]} fontSize={0.045} color="#f8fafc" anchorX="left">{selectedMaterial.condition}</Text>

            <Text position={[0, -0.36, 0]} fontSize={0.03} color="#94a3b8" anchorX="left">Tgl Kadaluarsa:</Text>
            <Text position={[0, -0.42, 0]} fontSize={0.045} color="#f8fafc" anchorX="left">{selectedMaterial.expiry}</Text>
            
            <Text position={[0.65, -0.36, 0]} fontSize={0.03} color="#94a3b8" anchorX="left">Kode Lokasi:</Text>
            <Text position={[0.65, -0.42, 0]} fontSize={0.045} color="#f8fafc" anchorX="left">{selectedMaterial.locationCode}</Text>
          </group>

          {/* Status Badge */}
          <group position={[0.4, 0.15, 0.03]}>
            <Box args={[0.35, 0.08, 0.01]}>
              <meshBasicMaterial color={statusColor} />
            </Box>
            <Text position={[0, 0, 0.01]} fontSize={0.035} color="#ffffff" fontWeight="bold">
              {selectedMaterial.status.toUpperCase()}
            </Text>
          </group>
        </group>
      </Interactive>
    </group>
  );
}
