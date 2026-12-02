import React, { useState } from 'react';
import { RoundedBox, Text, Billboard } from '@react-three/drei';
import * as THREE from 'three';
import { useQAStore, SortCard } from '../../stores/useQAStore';

// --- QA DASHBOARD (Wall-mounted digital display) ---
export const QADashboard: React.FC<{ position: [number, number, number]; rotation?: [number, number, number] }> = ({ position, rotation = [0, 0, 0] }) => {
  const viewPanel = useQAStore(s => s.viewPanel);
  
  return (
    <group position={position} rotation={rotation} onClick={() => viewPanel('dashboard')}>
      {/* Screen Frame & Base */}
      <RoundedBox args={[3.0, 1.8, 0.06]} radius={0.03} castShadow>
        <meshStandardMaterial color="#0f172a" roughness={0.2} metalness={0.8} />
      </RoundedBox>
      <mesh position={[0, 0, 0.032]}>
        <planeGeometry args={[2.92, 1.72]} />
        <meshBasicMaterial color="#020617" />
      </mesh>
      
      {/* UI Content Layer */}
      <group position={[0, 0, 0.035]}>
        {/* Header Section */}
        <group position={[0, 0.72, 0]}>
          <Text position={[-1.4, 0.05, 0]} fontSize={0.06} color="#ffffff" fontWeight="bold" anchorX="left">PHARMVR — QUALITY ASSURANCE MONITORING</Text>
          <Text position={[-1.4, -0.02, 0]} fontSize={0.025} color="#38bdf8" anchorX="left">Real-time Batch Integrity & Compliance Tracking</Text>
          <Text position={[1.4, 0.02, 0]} fontSize={0.025} color="#4ade80" anchorX="right">System Status: COMPLIANT</Text>
          <mesh position={[0, -0.08, 0]}><planeGeometry args={[2.8, 0.002]} /><meshBasicMaterial color="#1e293b" /></mesh>
        </group>

        {/* KPI Summary Cards */}
        <group position={[0, 0.45, 0]}>
          {[
            { label: 'OPEN DEVIATIONS', val: '03', col: '#eab308', icon: '⚠' },
            { label: 'CAPA OVERDUE', val: '01', col: '#ef4444', icon: '⏰' },
            { label: 'TRAINING COMPLIANCE', val: '95%', col: '#22c55e', icon: '✓' },
            { label: 'PRODUCT RELEASE', val: 'PENDING', col: '#22d3ee', icon: '📦' }
          ].map((kpi, i) => (
            <group key={kpi.label} position={[-1.05 + i * 0.7, 0, 0]}>
              <RoundedBox args={[0.65, 0.28, 0.001]} radius={0.015}><meshBasicMaterial color="#0f172a" /></RoundedBox>
              <mesh position={[0, 0, -0.001]}><planeGeometry args={[0.67, 0.3]} /><meshBasicMaterial color={kpi.col} transparent opacity={0.15} /></mesh>
              <Text position={[0, 0.08, 0.001]} fontSize={0.016} color="#94a3b8" fontWeight="bold">{kpi.label}</Text>
              <Text position={[0, -0.05, 0.001]} fontSize={0.07} color={kpi.col} fontWeight="bold">{kpi.val}</Text>
            </group>
          ))}
        </group>

        {/* Main Monitoring Sections */}
        <group position={[0, -0.2, 0]}>
          {/* Left: Batch Pipeline */}
          <group position={[-0.72, 0, 0]}>
            <RoundedBox args={[1.35, 0.9, 0.001]} radius={0.02}><meshBasicMaterial color="#0f172a" /></RoundedBox>
            <Text position={[-0.62, 0.38, 0.001]} fontSize={0.03} color="#f8fafc" fontWeight="bold" anchorX="left">BATCH RELEASE PIPELINE</Text>
            <mesh position={[0, 0.32, 0.001]}><planeGeometry args={[1.25, 0.002]} /><meshBasicMaterial color="#1e293b" /></mesh>
            
            {[
              { id: 'BATCH #001', state: 'In Review', col: '#22d3ee', p: 0.85 },
              { id: 'BATCH #002', state: 'Approved', col: '#22c55e', p: 1.0 },
              { id: 'BATCH #003', state: 'On Hold', col: '#ef4444', p: 0.4 },
              { id: 'BATCH #004', state: 'QC Testing', col: '#eab308', p: 0.65 },
            ].map((b, i) => (
              <group key={b.id} position={[0, 0.2 - i * 0.16, 0.001]}>
                <Text position={[-0.62, 0.04, 0]} fontSize={0.022} color="#f8fafc" anchorX="left" fontWeight="bold">{b.id}</Text>
                <Text position={[0.62, 0.04, 0]} fontSize={0.02} color={b.col} anchorX="right">{b.state.toUpperCase()}</Text>
                {/* Progress Visual */}
                <mesh position={[0, -0.03, 0]}><planeGeometry args={[1.24, 0.015]} /><meshBasicMaterial color="#020617" /></mesh>
                <mesh position={[-0.62 + (1.24 * b.p) / 2, -0.03, 0.001]}><planeGeometry args={[1.24 * b.p, 0.015]} /><meshBasicMaterial color={b.col} /></mesh>
              </group>
            ))}
          </group>

          {/* Right: Audit & Quality Metrics */}
          <group position={[0.72, 0, 0]}>
            <RoundedBox args={[1.35, 0.9, 0.001]} radius={0.02}><meshBasicMaterial color="#0f172a" /></RoundedBox>
            <Text position={[-0.62, 0.38, 0.001]} fontSize={0.03} color="#f8fafc" fontWeight="bold" anchorX="left">GMP AUDIT FINDINGS (Q2)</Text>
            <mesh position={[0, 0.32, 0.001]}><planeGeometry args={[1.25, 0.002]} /><meshBasicMaterial color="#1e293b" /></mesh>
            
            {/* Finding Bars */}
            <group position={[0, 0.1, 0]}>
              {[
                { type: 'CRITICAL', val: 0, col: '#ef4444' },
                { type: 'MAJOR', val: 0, col: '#eab308' },
                { type: 'MINOR', val: 2, col: '#22d3ee' }
              ].map((f, i) => (
                <group key={f.type} position={[0, 0.1 - i * 0.14, 0]}>
                  <Text position={[-0.62, 0, 0]} fontSize={0.022} color="#94a3b8" anchorX="left">{f.type}</Text>
                  <Text position={[0.62, 0, 0]} fontSize={0.03} color={f.val > 0 ? f.col : '#475569'} anchorX="right" fontWeight="bold">{f.val}</Text>
                  <mesh position={[0, -0.04, 0]}><planeGeometry args={[1.24, 0.004]} /><meshBasicMaterial color="#1e293b" /></mesh>
                  {f.val > 0 && <mesh position={[-0.62 + (1.24 * 0.2) / 2, -0.04, 0.001]}><planeGeometry args={[1.24 * 0.2, 0.004]} /><meshBasicMaterial color={f.col} /></mesh>}
                </group>
              ))}
            </group>

            {/* Overall Rating Badge */}
            <group position={[0, -0.32, 0]}>
              <RoundedBox args={[1.1, 0.12, 0.001]} radius={0.01}><meshBasicMaterial color="#166534" /></RoundedBox>
              <Text position={[0, 0, 0.002]} fontSize={0.022} color="#ffffff" fontWeight="bold">OVERALL RATING: SATISFACTORY (98.4%)</Text>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
};

// --- DOCUMENT CONTROL AREA ---
export const DocumentShelf: React.FC<{ position: [number, number, number]; rotation?: [number, number, number] }> = ({ position, rotation = [0, 0, 0] }) => {
  const { openDoc, viewedDocuments } = useQAStore();
  
  const binderTypes = [
    { label: 'SOP', color: '#1d4ed8', count: 6, shelf: 2 },
    { label: 'Batch Record', color: '#15803d', count: 8, shelf: 1 },
    { label: 'Deviation', color: '#eab308', count: 4, shelf: 0 },
    { label: 'CAPA', color: '#dc2626', count: 4, shelf: 0 },
    { label: 'Change Control', color: '#7e22ce', count: 3, shelf: 0 },
    { label: 'Validation', color: '#4b5563', count: 4, shelf: 1 },
    { label: 'Training', color: '#ea580c', count: 5, shelf: 2 },
    { label: 'Audit', color: '#ffffff', count: 3, shelf: 0 },
  ];

  return (
    <group position={position} rotation={rotation}>
      {/* 1. PREMIUM QA CABINET (Human Height: 1.8m) */}
      <group position={[0, 0.9, 0]}>
        {/* Main Frame */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.6, 1.8, 0.45]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.4} metalness={0.05} />
        </mesh>
        {/* Interior Cavity (Darker to show depth) */}
        <mesh position={[0, 0, 0.02]}>
          <boxGeometry args={[1.54, 1.74, 0.42]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.8} />
        </mesh>

        {/* 3 HORIZONTAL SHELVES */}
        {[0, 1, 2].map((i) => (
          <mesh key={`shelf-${i}`} position={[0, -0.6 + i * 0.6, 0.03]}>
            <boxGeometry args={[1.54, 0.04, 0.4]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.2} />
          </mesh>
        ))}

        {/* Top Trim */}
        <mesh position={[0, 0.92, 0]}>
          <boxGeometry args={[1.64, 0.06, 0.48]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.5} />
        </mesh>
      </group>

      {/* 2. HEADER */}
      <group position={[0, 1.95, 0.25]}>
        <mesh castShadow>
          <boxGeometry args={[1.4, 0.18, 0.02]} />
          <meshStandardMaterial color="#1e3a8a" />
        </mesh>
        <Text position={[0, 0, 0.015]} fontSize={0.1} color="#ffffff" fontWeight="bold">DOCUMENT CONTROL</Text>
      </group>

      {/* 3. ORGANIZED BINDERS */}
      <group position={[-0.7, 0.35, 0.2]}>
        {binderTypes.map((type, typeIdx) => {
          let xOffset = 0;
          // Calculate X offset based on previous binders in the same shelf
          const previousBindersOnShelf = binderTypes
            .slice(0, typeIdx)
            .filter(t => t.shelf === type.shelf)
            .reduce((acc, t) => acc + t.count, 0);
          
          xOffset = previousBindersOnShelf * 0.07;

          return Array.from({ length: type.count }).map((_, binderIdx) => {
            const label = type.label;
            const viewed = viewedDocuments.includes(label);
            const x = xOffset + binderIdx * 0.07;
            const y = type.shelf * 0.6;
            
            return (
              <group key={`${label}-${binderIdx}`} position={[x, y, 0]} onClick={() => openDoc(label)}>
                {/* Realistic Binder Shape */}
                <mesh castShadow position={[0, 0.16, 0]}>
                  <boxGeometry args={[0.06, 0.32, 0.28]} />
                  <meshStandardMaterial color={type.color} roughness={0.3} metalness={0.1} />
                </mesh>
                {/* Rounded Spine */}
                <mesh position={[0, 0.16, 0.14]}>
                  <cylinderGeometry args={[0.03, 0.03, 0.32, 12, 1, false, -Math.PI/2, Math.PI]} />
                  <meshStandardMaterial color={type.color} roughness={0.3} />
                </mesh>
                {/* Spine Label Plate */}
                <group position={[0, 0.16, 0.171]}>
                  <mesh><planeGeometry args={[0.045, 0.16]} /><meshBasicMaterial color="#ffffff" /></mesh>
                  <Text position={[0, 0.06, 0.001]} fontSize={0.008} color="#64748b" fontWeight="bold">QA-GMP</Text>
                  <Text 
                    position={[0, -0.02, 0.001]} 
                    fontSize={0.012} 
                    color="#1e293b" 
                    fontWeight="bold" 
                    rotation={[0, 0, -Math.PI / 2]} 
                    textAlign="center"
                    maxWidth={0.2}
                  >
                    {label.toUpperCase()}
                  </Text>
                </group>
                {/* Viewed Indicator */}
                {viewed && (
                  <mesh position={[0, 0.34, 0.1]} rotation={[Math.PI/2, 0, 0]}>
                    <circleGeometry args={[0.015, 16]} />
                    <meshBasicMaterial color="#22c55e" />
                  </mesh>
                )}
              </group>
            );
          });
        })}
      </group>
    </group>
  );
};

