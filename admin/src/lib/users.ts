import { adminRequest } from "./api";

export type UserRole = "student" | "instructor" | "admin" | "super_admin";
export type UserStatus = "active" | "pending" | "suspended" | "inactive";

export type AdminManagedUser = {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  created_at: string | null;
  updated_at?: string | null;
  last_login_at: string | null;
};

export type UserProgressSummary = {
  completed_modules: number;
  completed_scenes: number;
  average_posttest_score: number;
};

export type AdminManagedUserDetail = AdminManagedUser & {
  updated_at: string | null;
  progress_summary: UserProgressSummary;
};

export type UsersQuery = {
  search?: string;
  role?: UserRole | "";
  status?: UserStatus | "";
  page?: number;
  per_page?: number;
};

export type PaginationMeta = {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
};

type ApiEnvelope<T, M = Record<string, unknown>> = {
  success: boolean;
  message: string;
  data: T;
  meta: M;
  errors: Record<string, string[]> | null;
};

function buildQuery(params: UsersQuery): string {
  const query = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") {
      query.set(key, String(value));
    }
  });

  return query.toString();
}

export async function fetchAdminUsers(
  params: UsersQuery = {}
): Promise<{ users: AdminManagedUser[]; meta: PaginationMeta }> {
  const query = buildQuery(params);
  const response = await adminRequest<ApiEnvelope<AdminManagedUser[], PaginationMeta>>(
    `/admin/users${query ? `?${query}` : ""}`
  );

  return {
    users: response.data,
    meta: response.meta,
  };
}

export async function fetchAdminUserDetail(
  userId: string | number
): Promise<AdminManagedUserDetail> {
  const response = await adminRequest<ApiEnvelope<AdminManagedUserDetail>>(
    `/admin/users/${userId}`
  );

  return response.data;
}

export async function updateAdminUserRole(
  userId: string | number,
  role: UserRole
): Promise<Pick<AdminManagedUser, "id" | "name" | "email" | "role">> {
  const response = await adminRequest<
    ApiEnvelope<Pick<AdminManagedUser, "id" | "name" | "email" | "role">>
  >(`/admin/users/${userId}/role`, {
    method: "PATCH",
    body: JSON.stringify({ role }),
  });

  return response.data;
}
