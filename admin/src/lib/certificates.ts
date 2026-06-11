import { adminRequest } from "./api";
import type { PaginationMeta } from "./assessments";
import {
  buildCompletionQuery,
  type BooleanFilter,
  type CompletionQuery,
} from "./completions";

export type CertificateQuery = Omit<CompletionQuery, "module_id" | "scene_id" | "eligible"> & {
  status?: string;
};

export type AdminCertificate = {
  id: number;
  number: string | null;
  title: string | null;
  type: string | null;
  status: string | null;
  issued_at: string | null;
  user: {
    id: number;
    name: string | null;
    email: string | null;
  } | null;
  download_url: null;
};

export type CertificateEligibilityRow = {
  user_id: number;
  user_name: string | null;
  user_email: string | null;
  eligible: boolean;
  completed_required_modules: number;
  total_required_modules: number;
  missing_modules: string[];
  certificate_issued: boolean;
  certificate_id: number | null;
  certificate_number: string | null;
  last_activity_at: string | null;
};

export type CertificateEligibilityQuery = CompletionQuery & {
  eligible?: BooleanFilter;
};

type ApiEnvelope<T, M = Record<string, unknown>> = {
  success: boolean;
  message: string;
  data: T;
  meta: M;
  errors: Record<string, string[]> | null;
};

function buildCertificateQuery(params: CertificateQuery): string {
  const query = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") {
      query.set(key, String(value));
    }
  });

  return query.toString();
}

export async function fetchAdminCertificates(
  params: CertificateQuery = {}
): Promise<{ certificates: AdminCertificate[]; meta: PaginationMeta }> {
  const query = buildCertificateQuery(params);
  const response = await adminRequest<
    ApiEnvelope<AdminCertificate[], PaginationMeta>
  >(`/admin/certificates${query ? `?${query}` : ""}`);

  return {
    certificates: response.data,
    meta: response.meta,
  };
}

export async function fetchAdminCertificateEligibility(
  params: CertificateEligibilityQuery = {}
): Promise<{ eligibility: CertificateEligibilityRow[]; meta: PaginationMeta }> {
  const query = buildCompletionQuery(params);
  const response = await adminRequest<
    ApiEnvelope<CertificateEligibilityRow[], PaginationMeta>
  >(`/admin/certificates/eligibility${query ? `?${query}` : ""}`);

  return {
    eligibility: response.data,
    meta: response.meta,
  };
}
