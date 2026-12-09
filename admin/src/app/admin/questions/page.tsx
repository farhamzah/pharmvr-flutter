"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Filter,
  Plus,
  Search,
} from "lucide-react";
import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";
import LoadingState from "@/components/ui/LoadingState";
import PageHeader from "@/components/ui/PageHeader";
import type { AdminUser } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import type { AssessmentStatus, PaginationMeta } from "@/lib/assessments";
import {
  type AdminQuestion,
  type QuestionUsageScope,
  fetchAdminQuestions,
} from "@/lib/questions";
import styles from "./questions.module.css";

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

export default function AdminQuestionsPage() {
  const [questions, setQuestions] = useState<AdminQuestion[]>([]);
  const [currentUser, setCurrentUser] = useState<AdminUser | null>(null);
  const [meta, setMeta] = useState<PaginationMeta>(defaultMeta);
  const [search, setSearch] = useState("");
  const [type, setType] = useState<QuestionUsageScope | "">("");
  const [status, setStatus] = useState<AssessmentStatus | "">("");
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
        const result = await fetchAdminQuestions({
          search,
          type,
          status,
          page,
          per_page: 10,
        });

        if (isMounted) {
          setQuestions(result.questions);
          setMeta(result.meta);
          setError(null);
        }
      } catch (caughtError) {
        if (isMounted) {
          setError(
            caughtError instanceof Error
              ? caughtError.message
              : "Unable to load question bank."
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

  const canCreate = useMemo(
    () => Boolean(currentUser && ["super_admin", "admin"].includes(currentUser.role)),
    [currentUser]
  );

  if (isLoading && questions.length === 0) {
    return <LoadingState label="Loading question bank" />;
  }

  if (error && questions.length === 0) {
    return <ErrorState title="Question bank unavailable" description={error} />;
  }

  return (
    <div className={styles.container}>
      <PageHeader
        eyebrow="Assessment"
        title="Question Bank"
        description="Review and maintain canonical multiple-choice questions used by pretests and posttests."
        action={
          canCreate ? (
            <Link href="/admin/questions/new" className={styles.primaryButton}>
              <Plus size={16} aria-hidden="true" />
              <span>New Question</span>
            </Link>
          ) : null
        }
      />

      <section className={styles.toolbar} aria-label="Question filters">
        <div className={styles.searchBox}>
          <Search size={18} className={styles.searchIcon} aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Search question, module, or explanation"
            aria-label="Search questions"
          />
        </div>
        <div className={styles.filters}>
          <Filter size={18} aria-hidden="true" />
          <select
            className={styles.select}
            value={type}
            onChange={(event) => {
              setType(event.target.value as QuestionUsageScope | "");
              setPage(1);
            }}
          >
            <option value="">All Scopes</option>
            <option value="pretest">Pretest</option>
            <option value="posttest">Posttest</option>
            <option value="both">Both</option>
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
        {questions.length > 0 ? (
          <div className={styles.tableScroller}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Question</th>
                  <th>Scope</th>
                  <th>Module</th>
                  <th>Status</th>
                  <th>Difficulty</th>
                  <th>Correct</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {questions.map((question) => (
                  <tr key={question.id}>
                    <td>
                      <div className={styles.primaryInfo}>
                        <p className={styles.primaryName}>{question.question_text}</p>
                        <p className={styles.mutedCell}>
                          {question.scene_slug ?? question.assessment_title ?? "-"}
                        </p>
                      </div>
                    </td>
                    <td>
                      <span className={`${styles.badge} ${styles[question.usage_scope]}`}>
                        {formatLabel(question.usage_scope)}
                      </span>
                    </td>
                    <td className={styles.mutedCell}>{question.module_title ?? "-"}</td>
                    <td>
                      <span className={`${styles.badge} ${styles[question.status]}`}>
                        {formatLabel(question.status)}
                      </span>
                    </td>
                    <td className={styles.mutedCell}>{question.difficulty ?? "-"}</td>
                    <td className={styles.mutedCell}>{question.correct_answer ?? "-"}</td>
                    <td>
                      <Link
                        href={`/admin/questions/${question.id}`}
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
            title="No questions found"
            description="Adjust the search or filters to find matching question bank items."
          />
        )}
      </section>

      <nav className={styles.pagination} aria-label="Questions pagination">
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
