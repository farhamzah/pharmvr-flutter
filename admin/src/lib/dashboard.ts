import { adminRequest } from "./api";

export type DashboardMetrics = {
  active_users: number;
  active_vr_sessions: number;
  completion_rate: number;
  average_pretest_score: number;
  average_posttest_score: number;
  certificate_eligible: number;
};

export type DashboardVrSession = {
  id: number;
  user: {
    id: number;
    name: string;
    email: string;
  } | null;
  scene: {
    id: number;
    slug: string;
    title: string;
  } | null;
  module: {
    id: number;
    slug: string;
    title: string;
  } | null;
  status: string;
  platform: string | null;
  progress_percentage: number;
  started_at: string | null;
  completed_at: string | null;
  duration_seconds: number | null;
};

export type DashboardAssessmentAttempt = {
  id: number;
  user: {
    id: number;
    name: string;
    email: string;
  } | null;
  assessment: {
    id: number;
    title: string;
    type: "pretest" | "posttest" | string;
    module_id: number;
  } | null;
  score: number | null;
  passed: boolean;
  status: string;
  started_at: string | null;
  completed_at: string | null;
};

export type DashboardSystemHealth = {
  api: "ok" | "failed" | string;
  database: "ok" | "failed" | string;
  queue: "ok" | "failed" | "unknown" | string;
};

export type AdminDashboardSummary = {
  metrics: DashboardMetrics;
  latest_vr_sessions: DashboardVrSession[];
  latest_assessment_attempts: DashboardAssessmentAttempt[];
  system_health: DashboardSystemHealth;
};

type DashboardSummaryEnvelope = {
  success: boolean;
  message: string;
  data: AdminDashboardSummary;
  meta: Record<string, unknown>;
  errors: Record<string, string[]> | null;
};

export async function fetchAdminDashboardSummary(): Promise<AdminDashboardSummary> {
  const response = await adminRequest<DashboardSummaryEnvelope>(
    "/admin/dashboard/summary"
  );

  return response.data;
}
