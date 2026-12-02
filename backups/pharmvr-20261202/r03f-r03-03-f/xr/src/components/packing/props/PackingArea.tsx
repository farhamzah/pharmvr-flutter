import React from 'react';
import { Text, Box, Cylinder, Plane, RoundedBox, Billboard } from '@react-three/drei';
import * as THREE from 'three';
import { COLORS } from './SecondaryPackingEnvironment';
import { LineClearanceCheckpoint } from '../ui/PackingPanels';
import { PharmaCarton, BlisterStrip } from './PharmaProduct';
import { EducationalHotspot } from '../ui/PackingPanels';

// --- MAIN SUPPORTING EQUIPMENT ASSEMBLY ---

interface Binder {
  color: string;
  text: string;
  textColor?: string;
  isHotspot?: boolean;
  hsId?: string;
  hsTitle?: string;
  hsDesc?: string;
}

interface ShelfData {
  y: number;
  label: string;
  binders: Binder[];
}

export const PackingArea: React.FC = () => {
  const documentationShelves: ShelfData[] = [
    { y: 0.65, label: "SOP / WI", binders: [
       { color: "#1e40af", text: "SOP" }, { color: "#1e40af", text: "SOP" }, 
       { color: "#166534", text: "WI" }, { color: "#166534", text: "WI" }
    ]},
    { y: 0.1, label: "BATCH RECORDS", binders: [
       { color: "#1f2937", text: "BR", isHotspot: true, hsId: "br_panel", hsTitle: "Batch Record", hsDesc: "Product: TAB-500 | Batch: B24-X12 | Step: Secondary Packaging | Status: Ready" },
       { color: "#1f2937", text: "BR" }, { color: "#eab308", text: "LCF", isHotspot: true, hsId: "lcf_panel", hsTitle: "Line Clearance Form", hsDesc: "Checklist: Conveyor Clean, No Previous Material, Bin Empty, Documents Ready." }
    ]},
    { y: -0.45, label: "REPORTS & QA", binders: [
       { color: "#991b1b", text: "DEV" }, { color: "#f8fafc", text: "QA", textColor: "#1e293b" }, { color: "#f8fafc", text: "QA", textColor: "#1e293b" }
    ]}
  ];

  return (
    <group>
      {/* 1. PREMIUM STAINLESS INSPECTION TABLE & LAMP */}
      <group position={[4.5, 0.9, 3.8]}>
         {/* Table Surface (Brushed Stainless) */}
         <mesh castShadow receiveShadow>
            <boxGeometry args={[2.5, 0.05, 1.2]} />
            <meshStandardMaterial color={COLORS.stainless} metalness={1} roughness={0.05} />
         </mesh>
         
         <EducationalHotspot 
           position={[0, 0.6, 0]} 
           id="inspection_info" 
           title="Manual Inspection" 
           description="Operator memeriksa visual carton, label, kode, dan kondisi kemasan." 
         />

         {/* Identification Label */}
         <group position={[0, 0.03, 0.58]} rotation={[-Math.PI/2, 0, 0]}>
            <mesh><planeGeometry args={[1.2, 0.1]} /><meshStandardMaterial color="#1e3a8a" /></mesh>
            <Text position={[0, 0, 0.01]} fontSize={0.07} color="white" fontWeight="bold">MANUAL INSPECTION</Text>
         </group>

         {/* Inspection Lamp (Overhead) */}
         <group position={[0, 0.7, 0.5]}>
            <mesh position={[0, -0.4, 0]}><cylinderGeometry args={[0.015, 0.015, 0.8]} /><meshStandardMaterial color={COLORS.stainless} /></mesh>
            <mesh position={[0, 0, 0]}><boxGeometry args={[1.5, 0.06, 0.3]} /><meshStandardMaterial color="#334155" /></mesh>
            <mesh position={[0, -0.02, 0]}>
               <planeGeometry args={[1.4, 0.25]} />
               <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={2} />
            </mesh>
         </group>

         {/* Inspection Props: Magnifier & Products */}
         <group position={[0, 0.03, 0]}>
            <PharmaCarton position={[-0.4, 0, 0]} isOpen label="CHECK" />
            <PharmaCarton position={[-0.2, 0, 0.1]} isFinished />
            <PharmaCarton position={[0, 0, -0.1]} isFinished />
            <BlisterStrip position={[0.3, 0, 0.1]} rotation={[0, 0.5, 0]} />
            <BlisterStrip position={[0.5, 0, -0.1]} rotation={[0, -0.3, 0]} />
            
            {/* Magnifying Glass Prop */}
            <group position={[-0.7, 0.02, 0.3]} rotation={[0, 0.5, 0]}>
               <mesh rotation={[Math.PI/2, 0, 0]}><ringGeometry args={[0.08, 0.1, 32]} /><meshStandardMaterial color="#1e293b" /></mesh>
               <mesh rotation={[Math.PI/2, 0, 0]}><circleGeometry args={[0.08, 32]} /><meshStandardMaterial color="#38bdf8" transparent opacity={0.3} /></mesh>
               <mesh position={[0.15, 0, 0]} rotation={[0, 0, Math.PI/2]}><cylinderGeometry args={[0.015, 0.015, 0.15]} /><meshStandardMaterial color="#1e293b" /></mesh>
            </group>
         </group>

         {/* Tubular Legs with Leveling Feet */}
         {[-1.1, 1.1].map(x => [-0.5, 0.5].map(z => (
            <group key={`${x}-${z}`} position={[x, -0.45, z]}>
               <mesh><cylinderGeometry args={[0.025, 0.025, 0.9]} /><meshStandardMaterial color={COLORS.stainless} /></mesh>
               <mesh position={[0, -0.44, 0]}><cylinderGeometry args={[0.05, 0.05, 0.02]} /><meshStandardMaterial color="#334155" /></mesh>
            </group>
         )))}

         <LineClearanceCheckpoint position={[0, 0.1, 0]} id="tableClean" label="Meja Inspeksi" />
      </group>

      {/* 2. INDUSTRIAL REJECT BIN (Stainless & Acrylic) - Positioned near Reject Gate (X=5.6) */}
      <group position={[5.6, 0.35, -0.8]}>
         {/* Bin Frame (Stainless) */}
         <mesh castShadow><boxGeometry args={[0.8, 0.7, 0.8]} /><meshStandardMaterial color={COLORS.stainless} metalness={0.8} /></mesh>
         {/* Acrylic Walls (Transparent Red) */}
         <mesh position={[0, 0, 0]}>
            <boxGeometry args={[0.78, 0.68, 0.78]} />
            <meshStandardMaterial color="#ef4444" transparent opacity={0.3} metalness={0.1} />
         </mesh>
         
         {/* Labels */}
         <Billboard position={[0, 0.45, 0]}>
            <mesh><planeGeometry args={[0.5, 0.2]} /><meshStandardMaterial color="#ef4444" /></mesh>
            <Text position={[0, 0.04, 0.01]} fontSize={0.06} color="white" fontWeight="bold">REJECT</Text>
            <Text position={[0, -0.04, 0.01]} fontSize={0.03} color="white" fontWeight="bold">HOLD FOR QA</Text>
         </Billboard>

         {/* Floor Marking */}
         <mesh position={[0, -0.34, 0.6]} rotation={[-Math.PI/2, 0, 0]}>
            <planeGeometry args={[1.2, 0.2]} />
            <meshStandardMaterial color="#ef4444" />
         </mesh>
         <Text position={[0, -0.33, 0.6]} rotation={[-Math.PI/2, 0, 0]} fontSize={0.06} color="white" fontWeight="bold">REJECT AREA</Text>

         {/* Rejected Products inside */}
         <group position={[0, 0, 0]}>
            <PharmaCarton isReject position={[0.1, -0.1, 0.05]} rotation={[0.5, 0.2, 1.1]} />
            <PharmaCarton isReject position={[-0.1, -0.2, -0.1]} rotation={[2.1, 0.5, 0.3]} />
            <BlisterStrip position={[0.05, -0.25, -0.05]} rotation={[1.2, 0, 0.5]} />
         </group>
         <LineClearanceCheckpoint position={[0, 0.4, 0.8]} id="binEmpty" label="Bin Reject" />
      </group>

      {/* 3. MASTER DOCUMENTATION CENTER (Industrial Premium) */}
      <group position={[0, 1.1, 5.2]}>
         <EducationalHotspot 
           position={[0, 1.35, 0.4]} 
           id="doc_center_info" 
           title="Document Center" 
           description="Batch record, line clearance form, SOP, dan deviation form disimpan dan dikontrol." 
         />
         {/* Main Industrial Cabinet Frame */}
         <group>
            <mesh castShadow><boxGeometry args={[2.5, 2.2, 0.6]} /><meshStandardMaterial color="#f1f5f9" metalness={0.6} roughness={0.2} /></mesh>
            <mesh position={[0, 0, 0.301]}><boxGeometry args={[2.52, 2.22, 0.02]} /><meshStandardMaterial color="#94a3b8" /></mesh>
            <group position={[0, 1.2, 0.32]}>
               <mesh><boxGeometry args={[1.8, 0.2, 0.02]} /><meshStandardMaterial color="#1e3a8a" /></mesh>
            <Text position={[0, 0, 0.01]} fontSize={0.06} color="white" fontWeight="bold">MASTER DOCUMENTATION CENTER</Text>
            <Text position={[0, -0.15, 0]} fontSize={0.035} color="#ef4444" fontWeight="bold">CONTROLLED COPY ONLY - USE CURRENT VERSION</Text>
               <mesh position={[0.8, 0, 0.012]}><planeGeometry args={[0.08, 0.08]} /><meshBasicMaterial color="black" /></mesh>
            </group>
         </group>
         
         {/* Glass Sliding Doors (Industrial Mix) */}
         <group position={[0.6, -0.1, 0.32]} renderOrder={5}>
            <mesh><planeGeometry args={[1.2, 2.0]} /><meshStandardMaterial color="#e2e8f0" transparent opacity={0.15} side={THREE.DoubleSide} /></mesh>
            <mesh position={[0.55, 0, 0.01]}><boxGeometry args={[0.02, 0.25, 0.04]} /><meshStandardMaterial color="#cbd5e1" /></mesh>
         </group>

         {/* Organized Binder Shelves */}
         {documentationShelves.map((shelf, shelfIdx) => (
            <group key={shelfIdx} position={[0, shelf.y, 0.1]}>
               {/* Shelf Plate with LED Glow */}
               <mesh position={[0, -0.22, 0]}><boxGeometry args={[2.4, 0.02, 0.45]} /><meshStandardMaterial color="#cbd5e1" /></mesh>
               <mesh position={[0, 0.25, -0.2]} rotation={[Math.PI/2, 0, 0]}><planeGeometry args={[2.4, 0.05]} /><meshBasicMaterial color="#38bdf8" transparent opacity={0.2} /></mesh>
               
               {/* Label on Shelf */}
               <Text position={[-1.15, -0.18, 0.22]} fontSize={0.03} color="#64748b" anchorX="left">{shelf.label}</Text>

               {/* Render Binders */}
               <group position={[-0.8, 0.05, 0]}>
                  {shelf.binders.map((b, i) => (
                     <group key={i} position={[i * 0.18, 0, 0]}>
                        <mesh castShadow>
                           <boxGeometry args={[0.14, 0.42, 0.35]} />
                           <meshStandardMaterial color={b.color} roughness={0.1} />
                        </mesh>
                        <Text position={[0, 0, 0.18]} fontSize={0.04} color={b.textColor || "white"} fontWeight="bold">{b.text}</Text>
                        
                        {/* Interaction Hotspot if defined */}
                        {b.isHotspot && (
                           <EducationalHotspot 
                              position={[0, 0, 0.25]} 
                              id={b.hsId!} 
                              title={b.hsTitle!} 
                              description={b.hsDesc!} 
                           />
                        )}
                     </group>
                  ))}
               </group>
            </group>
         ))}
      </group>

      {/* 4. BATCH RECORD READING TABLE (Stainless) */}
      <group position={[-1.5, 0.9, 5.2]}>
         <mesh castShadow receiveShadow>
            <boxGeometry args={[0.8, 0.04, 0.6]} />
            <meshStandardMaterial color={COLORS.stainless} metalness={0.9} />
         </mesh>
         <mesh position={[0, -0.45, 0]}><cylinderGeometry args={[0.02, 0.02, 0.9]} /><meshStandardMaterial color={COLORS.stainless} /></mesh>
         <mesh position={[0, -0.88, 0]}><cylinderGeometry args={[0.15, 0.15, 0.02]} /><meshStandardMaterial color="#334155" /></mesh>
         
         {/* Clipboard on Table */}
         <group position={[0, 0.03, 0]} rotation={[-0.2, 0.4, 0]}>
            <mesh><boxGeometry args={[0.25, 0.01, 0.35]} /><meshStandardMaterial color="#78350f" /></mesh>
            <mesh position={[0, 0.006, 0]}><planeGeometry args={[0.22, 0.32]} /><meshStandardMaterial color="white" /></mesh>
            <mesh position={[0, 0.007, 0.15]}><boxGeometry args={[0.08, 0.02, 0.03]} /><meshStandardMaterial color="#94a3b8" /></mesh>
            <Text position={[0, 0.01, 0]} fontSize={0.015} color="#1e293b" rotation={[-Math.PI/2, 0, 0]} maxWidth={0.18}>
               BATCH RECORD\nSEC-PACK-LOG-01\nVerified by: QA
            </Text>
         </group>
      </group>

      {/* 4. INDUSTRIAL BLUE PALLETS & APPROVED SHIPPER BOXES */}
      <group position={[8, 0.08, 4.2]}>
         {/* Blue Plastic Pallet with Lattice Detail */}
         <group>
            <mesh receiveShadow><boxGeometry args={[3.2, 0.15, 3.2]} /><meshStandardMaterial color="#1e40af" roughness={0.1} /></mesh>
            {[-1.5, -0.5, 0.5, 1.5].map(x => (
               <mesh key={x} position={[x, -0.05, 0]}><boxGeometry args={[0.2, 0.1, 3.21]} /><meshStandardMaterial color="#1e3a8a" /></mesh>
            ))}
            {[-1.5, -0.5, 0.5, 1.5].map(z => (
               <mesh key={z} position={[0, -0.05, z]}><boxGeometry args={[3.21, 0.1, 0.2]} /><meshStandardMaterial color="#1e3a8a" /></mesh>
            ))}
         </group>
         <EducationalHotspot 
           position={[0, 1.5, 0]} 
           id="finished_info" 
           title="Finished Goods" 
           description="Produk yang lolos dikemas ke shipper box dan dikirim ke warehouse setelah approved." 
         />
         {/* Floor Marking */}
         <group position={[0, -0.07, 2.2]} rotation={[-Math.PI/2, 0, 0]}>
            <mesh><planeGeometry args={[3.5, 0.3]} /><meshStandardMaterial color="#1e40af" /></mesh>
            <Text position={[0, 0, 0.01]} fontSize={0.1} color="white" fontWeight="bold">FINISHED GOODS AREA</Text>
         </group>

         {/* Stack of Boxes with Approved Labels */}
         {[0, 1].map(y => [-1, 0, 1].map(x => [-1, 0, 1].map(z => (
            <group key={`${x}-${y}-${z}`} position={[x * 0.9, 0.35 + y * 0.52, z * 0.9]}>
               <mesh castShadow><boxGeometry args={[0.85, 0.5, 0.85]} /><meshStandardMaterial color="#d97706" roughness={0.8} /></mesh>
               {/* CPOB Labels */}
               <mesh position={[0, 0.08, 0.43]}><planeGeometry args={[0.55, 0.35]} /><meshStandardMaterial color="#ffffff" /></mesh>
               <group position={[0, 0.08, 0.44]}>
                  <Text position={[0, 0.12, 0]} fontSize={0.03} color="#1e293b" fontWeight="bold">PRODUCT: TAB-500</Text>
                  <Text position={[0, 0.06, 0]} fontSize={0.03} color="#1e293b" fontWeight="bold">BATCH: B24-X12</Text>
                  <Text position={[0, 0, 0]} fontSize={0.03} color="#1e293b" fontWeight="bold">QTY: 100 CARTONS</Text>
                  <Text position={[0, -0.08, 0]} fontSize={0.045} color="#15803d" fontWeight="bold">QA APPROVED</Text>
               </group>
            </group>
         ))))}
      </group>

      {/* 5. 2-TIER STAINLESS MOBILE TROLLEY */}
      <group position={[-7.5, 0.4, 3.5]} rotation={[0, 0.8, 0]}>
         <mesh position={[0, 0, 0]}><boxGeometry args={[1.2, 0.06, 1.6]} /><meshStandardMaterial color={COLORS.stainless} metalness={0.9} /></mesh>
         <mesh position={[0, 0.7, 0]}><boxGeometry args={[1.2, 0.06, 1.6]} /><meshStandardMaterial color={COLORS.stainless} metalness={0.9} /></mesh>
         {/* Handle */}
         <mesh position={[0, 0.85, 0.75]} rotation={[Math.PI/2, 0, 0]}>
            <torusGeometry args={[0.1, 0.02, 16, 32, Math.PI]} />
            <meshStandardMaterial color={COLORS.stainless} />
         </mesh>
         {/* Legs & Industrial Casters */}
         {[-0.55, 0.55].map(x => [-0.75, 0.75].map(z => (
            <group key={`${x}-${z}`} position={[x, -0.1, z]}>
               <mesh position={[0, 0.25, 0]}><cylinderGeometry args={[0.025, 0.025, 1]} /><meshStandardMaterial color={COLORS.stainless} /></mesh>
               <group position={[0, -0.25, 0]}>
                  <mesh position={[0, 0, 0]}><boxGeometry args={[0.08, 0.1, 0.08]} /><meshStandardMaterial color="#334155" /></mesh>
                  <mesh position={[0, -0.05, 0]} rotation={[0, 0, Math.PI/2]}><cylinderGeometry args={[0.05, 0.05, 0.08]} /><meshStandardMaterial color="#000" /></mesh>
               </group>
            </group>
         )))}
         {/* Props on Trolley */}
         <group position={[0, 0.75, 0]}>
            <PharmaCarton position={[0.2, 0, 0.1]} rotation={[0, 0.5, 0]} />
            <mesh position={[-0.2, 0.01, -0.2]} rotation={[-Math.PI/2, 0, 0.3]}>
               <planeGeometry args={[0.3, 0.4]} /><meshStandardMaterial color="white" />
            </mesh>
         </group>
      </group>
    </group>
  );
};