// --- BATCH RECORD REVIEW// --- BATCH RECORD REVIEW STATION ---
export const BatchReviewTable: React.FC<{ position: [number, number, number]; rotation?: [number, number, number] }> = ({ position, rotation = [0, 0, 0] }) => {
  const { batchChecklist, toggleChecklistItem, setBatchDecision, batchDecision } = useQAStore();
  
  const buttons = [
    { label: 'RELEASE', color: '#16a34a', decision: 'RELEASE' as const, icon: '✓' },
    { label: 'HOLD', color: '#d97706', decision: 'HOLD' as const, icon: '||' },
    { label: 'REJECT', color: '#dc2626', decision: 'REJECT' as const, icon: '✕' },
  ];

  return (
    <group position={position} rotation={rotation}>
      {/* 1. REFINED ISLAND DESK GEOMETRY */}
      <group position={[0, 0.375, 0]}>
        {/* Recessed Base (Kick) */}
        <mesh position={[0, -0.325, 0]}>
          <boxGeometry args={[2.2, 0.1, 1.1]} />
          <meshStandardMaterial color="#94a3b8" />
        </mesh>
        {/* Main Body */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[2.3, 0.7, 1.2]} />
          <meshStandardMaterial color="#f1f5f9" metalness={0.1} roughness={0.4} />
        </mesh>
        {/* Premium Desk Top */}
        <mesh position={[0, 0.38, 0]} receiveShadow>
          <boxGeometry args={[2.4, 0.05, 1.3]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.2} metalness={0.05} />
        </mesh>
        
        {/* CENTERED STATION LABEL */}
        <group position={[0, 0.2, 0.61]}>
          <mesh><planeGeometry args={[1.3, 0.16]} /><meshStandardMaterial color="#0f172a" /></mesh>
          <Text position={[0, 0, 0.01]} fontSize={0.06} color="#ffffff" fontWeight="bold">BATCH RECORD REVIEW STATION</Text>
        </group>
      </group>

      {/* 2. STRUCTURED DOCUMENT GRID */}
      
      {/* Row 1: Left - BMR & QC RESULTS */}
      <group position={[-0.7, 0.81, -0.2]}>
        {/* BMR */}
        <group position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <mesh receiveShadow><planeGeometry args={[0.5, 0.6]} /><meshStandardMaterial color="#ffffff" /></mesh>
          <Text position={[0, 0.26, 0.01]} fontSize={0.02} color="#1e3a8a" fontWeight="bold">BATCH MANUFACTURING RECORD</Text>
          <mesh position={[0, 0.2, 0.01]}><planeGeometry args={[0.45, 0.002]} /><meshBasicMaterial color="#cbd5e1" /></mesh>
          <Text position={[-0.2, 0.1, 0.01]} fontSize={0.015} color="#334155" anchorX="left" lineHeight={1.8}>
            {"Product: AX-500\nBatch: 2026-05\nYield: 98%\nStatus: OK"}
          </Text>
        </group>
        {/* QC Result */}
        <group position={[0.6, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <mesh receiveShadow><planeGeometry args={[0.5, 0.6]} /><meshStandardMaterial color="#f0fdf4" /></mesh>
          <Text position={[0, 0.26, 0.01]} fontSize={0.02} color="#166534" fontWeight="bold">QC TEST RESULTS</Text>
          <Text position={[-0.2, 0.1, 0.01]} fontSize={0.015} color="#334155" anchorX="left" lineHeight={1.8}>
            {"Assay: 99.8%\nDissolve: PASS\nMicro: PASS\nPurity: 99%"}
          </Text>
        </group>
      </group>

      {/* Row 2: Right - DEVIATION & CAPA */}
      <group position={[0.5, 0.81, -0.2]}>
        {/* Deviation */}
        <group position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0.05]}>
          <mesh receiveShadow><planeGeometry args={[0.4, 0.5]} /><meshStandardMaterial color="#fffbeb" /></mesh>
          <Text position={[0, 0.2, 0.01]} fontSize={0.018} color="#92400e" fontWeight="bold">DEVIATION REPORT</Text>
          <Text position={[0, 0, 0.01]} fontSize={0.014} color="#1e293b" textAlign="center" maxWidth={0.35}>
            {"Minor Temperature Shift\nInvestigated: Yes\nImpact: None"}
          </Text>
        </group>
        {/* CAPA */}
        <group position={[0.5, 0, 0]} rotation={[-Math.PI / 2, 0, -0.05]}>
          <mesh receiveShadow><planeGeometry args={[0.4, 0.5]} /><meshStandardMaterial color="#fef2f2" /></mesh>
          <Text position={[0, 0.2, 0.01]} fontSize={0.018} color="#991b1b" fontWeight="bold">CAPA FORM</Text>
          <Text position={[0, 0, 0.01]} fontSize={0.014} color="#1e293b" textAlign="center" maxWidth={0.35}>
            {"Root Cause: Sensor\nPreventive: Calibration\nStatus: Closed"}
          </Text>
        </group>
      </group>

      {/* Final Column: QA CHECKLIST & RELEASE FORM */}
      <group position={[0, 0.81, 0.35]}>
        {/* Digital Checklist Tablet */}
        <group position={[-0.6, 0.01, 0]}>
          <RoundedBox args={[0.65, 0.03, 0.45]} radius={0.01} castShadow><meshStandardMaterial color="#1e293b" /></RoundedBox>
          <mesh position={[0, 0.016, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.6, 0.4]} /><meshStandardMaterial color="#0f172a" /></mesh>
          <Text position={[0, 0.02, -0.16]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.022} color="#38bdf8" fontWeight="bold">ACTIVE QA CHECKLIST</Text>
          {Object.entries(batchChecklist).map(([item, checked], i) => (
            <group key={item} position={[-0.25, 0.02, -0.08 + i * 0.045]} rotation={[-Math.PI/2, 0, 0]} onClick={(e) => { e.stopPropagation(); toggleChecklistItem(item); }}>
              <RoundedBox args={[0.03, 0.03, 0.005]} radius={0.002}><meshStandardMaterial color={checked ? '#22c55e' : '#334155'} /></RoundedBox>
              <Text position={[0.05, 0, 0]} fontSize={0.018} color={checked ? '#ffffff' : '#94a3b8'} anchorX="left">{item}</Text>
            </group>
          ))}
        </group>
        {/* Product Release Decision Form */}
        <group position={[0.4, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <mesh receiveShadow><planeGeometry args={[0.8, 0.45]} /><meshStandardMaterial color="#ffffff" /></mesh>
          <Text position={[0, 0.18, 0.01]} fontSize={0.022} color="#1e3a8a" fontWeight="bold">PRODUCT RELEASE AUTHORIZATION</Text>
          <Text position={[0, -0.05, 0.01]} fontSize={0.05} color={batchDecision === 'RELEASE' ? '#166534' : (batchDecision === 'REJECT' ? '#991b1b' : '#b45309')} fontWeight="bold">
            {batchDecision || 'WAITING...'}
          </Text>
        </group>
      </group>

      {/* 3. DECISION BUTTONS (Front-Right Edge) */}
      <group position={[0.65, 0.81, 0.55]}>
        {buttons.map((btn, i) => (
          <group key={btn.label} position={[i * 0.28, 0.02, 0]} onClick={(e) => { e.stopPropagation(); setBatchDecision(btn.decision); }}>
            <RoundedBox args={[0.26, 0.1, 0.12]} radius={0.01} castShadow>
              <meshStandardMaterial 
                color={batchDecision === btn.decision ? '#ffffff' : btn.color} 
                emissive={batchDecision === btn.decision ? btn.color : '#000000'} 
                emissiveIntensity={0.5} 
              />
            </RoundedBox>
            <Text position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.02} color={batchDecision === btn.decision ? btn.color : 'white'} fontWeight="bold">
              {btn.icon} {btn.label}
            </Text>
          </group>
        ))}
      </group>
    </group>
  );
};

// --- GMP EDUCATION WALL PANELS ---
export const EducationWallPanels: React.FC<{ position: [number, number, number]; rotation?: [number, number, number] }> = ({ position, rotation = [0, 0, 0] }) => {
  const viewPanel = useQAStore(s => s.viewPanel);
  const viewedPanels = useQAStore(s => s.viewedPanels);
  
  const panels = [
    { 
      id: 'role', 
      title: 'ROLE OF QA', 
      content: '• Quality system\n• Batch record review\n• Deviation and CAPA\n• Internal audit\n• Product release', 
      icon: '⚙'
    },
    { 
      id: 'qaqc', 
      title: 'QA VS QC', 
      content: 'QA: system, document,\nrelease decision\n\nQC: testing, analysis,\nlaboratory results', 
      icon: '⚖'
    },
    { 
      id: 'flow', 
      title: 'QA DECISION FLOW', 
      content: '1. Review document\n2. Check QC result\n3. Check deviation\n4. Evaluate CAPA\n5. Release / Hold / Reject', 
      icon: '➜'
    },
    { 
      id: 'docs', 
      title: 'GMP DOCUMENTATION', 
      content: '• Accurate\n• Complete\n• Traceable\n• Reviewed\n• Approved', 
      icon: '📋'
    },
  ];

  return (
    <group position={position} rotation={rotation}>
      {/* Centered Header */}
      <Text position={[0, 2.1, 0.01]} fontSize={0.14} color="#0f172a" fontWeight="bold">QA KNOWLEDGE CENTER</Text>
      
      {panels.map((p, i) => {
        // Aligned spacing for 4 panels in the available 2.7m wall space
        const x = -0.975 + i * 0.65;
        const viewed = viewedPanels.includes(p.id);
        return (
          <group key={p.id} position={[x, 0.9, 0]} onClick={() => viewPanel(p.id)}>
            {/* Panel Base - White background */}
            <RoundedBox args={[0.6, 1.8, 0.05]} radius={0.02} castShadow>
              <meshStandardMaterial color="#ffffff" roughness={0.1} />
            </RoundedBox>
            
            {/* Dark Navy Header Area */}
            <mesh position={[0, 0.72, 0.026]}><planeGeometry args={[0.56, 0.32]} /><meshStandardMaterial color="#0f172a" /></mesh>
            <Text position={[0, 0.72, 0.035]} fontSize={0.14} color="#22d3ee">{p.icon}</Text>
            
            {/* Large Readable Title */}
            <Text position={[0, 0.45, 0.03]} fontSize={0.045} color="#0f172a" fontWeight="bold" maxWidth={0.55} textAlign="center">{p.title}</Text>
            
            <mesh position={[0, 0.38, 0.03]}><planeGeometry args={[0.4, 0.004]} /><meshBasicMaterial color="#cbd5e1" /></mesh>

            {/* Large Readable Body Text */}
            <Text 
              position={[-0.25, 0.32, 0.03]} 
              fontSize={0.035} 
              color="#334155" 
              maxWidth={0.5} 
              textAlign="left" 
              anchorX="left" 
              anchorY="top" 
              lineHeight={1.5}
            >
              {p.content}
            </Text>
            
            {/* Viewed Indicator */}
            {viewed && (
              <group position={[0, -0.75, 0.03]}>
                <mesh><circleGeometry args={[0.07, 32]} /><meshBasicMaterial color="#22c55e" /></mesh>
                <Text position={[0, 0, 0.001]} fontSize={0.06} color="white">✓</Text>
              </group>
            )}
            
            {/* Interactive Glow (Invisible until hover) */}
            <mesh position={[0, 0, -0.01]}><planeGeometry args={[0.62, 1.82]} /><meshBasicMaterial color="#22d3ee" transparent opacity={0.05} /></mesh>
          </group>
        );
      })}
    </group>
  );
};

// --- QA vs QC SORTING GAME ---
export const QAQCSortingGame: React.FC<{ position: [number, number, number]; rotation?: [number, number, number] }> = ({ position, rotation = [0, 0, 0] }) => {
  const { sortCards, setSortCardCategory, checkSortingAnswers, sortingComplete, sortingScore } = useQAStore();
  return (
    <group position={position} rotation={rotation}>
      {/* Interactive Screen Frame */}
      <mesh position={[0, 0, -0.02]} castShadow>
        <boxGeometry args={[2.05, 1.45, 0.04]} />
        <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.2} />
      </mesh>
      
      {/* Screen Surface */}
      <RoundedBox args={[2.0, 1.4, 0.03]} radius={0.02}>
        <meshStandardMaterial color="#0f172a" />
      </RoundedBox>
      
      {/* Brighter, Readable Title */}
      <Text position={[0, 0.58, 0.02]} fontSize={0.05} color="#22d3ee" fontWeight="bold">QA vs QC SORTING EXERCISE</Text>
      <mesh position={[0, 0.52, 0.02]}><planeGeometry args={[1.8, 0.005]} /><meshBasicMaterial color="#334155" /></mesh>
      
      {sortCards.map((card, i) => {
        const row = Math.floor(i / 2);
        const col = i % 2;
        const x = -0.45 + col * 0.9;
        const y = 0.3 - row * 0.22;
        const isCorrect = sortingComplete && card.userCategory === card.correctCategory;
        const isWrong = sortingComplete && card.userCategory !== null && card.userCategory !== card.correctCategory;
        
        return (
          <group key={card.id} position={[x, y, 0.02]}>
            <Text position={[-0.38, 0, 0]} fontSize={0.022} color="#e2e8f0" anchorX="left" maxWidth={0.55}>{card.statement}</Text>
            
            {/* Category Buttons with High Contrast */}
            <group position={[0.25, 0, 0]}>
              <group position={[-0.06, 0, 0]} onClick={() => !sortingComplete && setSortCardCategory(card.id, 'QA')}>
                <RoundedBox args={[0.1, 0.08, 0.01]} radius={0.005}>
                  <meshStandardMaterial 
                    color={card.userCategory === 'QA' ? (isCorrect ? '#166534' : (isWrong ? '#991b1b' : '#0ea5e9')) : '#1e293b'} 
                    emissive={card.userCategory === 'QA' ? '#ffffff' : '#000000'}
                    emissiveIntensity={0.1}
                  />
                </RoundedBox>
                <Text position={[0, 0, 0.006]} fontSize={0.02} color="white" fontWeight="bold">QA</Text>
              </group>
              
              <group position={[0.06, 0, 0]} onClick={() => !sortingComplete && setSortCardCategory(card.id, 'QC')}>
                <RoundedBox args={[0.1, 0.08, 0.01]} radius={0.005}>
                  <meshStandardMaterial 
                    color={card.userCategory === 'QC' ? (isCorrect ? '#166534' : (isWrong ? '#991b1b' : '#8b5cf6')) : '#1e293b'} 
                    emissive={card.userCategory === 'QC' ? '#ffffff' : '#000000'}
                    emissiveIntensity={0.1}
                  />
                </RoundedBox>
                <Text position={[0, 0, 0.006]} fontSize={0.02} color="white" fontWeight="bold">QC</Text>
              </group>
            </group>
          </group>
        );
      })}
      
      {/* Footer / Score Button */}
      <mesh position={[0, -0.55, 0.02]} onClick={() => !sortingComplete && checkSortingAnswers()}>
        <RoundedBox args={[0.6, 0.12, 0.01]} radius={0.005}>
          <meshStandardMaterial color={sortingComplete ? '#166534' : '#22c55e'} />
        </RoundedBox>
        <Text position={[0, 0, 0.011]} fontSize={0.03} color="white" fontWeight="bold">
          {sortingComplete ? `SCORE: ${sortingScore}%` : 'VERIFY CLASSIFICATION'}
        </Text>
      </mesh>
    </group>
  );
};

