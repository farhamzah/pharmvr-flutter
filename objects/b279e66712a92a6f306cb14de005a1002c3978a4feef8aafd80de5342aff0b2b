import {
  forwardRef, useCallback, useEffect, useRef, useState,
  type ButtonHTMLAttributes, type PointerEvent,
} from 'react';
import {premiumStick} from './premiumControlProfile';

type ActionButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>,
  'onClick' | 'onPointerDown' | 'onPointerMove' | 'onPointerUp' | 'onPointerCancel' | 'onLostPointerCapture'> & {
  onAction: () => void;
};

/** One valid release activates the existing action, including a second finger beside the joystick. */
export const PremiumActionButton = forwardRef<HTMLButtonElement, ActionButtonProps>(function PremiumActionButton(
  {onAction, ...props}, ref,
) {
  const contact = useRef<{id: number; x: number; y: number; moved: boolean}>();
  const lastTouch = useRef(-Infinity);
  useEffect(() => { if (props.disabled) contact.current = undefined; }, [props.disabled]);
  const cancel = (event: PointerEvent<HTMLButtonElement>) => {
    if (contact.current?.id === event.pointerId) contact.current = undefined;
  };
  return <button {...props} ref={ref} type={props.type ?? 'button'} data-lobby-ui style={{...props.style, touchAction: 'manipulation'}}
    onPointerDown={event => {
      event.stopPropagation();
      if (event.pointerType === 'mouse') { lastTouch.current = -Infinity; return; }
      if (props.disabled || contact.current) return;
      lastTouch.current = performance.now();
      contact.current = {id: event.pointerId, x: event.clientX, y: event.clientY, moved: false};
      event.currentTarget.setPointerCapture(event.pointerId);
    }}
    onPointerMove={event => {
      const held = contact.current;
      if (held?.id === event.pointerId && Math.hypot(event.clientX - held.x, event.clientY - held.y) > 12) held.moved = true;
    }}
    onPointerCancel={cancel} onLostPointerCapture={cancel}
    onPointerUp={event => {
      const held = contact.current;
      if (held?.id !== event.pointerId) return;
      contact.current = undefined;
      lastTouch.current = performance.now();
      event.stopPropagation();
      const button = event.currentTarget;
      if (!props.disabled && !button.disabled && !held.moved
        && Math.hypot(event.clientX - held.x, event.clientY - held.y) <= 12
        && button.contains(document.elementFromPoint(event.clientX, event.clientY))) onAction();
      if (button.hasPointerCapture(event.pointerId)) button.releasePointerCapture(event.pointerId);
    }}
    onClick={event => {
      event.stopPropagation();
      const native = event.nativeEvent as MouseEvent & {pointerType?: string; sourceCapabilities?: {firesTouchEvents?: boolean}};
      if (props.disabled || event.currentTarget.disabled) return;
      // Safari may emit a MouseEvent without touch metadata after the handled release.
      if (native.pointerType === 'touch' || native.pointerType === 'pen' || native.sourceCapabilities?.firesTouchEvents) return;
      if (event.detail !== 0 && performance.now() - lastTouch.current < 1000) return;
      onAction();
    }}/>
});

/** Premium geometry and screen-space vector; the scene retains ownership of its movement/collision. */
export function PremiumMoveStick({locked, onMove, className, visible = true}: {
  locked: boolean; onMove: (value: {x: number; y: number}) => void; className?: string; visible?: boolean;
}) {
  const finger = useRef<{id: number; x: number; y: number; element: HTMLDivElement}>();
  const callback = useRef(onMove); callback.current = onMove;
  const [stick, setStick] = useState({x: 0, y: 0});
  const clear = useCallback(() => {
    const held = finger.current; finger.current = undefined;
    if (held?.element.hasPointerCapture(held.id)) held.element.releasePointerCapture(held.id);
    setStick({x: 0, y: 0}); callback.current({x: 0, y: 0});
  }, []);
  useEffect(() => { if (locked || !visible) clear(); }, [locked, visible, clear]);
  useEffect(() => {
    const hidden = () => { if (document.hidden) clear(); };
    window.addEventListener('blur', clear); document.addEventListener('visibilitychange', hidden);
    return () => { window.removeEventListener('blur', clear); document.removeEventListener('visibilitychange', hidden); clear(); };
  }, [clear]);
  const end = (event: PointerEvent<HTMLDivElement>) => { if (finger.current?.id === event.pointerId) clear(); };
  if (!visible) return null;
  return <div className={className} data-lobby-ui aria-label="Joystick berjalan" aria-disabled={locked}
    style={{position: 'absolute', display: 'grid', placeItems: 'center', width: 94, height: 94,
      border: '2px solid #a7c2d2', borderRadius: '50%', background: '#142d3bb8',
      touchAction: 'none', userSelect: 'none', opacity: locked ? .48 : 1}}
    onPointerDown={event => {
      if (locked || finger.current || (event.pointerType === 'mouse' && event.button !== 0)) return;
      event.preventDefault(); event.stopPropagation();
      finger.current = {id: event.pointerId, x: event.clientX, y: event.clientY, element: event.currentTarget};
      event.currentTarget.setPointerCapture(event.pointerId);
    }}
    onPointerMove={event => {
      const held = finger.current;
      if (!held || held.id !== event.pointerId || locked) return;
      const value = premiumStick(event.clientX - held.x, event.clientY - held.y);
      setStick(value); callback.current(value);
    }} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}>
    <i style={{display: 'block', width: 34, height: 34, borderRadius: '50%', background: '#d5e7f3',
      pointerEvents: 'none', transform: 'translate(' + stick.x * 32 + 'px,' + stick.y * 32 + 'px)'}}/>
  </div>;
}
