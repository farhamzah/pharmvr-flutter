"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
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
import type { AssessmentType, PaginationMeta } from "@/lib/assessments";
import { getCurrentUser } from "@/lib/auth";
import type { AttemptStatus, PassFilter } from "@/lib/attempts";
import {
  type LearningOutcomesReport,
  type StudentPerformanceRow,
  downloadStudentPerformanceCsv,
  fetchLearningOutcomesReport,
  fetchStudentPerformanceReport,
} from "@/lib/reports";
import styles from "./reports.module.css";

const defaultMeta: PaginationMeta = {
  current_page: 1,
  per_page: 10,
  total: 0,
  last_page: 1,
};

const emptyLearningOutcomes: LearningOutcomesReport = {
  summary: {
    total_students: 0,
    total_attempts: 0,
    completed_attempts: 0,
    passed_attempts: 0,
    failed_attempts: 0,
    average_score: null,
    average_pretest_score: null,
    average_posttest_score: null,
    completion_rate: 0,
    pass_rate: 0,
  },
  by_module: [],
  by_assessment_type: [],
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

function formatScore(value: number | null, suffix = "%"): string {
  if (value === null || value === undefined) {
    return "-";
  }

  return `${value}${suffix}`;
}

function csvFilename(): string {
  const now = new Date();
  const stamp = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("");

  return `pharmvr-student-performance-${stamp}.csv`;
}

export default function AdminReportsPage() {
  const [currentUser, setCurrentUser] = useState<AdminUser | null>(null);
  const [learningOutcomes, setLearningOutcomes] =
    useState<LearningOutcomesReport>(emptyLearningOutcomes);
  const [rows, setRows] = useState<StudentPerformanceRow[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>(defaultMeta);
  const [search, setSearch] = useState("");
  const [type, setType] = useState<AssessmentType | "">("");
  const [status, setStatus] = useState<AttemptStatus | "">("");
  const [passed, setPassed] = useState<PassFilter>("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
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
        const baseQuery = {
          search,
          type,
          status,
          passed,
          date_from: dateFrom,
          date_to: dateTo,
        };
        const [outcomesResult, performanceResult] = await Promise.all([
          fetchLearningOutcomesReport(baseQuery),
          fetchStudentPerformanceReport({
            ...baseQuery,
            page,
            per_page: 10,
          }),
        ]);

        if (isMounted) {
          setLearningOutcomes(outcomesResult);
          setRows(performanceResult.rows);
          setMeta(performanceResult.meta);
          setError(null);
        }
      } catch (caughtError) {
        if (isMounted) {
          setError(
            caughtError instanceof Error
              ? caughtError.message
              : "Unable to load reports."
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
  }, [search, type, status, passed, dateFrom, dateTo, page]);

  async function handleExport() {
    try {
      setIsExporting(true);
      const blob = await downloadStudentPerformanceCsv({
        search,
        type,
        status,
        passed,
        date_from: dateFrom,
        date_to: dateTo,
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = csvFilename();
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Unable to export CSV."
      );
    } finally {
      setIsExporting(false);
    }
  }

  if (isLoading && rows.length === 0) {
    return <LoadingState label="Loading reports" />;
  }

  if (error && rows.length === 0) {
    return <ErrorState title="Reports unavailable" description={error} />;
  }

  const summary = learningOutcomes.summary;

  return (
    <div className={styles.page}>
      <PageHeader
        eyebrow="Analytics"
        title="Reports & Export"
        description="Review learning outcomes and export student performance records."
        action={
          <button
            type="button"
            className={styles.exportButton}
            onClick={handleExport}
            disabled={isExporting}
          >
            <Download size={16} aria-hidden="true" />
            <span>{isExporting ? "Exporting" : "Export CSV"}</span>
          </button>
        }
      />

      {currentUser?.role === "instructor" ? (
        <div className={styles.readOnlyNotice}>
          <ShieldAlert size={18} aria-hidden="true" />
          <p>Instructor access is read-only for reports and CSV exports.</p>
        </div>
      ) : null}

      {error ? <div className={styles.inlineError}>{error}</div> : null}

      <section className={styles.kpiGrid} aria-label="Learning outcome summary">
        <div className={styles.metricCard}>
          <Users size={18} aria-hidden="true" />
          <div>
            <p>Total Students</p>
            <strong>{summary.total_students}</strong>
          </div>
        </div>
        <div className={styles.metricCard}>
          <CheckCircle2 size={18} aria-hidden="true" />
          <div>
            <p>Passed Attempts</p>
            <strong>{summary.passed_attempts}</strong>
          </div>
        </div>
        <div className={styles.metricCard}>
          <Percent size={18} aria-hidden="true" />
          <div>
            <p>Average Score</p>
            <strong>{formatScore(summary.average_score)}</strong>
          </div>
        </div>
        <div className={styles.metricCard}>
          <Percent size={18} aria-hidden="true" />
          <div>
            <p>Pass Rate</p>
            <strong>{formatScore(summary.pass_rate)}</strong>
          </div>
        </div>
      </section>

      <section className={styles.toolbar} aria-label="Report filters">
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
            aria-label="Search reports"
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
          <input
            className={styles.dateInput}
            type="date"
            value={dateFrom}
            onChange={(event) => {
              setDateFrom(event.target.value);
              setPage(1);
            }}
            aria-label="Date from"
          />
          <input
            className={styles.dateInput}
            type="date"
            value={dateTo}
            onChange={(event) => {
              setDateTo(event.target.value);
              setPage(1);
            }}
            aria-label="Date to"
          />
        </div>
      </section>

      <section className={styles.dualGrid} aria-label="Outcome breakdowns">
        <div className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <h2 className={styles.sectionTitle}>Module Outcomes</h2>
          </div>
          <div className={styles.breakdownList}>
            {learningOutcomes.by_module.length > 0 ? (
              learningOutcomes.by_module.slice(0, 5).map((module) => (
                <div
                  className={styles.breakdownItem}
                  key={`${module.module_id}-${module.scene_slug}`}
                >
                  <div>
                    <p>{module.module_title ?? "Unassigned Module"}</p>
                    <span>{module.scene_slug ?? "No scene"}</span>
                  </div>
                  <strong>{formatScore(module.average_score)}</strong>
                </div>
              ))
            ) : (
              <p className={styles.mutedText}>No module outcomes yet.</p>
            )}
          </div>
        </div>
        <div className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <h2 className={styles.sectionTitle}>Assessment Types</h2>
          </div>
          <div className={styles.breakdownList}>
            {learningOutcomes.by_assessment_type.length > 0 ? (
              learningOutcomes.by_assessment_type.map((item) => (
                <div className={styles.breakdownItem} key={item.type ?? "unknown"}>
                  <div>
                    <p>{formatLabel(item.type)}</p>
                    <span>{item.attempts} attempts</span>
                  </div>
                  <strong>{formatScore(item.pass_rate)}</strong>
                </div>
              ))
            ) : (
              <p className={styles.mutedText}>No assessment outcomes yet.</p>
            )}
          </div>
        </div>
      </section>

      <section className={styles.tableCard}>
        <div className={styles.chartHeader}>
          <h2 className={styles.sectionTitle}>Student Performance</h2>
          <span className={styles.tableCount}>{meta.total} records</span>
        </div>
        {rows.length > 0 ? (
          <div className={styles.tableScroller}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Assessment</th>
                  <th>Module</th>
                  <th>Score</th>
                  <th>Status</th>
                  <th>Completed</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.attempt_id}>
                    <td>
                      <div className={styles.primaryInfo}>
                        <p className={styles.primaryName}>{row.user_name ?? "-"}</p>
                        <p className={styles.mutedCell}>{row.user_email ?? "-"}</p>
                      </div>
                    </td>
                    <td>
                      <div className={styles.primaryInfo}>
                        <p className={styles.primaryName}>
                          {row.assessment_title ?? "-"}
                        </p>
                        <p className={styles.mutedCell}>
                          {formatLabel(row.assessment_type)}
                        </p>
                      </div>
                    </td>
                    <td>
                      <div className={styles.primaryInfo}>
                        <p className={styles.primaryName}>{row.module_title ?? "-"}</p>
                        <p className={styles.mutedCell}>{row.scene_slug ?? "-"}</p>
                      </div>
                    </td>
                    <td>
                      <span
                        className={`${styles.badge} ${
                          row.passed ? styles.passed : styles.notPassed
                        }`}
                      >
                        {formatScore(row.score)}
                      </span>
                    </td>
                    <td>
                      <span className={`${styles.badge} ${styles[row.status]}`}>
                        {formatLabel(row.status)}
                      </span>
                    </td>
                    <td className={styles.mutedCell}>{formatDate(row.completed_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            title="No performance records found"
            description="Adjust filters to find matching assessment attempts."
          />
        )}
      </section>

      <nav className={styles.pagination} aria-label="Reports pagination">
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
