import { adminRequest } from "./api";
import type { PaginationMeta, UserRole, UserStatus } from "./users";

export type { PaginationMeta } from "./users";

export type CohortStatus = "active" | "inactive";
export type CohortMemberRole = "student" | "instructor";

export type AdminCohort = {
  id: number;
  name: string;
  code: string | null;
  description: string | null;
  status: CohortStatus;
  student_count: number;
  instructor_count: number;
  created_at: string | null;
  updated_at: string | null;
};

export type CohortMember = {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  role_in_cohort: CohortMemberRole;
};

export type AdminCohortDetail = AdminCohort & {
  members: CohortMember[];
};

export type CohortQuery = {
  search?: string;
  status?: CohortStatus | "";
  page?: number;
  per_page?: number;
};

export type CohortPayload = {
  name: string;
  code?: string | null;
  description?: string | null;
  status?: CohortStatus;
};

type ApiEnvelope<T, M = Record<string, unknown>> = {
  success: boolean;
  message: string;
  data: T;
  meta: M;
  errors: Record<string, string[]> | null;
};

function buildQuery(params: CohortQuery): string {
  const query = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") {
      query.set(key, String(value));
    }
  });

  return query.toString();
}

export async function fetchAdminCohorts(
  params: CohortQuery = {}
): Promise<{ cohorts: AdminCohort[]; meta: PaginationMeta }> {
  const query = buildQuery(params);
  const response = await adminRequest<ApiEnvelope<AdminCohort[], PaginationMeta>>(
    `/admin/cohorts${query ? `?${query}` : ""}`
  );

  return {
    cohorts: response.data,
    meta: response.meta,
  };
}

export async function createAdminCohort(payload: CohortPayload): Promise<AdminCohort> {
  const response = await adminRequest<ApiEnvelope<AdminCohort>>("/admin/cohorts", {
    method: "POST",
    body: JSON.stringify(payload),
  });

  return response.data;
}

export async function fetchAdminCohortDetail(
  cohortId: string | number
): Promise<AdminCohortDetail> {
  const response = await adminRequest<ApiEnvelope<AdminCohortDetail>>(
    `/admin/cohorts/${cohortId}`
  );

  return response.data;
}

export async function updateAdminCohort(
  cohortId: string | number,
  payload: CohortPayload
): Promise<AdminCohortDetail> {
  const response = await adminRequest<ApiEnvelope<AdminCohortDetail>>(
    `/admin/cohorts/${cohortId}`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    }
  );

  return response.data;
}

export async function addCohortMember(
  cohortId: string | number,
  userId: string,
  roleInCohort: CohortMemberRole
): Promise<CohortMember[]> {
  const response = await adminRequest<ApiEnvelope<CohortMember[]>>(
    `/admin/cohorts/${cohortId}/members`,
    {
      method: "POST",
      body: JSON.stringify({
        user_id: Number(userId),
        role_in_cohort: roleInCohort,
      }),
    }
  );

  return response.data;
}

export async function removeCohortMember(
  cohortId: string | number,
  userId: string | number
): Promise<CohortMember[]> {
  const response = await adminRequest<ApiEnvelope<CohortMember[]>>(
    `/admin/cohorts/${cohortId}/members/${userId}`,
    {
      method: "DELETE",
    }
  );

  return response.data;
}
