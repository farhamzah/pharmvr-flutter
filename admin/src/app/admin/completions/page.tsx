"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  Filter,
  Percent,
  Search,
  ShieldAlert,
  Users,
} from "lucide-react";
import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";
import LoadingState from "@/components/ui/LoadingState";
import PageHeader from "@/components/ui/PageHeader";
import type { AdminUser } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import type { PaginationMeta } from "@/lib/assessments";
import {
  type BooleanFilter,
  type CompletionStatusFilter,
  type CompletionSummaryRow,
  fetchAdminCompletions,
} from "@/lib/completions";
import styles from "./completions.module.css";

const defaultMeta: PaginationMeta = {
  current_page: 1,
  per_page: 10,
  total: 0,
  last_page: 1,
};

function formatDate(value: string | null): string {
  if (!value) {
    return "-";
  }

  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function formatPercent(value: number): string {
  return `${value}%`;
}

function countWhere(rows: CompletionSummaryRow[], key: keyof CompletionSummaryRow): number {
  return rows.filter((row) => Boolean(row[key])).length;
}

export default function AdminCompletionsPage() {
  const [currentUser, setCurrentUser] = useState<AdminUser | null>(null);
  const [completions, setCompletions] = useState<CompletionSummaryRow[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>(defaultMeta);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<CompletionStatusFilter>("");
  const [eligible, setEligible] = useState<BooleanFilter>("");
  const [issued, setIssued] = useState<BooleanFilter>("");
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadUser() {
      try {
        const adminUser = await getCurrentUser();
        if (isMounted) {
          setCurrentUser(adminUser);
        }
      } catch {
        if (isMounted) {
          setCurrentUser(null);
        }
      }
    }

    loadUser();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;
    const timeoutId = window.setTimeout(async () => {
      try {
        setIsLoading(true);
        const result = await fetchAdminCompletions({
          search,
          status,
          eligible,
          issued,
          page,
          per_page: 10,
        });

        if (isMounted) {
          setCompletions(result.completions);
          setMeta(result.meta);
          setError(null);
        }
      } catch (caughtError) {
        if (isMounted) {
          setError(
            caughtError instanceof Error
              ? caughtError.message
              : "Unable to load completions."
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
  }, [search, status, eligible, issued, page]);

  if (isLoading && completions.length === 0) {
    return <LoadingState label="Loading completions" />;
  }

  if (error && completions.length === 0) {
    return <ErrorState title="Completions unavailable" description={error} />;
  }

  const eligibleCount = countWhere(completions, "certificate_eligible");
  const issuedCount = countWhere(completions, "certificate_issued");
  const averageCompletion =
    completions.length > 0
      ? Math.round(
          completions.reduce((sum, row) => sum + row.completion_rate, 0) /
            completions.length
        )
      : 0;

  return (
    <div className={styles.container}>
      <PageHeader
        eyebrow="Certificates"
        title="Completion Management"
        description="Review learner progress toward production path completion and certificate eligibility."
      />

      {currentUser?.role === "instructor" ? (
        <div className={styles.readOnlyNotice}>
          <ShieldAlert size={18} aria-hidden="true" />
          <p>Instructor access is read-only for completions and certificates.</p>
        </div>
      ) : null}

      {error ? <div className={styles.inlineError}>{error}</div> : null}

      <section className={styles.metrics} aria-label="Completion summary">
        <div className={styles.metricCard}>
          <Users size={18} aria-hidden="true" />
          <div>
            <p>Matching Students</p>
            <strong>{meta.total}</strong>
          </div>
        </div>
        <div className={styles.metricCard}>
          <CheckCircle2 size={18} aria-hidden="true" />
          <div>
            <p>Eligible on Page</p>
            <strong>{eligibleCount}</strong>
          </div>
        </div>
        <div className={styles.metricCard}>
          <Award size={18} aria-hidden="true" />
          <div>
            <p>Issued on Page</p>
            <strong>{issuedCount}</strong>
          </div>
        </div>
        <div className={styles.metricCard}>
          <Percent size={18} aria-hidden="true" />
          <div>
            <p>Avg Completion</p>
            <strong>{formatPercent(averageCompletion)}</strong>
          </div>
        </div>
      </section>

      <section className={styles.toolbar} aria-label="Completion filters">
        <div className={styles.searchBox}>
          <Search size={18} className={styles.searchIcon} aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Search learner name or email"
            aria-label="Search completions"
          />
        </div>
        <div className={styles.filters}>
          <Filter size={18} aria-hidden="true" />
          <select
            className={styles.select}
            value={status}
            onChange={(event) => {
              setStatus(event.target.value as CompletionStatusFilter);
              setPage(1);
            }}
          >
            <option value="">All Completion</option>
            <option value="completed">Completed</option>
            <option value="incomplete">Incomplete</option>
          </select>
          <select
            className={styles.select}
            value={eligible}
            onChange={(event) => {
              setEligible(event.target.value as BooleanFilter);
              setPage(1);
            }}
          >
            <option value="">All Eligibility</option>
            <option value="1">Eligible</option>
            <option value="0">Not Eligible</option>
          </select>
          <select
            className={styles.select}
            value={issued}
            onChange={(event) => {
              setIssued(event.target.value as BooleanFilter);
              setPage(1);
            }}
          >
            <option value="">All Certificates</option>
            <option value="1">Issued</option>
            <option value="0">Not Issued</option>
          </select>
        </div>
      </section>

      <section className={styles.tablePanel}>
        {completions.length > 0 ? (
          <div className={styles.tableScroller}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Learner</th>
                  <th>Modules</th>
                  <th>Scenes</th>
                  <th>Completion</th>
                  <th>Eligibility</th>
                  <th>Certificate</th>
                  <th>Last Activity</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {completions.map((row) => (
                  <tr key={row.user_id}>
                    <td>
                      <div className={styles.primaryInfo}>
                        <p className={styles.primaryName}>{row.user_name ?? "-"}</p>
                        <p className={styles.mutedCell}>{row.user_email ?? "-"}</p>
                      </div>
                    </td>
                    <td>
                      {row.completed_modules}/{row.required_modules}
                    </td>
                    <td>
                      {row.completed_scenes}/{row.required_scenes}
                    </td>
                    <td>
                      <span className={styles.badge}>
                        {formatPercent(row.completion_rate)}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`${styles.badge} ${
                          row.certificate_eligible ? styles.passed : styles.notPassed
                        }`}
                      >
                        {row.certificate_eligible ? "Eligible" : "Not Eligible"}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`${styles.badge} ${
                          row.certificate_issued ? styles.passed : styles.pending
                        }`}
                      >
                        {row.certificate_issued ? row.certificate_number : "Not Issued"}
                      </span>
                    </td>
                    <td className={styles.mutedCell}>{formatDate(row.last_activity_at)}</td>
                    <td>
                      <Link
                        href={`/admin/completions/${row.user_id}`}
                        className={styles.detailLink}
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
            title="No completions found"
            description="Adjust filters to review learner completion status."
          />
        )}
      </section>

      <nav className={styles.pagination} aria-label="Completions pagination">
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
