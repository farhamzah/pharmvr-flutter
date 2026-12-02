/**
 * PharmVR Core API Client (Bridge)
 * 
 * This file re-exports the existing apiClient from src/services/api/apiClient.ts
 * to provide a stable import path under the new core/ structure.
 * 
 * The original file is NOT moved or duplicated — only re-exported.
 * Future enhancements (retry logic, request interceptors) should be added here.
 */

export { apiClient, SceneService, WebxrSessionService, TelemetryService, AuthService, AIService } from '../../services/api/apiClient';
