import { adminRequest } from "./api";
import type { AssessmentType, PaginationMeta } from "./assessments";

export type AttemptStatus = "in_progress" | "completed" | "failed" | "abandoned";
export type PassFilter = "1" | "0" | "";

export type AdminAttempt = {
  id: number;
  user_id: number;
  user_name: string | null;
  user_email: string | null;
  assessment_id: number;
  assessment_title: string | null;
  assessment_type: AssessmentType | null;
  module_id: number | null;
  module_title: string | null;
  module_slug: string | null;
  scene_id: number | null;
  scene_slug: string | null;
  score: number | null;
  passing_score: number | null;
  passed: boolean;
  status: AttemptStatus;
  started_at: string | null;
  completed_at: string | null;
};

export type AttemptAnswer = {
  question_id: number | null;
  question_text: string | null;
  selected_answer: string | null;
  selected_answer_text: string | null;
  correct_answer: string | null;
  correct_answer_text: string | null;
  is_correct: boolean;
  score: number;
  explanation: string | null;
};

export type AdminAttemptDetail = AdminAttempt & {
  user: {
    id: number;
    name: string | null;
    email: string | null;
  } | null;
  assessment: {
    id: number;
    title: string | null;
    type: AssessmentType | null;
    passing_score: number | null;
  } | null;
  module: {
    id: number;
    title: string | null;
    slug: string | null;
  } | null;
  scene: {
    id: number;
    title: string | null;
    slug: string | null;
  } | null;
  answers: AttemptAnswer[];
};

export type ScoresSummary = {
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

export type AttemptsQuery = {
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

type ApiEnvelope<T, M = Record<string, unknown>> = {
  success: boolean;
  message: string;
  data: T;
  meta: M;
  errors: Record<string, string[]> | null;
};

function buildQuery(params: AttemptsQuery): string {
  const query = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") {
      query.set(key, String(value));
    }
  });

  return query.toString();
}

export async function fetchAdminAttempts(
  params: AttemptsQuery = {}
): Promise<{ attempts: AdminAttempt[]; meta: PaginationMeta }> {
  const query = buildQuery(params);
  const response = await adminRequest<ApiEnvelope<AdminAttempt[], PaginationMeta>>(
    `/admin/attempts${query ? `?${query}` : ""}`
  );

  return {
    attempts: response.data,
    meta: response.meta,
  };
}

export async function fetchAdminAttemptDetail(
  attemptId: string | number
): Promise<AdminAttemptDetail> {
  const response = await adminRequest<ApiEnvelope<AdminAttemptDetail>>(
    `/admin/attempts/${attemptId}`
  );

  return response.data;
}

export async function fetchAdminScoresSummary(
  params: AttemptsQuery = {}
): Promise<ScoresSummary> {
  const query = buildQuery(params);
  const response = await adminRequest<ApiEnvelope<ScoresSummary>>(
    `/admin/scores/summary${query ? `?${query}` : ""}`
  );

  return response.data;
}
