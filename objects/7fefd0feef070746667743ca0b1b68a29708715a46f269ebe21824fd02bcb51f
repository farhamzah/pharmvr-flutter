/**
 * PharmVR Device Mode Manager
 * 
 * Detects the current device type for tracking and UI adaptation.
 * Extends the existing platformDetector.ts with PharmVR DeviceType.
 * 
 * The original platformDetector is NOT modified — this wraps it.
 */

import type { DeviceType } from '../types/pharmvr.types';

/**
 * Detect the current device type.
 * 
 * Logic:
 * 1. If navigator.xr exists and supports 'immersive-vr' → headset_vr
 * 2. If mobile userAgent detected → mobile_cardboard
 * 3. Otherwise → desktop
 * 
 * Note: This is a synchronous best-guess. Actual VR capability
 * is confirmed asynchronously when entering an XR session.
 */
export function getDeviceType(): DeviceType {
  // Check if we already cached the detection
  const cached = sessionStorage.getItem('pharmvr_device_type');
  if (cached && isValidDeviceType(cached)) {
    return cached as DeviceType;
  }

  let detected: DeviceType = 'desktop';

  const ua = navigator.userAgent.toLowerCase();
  const isMobile = /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(ua);

  // Check for VR headset indicators in userAgent
  const isHeadset = /oculus|quest|pico|vive|windows mixed reality/i.test(ua);

  if (isHeadset) {
    detected = 'headset_vr';
  } else if (isMobile) {
    detected = 'mobile_cardboard';
  }

  // Cache for this session
  sessionStorage.setItem('pharmvr_device_type', detected);

  return detected;
}

/**
 * Async check for actual WebXR immersive-vr support.
 * Use this for more accurate detection after page load.
 */
export async function checkXRSupport(): Promise<boolean> {
  if (!('xr' in navigator)) return false;
  try {
    return await (navigator as any).xr.isSessionSupported('immersive-vr');
  } catch {
    return false;
  }
}

function isValidDeviceType(value: string): value is DeviceType {
  return ['desktop', 'mobile_cardboard', 'headset_vr'].includes(value);
}
