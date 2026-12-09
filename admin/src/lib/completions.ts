import { adminRequest } from "./api";
import type { PaginationMeta } from "./assessments";

export type CompletionStatusFilter = "completed" | "incomplete" | "";
export type BooleanFilter = "1" | "0" | "";

export type CompletionQuery = {
  search?: string;
  user_id?: number | "";
  module_id?: number | "";
  scene_id?: number | "";
  status?: CompletionStatusFilter;
  eligible?: BooleanFilter;
  issued?: BooleanFilter;
  date_from?: string;
  date_to?: string;
  page?: number;
  per_page?: number;
};

export type CompletionSummaryRow = {
  user_id: number;
  user_name: string | null;
  user_email: string | null;
  completed_modules: number;
  required_modules: number;
  completed_scenes: number;
  required_scenes: number;
  completion_rate: number;
  certificate_eligible: boolean;
  certificate_issued: boolean;
  certificate_id: number | null;
  certificate_number: string | null;
  last_activity_at: string | null;
};

export type ModuleCompletionRow = {
  module_id: number;
  module_title: string | null;
  module_slug: string | null;
  scene_id: number | null;
  scene_slug: string | null;
  pretest_completed: boolean;
  pretest_passed: boolean;
  vr_status: "not_started" | "in_progress" | "completed" | "failed";
  vr_completed: boolean;
  posttest_completed: boolean;
  posttest_passed: boolean;
  is_completed: boolean;
  last_score: number | null;
  last_activity_at: string | null;
};

export type CompletionDetail = {
  user: {
    id: number;
    name: string | null;
    email: string | null;
  };
  summary: Omit<
    CompletionSummaryRow,
    "user_id" | "user_name" | "user_email" | "certificate_id" | "certificate_number"
  >;
  modules: ModuleCompletionRow[];
  certificate: {
    id: number | null;
    number: string | null;
    status: string | null;
    issued_at: string | null;
    download_url: null;
  };
};

type ApiEnvelope<T, M = Record<string, unknown>> = {
  success: boolean;
  message: string;
  data: T;
  meta: M;
  errors: Record<string, string[]> | null;
};

export function buildCompletionQuery(params: CompletionQuery): string {
  const query = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") {
      query.set(key, String(value));
    }
  });

  return query.toString();
}

export async function fetchAdminCompletions(
  params: CompletionQuery = {}
): Promise<{ completions: CompletionSummaryRow[]; meta: PaginationMeta }> {
  const query = buildCompletionQuery(params);
  const response = await adminRequest<
    ApiEnvelope<CompletionSummaryRow[], PaginationMeta>
  >(`/admin/completions${query ? `?${query}` : ""}`);

  return {
    completions: response.data,
    meta: response.meta,
  };
}

export async function fetchAdminCompletionDetail(
  userId: string | number
): Promise<CompletionDetail> {
  const response = await adminRequest<ApiEnvelope<CompletionDetail>>(
    `/admin/completions/${userId}`
  );

  return response.data;
}
