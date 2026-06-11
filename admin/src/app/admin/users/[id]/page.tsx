"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Save, ShieldAlert } from "lucide-react";
import ErrorState from "@/components/ui/ErrorState";
import LoadingState from "@/components/ui/LoadingState";
import PageHeader from "@/components/ui/PageHeader";
import { getCurrentUser } from "@/lib/auth";
import type { AdminUser } from "@/lib/api";
import {
  type AdminManagedUserDetail,
  type UserRole,
  fetchAdminUserDetail,
  updateAdminUserRole,
} from "@/lib/users";
import styles from "./page.module.css";

const roleOptions: Array<{ label: string; value: UserRole }> = [
  { label: "Student", value: "student" },
  { label: "Instructor", value: "instructor" },
  { label: "Admin", value: "admin" },
  { label: "Super Admin", value: "super_admin" },
];

function formatRole(role: string): string {
  return role
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function formatDate(value: string | null): string {
  if (!value) {
    return "-";
  }

  return new Intl.DateTimeFormat("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function resolveParamId(param: string | string[] | undefined): string {
  if (Array.isArray(param)) {
    return param[0] || "";
  }

  return param || "";
}

export default function AdminUserDetailPage() {
  const params = useParams<{ id: string }>();
  const userId = resolveParamId(params?.id);
  const [user, setUser] = useState<AdminManagedUserDetail | null>(null);
  const [currentUser, setCurrentUser] = useState<AdminUser | null>(null);
  const [selectedRole, setSelectedRole] = useState<UserRole>("student");
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadUser() {
      try {
        setIsLoading(true);
        const [detail, adminUser] = await Promise.all([
          fetchAdminUserDetail(userId),
          getCurrentUser(),
        ]);

        if (isMounted) {
          setUser(detail);
          setSelectedRole(detail.role);
          setCurrentUser(adminUser);
          setError(null);
        }
      } catch (caughtError) {
        if (isMounted) {
          setError(
            caughtError instanceof Error
              ? caughtError.message
              : "Unable to load user detail."
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    if (userId) {
      loadUser();
    }

    return () => {
      isMounted = false;
    };
  }, [userId]);

  const canUpdateRole = useMemo(() => {
    if (!currentUser || !user) {
      return false;
    }

    if (!["super_admin", "admin"].includes(currentUser.role)) {
      return false;
    }

    return !(currentUser.role === "admin" && user.role === "super_admin");
  }, [currentUser, user]);

  const availableRoleOptions = useMemo(() => {
    if (currentUser?.role === "super_admin") {
      return roleOptions;
    }

    return roleOptions.filter((option) => option.value !== "super_admin");
  }, [currentUser]);

  async function handleRoleUpdate(): Promise<void> {
    if (!user || selectedRole === user.role) {
      return;
    }

    try {
      setIsUpdating(true);
      setNotice(null);
      const updatedUser = await updateAdminUserRole(user.id, selectedRole);
      setUser({ ...user, role: updatedUser.role });
      setNotice("User role updated.");
    } catch (caughtError) {
      setNotice(
        caughtError instanceof Error
          ? caughtError.message
          : "Unable to update user role."
      );
    } finally {
      setIsUpdating(false);
    }
  }

  if (isLoading) {
    return <LoadingState label="Loading user detail" />;
  }

  if (error || !user) {
    return (
      <ErrorState
        title="User detail unavailable"
        description={error || "The selected user could not be loaded."}
        action={
          <Link className="btn-primary" href="/admin/users">
            Back to Users
          </Link>
        }
      />
    );
  }

  return (
    <div className={styles.container}>
      <Link href="/admin/users" className={styles.backLink}>
        <ArrowLeft size={16} aria-hidden="true" />
        <span>Back to users</span>
      </Link>

      <PageHeader
        eyebrow="User Detail"
        title={user.name}
        description="Review user identity, role, account status, and learning progress summary from Laravel."
      />

      <section className={styles.profileGrid}>
        <div className={styles.panel}>
          <div className={styles.panelHeader}>
            <h2 className={styles.panelTitle}>Identity</h2>
            <span className={`${styles.statusBadge} ${styles[user.status]}`}>
              {formatRole(user.status)}
            </span>
          </div>
          <dl className={styles.definitionList}>
            <div>
              <dt>Email</dt>
              <dd>{user.email}</dd>
            </div>
            <div>
              <dt>Role</dt>
              <dd>
                <span className={`${styles.roleBadge} ${styles[user.role]}`}>
                  {formatRole(user.role)}
                </span>
              </dd>
            </div>
            <div>
              <dt>Created</dt>
              <dd>{formatDate(user.created_at)}</dd>
            </div>
            <div>
              <dt>Updated</dt>
              <dd>{formatDate(user.updated_at)}</dd>
            </div>
            <div>
              <dt>Last Login</dt>
              <dd>{formatDate(user.last_login_at)}</dd>
            </div>
          </dl>
        </div>

        <div className={styles.panel}>
          <div className={styles.panelHeader}>
            <h2 className={styles.panelTitle}>Role Management</h2>
            {!canUpdateRole ? (
              <span className={styles.readOnlyBadge}>Read only</span>
            ) : null}
          </div>

          {canUpdateRole ? (
            <div className={styles.roleEditor}>
              <label htmlFor="role-select">Assigned role</label>
              <select
                id="role-select"
                value={selectedRole}
                onChange={(event) => setSelectedRole(event.target.value as UserRole)}
                className={styles.select}
              >
                {availableRoleOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className={styles.saveButton}
                disabled={selectedRole === user.role || isUpdating}
                onClick={handleRoleUpdate}
              >
                <Save size={16} aria-hidden="true" />
                <span>{isUpdating ? "Saving" : "Save role"}</span>
              </button>
              {notice ? <p className={styles.notice}>{notice}</p> : null}
            </div>
          ) : (
            <div className={styles.readOnlyNotice}>
              <ShieldAlert size={18} aria-hidden="true" />
              <p>
                Instructors can view users but cannot update roles. Admin users also
                cannot change a super_admin account.
              </p>
            </div>
          )}
        </div>
      </section>

      <section className={styles.progressPanel}>
        <div>
          <p className={styles.metricValue}>
            {user.progress_summary.completed_modules}
          </p>
          <p className={styles.metricLabel}>completed modules</p>
        </div>
        <div>
          <p className={styles.metricValue}>
            {user.progress_summary.completed_scenes}
          </p>
          <p className={styles.metricLabel}>completed VR scenes</p>
        </div>
        <div>
          <p className={styles.metricValue}>
            {user.progress_summary.average_posttest_score}
          </p>
          <p className={styles.metricLabel}>average posttest score</p>
        </div>
      </section>
    </div>
  );
}
