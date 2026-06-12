"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Filter,
  GraduationCap,
  Plus,
  Search,
} from "lucide-react";
import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";
import LoadingState from "@/components/ui/LoadingState";
import PageHeader from "@/components/ui/PageHeader";
import type { AdminUser } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import {
  type AdminCohort,
  type CohortStatus,
  type PaginationMeta,
  createAdminCohort,
  fetchAdminCohorts,
} from "@/lib/cohorts";
import styles from "./cohorts.module.css";

const defaultMeta: PaginationMeta = {
  current_page: 1,
  per_page: 10,
  total: 0,
  last_page: 1,
};

const statusOptions: Array<{ label: string; value: CohortStatus | "" }> = [
  { label: "All Statuses", value: "" },
  { label: "Active", value: "active" },
  { label: "Inactive", value: "inactive" },
];

function formatLabel(value: string | null): string {
  if (!value) {
    return "-";
  }

  return value
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export default function AdminCohortsPage() {
  const [cohorts, setCohorts] = useState<AdminCohort[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>(defaultMeta);
  const [currentUser, setCurrentUser] = useState<AdminUser | null>(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<CohortStatus | "">("");
  const [page, setPage] = useState(1);
  const [newName, setNewName] = useState("");
  const [newCode, setNewCode] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const canManage = useMemo(
    () => Boolean(currentUser && ["super_admin", "admin"].includes(currentUser.role)),
    [currentUser]
  );

  useEffect(() => {
    let isMounted = true;
    const timeoutId = window.setTimeout(async () => {
      try {
        setIsLoading(true);
        const [result, adminUser] = await Promise.all([
          fetchAdminCohorts({ search, status, page, per_page: 10 }),
          getCurrentUser(),
        ]);

        if (isMounted) {
          setCohorts(result.cohorts);
          setMeta(result.meta);
          setCurrentUser(adminUser);
          setError(null);
        }
      } catch (caughtError) {
        if (isMounted) {
          setError(
            caughtError instanceof Error
              ? caughtError.message
              : "Unable to load cohorts."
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
  }, [search, status, page]);

  async function handleCreate(): Promise<void> {
    if (!canManage || !newName.trim()) {
      return;
    }

    try {
      setIsCreating(true);
      setNotice(null);
      await createAdminCohort({
        name: newName.trim(),
        code: newCode.trim() === "" ? null : newCode.trim(),
        status: "active",
      });
      setNewName("");
      setNewCode("");
      setPage(1);
      const result = await fetchAdminCohorts({ search, status, page: 1, per_page: 10 });
      setCohorts(result.cohorts);
      setMeta(result.meta);
      setNotice("Cohort created.");
    } catch (caughtError) {
      setNotice(
        caughtError instanceof Error ? caughtError.message : "Unable to create cohort."
      );
    } finally {
      setIsCreating(false);
    }
  }

  if (isLoading && cohorts.length === 0) {
    return <LoadingState label="Loading cohorts" />;
  }

  if (error && cohorts.length === 0) {
    return <ErrorState title="Cohorts unavailable" description={error} />;
  }

  return (
    <div className={styles.container}>
      <PageHeader
        eyebrow="Learning Scope"
        title="Cohorts / Classes"
        description="Manage instructor-student cohorts used by Laravel to scope admin monitoring and reporting."
      />

      <section className={styles.toolbar} aria-label="Cohort filters">
        <div className={styles.searchBox}>
          <Search size={18} className={styles.searchIcon} aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Search name, code, or description"
            aria-label="Search cohorts"
          />
        </div>
        <div className={styles.filters}>
          <Filter size={18} aria-hidden="true" />
          <select
            className={styles.select}
            value={status}
            onChange={(event) => {
              setStatus(event.target.value as CohortStatus | "");
              setPage(1);
            }}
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

      <section className={styles.summaryStrip} aria-label="Cohort summary">
        <div className={styles.summaryIcon}>
          <GraduationCap size={20} aria-hidden="true" />
        </div>
        <div>
          <p className={styles.summaryValue}>{meta.total}</p>
          <p className={styles.summaryLabel}>matching cohorts</p>
        </div>
        {isLoading ? <span className={styles.syncLabel}>Refreshing</span> : null}
      </section>

      {canManage ? (
        <section className={styles.createPanel} aria-label="Create cohort">
          <input
            value={newName}
            onChange={(event) => setNewName(event.target.value)}
            placeholder="Cohort name"
            aria-label="Cohort name"
          />
          <input
            value={newCode}
            onChange={(event) => setNewCode(event.target.value)}
            placeholder="Optional code"
            aria-label="Cohort code"
          />
          <button
            type="button"
            className={styles.primaryButton}
            onClick={handleCreate}
            disabled={!newName.trim() || isCreating}
          >
            <Plus size={16} aria-hidden="true" />
            <span>{isCreating ? "Creating" : "Create"}</span>
          </button>
          {notice ? <p className={styles.notice}>{notice}</p> : null}
        </section>
      ) : (
        <section className={styles.readOnlyNotice}>
          Instructors can view assigned cohorts but cannot create or edit cohorts.
        </section>
      )}

      <section className={styles.tablePanel}>
        {cohorts.length > 0 ? (
          <div className={styles.tableScroller}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Cohort</th>
                  <th>Status</th>
                  <th>Students</th>
                  <th>Instructors</th>
                  <th>Updated</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {cohorts.map((cohort) => (
                  <tr key={cohort.id}>
                    <td>
                      <div className={styles.primaryInfo}>
                        <p className={styles.primaryName}>{cohort.name}</p>
                        <p className={styles.mutedCell}>{cohort.code ?? "-"}</p>
                      </div>
                    </td>
                    <td>
                      <span className={`${styles.badge} ${styles[cohort.status]}`}>
                        {formatLabel(cohort.status)}
                      </span>
                    </td>
                    <td className={styles.mutedCell}>{cohort.student_count}</td>
                    <td className={styles.mutedCell}>{cohort.instructor_count}</td>
                    <td className={styles.mutedCell}>
                      {cohort.updated_at ? new Date(cohort.updated_at).toLocaleDateString() : "-"}
                    </td>
                    <td>
                      <Link
                        href={`/admin/cohorts/${cohort.id}`}
                        className={styles.detailLink}
                        aria-label={`View ${cohort.name}`}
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
            title="No cohorts found"
            description="Adjust filters or create a cohort for instructor class scoping."
          />
        )}
      </section>

      <nav className={styles.pagination} aria-label="Cohorts pagination">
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
