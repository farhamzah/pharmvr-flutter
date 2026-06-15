import { adminRequest } from "./api";

export type VrSceneContentStatus = "draft" | "published" | "archived";

export type PaginationMeta = {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
};

export type AdminVrSceneContent = {
  id: number;
  scene_slug: string;
  content_key: string;
  content_type: string;
  locale: string;
  title: string;
  subtitle: string | null;
  sort_order: number;
  is_active: boolean;
  status: VrSceneContentStatus;
  version: number;
  created_at: string | null;
  updated_at: string | null;
};

export type AdminVrSceneContentDetail = AdminVrSceneContent & {
  body: string | null;
  items_json: unknown[];
  metadata_json: Record<string, unknown>;
};

export type VrSceneContentQuery = {
  search?: string;
  scene_slug?: string;
  content_key?: string;
  locale?: string;
  status?: VrSceneContentStatus | "";
  page?: number;
  per_page?: number;
};

export type VrSceneContentPayload = {
  scene_slug: string;
  content_key: string;
  content_type: string;
  locale: string;
  title: string;
  subtitle?: string | null;
  body?: string | null;
  items_json?: unknown[] | null;
  metadata_json?: Record<string, unknown> | null;
  sort_order?: number;
  is_active?: boolean;
  status?: VrSceneContentStatus;
  version?: number;
};

type ApiEnvelope<T, M = Record<string, unknown>> = {
  success: boolean;
  message: string;
  data: T;
  meta: M;
  errors: Record<string, string[]> | null;
};

function buildQuery(params: VrSceneContentQuery): string {
  const query = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") {
      query.set(key, String(value));
    }
  });

  return query.toString();
}

export async function fetchAdminVrSceneContents(
  params: VrSceneContentQuery = {}
): Promise<{ contents: AdminVrSceneContent[]; meta: PaginationMeta }> {
  const query = buildQuery(params);
  const response = await adminRequest<
    ApiEnvelope<AdminVrSceneContent[], PaginationMeta>
  >(`/admin/vr-scene-contents${query ? `?${query}` : ""}`);

  return {
    contents: response.data,
    meta: response.meta,
  };
}

export async function fetchAdminVrSceneContentDetail(
  contentId: string | number
): Promise<AdminVrSceneContentDetail> {
  const response = await adminRequest<ApiEnvelope<AdminVrSceneContentDetail>>(
    `/admin/vr-scene-contents/${contentId}`
  );

  return response.data;
}

export async function createAdminVrSceneContent(
  payload: VrSceneContentPayload
): Promise<AdminVrSceneContentDetail> {
  const response = await adminRequest<ApiEnvelope<AdminVrSceneContentDetail>>(
    "/admin/vr-scene-contents",
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );

  return response.data;
}

export async function updateAdminVrSceneContent(
  contentId: string | number,
  payload: Partial<VrSceneContentPayload>
): Promise<AdminVrSceneContentDetail> {
  const response = await adminRequest<ApiEnvelope<AdminVrSceneContentDetail>>(
    `/admin/vr-scene-contents/${contentId}`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    }
  );

  return response.data;
}
