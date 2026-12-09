import { adminRequest } from "./api";

export type ModuleStatus = "active" | "inactive";
export type ModuleType = "production" | "support" | "general";

export type AdminModule = {
  id: number;
  title: string;
  slug: string;
  description: string | null;
  type: ModuleType;
  status: ModuleStatus;
  order: number | null;
  scene_slug: string | null;
  difficulty: string | null;
  estimated_duration: number | null;
  cover_image_url: string | null;
  created_at: string | null;
  updated_at: string | null;
};

export type AdminModuleSceneSummary = {
  id: number;
  title: string;
  slug: string;
  status: ModuleStatus;
  order: number | null;
};

export type AdminModuleDetail = AdminModule & {
  learning_objectives: string[];
  cpob_mapping: string[];
  scenes: AdminModuleSceneSummary[];
};

export type PaginationMeta = {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
};

export type ModulesQuery = {
  search?: string;
  status?: ModuleStatus | "";
  type?: ModuleType | "";
  page?: number;
  per_page?: number;
};

export type ModuleUpdatePayload = Partial<{
  title: string;
  description: string | null;
  status: ModuleStatus;
  difficulty: string | null;
  estimated_duration: number | null;
  order: number | null;
  scene_slug: string | null;
}>;

type ApiEnvelope<T, M = Record<string, unknown>> = {
  success: boolean;
  message: string;
  data: T;
  meta: M;
  errors: Record<string, string[]> | null;
};

function buildQuery(params: ModulesQuery): string {
  const query = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") {
      query.set(key, String(value));
    }
  });

  return query.toString();
}

export async function fetchAdminModules(
  params: ModulesQuery = {}
): Promise<{ modules: AdminModule[]; meta: PaginationMeta }> {
  const query = buildQuery(params);
  const response = await adminRequest<ApiEnvelope<AdminModule[], PaginationMeta>>(
    `/admin/modules${query ? `?${query}` : ""}`
  );

  return {
    modules: response.data,
    meta: response.meta,
  };
}

export async function fetchAdminModuleDetail(
  moduleId: string | number
): Promise<AdminModuleDetail> {
  const response = await adminRequest<ApiEnvelope<AdminModuleDetail>>(
    `/admin/modules/${moduleId}`
  );

  return response.data;
}

export async function updateAdminModule(
  moduleId: string | number,
  payload: ModuleUpdatePayload
): Promise<AdminModuleDetail> {
  const response = await adminRequest<ApiEnvelope<AdminModuleDetail>>(
    `/admin/modules/${moduleId}`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    }
  );

  return response.data;
}
