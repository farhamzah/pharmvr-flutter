import {
  AdminApiError,
  adminRequest,
  clearAdminToken,
  getAdminToken,
  setAdminToken,
  type AdminRole,
  type AdminUser,
} from "./api";

type ApiEnvelope<T> = {
  success: boolean;
  message: string;
  data: T;
  meta: unknown;
  errors: Record<string, string[]> | null;
};

type BackendUser = Partial<AdminUser> & {
  role?: AdminRole | { name?: AdminRole };
  roles?: Array<AdminRole | { name?: AdminRole }>;
};

type LoginResponseData = {
  user: BackendUser;
  token: string;
};

const allowedAdminRoles: AdminRole[] = ["super_admin", "admin", "instructor"];

function resolveRoleFromValue(role: unknown): AdminRole | null {
  if (role === "super_admin" || role === "admin" || role === "instructor") {
    return role;
  }

  if (role && typeof role === "object" && "name" in role) {
    return resolveRoleFromValue((role as { name?: unknown }).name);
  }

  return null;
}

function resolveRole(user: BackendUser): AdminRole | null {
  const primaryRole = resolveRoleFromValue(user.role);

  if (primaryRole) {
    return primaryRole;
  }

  if (Array.isArray(user.roles)) {
    for (const role of user.roles) {
      const resolved = resolveRoleFromValue(role);
      if (resolved) {
        return resolved;
      }
    }
  }

  return null;
}

export function isAllowedAdminRole(user: Pick<AdminUser, "role"> | null): boolean {
  return Boolean(user && allowedAdminRoles.includes(user.role));
}

function toAdminUser(user: BackendUser): AdminUser {
  const role = resolveRole(user);

  if (!role) {
    throw new AdminApiError({
      status: 403,
      message: "Current user does not have an allowed admin role.",
    });
  }

  return {
    id: user.id ?? "unknown",
    name: user.name ?? "Admin User",
    email: user.email ?? "admin@pharmvr.local",
    role,
    permissions: user.permissions ?? [],
  };
}

export function getToken(): string | null {
  return getAdminToken();
}

export function setToken(token: string): void {
  setAdminToken(token);
}

export function clearToken(): void {
  clearAdminToken();
}

export async function login(email: string, password: string): Promise<AdminUser> {
  const response = await adminRequest<ApiEnvelope<LoginResponseData>>("/auth/login", {
    method: "POST",
    body: JSON.stringify({
      email,
      password,
      device_name: "pharmvr-admin",
    }),
    token: null,
  });

  const token = response.data?.token;

  if (!token) {
    throw new AdminApiError({
      status: 500,
      message: "Login response did not include an access token.",
    });
  }

  setToken(token);

  try {
    const user = toAdminUser(response.data.user);

    if (!isAllowedAdminRole(user)) {
      clearToken();
      throw new AdminApiError({
        status: 403,
        message: "Your account is not allowed to access the admin panel.",
      });
    }

    return user;
  } catch (error) {
    clearToken();
    throw error;
  }
}

export async function getCurrentUser(): Promise<AdminUser> {
  const token = getToken();

  if (!token) {
    throw new AdminApiError({
      status: 401,
      message: "Admin token was not found.",
    });
  }

  const response = await adminRequest<ApiEnvelope<BackendUser>>("/auth/me");
  const user = toAdminUser(response.data);

  if (!isAllowedAdminRole(user)) {
    throw new AdminApiError({
      status: 403,
      message: "Your account is not allowed to access the admin panel.",
    });
  }

  return user;
}

export async function logout(): Promise<void> {
  const token = getToken();

  try {
    if (token) {
      await adminRequest<ApiEnvelope<null>>("/auth/logout", {
        method: "POST",
      });
    }
  } finally {
    clearToken();
  }
}