// --- DEVIATION CASE STUDY ---
export const DeviationCaseStudy: React.FC<{ position: [number, number, number]; rotation?: [number, number, number] }> = ({ position, rotation = [0, 0, 0] }) => {
  const { deviationCaseChoice, setDeviationChoice, deviationCaseComplete } = useQAStore();
  const options = [
    { id: 'A', text: 'Release immediately' },
    { id: 'B', text: 'Ignore the deviation' },
    { id: 'C', text: 'Hold batch, investigate deviation, evaluate quality impact, create CAPA' },
    { id: 'D', text: 'Delete temperature record' },
  ];
  return (
    <group position={position} rotation={rotation}>
      <RoundedBox args={[2.0, 1.4, 0.03]} radius={0.02} castShadow><meshStandardMaterial color="#0f172a" transparent opacity={0.92} /></RoundedBox>
      <Text position={[0, 0.58, 0.02]} fontSize={0.035} color="#fbbf24" fontWeight="bold">DEVIATION SCENARIO</Text>
      <mesh position={[0, 0.5, 0.02]}><planeGeometry args={[1.8, 0.002]} /><meshBasicMaterial color="#334155" /></mesh>
      <Text position={[0, 0.35, 0.02]} fontSize={0.02} color="#e2e8f0" maxWidth={1.8} textAlign="center">
        "Room temperature in tabletting area exceeded limit for 20 minutes."
      </Text>
      {options.map((opt, i) => (
        <group key={opt.id} position={[0, 0.1 - i * 0.18, 0.02]} onClick={() => !deviationCaseComplete && setDeviationChoice(opt.id)}>
          <RoundedBox args={[1.8, 0.12, 0.01]} radius={0.005}>
            <meshStandardMaterial color={deviationCaseChoice === opt.id ? (opt.id === 'C' ? '#166534' : '#991b1b') : '#1e293b'} />
          </RoundedBox>
          <Text position={[-0.85, 0, 0.011]} fontSize={0.02} color="white" fontWeight="bold" anchorX="left">{opt.id}. {opt.text}</Text>
        </group>
      ))}
      {deviationCaseComplete && (
        <Text position={[0, -0.55, 0.02]} fontSize={0.018} color="#38bdf8" maxWidth={1.8} textAlign="center">
          Explanation: Per GMP, any deviation must be documented, investigated for root cause, and evaluated for quality impact before a release decision is made. CAPA prevents recurrence.
        </Text>
      )}
    </group>
  );
};

