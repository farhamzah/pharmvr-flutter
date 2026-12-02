import React, { useEffect, useRef, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { useXR } from '@react-three/xr';
import { Box, Html, Text } from '@react-three/drei';
import { rawMaterialWarehouseChecklistItems } from '../../../data/sceneLayouts/rawMaterialWarehouseLayout';

export type RawMaterialWarehouseState =
  | 'RECEIVING'
  | 'QUARANTINE'
  | 'QC_SAMPLED'
  | 'RELEASED'
  | 'TRANSFER_READY'
  | 'COMPLETED'
  | 'WARNING';

export type RawMaterialWarehousePanelsProps = {
  warehouseState: RawMaterialWarehouseState;
  checklistDone: Set<string>;
  inspectedCount: number;
  reviewOpen: boolean;
  selectedAnswers: Set<string>;
  completionStatus: string | null;
  onBriefing: () => void;
  onChecklist: (itemId: string) => void;
  onProcessAction: (action: string) => void;
  onOpenReview: () => void;
  onAnswerReview: (questionId: string, answerId: string) => void;
  onComplete: () => void;
};

const panelStyle: React.CSSProperties = {
  width: '100%',
  boxSizing: 'border-box',
  padding: '14px 16px',
  borderRadius: 8,
  border: '1px solid rgba(148, 163, 184, 0.45)',
  background: 'rgba(248, 250, 252, 0.95)',
  color: '#0f172a',
  fontFamily: 'Inter, system-ui, sans-serif',
  boxShadow: '0 12px 35px rgba(15, 23, 42, 0.18)',
};

const buttonStyle: React.CSSProperties = {
  border: '1px solid #cbd5e1',
  background: '#ffffff',
  color: '#0f172a',
  borderRadius: 6,
  padding: '9px 10px',
  minHeight: 44,
  overflowWrap: 'anywhere',
  fontSize: 12,
  fontWeight: 700,
  cursor: 'pointer',
};

function MiniStatusLabel({ title, value, color = '#0369a1' }: { title: string; value: string; color?: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, fontSize: 12 }}>
      <span style={{ color: '#64748b' }}>{title}</span>
      <strong style={{ color }}>{value}</strong>
    </div>
  );
}

const questions = [
  {
    id: 'quarantine_use',
    prompt: 'Can raw material be used while still in quarantine?',
    correct: 'no_use',
    answers: [
      ['no_use', 'No. It must wait for QC/QA release.'],
      ['yes_if_labeled', 'Yes, if the label is readable.'],
    ],
  },
  {
    id: 'stock_card',
    prompt: 'What document supports batch/location/quantity traceability?',
    correct: 'stock_card',
    answers: [
      ['stock_card', 'The stock card with batch, quantity, location, and status.'],
      ['floor_arrow', 'The floor arrow color only.'],
    ],
  },
  {
    id: 'reject_hold',
    prompt: 'Why must reject/hold material be segregated?',
    correct: 'prevent_use',
    answers: [
      ['prevent_use', 'To prevent accidental use in weighing or production.'],
      ['save_space', 'To keep the released racks tidy only.'],
    ],
  },
  {
    id: 'transfer_verify',
    prompt: 'What must be verified before transfer to weighing?',
    correct: 'transfer_controls',
    answers: [
      ['transfer_controls', 'Released status, FEFO, stock card, Temp/RH, and transfer note.'],
      ['forklift_ready', 'Only forklift availability.'],
    ],
  },
];

