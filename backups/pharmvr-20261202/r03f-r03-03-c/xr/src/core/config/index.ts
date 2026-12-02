import { runtimeConfig } from './runtime';
/**
 * PharmVR Core Configuration
 * Central configuration constants for the WebXR application.
 * Environment-specific values come from .env via import.meta.env.
 */

export const APP_CONFIG = {
  /** Application name */
  name: 'PharmVR',

  /** Application version */
  version: '1.0.0',

  /** Laravel API base URL (validated; no endpoint fallback) */
  apiBaseUrl: runtimeConfig.apiBaseUrl,

  /** localStorage key prefix to avoid collisions */
  storagePrefix: 'pharmvr_',

  /** Keys used in localStorage */
  storageKeys: {
    token: 'pharmvr_token',
    user: 'pharmvr_user',
    offlineQueue: 'pharmvr_offline_queue',
    deviceType: 'pharmvr_device_type',
  },

  /** Default passing score for scenes */
  defaultPassingScore: 70,

  /** Maximum offline events before forced sync attempt */
  maxOfflineQueueSize: 200,
} as const;