// --- FINAL QUIZ ---
export const QAQuiz: React.FC<{ position: [number, number, number]; rotation?: [number, number, number] }> = ({ position, rotation = [0, 0, 0] }) => {
  const { quizScore, quizComplete, setQuizResult } = useQAStore();
  const [currentQ, setCurrentQ] = useState(0);
  const [localScore, setLocalScore] = useState(0);
  
  const questions = [
    { q: 'Who makes the final product release decision?', a: ['Production Manager', 'QA Manager', 'QC Analyst', 'LIMS System'], c: 1 },
    { q: 'What does CAPA stand for?', a: ['Corrective and Preventive Action', 'Control and Process Audit', 'Compliance and Performance Assessment', 'Certified Audit Professional Analyst'], c: 0 },
    { q: 'If it is not documented, it _____?', a: ['can be fixed later', 'is fine for minor steps', 'did not happen', 'needs a signature'], c: 2 },
    { q: 'QA is primarily focus on?', a: ['Detection', 'Prevention', 'Testing', 'Laboratory'], c: 1 },
    { q: 'A deviation must be _____?', a: ['Ignored', 'Deleted', 'Investigated', 'Hidden'], c: 2 },
  ];

  const handleAnswer = (idx: number) => {
    const newScore = idx === questions[currentQ].c ? localScore + 1 : localScore;
    if (currentQ < questions.length - 1) {
      setLocalScore(newScore);
      setCurrentQ(currentQ + 1);
    } else {
      setQuizResult(newScore);
    }
  };

  return (
    <group position={position} rotation={rotation}>
      <RoundedBox args={[2.0, 1.4, 0.03]} radius={0.02} castShadow><meshStandardMaterial color="#0f172a" transparent opacity={0.92} /></RoundedBox>
      <Text position={[0, 0.58, 0.02]} fontSize={0.04} color="#38bdf8" fontWeight="bold">FINAL QA QUIZ</Text>
      <mesh position={[0, 0.5, 0.02]}><planeGeometry args={[1.8, 0.002]} /><meshBasicMaterial color="#334155" /></mesh>
      {!quizComplete ? (
        <>
          <Text position={[0, 0.4, 0.02]} fontSize={0.022} color="#94a3b8">Question {currentQ + 1} of 5</Text>
          <Text position={[0, 0.25, 0.02]} fontSize={0.026} color="#e2e8f0" maxWidth={1.8} textAlign="center">{questions[currentQ].q}</Text>
          {questions[currentQ].a.map((opt, i) => (
            <group key={i} position={[0, 0.05 - i * 0.15, 0.02]} onClick={() => handleAnswer(i)}>
              <RoundedBox args={[1.6, 0.1, 0.01]} radius={0.005}><meshStandardMaterial color="#1e293b" /></RoundedBox>
              <Text position={[0, 0, 0.011]} fontSize={0.02} color="white">{opt}</Text>
            </group>
          ))}
        </>
      ) : (
        <>
          <Text position={[0, 0.1, 0.02]} fontSize={0.05} color="#22c55e" fontWeight="bold">QUIZ COMPLETE!</Text>
          <Text position={[0, -0.1, 0.02]} fontSize={0.035} color="white">Your Score: {quizScore}/5</Text>
          <Text position={[0, -0.3, 0.02]} fontSize={0.025} color="#38bdf8">{"Result saved. You are now a certified QA trainee."}</Text>
        </>
      )}
    </group>
  );
};

