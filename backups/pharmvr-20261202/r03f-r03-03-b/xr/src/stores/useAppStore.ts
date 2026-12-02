import { create } from 'zustand';

export type PlatformMode = 'desktop' | 'mobile' | 'cardboard' | 'headset';
export type AreaId = 'lobby' | 'produksi' | 'qc' | 'ppic' | 'gudang' | 'qa' | 'engineering';

interface AppState {
  // Platform & Mode
  platform: PlatformMode;
  setPlatform: (p: PlatformMode) => void;
  
  // Navigation & Routing
  currentArea: AreaId;
  setCurrentArea: (area: AreaId) => void;
  
  // VR Status
  isVRActive: boolean;
  setVRActive: (v: boolean) => void;
  
  // Interaction
  activeHotspot: string | null;
  setActiveHotspot: (id: string | null) => void;
  
  // Teleportation & Transitions
  teleportTarget: [number, number, number] | null;
  teleportFacingDirection: number | null;
  setTeleportTarget: (target: [number, number, number] | null) => void;
  setTeleportDestination: (target: [number, number, number], facingDirection?: number) => void;
  isTeleporting: boolean;
  setTeleporting: (v: boolean) => void;
  visitedMarkers: string[];
  addVisitedMarker: (id: string) => void;
  
  // Progress Tracking (Areas)
  visitedAreas: string[];
  addVisitedArea: (area: string) => void;
  
  // Vira AI Chat State
  isViraChatOpen: boolean;
  setViraChatOpen: (isOpen: boolean) => void;
  viraMessage: string | null;
  setViraMessage: (msg: string | null) => void;
  isViraOpen: boolean;
  toggleVira: () => void;

  // Audio Settings
  isMuted: boolean;
  toggleMute: () => void;

  // Joystick State (for Mobile)
  joystickMove: { x: number, y: number };
  setJoystickMove: (move: { x: number, y: number }) => void;
  joystickLook: { x: number, y: number };
  setJoystickLook: (look: { x: number, y: number }) => void;

  // Education & Onboarding
  gmpChecklist: string[];
  toggleChecklistItem: (id: string) => void;
  isOrientationComplete: boolean;
  setOrientationComplete: (v: boolean) => void;

  // Vira Speaking State
  isViraSpeaking: boolean;
  setViraSpeaking: (v: boolean) => void;
  currentSubtitle: string | null;
  setCurrentSubtitle: (msg: string | null) => void;
}

export const useAppStore = create<AppState>((set) => ({
  platform: 'desktop',
  setPlatform: (platform) => set({ platform }),
  
  currentArea: 'lobby',
  setCurrentArea: (currentArea) => set({ currentArea }),
  
  isVRActive: false,
  setVRActive: (isVRActive) => set({ isVRActive }),
  
  activeHotspot: null,
  setActiveHotspot: (activeHotspot) => set({ activeHotspot }),

  teleportTarget: null,
  teleportFacingDirection: null,
  isTeleporting: false,
  setTeleportTarget: (target) => {
    set({ isTeleporting: true });
    setTimeout(() => {
      set({ teleportTarget: target, teleportFacingDirection: null, isTeleporting: false });
    }, 300);
  },
  setTeleportDestination: (target, facingDirection = 0) => {
    set({ isTeleporting: true });
    setTimeout(() => {
      set({ teleportTarget: target, teleportFacingDirection: facingDirection, isTeleporting: false });
    }, 180);
  },
  setTeleporting: (isTeleporting) => set({ isTeleporting }),
  visitedMarkers: [],
  addVisitedMarker: (id) => set((state) => ({
    visitedMarkers: state.visitedMarkers.includes(id) ? state.visitedMarkers : [...state.visitedMarkers, id]
  })),
  
  visitedAreas: [],
  addVisitedArea: (area) => set((state) => ({
    visitedAreas: state.visitedAreas.includes(area) ? state.visitedAreas : [...state.visitedAreas, area]
  })),
  
  isViraChatOpen: false,
  setViraChatOpen: (isViraChatOpen) => set({ isViraChatOpen }),
  viraMessage: null,
  setViraMessage: (viraMessage) => set({ viraMessage }),
  isViraOpen: false,
  toggleVira: () => set((state) => ({ isViraOpen: !state.isViraOpen })),
  
  isMuted: false,
  toggleMute: () => set((state) => ({ isMuted: !state.isMuted })),

  joystickMove: { x: 0, y: 0 },
  setJoystickMove: (joystickMove) => set({ joystickMove }),
  joystickLook: { x: 0, y: 0 },
  setJoystickLook: (joystickLook) => set({ joystickLook }),

  gmpChecklist: [],
  toggleChecklistItem: (id) => set((state) => ({
    gmpChecklist: state.gmpChecklist.includes(id)
      ? state.gmpChecklist.filter(item => item !== id)
      : [...state.gmpChecklist, id]
  })),
  isOrientationComplete: false,
  setOrientationComplete: (isOrientationComplete) => set({ isOrientationComplete }),

  isViraSpeaking: false,
  setViraSpeaking: (isViraSpeaking) => set({ isViraSpeaking }),
  currentSubtitle: null,
  setCurrentSubtitle: (currentSubtitle) => set({ currentSubtitle }),
}));
