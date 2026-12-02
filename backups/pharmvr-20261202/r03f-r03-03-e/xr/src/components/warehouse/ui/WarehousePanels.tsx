import React from 'react';
import { Box, Html, Text } from '@react-three/drei';
import { warehouseChecklistItems } from '../../../data/sceneLayouts/warehouseLayout';

export type WarehouseState = 'RECEIVING' | 'QUARANTINE' | 'RELEASED' | 'DISPATCH_READY' | 'COMPLETED' | 'WARNING';

export type WarehousePanelsProps = {
  warehouseState: WarehouseState;
  checklistDone: Set<string>;
  inspectedCount: number;
  reviewOpen: boolean;
  selectedAnswer: string | null;
  completionStatus: string | null;
  onBriefing: () => void;
  onChecklist: (itemId: string) => void;
  onProcessAction: (action: string) => void;
  onOpenReview: () => void;
  onAnswerReview: (answerId: string) => void;
  onComplete: () => void;
};

const panelStyle: React.CSSProperties = {
  width: 330,
  padding: '14px 16px',
  borderRadius: 8,
  border: '1px solid rgba(148, 163, 184, 0.45)',
  background: 'rgba(248, 250, 252, 0.94)',
  color: '#0f172a',
  fontFamily: 'Inter, system-ui, sans-serif',
  boxShadow: '0 12px 35px rgba(15, 23, 42, 0.18)',
};

const buttonStyle: React.CSSProperties = {
  border: '1px solid #cbd5e1',
  background: '#ffffff',
  color: '#0f172a',
  borderRadius: 6,
  padding: '7px 9px',
  fontSize: 12,
  fontWeight: 700,
  cursor: 'pointer',
};

function MiniStatusLabel({
  title,
  value,
  color = '#0369a1',
}: {
  title: string;
  value: string;
  color?: string;
}) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, fontSize: 12 }}>
      <span style={{ color: '#64748b' }}>{title}</span>
      <strong style={{ color }}>{value}</strong>
    </div>
  );
}

