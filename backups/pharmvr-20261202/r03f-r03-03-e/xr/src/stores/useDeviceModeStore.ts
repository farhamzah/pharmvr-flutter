import { create } from 'zustand';
import { DeviceMode, detectDeviceMode } from '../utils/deviceMode';

type InputMode = 'desktop' | 'mobile-gaze' | 'vr-controller';

interface DeviceModeState {
  deviceMode: DeviceMode;
  isXRSupported: boolean;
  isInXRSession: boolean;
  inputMode: InputMode;

  setDeviceMode: (mode: DeviceMode) => void;
  setXRSupported: (supported: boolean) => void;
  setInXRSession: (inSession: boolean) => void;
  setInputMode: (mode: InputMode) => void;
  checkXRSupport: () => Promise<void>;
}

export const useDeviceModeStore = create<DeviceModeState>((set, get) => ({
  deviceMode: detectDeviceMode(),
  isXRSupported: false,
  isInXRSession: false,
  inputMode: 'desktop',

  setDeviceMode: (mode) => set({ deviceMode: mode }),
  setXRSupported: (supported) => set({ isXRSupported: supported }),
  setInXRSession: (inSession) => {
    set({ isInXRSession: inSession });
    // Auto-update input mode based on session
    if (inSession) {
      const mode = get().deviceMode;
      if (mode === 'headset-vr') {
        set({ inputMode: 'vr-controller' });
      } else if (mode === 'mobile' || mode === 'cardboard') {
        set({ inputMode: 'mobile-gaze' });
      }
    } else {
      set({ inputMode: get().deviceMode === 'desktop' ? 'desktop' : 'mobile-gaze' });
    }
  },
  setInputMode: (mode) => set({ inputMode: mode }),

  checkXRSupport: async () => {
    if (navigator.xr) {
      try {
        const supported = await navigator.xr.isSessionSupported('immersive-vr');
        set({ isXRSupported: supported });
        
        // Refine device mode if VR is supported and we're on mobile/desktop
        const currentMode = get().deviceMode;
        if (supported && currentMode === 'unknown') {
          // It's likely a headset if immersive-vr is supported and we couldn't detect mobile/desktop
          set({ deviceMode: 'headset-vr' });
        }
      } catch (e) {
        set({ isXRSupported: false });
      }
    } else {
      set({ isXRSupported: false });
    }
  }
}));
