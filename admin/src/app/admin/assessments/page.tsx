"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Eye, Filter, Search } from "lucide-react";
import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";
import LoadingState from "@/components/ui/LoadingState";
import PageHeader from "@/components/ui/PageHeader";
import {
  type AdminAssessment,
  type AssessmentStatus,
  type AssessmentType,
  type PaginationMeta,
  fetchAdminAssessments,
} from "@/lib/assessments";
import styles from "./assessments.module.css";

const defaultMeta: PaginationMeta = {
  current_page: 1,
  per_page: 10,
  total: 0,
  last_page: 1,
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

export default function AdminAssessmentsPage() {
  const [assessments, setAssessments] = useState<AdminAssessment[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>(defaultMeta);
  const [search, setSearch] = useState("");
  const [type, setType] = useState<AssessmentType | "">("");
  const [status, setStatus] = useState<AssessmentStatus | "">("");
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    const timeoutId = window.setTimeout(async () => {
      try {
        setIsLoading(true);
        const result = await fetchAdminAssessments({
          search,
          type,
          status,
          page,
          per_page: 10,
        });

        if (isMounted) {
          setAssessments(result.assessments);
          setMeta(result.meta);
          setError(null);
        }
      } catch (caughtError) {
        if (isMounted) {
          setError(
            caughtError instanceof Error
              ? caughtError.message
              : "Unable to load assessments."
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
  }, [search, type, status, page]);

  if (isLoading && assessments.length === 0) {
    return <LoadingState label="Loading assessments" />;
  }

  if (error && assessments.length === 0) {
    return <ErrorState title="Assessments unavailable" description={error} />;
  }

  return (
    <div className={styles.container}>
      <PageHeader
        eyebrow="Assessment"
        title="Assessments"
        description="Review pretest and posttest configuration from the Laravel source of truth."
      />

      <section className={styles.toolbar} aria-label="Assessment filters">
        <div className={styles.searchBox}>
          <Search size={18} className={styles.searchIcon} aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Search title, module, or description"
            aria-label="Search assessments"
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
              setStatus(event.target.value as AssessmentStatus | "");
              setPage(1);
            }}
          >
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </section>

      <section className={styles.tablePanel}>
        {assessments.length > 0 ? (
          <div className={styles.tableScroller}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Assessment</th>
                  <th>Type</th>
                  <th>Module</th>
                  <th>Status</th>
                  <th>Passing</th>
                  <th>Questions</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {assessments.map((assessment) => (
                  <tr key={assessment.id}>
                    <td>
                      <div className={styles.primaryInfo}>
                        <p className={styles.primaryName}>{assessment.title}</p>
                        <p className={styles.mutedCell}>{assessment.scene_slug ?? "-"}</p>
                      </div>
                    </td>
                    <td>
                      <span className={`${styles.badge} ${styles[assessment.type]}`}>
                        {formatLabel(assessment.type)}
                      </span>
                    </td>
                    <td className={styles.mutedCell}>{assessment.module_title ?? "-"}</td>
                    <td>
                      <span className={`${styles.badge} ${styles[assessment.status]}`}>
                        {formatLabel(assessment.status)}
                      </span>
                    </td>
                    <td className={styles.mutedCell}>{assessment.passing_score}</td>
                    <td className={styles.mutedCell}>{assessment.question_count}</td>
                    <td>
                      <Link href={`/admin/assessments/${assessment.id}`} className={styles.detailLink}>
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
            title="No assessments found"
            description="Adjust the search or filters to find matching assessments."
          />
        )}
      </section>

      <nav className={styles.pagination} aria-label="Assessments pagination">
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