export function WarehousePanels({
  warehouseState,
  checklistDone,
  inspectedCount,
  reviewOpen,
  selectedAnswer,
  completionStatus,
  onBriefing,
  onChecklist,
  onProcessAction,
  onOpenReview,
  onAnswerReview,
  onComplete,
}: WarehousePanelsProps) {
  const checklistComplete = checklistDone.size >= warehouseChecklistItems.length;
  const reviewComplete = selectedAnswer !== null;
  const canComplete = checklistComplete && reviewComplete && warehouseState === 'DISPATCH_READY';

  return (
    <>
      <group position={[-1.6, 2.2, 9.54]} rotation={[0, Math.PI, 0]}>
        <Box args={[4.5, 2.5, 0.1]}>
          <meshStandardMaterial color="#0f172a" roughness={0.5} metalness={0.1} />
        </Box>
        <Text position={[0, 0.98, 0.07]} fontSize={0.17} color="#e2e8f0" anchorX="center" fontWeight="bold">
          FINISHED GOODS STAGING
        </Text>
        <Html position={[0, 0.02, 0.1]} transform distanceFactor={4.8} occlude={false}>
          <div style={panelStyle}>
            <div style={{ fontSize: 15, fontWeight: 800, marginBottom: 8 }}>Vira Briefing & Workflow</div>
            <MiniStatusLabel title="State" value={warehouseState} color={warehouseState === 'WARNING' ? '#dc2626' : '#047857'} />
            <MiniStatusLabel title="Batch" value="PACK-001" color="#075985" />
            <MiniStatusLabel title="Stock card" value={checklistDone.has('stock-card') ? 'Checked' : 'Pending'} color={checklistDone.has('stock-card') ? '#047857' : '#ca8a04'} />
            <MiniStatusLabel title="FEFO/FIFO" value={checklistDone.has('fefo') ? 'Checked' : 'Pending'} color={checklistDone.has('fefo') ? '#047857' : '#ca8a04'} />
            <MiniStatusLabel title="Dispatch" value={warehouseState === 'DISPATCH_READY' ? 'Ready' : 'Hold'} color={warehouseState === 'DISPATCH_READY' ? '#047857' : '#ca8a04'} />
            <MiniStatusLabel title="Reject count" value={checklistDone.has('reject-hold') ? '1 segregated' : 'Check'} color={checklistDone.has('reject-hold') ? '#b91c1c' : '#ca8a04'} />
            <MiniStatusLabel title="Hotspots inspected" value={`${inspectedCount}/10`} />
            <MiniStatusLabel title="Checklist" value={`${checklistDone.size}/${warehouseChecklistItems.length}`} />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginTop: 12 }}>
              <button style={buttonStyle} type="button" onClick={onBriefing}>Briefing</button>
              <button style={buttonStyle} type="button" onClick={() => onProcessAction('receive_finished_goods')}>Receive FG</button>
              <button style={buttonStyle} type="button" onClick={() => onProcessAction('assign_quarantine')}>Quarantine</button>
              <button style={buttonStyle} type="button" onClick={() => onProcessAction('qa_release')}>QA Release</button>
              <button style={buttonStyle} type="button" onClick={() => onProcessAction('prepare_dispatch')}>Dispatch</button>
              <button style={buttonStyle} type="button" onClick={onOpenReview}>Mini Review</button>
            </div>
          </div>
        </Html>
      </group>

      <group position={[12.95, 2.4, 5.2]} rotation={[0, -Math.PI / 2, 0]}>
        <Html transform distanceFactor={4.5} occlude={false}>
          <div style={{ ...panelStyle, width: 300 }}>
            <div style={{ fontSize: 14, fontWeight: 800, marginBottom: 8 }}>GMP Transfer Checklist</div>
            <div style={{ display: 'grid', gap: 6 }}>
              {warehouseChecklistItems.map((item) => {
                const done = checklistDone.has(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onChecklist(item.id)}
                    style={{
                      ...buttonStyle,
                      textAlign: 'left',
                      background: done ? '#dcfce7' : '#ffffff',
                      borderColor: done ? '#86efac' : '#cbd5e1',
                    }}
                  >
                    {done ? 'OK ' : ''}{item.label}
                  </button>
                );
              })}
            </div>
            {completionStatus && <div style={{ marginTop: 9, color: '#047857', fontWeight: 800, fontSize: 12 }}>{completionStatus}</div>}
          </div>
        </Html>
      </group>

      {reviewOpen && (
        <group position={[0.5, 2.35, -9.5]}>
          <Html transform distanceFactor={4.7} occlude={false}>
            <div style={{ ...panelStyle, width: 360 }}>
              <div style={{ fontSize: 15, fontWeight: 800, marginBottom: 7 }}>Mini Review</div>
              <div style={{ fontSize: 13, color: '#334155', marginBottom: 10 }}>
                Can finished goods be dispatched before QA release, and what control prevents it?
              </div>
              <div style={{ display: 'grid', gap: 7 }}>
                <button style={{ ...buttonStyle, background: selectedAnswer === 'status_segregation' ? '#dcfce7' : '#fff' }} type="button" onClick={() => onAnswerReview('status_segregation')}>
                  No. Use physical segregation plus QA release label
                </button>
                <button style={{ ...buttonStyle, background: selectedAnswer === 'fast_dispatch' ? '#fee2e2' : '#fff' }} type="button" onClick={() => onAnswerReview('fast_dispatch')}>
                  Dispatch first, review documents later
                </button>
                <button style={{ ...buttonStyle, background: selectedAnswer === 'visual_only' ? '#fee2e2' : '#fff' }} type="button" onClick={() => onAnswerReview('visual_only')}>
                  Visual carton color only
                </button>
              </div>
              <button
                style={{ ...buttonStyle, marginTop: 12, background: canComplete ? '#0f766e' : '#e2e8f0', color: canComplete ? '#ffffff' : '#64748b' }}
                type="button"
                disabled={!canComplete}
                onClick={onComplete}
              >
                Complete Staging Scene
              </button>
            </div>
          </Html>
        </group>
      )}
    </>
  );
}

export default WarehousePanels;
