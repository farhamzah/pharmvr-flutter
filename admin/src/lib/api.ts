const DEFAULT_API_BASE_URL = "http://127.0.0.1:8000/api/v1";

export const ADMIN_TOKEN_STORAGE_KEY = "pharmvr_admin_token";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || DEFAULT_API_BASE_URL;

export type ApiErrorShape = {
  status: number;
  message: string;
  errors?: Record<string, string[]>;
};

export class AdminApiError extends Error {
  status: number;
  errors?: Record<string, string[]>;

  constructor(error: ApiErrorShape) {
    super(error.message);
    this.name = "AdminApiError";
    this.status = error.status;
    this.errors = error.errors;
  }
}

export function getAdminToken(): string | null {
  if (typeof window === "undefined") {
    return null;
  }

  return window.localStorage.getItem(ADMIN_TOKEN_STORAGE_KEY);
}

export function setAdminToken(token: string): void {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(ADMIN_TOKEN_STORAGE_KEY, token);
}

export function clearAdminToken(): void {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.removeItem(ADMIN_TOKEN_STORAGE_KEY);
}

type AdminRequestOptions = RequestInit & {
  token?: string | null;
};

function buildUrl(path: string): string {
  if (path.startsWith("http")) {
    return path;
  }

  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${API_BASE_URL.replace(/\/$/, "")}${normalizedPath}`;
}

function normalizeApiError(status: number, payload: unknown): ApiErrorShape {
  if (payload && typeof payload === "object") {
    const body = payload as {
      message?: unknown;
      error?: unknown;
      errors?: Record<string, string[]>;
    };

    return {
      status,
      message:
        typeof body.message === "string"
          ? body.message
          : typeof body.error === "string"
            ? body.error
            : `Request failed with status ${status}`,
      errors: body.errors,
    };
  }

  return {
    status,
    message: `Request failed with status ${status}`,
  };
}

export async function adminRequest<T>(
  path: string,
  options: AdminRequestOptions = {}
): Promise<T> {
  const token = options.token ?? getAdminToken();
  const headers = new Headers(options.headers);

  headers.set("Accept", "application/json");

  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(buildUrl(path), {
    ...options,
    credentials: options.credentials ?? "include",
    headers,
  });

  const contentType = response.headers.get("content-type") || "";
  const payload = contentType.includes("application/json")
    ? await response.json().catch(() => null)
    : await response.text().catch(() => null);

  if (response.status === 401) {
    clearAdminToken();
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("pharmvr:admin-unauthorized"));
    }
  }

  if (!response.ok) {
    throw new AdminApiError(normalizeApiError(response.status, payload));
  }

  return payload as T;
}

export type AdminRole = "super_admin" | "admin" | "instructor";

export type AdminUser = {
  id: number | string;
  name: string;
  email: string;
  role: AdminRole;
  permissions?: string[];
};

type CurrentUserEnvelope = {
  data?: Partial<AdminUser> & {
    role?: AdminRole | { name?: AdminRole };
  };
  user?: Partial<AdminUser> & {
    role?: AdminRole | { name?: AdminRole };
  };
};

type CurrentUserCandidate = Partial<AdminUser> & {
  role?: AdminRole | { name?: AdminRole };
};

function resolveRole(role: unknown): AdminRole | null {
  if (role === "super_admin" || role === "admin" || role === "instructor") {
    return role;
  }

  if (role && typeof role === "object" && "name" in role) {
    return resolveRole((role as { name?: unknown }).name);
  }

  return null;
}

export async function fetchCurrentAdminUser(): Promise<AdminUser> {
  const payload = await adminRequest<CurrentUserEnvelope | Partial<AdminUser>>(
    "/auth/me"
  );
  const candidate: CurrentUserCandidate =
    "data" in payload && payload.data
      ? payload.data
      : "user" in payload && payload.user
        ? payload.user
        : (payload as CurrentUserCandidate);
  const role = resolveRole(candidate.role);

  if (!role) {
    throw new AdminApiError({
      status: 403,
      message: "Current user does not have an admin role.",
    });
  }

  return {
    id: candidate.id ?? "unknown",
    name: candidate.name ?? "Admin User",
    email: candidate.email ?? "admin@pharmvr.local",
    role,
    permissions: candidate.permissions ?? [],
  };
}

export async function fetchReport<T>(
  endpoint: string,
  params?: Record<string, string>
): Promise<T> {
  const query = new URLSearchParams();

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value) {
        query.set(key, value);
      }
    });
  }

  const suffix = query.toString() ? `?${query.toString()}` : "";
  return adminRequest<T>(`/admin/reports/${endpoint}${suffix}`);
}

export function getExportCsvUrl(
  report: string,
  params?: Record<string, string>
): string {
  const url = new URL(buildUrl("/admin/reports/export-csv"));
  url.searchParams.set("report", report);

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value) {
        url.searchParams.set(key, value);
      }
    });
  }

  return url.toString();
}
