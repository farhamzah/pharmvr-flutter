import React, { useRef } from 'react';
import type { InputIntent } from '../interaction/contracts';
import { inspectionRotateIntent, inspectionZoomIntent } from './inspectionInput';

/** Screen-space gesture source; engine owns transform bounds and context authorization. */
export function InspectionInputSurface({ onInput, componentName }: {
  onInput: (intent: InputIntent) => void; componentName: string;
}) {
  const points = useRef(new Map<number,{x:number;y:number}>());
  // Drei Html lives inside the canvas event target. Consuming pointer events alone
  // is insufficient: the browser also emits a click that R3F can raycast into WORLD.
  const isolate = (event: React.SyntheticEvent) => event.stopPropagation();
  const release = (event: React.PointerEvent<HTMLDivElement>) => {
    isolate(event);
    points.current.delete(event.pointerId);
    if (event.currentTarget.hasPointerCapture(event.pointerId))
      event.currentTarget.releasePointerCapture(event.pointerId);
  };
  const onMove = (event: React.PointerEvent<HTMLDivElement>) => {
    isolate(event);
    const previous = points.current.get(event.pointerId);
    if (!previous) return;
    const next = {x:event.clientX,y:event.clientY};
    if (points.current.size === 1) {
      onInput(inspectionRotateIntent(event.pointerType === 'touch' ? 'mobile' : 'desktop',
        next.x-previous.x,next.y-previous.y));
    } else if (points.current.size === 2) {
      const other = [...points.current.entries()].find(([id]) => id !== event.pointerId)?.[1];
      if (other) {
        const before = Math.hypot(previous.x-other.x,previous.y-other.y);
        const after = Math.hypot(next.x-other.x,next.y-other.y);
        onInput(inspectionZoomIntent('mobile',(before-after)*3));
      }
    }
    points.current.set(event.pointerId,next);
  };
  return <div className="phvr-inspection-input" data-inspection-stage="true" role="group" tabIndex={0}
    aria-label={`Putar atau perbesar ${componentName}. Seret untuk memutar, roda mouse atau cubit untuk memperbesar.`}
    onPointerDown={event => { isolate(event); points.current.set(event.pointerId,{x:event.clientX,y:event.clientY});
      event.currentTarget.setPointerCapture(event.pointerId); }}
    onPointerMove={onMove}
    onPointerUp={release}
    onPointerCancel={release}
    onLostPointerCapture={event => { isolate(event); points.current.delete(event.pointerId); }}
    onBlur={() => points.current.clear()}
    onClick={isolate} onDoubleClick={isolate}
    onMouseDown={isolate} onMouseMove={isolate} onMouseUp={isolate}
    onTouchStart={isolate} onTouchMove={isolate} onTouchEnd={isolate} onTouchCancel={isolate}
    onContextMenu={event => { isolate(event); event.preventDefault(); }}
    onWheel={event => { isolate(event); onInput(inspectionZoomIntent('desktop',event.deltaY)); }}
    onKeyDown={event => {
      const key = event.key;
      // Keep existing Escape/Tab cancellation and focus navigation available.
      if (key !== 'Escape' && key !== 'Tab') isolate(event);
      if (key === 'ArrowLeft' || key === 'ArrowRight' || key === 'ArrowUp' || key === 'ArrowDown') {
        event.preventDefault();
        onInput(inspectionRotateIntent('desktop',key === 'ArrowLeft' ? -18 : key === 'ArrowRight' ? 18 : 0,
          key === 'ArrowUp' ? -18 : key === 'ArrowDown' ? 18 : 0));
      } else if (key === '+' || key === '=') { event.preventDefault(); onInput(inspectionZoomIntent('desktop',-40)); }
      else if (key === '-') { event.preventDefault(); onInput(inspectionZoomIntent('desktop',40)); }
    }} />;
}
