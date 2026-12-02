import { apiFetch } from '../core/config/runtime';
import { apiClient } from './api/apiClient';


export type ProductionPathCertificate = {
  eligible: boolean;
  status: 'not_eligible' | 'eligible' | 'issued' | 'pending' | string;
  certificate_id: string | null;
  issued_at: string | null;
  download_url: string | null;
};

export type ProductionPathSceneResult = {
  scene_slug: string;
  title: string;
  completed: boolean;
  completed_at: string | null;
  score: number | null;
  completion_type: string | null;
};

export type ProductionPathReportData = {
  production_path_slug: string;
  production_path_title: string;
  production_path_completed: boolean;
  total_scenes: number;
  completed_scenes: number;
  completed_scene_slugs: string[];
  last_completed_scene: string | null;
  generated_at: string;
  scene_results: ProductionPathSceneResult[];
  total_hotspots_visited: number;
  total_reflections_completed: number;
  average_score: number | null;
  certificate: ProductionPathCertificate;
};

type ApiResponse<T> = {
  success: boolean;
  data: T;
  message?: string;
  errors?: unknown;
};

export const ProductionPathReportService = {
  async getProductionPathReport(): Promise<ProductionPathReportData> {
    const response = await apiClient.request('/vr/reports/production-path', { method: 'GET' }) as ApiResponse<ProductionPathReportData> | null;
    if (!response?.success || !response.data) {
      throw new Error(response?.message || 'Production path report is not available.');
    }
    return response.data;
  },

  async generateProductionPathCertificate(): Promise<ProductionPathCertificate> {
    const response = await apiClient.request('/vr/certificates/production-path/generate', { method: 'POST' }) as ApiResponse<ProductionPathCertificate> | null;
    if (!response?.success || !response.data) {
      throw new Error(response?.message || 'Unable to generate production path certificate.');
    }
    return response.data;
  },

  async openProductionPathCertificate(): Promise<void> {
    const token = apiClient.getToken();
    const response = await apiFetch('/vr/certificates/production-path/download', {
      method: 'GET',
      headers: {
        Accept: 'application/pdf,text/html',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Unable to download certificate.' }));
      throw new Error(error.message || 'Unable to download certificate.');
    }

    const contentType = response.headers.get('content-type') ?? '';
    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);

    // Determine filename from Content-Disposition header or fallback
    const disposition = response.headers.get('content-disposition') ?? '';
    const filenameMatch = disposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
    const filename = filenameMatch
      ? filenameMatch[1].replace(/['"]/g, '')
      : contentType.includes('pdf')
        ? 'PharmVR_Certificate.pdf'
        : 'PharmVR_Certificate.html';

    // Trigger download via anchor element
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);

    window.setTimeout(() => window.URL.revokeObjectURL(url), 60_000);
  },
};
