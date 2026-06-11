"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Filter,
  Search,
  Users,
} from "lucide-react";
import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";
import LoadingState from "@/components/ui/LoadingState";
import PageHeader from "@/components/ui/PageHeader";
import {
  type AdminManagedUser,
  type PaginationMeta,
  type UserRole,
  type UserStatus,
  fetchAdminUsers,
} from "@/lib/users";
import styles from "./users.module.css";

const roleOptions: Array<{ label: string; value: UserRole | "" }> = [
  { label: "All Roles", value: "" },
  { label: "Student", value: "student" },
  { label: "Instructor", value: "instructor" },
  { label: "Admin", value: "admin" },
  { label: "Super Admin", value: "super_admin" },
];

const statusOptions: Array<{ label: string; value: UserStatus | "" }> = [
  { label: "All Statuses", value: "" },
  { label: "Active", value: "active" },
  { label: "Pending", value: "pending" },
  { label: "Suspended", value: "suspended" },
  { label: "Inactive", value: "inactive" },
];

const defaultMeta: PaginationMeta = {
  current_page: 1,
  per_page: 10,
  total: 0,
  last_page: 1,
};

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
  }).format(new Date(value));
}

export default function UserManagementPage() {
  const [users, setUsers] = useState<AdminManagedUser[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>(defaultMeta);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState<UserRole | "">("");
  const [status, setStatus] = useState<UserStatus | "">("");
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    const timeoutId = window.setTimeout(async () => {
      try {
        setIsLoading(true);
        const result = await fetchAdminUsers({
          search,
          role,
          status,
          page,
          per_page: 10,
        });

        if (isMounted) {
          setUsers(result.users);
          setMeta(result.meta);
          setError(null);
        }
      } catch (caughtError) {
        if (isMounted) {
          setError(
            caughtError instanceof Error
              ? caughtError.message
              : "Unable to load admin users."
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }, 250);

    return () => {
      isMounted = false;
      window.clearTimeout(timeoutId);
    };
  }, [search, role, status, page]);

  function handleSearch(value: string): void {
    setSearch(value);
    setPage(1);
  }

  function handleRole(value: string): void {
    setRole(value as UserRole | "");
    setPage(1);
  }

  function handleStatus(value: string): void {
    setStatus(value as UserStatus | "");
    setPage(1);
  }

  if (isLoading && users.length === 0) {
    return <LoadingState label="Loading users" />;
  }

  if (error && users.length === 0) {
    return (
      <ErrorState
        title="Users unavailable"
        description={error}
      />
    );
  }

  return (
    <div className={styles.container}>
      <PageHeader
        eyebrow="Users"
        title="Users and Roles"
        description="Search participants, instructors, admins, and super admins from the Laravel source of truth."
      />

      <section className={styles.toolbar} aria-label="User filters">
        <div className={styles.searchBox}>
          <Search size={18} className={styles.searchIcon} aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(event) => handleSearch(event.target.value)}
            placeholder="Search name or email"
            aria-label="Search users"
          />
        </div>

        <div className={styles.filters}>
          <Filter size={18} aria-hidden="true" />
          <select
            className={styles.select}
            value={role}
            onChange={(event) => handleRole(event.target.value)}
            aria-label="Filter by role"
          >
            {roleOptions.map((option) => (
              <option key={option.label} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <select
            className={styles.select}
            value={status}
            onChange={(event) => handleStatus(event.target.value)}
            aria-label="Filter by status"
          >
            {statusOptions.map((option) => (
              <option key={option.label} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </section>

      <section className={styles.summaryStrip} aria-label="User list summary">
        <div className={styles.summaryIcon}>
          <Users size={20} aria-hidden="true" />
        </div>
        <div>
          <p className={styles.summaryValue}>{meta.total}</p>
          <p className={styles.summaryLabel}>matching users</p>
        </div>
        {isLoading ? <span className={styles.syncLabel}>Refreshing</span> : null}
      </section>

      <section className={styles.tablePanel}>
        {users.length > 0 ? (
          <div className={styles.tableScroller}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Last Login</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <div className={styles.userInfo}>
                        <p className={styles.userName}>{user.name}</p>
                        <p className={styles.userEmail}>{user.email}</p>
                      </div>
                    </td>
                    <td>
                      <span className={`${styles.roleBadge} ${styles[user.role]}`}>
                        {formatRole(user.role)}
                      </span>
                    </td>
                    <td>
                      <span className={`${styles.statusBadge} ${styles[user.status]}`}>
                        {formatRole(user.status)}
                      </span>
                    </td>
                    <td className={styles.mutedCell}>{formatDate(user.created_at)}</td>
                    <td className={styles.mutedCell}>{formatDate(user.last_login_at)}</td>
                    <td>
                      <Link
                        href={`/admin/users/${user.id}`}
                        className={styles.detailLink}
                        aria-label={`View ${user.name}`}
                      >
                        <Eye size={16} aria-hidden="true" />
                        <span>View</span>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            title="No users found"
            description="Adjust the search or filters to find matching PharmVR users."
          />
        )}
      </section>

      <nav className={styles.pagination} aria-label="Users pagination">
        <button
          type="button"
          className={styles.pageButton}
          onClick={() => setPage((current) => Math.max(1, current - 1))}
          disabled={meta.current_page <= 1 || isLoading}
        >
          <ChevronLeft size={16} aria-hidden="true" />
          <span>Previous</span>
        </button>
        <span className={styles.pageStatus}>
          Page {meta.current_page} of {meta.last_page || 1}
        </span>
        <button
          type="button"
          className={styles.pageButton}
          onClick={() => setPage((current) => Math.min(meta.last_page, current + 1))}
          disabled={meta.current_page >= meta.last_page || isLoading}
        >
          <span>Next</span>
          <ChevronRight size={16} aria-hidden="true" />
        </button>
      </nav>
    </div>
  );
}