// --- QATaskPanel (HUD UI) ---
export const QATaskPanel: React.FC<{ position: [number, number, number]; rotation?: [number, number, number] }> = ({ position, rotation = [0, 0, 0] }) => {
  const { 
    trainingStarted, 
    viewedPanels, 
    viewedDocuments, 
    sortingComplete, 
    batchReviewComplete,
    doorOpen
  } = useQAStore();

  if (!trainingStarted) return null;

  const tasks = [
    { label: 'Explore QA Office', done: doorOpen },
    { label: 'Review Documents', done: viewedDocuments.length > 0 },
    { label: 'Education Panels', done: viewedPanels.length === 4 },
    { label: 'QA vs QC Sorting', done: sortingComplete },
    { label: 'Batch Review Decision', done: batchReviewComplete },
  ];

  return (
    <group position={position} rotation={rotation}>
      <RoundedBox args={[0.8, 1.0, 0.01]} radius={0.02}><meshStandardMaterial color="#0f172a" transparent opacity={0.85} /></RoundedBox>
      <Text position={[0, 0.4, 0.01]} fontSize={0.04} color="#38bdf8" fontWeight="bold">QA TRAINING TASKS</Text>
      <mesh position={[0, 0.32, 0.01]}><planeGeometry args={[0.7, 0.002]} /><meshBasicMaterial color="#334155" /></mesh>
      
      {tasks.map((t, i) => (
        <group key={t.label} position={[-0.3, 0.2 - i * 0.15, 0.01]}>
          <mesh position={[0, 0, 0]}><boxGeometry args={[0.04, 0.04, 0.005]} /><meshBasicMaterial color={t.done ? "#22c55e" : "#1e293b"} /></mesh>
          {t.done && <Text position={[0, 0, 0.005]} fontSize={0.03} color="white">✓</Text>}
          <Text position={[0.06, 0, 0]} fontSize={0.025} color={t.done ? "#cbd5e1" : "#94a3b8"} anchorX="left">{t.label}</Text>
        </group>
      ))}
    </group>
  );
};

