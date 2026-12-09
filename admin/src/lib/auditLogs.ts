import { adminRequest } from "./api";
import type { PaginationMeta } from "./assessments";

export type AuditLogActor = {
  id: number;
  name: string | null;
  email: string | null;
  role: string | null;
};

export type AuditLogChanges = Record<string, unknown>;

export type AdminAuditLog = {
  id: number;
  action: string;
  actor_id: number | null;
  actor: AuditLogActor | null;
  target_type: string | null;
  target_id: number | null;
  target_label: string | null;
  ip_address: string | null;
  user_agent: string | null;
  created_at: string | null;
};

export type AdminAuditLogDetail = AdminAuditLog & {
  before_changes: AuditLogChanges | null;
  after_changes: AuditLogChanges | null;
};

export type AuditLogsQuery = {
  search?: string;
  actor_id?: number | "";
  action?: string;
  target_type?: string;
  target_id?: number | "";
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

function buildQuery(params: AuditLogsQuery): string {
  const query = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") {
      query.set(key, String(value));
    }
  });

  return query.toString();
}

export async function fetchAdminAuditLogs(
  params: AuditLogsQuery = {}
): Promise<{ auditLogs: AdminAuditLog[]; meta: PaginationMeta }> {
  const query = buildQuery(params);
  const response = await adminRequest<ApiEnvelope<AdminAuditLog[], PaginationMeta>>(
    `/admin/audit-logs${query ? `?${query}` : ""}`
  );

  return {
    auditLogs: response.data,
    meta: response.meta,
  };
}

export async function fetchAdminAuditLogDetail(
  auditLogId: string | number
): Promise<AdminAuditLogDetail> {
  const response = await adminRequest<ApiEnvelope<AdminAuditLogDetail>>(
    `/admin/audit-logs/${auditLogId}`
  );

  return response.data;
}