export function RawMaterialWarehousePanels({
  warehouseState,
  checklistDone,
  inspectedCount,
  reviewOpen,
  selectedAnswers,
  completionStatus,
  onBriefing,
  onChecklist,
  onProcessAction,
  onOpenReview,
  onAnswerReview,
  onComplete,
}: RawMaterialWarehousePanelsProps) {
  const checklistComplete = checklistDone.size >= rawMaterialWarehouseChecklistItems.length;
  const reviewComplete = questions.every((question) => selectedAnswers.has(question.id));
  const canComplete = checklistComplete && reviewComplete && warehouseState === 'TRANSFER_READY';

  const { isPresenting } = useXR();
  const [expanded, setExpanded] = useState(false);
  const [tab, setTab] = useState<'workflow'|'checklist'|'review'>('workflow');
  const root = useRef<Root|null>(null);
  const toggleRef = useRef<HTMLButtonElement|null>(null);
  // Separate DOM root gives a stable screen-space panel, independent of the world camera.
  useEffect(()=>{
    if(isPresenting)return;
    const host=document.createElement('div');host.dataset.scene05Panel='true';document.body.appendChild(host);
    const mounted=createRoot(host);root.current=mounted;
    return ()=>{root.current=null;queueMicrotask(()=>{mounted.unmount();host.remove();});};
  },[isPresenting]);
  useEffect(()=>{if(reviewOpen)setTab('review');},[reviewOpen]);
  const stop=(event:React.SyntheticEvent)=>event.stopPropagation();
  const close=()=>{setExpanded(false);toggleRef.current?.focus();};
  const workflow = (<div style={panelStyle}>
            <div style={{ fontSize: 15, fontWeight: 800, marginBottom: 8 }}>Vira Briefing & Workflow</div>
            <MiniStatusLabel title="State" value={warehouseState} color={warehouseState === 'WARNING' ? '#dc2626' : '#047857'} />
            <MiniStatusLabel title="Material" value="RM-001" color="#075985" />
            <MiniStatusLabel title="QC sampling" value={checklistDone.has('qc-sampling') ? 'Checked' : 'Pending'} color={checklistDone.has('qc-sampling') ? '#047857' : '#ca8a04'} />
            <MiniStatusLabel title="FEFO" value={checklistDone.has('fefo') ? 'Checked' : 'Pending'} color={checklistDone.has('fefo') ? '#047857' : '#ca8a04'} />
            <MiniStatusLabel title="Stock card" value={checklistDone.has('stock-card') ? 'Checked' : 'Pending'} color={checklistDone.has('stock-card') ? '#047857' : '#ca8a04'} />
            <MiniStatusLabel title="Hotspots inspected" value={`${inspectedCount}/9`} />
            <MiniStatusLabel title="Checklist" value={`${checklistDone.size}/${rawMaterialWarehouseChecklistItems.length}`} />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginTop: 12 }}>
              <button style={buttonStyle} type="button" onClick={onBriefing}>Briefing</button>
              <button style={buttonStyle} type="button" onClick={() => onProcessAction('receive_material')}>Receive</button>
              <button style={buttonStyle} type="button" onClick={() => onProcessAction('verify_quarantine')}>Quarantine</button>
              <button style={buttonStyle} type="button" onClick={() => onProcessAction('qc_sampling')}>QC Sample</button>
              <button style={buttonStyle} type="button" onClick={() => onProcessAction('release_material')}>Release</button>
              <button style={buttonStyle} type="button" onClick={() => onProcessAction('transfer_to_weighing')}>Transfer</button>
              <button style={buttonStyle} type="button" onClick={() => onProcessAction('check_reject_hold')}>Reject/Hold</button>
              <button style={buttonStyle} type="button" onClick={onOpenReview}>Mini Review</button>
            </div>
          </div>);
  const checklist = (<div style={panelStyle}>
            <div style={{ fontSize: 14, fontWeight: 800, marginBottom: 8 }}>Raw Material Checklist</div>
            <div style={{ display: 'grid', gap: 6 }}>
              {rawMaterialWarehouseChecklistItems.map((item) => {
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
          </div>);
  const review = (<div style={panelStyle}>
              <div style={{ fontSize: 15, fontWeight: 800, marginBottom: 7 }}>Mini Review</div>
              <div style={{ display: 'grid', gap: 10 }}>
                {questions.map((question) => (
                  <div key={question.id}>
                    <div style={{ fontSize: 12, color: '#334155', marginBottom: 5, fontWeight: 800 }}>{question.prompt}</div>
                    <div style={{ display: 'grid', gap: 5 }}>
                      {question.answers.map(([answerId, label]) => (
                        <button
                          key={answerId}
                          style={{
                            ...buttonStyle,
                            background: selectedAnswers.has(question.id) && question.correct === answerId ? '#dcfce7' : '#fff',
                            textAlign: 'left',
                          }}
                          type="button"
                          onClick={() => onAnswerReview(question.id, answerId)}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <button
                style={{ ...buttonStyle, marginTop: 12, background: canComplete ? '#0f766e' : '#e2e8f0', color: canComplete ? '#ffffff' : '#64748b' }}
                type="button"
                disabled={!canComplete}
                onClick={onComplete}
              >
                Complete Raw Material Warehouse
              </button>
            </div>);
  useEffect(()=>{
    if(isPresenting)return;
    root.current?.render(<section className="rm-panel" aria-label="Raw Material Warehouse controls"
      onPointerDown={stop} onPointerUp={stop} onPointerCancel={stop}
      onTouchStart={stop} onTouchMove={stop} onTouchEnd={stop} onTouchCancel={stop}
      onWheel={stop} onKeyDown={e=>{stop(e);if(e.key==='Escape')close();}} onKeyUp={stop}>
      <style>{`
        .rm-panel{position:fixed;right:16px;top:72px;z-index:80;font-family:system-ui;color:#172e38;max-width:calc(100vw - 24px)}
        .rm-panel button:focus-visible{outline:3px solid #137b8b;outline-offset:2px}
        .rm-panel button{touch-action:manipulation}
        .rm-panel-toggle{border:1px solid #6e8b92;background:#173f4d;color:white;border-radius:10px;padding:10px 14px;min-height:44px;font-weight:700;cursor:pointer}
        .rm-panel-body{width:342px;max-width:100%;max-height:calc(100dvh - 244px);overflow:auto;overscroll-behavior:contain;background:#f8fafc;border:1px solid #94a7ad;border-radius:12px;margin-top:8px;box-shadow:0 12px 30px #142d3a26}
        .rm-panel-tabs{display:flex;gap:4px;padding:8px;position:sticky;top:0;background:#e6eded;z-index:1}
        .rm-panel-tabs button{flex:1;font-size:12px;min-width:0}
        @media(max-width:600px){.rm-panel{top:60px;right:12px}.rm-panel-body{width:min(296px,calc(100vw - 24px));max-height:calc(100dvh - 274px)}}
        @media(max-height:480px){.rm-panel{top:12px}.rm-panel-body{width:300px;max-height:calc(100dvh - 218px)}}
        @media(prefers-reduced-motion:reduce){.rm-panel *{scroll-behavior:auto}}
      `}</style>
      <button ref={toggleRef} className="rm-panel-toggle" aria-expanded={expanded} aria-controls="rm-panel-content" onClick={e=>{stop(e);setExpanded(v=>!v);}}>
        {expanded?'Tutup panel · Esc':'Panel gudang · Buka'}
      </button>
      {expanded&&<div id="rm-panel-content" className="rm-panel-body">
        <nav className="rm-panel-tabs" aria-label="Warehouse panel sections">
          {([['workflow','Workflow'],['checklist','Checklist'],['review','Review']] as const).map(([id,label])=><button key={id} type="button" style={{...buttonStyle,background:tab===id?'#cde4e5':'white'}} aria-pressed={tab===id} onClick={()=>setTab(id)}>{label}</button>)}
        </nav>
        {tab==='workflow'?workflow:tab==='checklist'?checklist:reviewOpen?review:<div style={panelStyle}><button style={buttonStyle} type="button" onClick={onOpenReview}>Mini Review</button></div>}
      </div>}
    </section>);
  });
  // Retain the existing spatial positions and action bindings for the established XR presentation.
  // Physical headset usability remains a separate acceptance gate.
  if(!isPresenting)return null;
  return <>
    <group position={[-1.5,2.28,9.55]} rotation={[0,Math.PI,0]}>
      <Box args={[4.9,2.6,.1]}><meshStandardMaterial color="#0f172a" roughness={.5}/></Box>
      <Text position={[0,1.05,.07]} fontSize={.16} color="#e2e8f0">RAW MATERIAL WAREHOUSE</Text>
      <Html position={[0,.01,.1]} transform distanceFactor={4.8}><div style={{width:350}}>{workflow}</div></Html>
    </group>
    <group position={[12.95,2.35,5]} rotation={[0,-Math.PI/2,0]}><Html transform distanceFactor={4.5}><div style={{width:318}}>{checklist}</div></Html></group>
    {reviewOpen&&<group position={[.7,2.5,-9.52]}><Html transform distanceFactor={4.7}><div style={{width:410}}>{review}</div></Html></group>}
  </>;
}

export default RawMaterialWarehousePanels;
