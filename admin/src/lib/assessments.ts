import { adminRequest } from "./api";

export type AssessmentType = "pretest" | "posttest";
export type AssessmentStatus = "active" | "inactive";

export type AssessmentQuestionSummary = {
  id: number;
  question_text: string;
  usage_scope: AssessmentType | "both";
  difficulty: string | null;
  status: AssessmentStatus;
};

export type AdminAssessment = {
  id: number;
  title: string;
  description: string | null;
  type: AssessmentType;
  module_id: number;
  module_title: string | null;
  module_slug: string | null;
  scene_id: number | null;
  scene_slug: string | null;
  passing_score: number;
  question_count: number;
  number_of_questions_to_take: number;
  time_limit_minutes: number | null;
  status: AssessmentStatus;
  randomize_questions: boolean;
  randomize_options: boolean;
  created_at: string | null;
  updated_at: string | null;
};

export type AdminAssessmentDetail = AdminAssessment & {
  questions: AssessmentQuestionSummary[];
};

export type PaginationMeta = {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
};

export type AssessmentsQuery = {
  search?: string;
  type?: AssessmentType | "";
  module_id?: number | "";
  scene_id?: number | "";
  status?: AssessmentStatus | "";
  page?: number;
  per_page?: number;
};

export type AssessmentUpdatePayload = Partial<{
  title: string;
  description: string | null;
  type: AssessmentType;
  status: AssessmentStatus;
  passing_score: number;
  number_of_questions_to_take: number;
  time_limit_minutes: number | null;
  module_id: number;
  scene_id: number | null;
}>;

type ApiEnvelope<T, M = Record<string, unknown>> = {
  success: boolean;
  message: string;
  data: T;
  meta: M;
  errors: Record<string, string[]> | null;
};

function buildQuery(params: AssessmentsQuery): string {
  const query = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") {
      query.set(key, String(value));
    }
  });

  return query.toString();
}

export async function fetchAdminAssessments(
  params: AssessmentsQuery = {}
): Promise<{ assessments: AdminAssessment[]; meta: PaginationMeta }> {
  const query = buildQuery(params);
  const response = await adminRequest<ApiEnvelope<AdminAssessment[], PaginationMeta>>(
    `/admin/assessments${query ? `?${query}` : ""}`
  );

  return {
    assessments: response.data,
    meta: response.meta,
  };
}

export async function fetchAdminAssessmentDetail(
  assessmentId: string | number
): Promise<AdminAssessmentDetail> {
  const response = await adminRequest<ApiEnvelope<AdminAssessmentDetail>>(
    `/admin/assessments/${assessmentId}`
  );

  return response.data;
}

export async function updateAdminAssessment(
  assessmentId: string | number,
  payload: AssessmentUpdatePayload
): Promise<AdminAssessmentDetail> {
  const response = await adminRequest<ApiEnvelope<AdminAssessmentDetail>>(
    `/admin/assessments/${assessmentId}`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    }
  );

  return response.data;
}
