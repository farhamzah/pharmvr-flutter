import { adminRequest } from "./api";
import type { ModuleStatus, ModuleType, PaginationMeta } from "./modules";

export type AdminScene = {
  id: number;
  name: string;
  title: string;
  slug: string;
  description: string | null;
  type: ModuleType;
  status: ModuleStatus;
  order: number | null;
  module_id: number;
  module_slug: string | null;
  module_title: string | null;
  difficulty: string | null;
  estimated_duration_minutes: number | null;
  created_at: string | null;
  updated_at: string | null;
};

export type AdminSceneDetail = AdminScene & {
  learning_objectives: string[];
  priority: string | null;
  environment_asset: string | null;
  required_previous_scene_id: number | null;
};

export type ScenesQuery = {
  search?: string;
  status?: ModuleStatus | "";
  type?: ModuleType | "";
  page?: number;
  per_page?: number;
};

export type SceneUpdatePayload = Partial<{
  name: string;
  title: string;
  description: string | null;
  status: ModuleStatus;
  difficulty: string | null;
  estimated_duration_minutes: number | null;
  order: number | null;
  module_slug: string | null;
}>;

type ApiEnvelope<T, M = Record<string, unknown>> = {
  success: boolean;
  message: string;
  data: T;
  meta: M;
  errors: Record<string, string[]> | null;
};

function buildQuery(params: ScenesQuery): string {
  const query = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") {
      query.set(key, String(value));
    }
  });

  return query.toString();
}

export async function fetchAdminScenes(
  params: ScenesQuery = {}
): Promise<{ scenes: AdminScene[]; meta: PaginationMeta }> {
  const query = buildQuery(params);
  const response = await adminRequest<ApiEnvelope<AdminScene[], PaginationMeta>>(
    `/admin/scenes${query ? `?${query}` : ""}`
  );

  return {
    scenes: response.data,
    meta: response.meta,
  };
}

export async function fetchAdminSceneDetail(
  sceneId: string | number
): Promise<AdminSceneDetail> {
  const response = await adminRequest<ApiEnvelope<AdminSceneDetail>>(
    `/admin/scenes/${sceneId}`
  );

  return response.data;
}

export async function updateAdminScene(
  sceneId: string | number,
  payload: SceneUpdatePayload
): Promise<AdminSceneDetail> {
  const response = await adminRequest<ApiEnvelope<AdminSceneDetail>>(
    `/admin/scenes/${sceneId}`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    }
  );

  return response.data;
}
