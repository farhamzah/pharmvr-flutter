import { adminRequest } from "./api";
import type { AssessmentStatus, AssessmentType, PaginationMeta } from "./assessments";

export type QuestionUsageScope = AssessmentType | "both";
export type QuestionType = "multiple_choice";

export type QuestionOption = {
  key: string;
  text: string;
};

export type AdminQuestion = {
  id: number;
  assessment_id: number | null;
  assessment_title: string | null;
  module_id: number;
  module_title: string | null;
  module_slug: string | null;
  scene_id: number | null;
  scene_slug: string | null;
  question_text: string;
  type: QuestionType;
  usage_scope: QuestionUsageScope;
  options: QuestionOption[];
  correct_answer: string | null;
  explanation: string | null;
  difficulty: string | null;
  status: AssessmentStatus;
  topic: string | null;
  tag: string | null;
  created_at: string | null;
  updated_at: string | null;
};

export type AdminQuestionDetail = AdminQuestion & {
  model_notes?: Record<string, string>;
};

export type QuestionsQuery = {
  search?: string;
  assessment_id?: number | "";
  module_id?: number | "";
  scene_id?: number | "";
  type?: AssessmentType | "both" | "multiple_choice" | "";
  difficulty?: string;
  status?: AssessmentStatus | "";
  page?: number;
  per_page?: number;
};

export type QuestionMutationPayload = {
  assessment_id?: number;
  question_text?: string;
  type?: QuestionType;
  usage_scope?: QuestionUsageScope;
  options?: QuestionOption[];
  correct_answer?: string;
  explanation?: string | null;
  difficulty?: string | null;
  status?: AssessmentStatus;
  topic?: string | null;
  tag?: string | null;
};

type ApiEnvelope<T, M = Record<string, unknown>> = {
  success: boolean;
  message: string;
  data: T;
  meta: M;
  errors: Record<string, string[]> | null;
};

function buildQuery(params: QuestionsQuery): string {
  const query = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") {
      query.set(key, String(value));
    }
  });

  return query.toString();
}

export async function fetchAdminQuestions(
  params: QuestionsQuery = {}
): Promise<{ questions: AdminQuestion[]; meta: PaginationMeta }> {
  const query = buildQuery(params);
  const response = await adminRequest<ApiEnvelope<AdminQuestion[], PaginationMeta>>(
    `/admin/questions${query ? `?${query}` : ""}`
  );

  return {
    questions: response.data,
    meta: response.meta,
  };
}

export async function fetchAdminQuestionDetail(
  questionId: string | number
): Promise<AdminQuestionDetail> {
  const response = await adminRequest<ApiEnvelope<AdminQuestionDetail>>(
    `/admin/questions/${questionId}`
  );

  return response.data;
}

export async function createAdminQuestion(
  payload: QuestionMutationPayload
): Promise<AdminQuestionDetail> {
  const response = await adminRequest<ApiEnvelope<AdminQuestionDetail>>(
    "/admin/questions",
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );

  return response.data;
}

export async function updateAdminQuestion(
  questionId: string | number,
  payload: QuestionMutationPayload
): Promise<AdminQuestionDetail> {
  const response = await adminRequest<ApiEnvelope<AdminQuestionDetail>>(
    `/admin/questions/${questionId}`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    }
  );

  return response.data;
}
