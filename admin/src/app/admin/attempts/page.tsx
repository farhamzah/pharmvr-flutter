"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  Filter,
  Percent,
  Search,
  ShieldAlert,
  XCircle,
} from "lucide-react";
import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";
import LoadingState from "@/components/ui/LoadingState";
import PageHeader from "@/components/ui/PageHeader";
import type { AdminUser } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import type { AssessmentType, PaginationMeta } from "@/lib/assessments";
import {
  type AdminAttempt,
  type AttemptStatus,
  type PassFilter,
  type ScoresSummary,
  fetchAdminAttempts,
  fetchAdminScoresSummary,
} from "@/lib/attempts";
import styles from "./attempts.module.css";

const defaultMeta: PaginationMeta = {
  current_page: 1,
  per_page: 10,
  total: 0,
  last_page: 1,
};

const emptySummary: ScoresSummary = {
  total_attempts: 0,
  completed_attempts: 0,
  passed_attempts: 0,
  failed_attempts: 0,
  average_score: null,
  average_pretest_score: null,
  average_posttest_score: null,
  completion_rate: 0,
  pass_rate: 0,
};

function formatLabel(value: string | null): string {
  if (!value) {
    return "-";
  }

  return value
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function formatDate(value: string | null): string {
  if (!value) {
    return "-";
  }

  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function formatScore(value: number | null): string {
  if (value === null || value === undefined) {
    return "-";
  }

  return `${value}%`;
}

function metricValue(value: number | null, suffix = ""): string {
  if (value === null || value === undefined) {
    return "-";
  }

  return `${value}${suffix}`;
}

export default function AdminAttemptsPage() {
  const [attempts, setAttempts] = useState<AdminAttempt[]>([]);
  const [summary, setSummary] = useState<ScoresSummary>(emptySummary);
  const [currentUser, setCurrentUser] = useState<AdminUser | null>(null);
  const [meta, setMeta] = useState<PaginationMeta>(defaultMeta);
  const [search, setSearch] = useState("");
  const [type, setType] = useState<AssessmentType | "">("");
  const [status, setStatus] = useState<AttemptStatus | "">("");
  const [passed, setPassed] = useState<PassFilter>("");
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
        const query = {
          search,
          type,
          status,
          passed,
          page,
          per_page: 10,
        };
        const [attemptResult, summaryResult] = await Promise.all([
          fetchAdminAttempts(query),
          fetchAdminScoresSummary({ type, status }),
        ]);

        if (isMounted) {
          setAttempts(attemptResult.attempts);
          setMeta(attemptResult.meta);
          setSummary(summaryResult);
          setError(null);
        }
      } catch (caughtError) {
        if (isMounted) {
          setError(
            caughtError instanceof Error
              ? caughtError.message
              : "Unable to load attempts."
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
  }, [search, type, status, passed, page]);

  if (isLoading && attempts.length === 0) {
    return <LoadingState label="Loading attempts" />;
  }

  if (error && attempts.length === 0) {
    return <ErrorState title="Attempts unavailable" description={error} />;
  }

  return (
    <div className={styles.container}>
      <PageHeader
        eyebrow="Assessment"
        title="Attempts & Scores"
        description="Monitor learner assessment attempts, pass status, and score trends."
      />

      {currentUser?.role === "instructor" ? (
        <div className={styles.readOnlyNotice}>
          <ShieldAlert size={18} aria-hidden="true" />
          <p>Instructor access is read-only for attempts and score monitoring.</p>
        </div>
      ) : null}

      <section className={styles.metrics} aria-label="Scores summary">
        <div className={styles.metricCard}>
          <BarChart3 size={18} aria-hidden="true" />
          <div>
            <p>Total Attempts</p>
            <strong>{summary.total_attempts}</strong>
          </div>
        </div>
        <div className={styles.metricCard}>
          <CheckCircle2 size={18} aria-hidden="true" />
          <div>
            <p>Passed</p>
            <strong>{summary.passed_attempts}</strong>
          </div>
        </div>
        <div className={styles.metricCard}>
          <XCircle size={18} aria-hidden="true" />
          <div>
            <p>Failed</p>
            <strong>{summary.failed_attempts}</strong>
          </div>
        </div>
        <div className={styles.metricCard}>
          <Percent size={18} aria-hidden="true" />
          <div>
            <p>Average Score</p>
            <strong>{metricValue(summary.average_score, "%")}</strong>
          </div>
        </div>
      </section>

      <section className={styles.toolbar} aria-label="Attempt filters">
        <div className={styles.searchBox}>
          <Search size={18} className={styles.searchIcon} aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Search learner, email, assessment, or module"
            aria-label="Search attempts"
          />
        </div>
        <div className={styles.filters}>
          <Filter size={18} aria-hidden="true" />
          <select
            className={styles.select}
            value={type}
            onChange={(event) => {
              setType(event.target.value as AssessmentType | "");
              setPage(1);
            }}
          >
            <option value="">All Types</option>
            <option value="pretest">Pretest</option>
            <option value="posttest">Posttest</option>
          </select>
          <select
            className={styles.select}
            value={status}
            onChange={(event) => {
              setStatus(event.target.value as AttemptStatus | "");
              setPage(1);
            }}
          >
            <option value="">All Statuses</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="failed">Failed</option>
            <option value="abandoned">Abandoned</option>
          </select>
          <select
            className={styles.select}
            value={passed}
            onChange={(event) => {
              setPassed(event.target.value as PassFilter);
              setPage(1);
            }}
          >
            <option value="">All Results</option>
            <option value="1">Passed</option>
            <option value="0">Not Passed</option>
          </select>
        </div>
      </section>

      <section className={styles.tablePanel}>
        {attempts.length > 0 ? (
          <div className={styles.tableScroller}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Learner</th>
                  <th>Assessment</th>
                  <th>Module</th>
                  <th>Score</th>
                  <th>Status</th>
                  <th>Completed</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {attempts.map((attempt) => (
                  <tr key={attempt.id}>
                    <td>
                      <div className={styles.primaryInfo}>
                        <p className={styles.primaryName}>{attempt.user_name ?? "-"}</p>
                        <p className={styles.mutedCell}>{attempt.user_email ?? "-"}</p>
                      </div>
                    </td>
                    <td>
                      <div className={styles.primaryInfo}>
                        <p className={styles.primaryName}>
                          {attempt.assessment_title ?? "-"}
                        </p>
                        <p className={styles.mutedCell}>
                          {formatLabel(attempt.assessment_type)}
                        </p>
                      </div>
                    </td>
                    <td>
                      <div className={styles.primaryInfo}>
                        <p className={styles.primaryName}>{attempt.module_title ?? "-"}</p>
                        <p className={styles.mutedCell}>{attempt.scene_slug ?? "-"}</p>
                      </div>
                    </td>
                    <td>
                      <span
                        className={`${styles.badge} ${
                          attempt.passed ? styles.passed : styles.notPassed
                        }`}
                      >
                        {formatScore(attempt.score)}
                      </span>
                    </td>
                    <td>
                      <span className={`${styles.badge} ${styles[attempt.status]}`}>
                        {formatLabel(attempt.status)}
                      </span>
                    </td>
                    <td className={styles.mutedCell}>
                      {formatDate(attempt.completed_at)}
                    </td>
                    <td>
                      <Link
                        href={`/admin/attempts/${attempt.id}`}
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
            title="No attempts found"
            description="Adjust the filters to find matching learner attempts."
          />
        )}
      </section>

      <nav className={styles.pagination} aria-label="Attempts pagination">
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