// --- FEEDBACK HUD ---
export const QAFeedbackHUD: React.FC = () => {
  const { feedbackMessage, feedbackType, clearFeedback } = useQAStore();
  if (!feedbackMessage) return null;
  const color = feedbackType === 'success' ? '#22c55e' : feedbackType === 'error' ? '#ef4444' : feedbackType === 'warning' ? '#fbbf24' : '#38bdf8';
  return (
    <Billboard position={[0, 2.8, 0]}>
      <group onClick={clearFeedback}>
        <RoundedBox args={[2.8, 0.3, 0.02]} radius={0.02}><meshStandardMaterial color="#0f172a" transparent opacity={0.95} /></RoundedBox>
        <mesh position={[-1.3, 0, 0.012]}><circleGeometry args={[0.045, 16]} /><meshBasicMaterial color={color} /></mesh>
        <Text position={[0.05, 0, 0.015]} fontSize={0.03} color={color} fontWeight="bold" maxWidth={2.4}>{feedbackMessage}</Text>
        <Text position={[1.3, 0, 0.015]} fontSize={0.015} color="#64748b" anchorX="right">Click to clear</Text>
      </group>
    </Billboard>
  );
};

// --- DOCUMENT VIEWER POPUP ---
export const DocumentViewer: React.FC = () => {
  const { openDocument, closeDoc } = useQAStore();
  if (!openDocument) return null;
  const docContents: Record<string, string[]> = {
    'SOP': ['Standard Operating Procedure', 'SOP-QA-001: Batch Record Review', 'SOP-QA-002: Deviation Handling', 'SOP-QA-003: CAPA Management', 'SOP-QA-004: Change Control', 'SOP-QA-005: Annual Product Review'],
    'Batch Record': ['Batch Manufacturing Record', 'Product: Amoxicillin 500mg Tab', 'Batch: AX-2026-0513', 'Status: Pending QA Review', 'QC Results: All Within Specification', 'Yield: 98.2% (Limit: 95-102%)'],
    'Deviation Report': ['Deviation Report — DEV-2026-042', 'Type: Minor (Process)', 'Description: Granulation endpoint', 'reached 2 min earlier than SOP.', 'Root Cause: Material moisture variation', 'Status: Under Investigation'],
    'CAPA': ['CAPA Report — CAPA-2026-018', 'Related Deviation: DEV-2026-038', 'Corrective: Updated SOP moisture spec', 'Preventive: Added incoming QC check', 'Status: Implementation Phase', 'Due Date: 30 May 2026'],
    'Change Control': ['Change Control — CC-2026-012', 'Change: Updated dissolution method', 'from USP Apparatus 1 to Apparatus 2.', 'Impact Assessment: Low Risk', 'Regulatory: Variation not required', 'Status: Approved & Implemented'],
    'Validation Master Plan': ['Validation Master Plan 2026', 'Process Validation: 3 products', 'Cleaning Validation: 2 lines', 'Computer System Validation: LIMS', 'Equipment Qualification: 5 units', 'Status: On Track'],
    'Training Record': ['Training Record Summary', 'Department: Quality Assurance', 'Total Personnel: 8', 'Compliance Rate: 94%', 'Overdue Training: 1 person (GMP)', 'Next Assessment: June 2026'],
    'Audit Report': ['Internal Audit Report 2026-Q1', 'Scope: GMP Compliance', 'Major Findings: 0', 'Minor Findings: 2', '1. Logbook entry incomplete', '2. Calibration sticker expired', 'Status: CAPA in progress'],
  };
  const lines = docContents[openDocument] || ['Document content not available.'];
  return (
    <Billboard position={[0, 1.8, 0]}>
      <group onClick={closeDoc}>
        <RoundedBox args={[1.6, 1.0, 0.03]} radius={0.02}><meshStandardMaterial color="#0f172a" transparent opacity={0.95} /></RoundedBox>
        <mesh position={[0, 0, -0.02]}><planeGeometry args={[1.62, 1.02]} /><meshBasicMaterial color="#0ea5e9" transparent opacity={0.15} /></mesh>
        {lines.map((line, i) => (
          <Text key={i} position={[0, 0.38 - i * 0.1, 0.02]} fontSize={i === 0 ? 0.04 : 0.025} color={i === 0 ? '#38bdf8' : '#e2e8f0'} fontWeight={i === 0 ? 'bold' : 'normal'}>{line}</Text>
        ))}
        <Text position={[0, -0.42, 0.02]} fontSize={0.02} color="#64748b">Click to close</Text>
      </group>
    </Billboard>
  );
};
