import {
  AdminApiError,
  API_BASE_URL,
  adminRequest,
  clearAdminToken,
  getAdminToken,
} from "./api";
import type { AssessmentType, PaginationMeta } from "./assessments";
import type { AttemptStatus, PassFilter } from "./attempts";

export type ReportsQuery = {
  search?: string;
  user_id?: number | "";
  module_id?: number | "";
  scene_id?: number | "";
  assessment_id?: number | "";
  type?: AssessmentType | "";
  status?: AttemptStatus | "";
  passed?: PassFilter;
  date_from?: string;
  date_to?: string;
  page?: number;
  per_page?: number;
};

export type LearningOutcomesSummary = {
  total_students: number;
  total_attempts: number;
  completed_attempts: number;
  passed_attempts: number;
  failed_attempts: number;
  average_score: number | null;
  average_pretest_score: number | null;
  average_posttest_score: number | null;
  completion_rate: number;
  pass_rate: number;
};

export type ModuleOutcome = {
  module_id: number | null;
  module_title: string | null;
  scene_slug: string | null;
  attempts: number;
  average_score: number | null;
  pass_rate: number;
};

export type AssessmentTypeOutcome = {
  type: AssessmentType | null;
  attempts: number;
  average_score: number | null;
  pass_rate: number;
};

export type LearningOutcomesReport = {
  summary: LearningOutcomesSummary;
  by_module: ModuleOutcome[];
  by_assessment_type: AssessmentTypeOutcome[];
};

export type StudentPerformanceRow = {
  user_id: number;
  user_name: string | null;
  user_email: string | null;
  module_title: string | null;
  scene_slug: string | null;
  assessment_title: string | null;
  assessment_type: AssessmentType | null;
  attempt_id: number;
  score: number | null;
  passing_score: number | null;
  passed: boolean;
  status: AttemptStatus;
  started_at: string | null;
  completed_at: string | null;
};

type ApiEnvelope<T, M = Record<string, unknown>> = {
  success: boolean;
  message: string;
  data: T;
  meta: M;
  errors: Record<string, string[]> | null;
};

function buildQuery(params: ReportsQuery): string {
  const query = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") {
      query.set(key, String(value));
    }
  });

  return query.toString();
}

function buildReportUrl(path: string, params: ReportsQuery = {}): string {
  const query = buildQuery(params);
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;

  return `${API_BASE_URL.replace(/\/$/, "")}${normalizedPath}${
    query ? `?${query}` : ""
  }`;
}

export async function fetchLearningOutcomesReport(
  params: ReportsQuery = {}
): Promise<LearningOutcomesReport> {
  const query = buildQuery(params);
  const response = await adminRequest<ApiEnvelope<LearningOutcomesReport>>(
    `/admin/reports/learning-outcomes${query ? `?${query}` : ""}`
  );

  return response.data;
}

export async function fetchStudentPerformanceReport(
  params: ReportsQuery = {}
): Promise<{ rows: StudentPerformanceRow[]; meta: PaginationMeta }> {
  const query = buildQuery(params);
  const response = await adminRequest<
    ApiEnvelope<StudentPerformanceRow[], PaginationMeta>
  >(`/admin/reports/student-performance${query ? `?${query}` : ""}`);

  return {
    rows: response.data,
    meta: response.meta,
  };
}

export async function downloadStudentPerformanceCsv(
  params: ReportsQuery = {}
): Promise<Blob> {
  const token = getAdminToken();
  const headers = new Headers({ Accept: "text/csv" });

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(
    buildReportUrl("/admin/reports/student-performance/export.csv", params),
    {
      credentials: "include",
      headers,
    }
  );

  if (response.status === 401) {
    clearAdminToken();
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("pharmvr:admin-unauthorized"));
    }
  }

  if (!response.ok) {
    throw new AdminApiError({
      status: response.status,
      message: `CSV export failed with status ${response.status}`,
    });
  }

  return response.blob();
}
