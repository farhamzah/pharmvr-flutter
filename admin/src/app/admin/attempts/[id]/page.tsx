"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, CheckCircle2, ShieldAlert, XCircle } from "lucide-react";
import ErrorState from "@/components/ui/ErrorState";
import LoadingState from "@/components/ui/LoadingState";
import PageHeader from "@/components/ui/PageHeader";
import type { AdminUser } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import {
  type AdminAttemptDetail,
  type AttemptAnswer,
  fetchAdminAttemptDetail,
} from "@/lib/attempts";
import styles from "./page.module.css";

function resolveParamId(param: string | string[] | undefined): string {
  if (Array.isArray(param)) {
    return param[0] || "";
  }

  return param || "";
}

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

function answerLabel(answer: AttemptAnswer, type: "selected" | "correct"): string {
  const key = type === "selected" ? answer.selected_answer : answer.correct_answer;
  const text =
    type === "selected" ? answer.selected_answer_text : answer.correct_answer_text;

  if (!key && !text) {
    return "-";
  }

  return [key, text].filter(Boolean).join(" - ");
}

export default function AdminAttemptDetailPage() {
  const params = useParams<{ id: string }>();
  const attemptId = resolveParamId(params?.id);
  const [attempt, setAttempt] = useState<AdminAttemptDetail | null>(null);
  const [currentUser, setCurrentUser] = useState<AdminUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadAttempt() {
      try {
        setIsLoading(true);
        const [detail, adminUser] = await Promise.all([
          fetchAdminAttemptDetail(attemptId),
          getCurrentUser(),
        ]);

        if (isMounted) {
          setAttempt(detail);
          setCurrentUser(adminUser);
          setError(null);
        }
      } catch (caughtError) {
        if (isMounted) {
          setError(
            caughtError instanceof Error
              ? caughtError.message
              : "Unable to load attempt detail."
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    if (attemptId) {
      loadAttempt();
    }

    return () => {
      isMounted = false;
    };
  }, [attemptId]);

  if (isLoading) {
    return <LoadingState label="Loading attempt detail" />;
  }

  if (error || !attempt) {
    return (
      <ErrorState
        title="Attempt detail unavailable"
        description={error || "The selected attempt could not be loaded."}
        action={
          <Link className="btn-primary" href="/admin/attempts">
            Back to Attempts
          </Link>
        }
      />
    );
  }

  return (
    <div className={styles.container}>
      <Link href="/admin/attempts" className={styles.backLink}>
        <ArrowLeft size={16} aria-hidden="true" />
        <span>Back to attempts</span>
      </Link>

      <PageHeader
        eyebrow="Attempt Detail"
        title={`Attempt #${attempt.id}`}
        description={`${attempt.user_name ?? "Learner"} - ${
          attempt.assessment_title ?? "Assessment"
        }`}
      />

      {currentUser?.role === "instructor" ? (
        <div className={styles.readOnlyNotice}>
          <ShieldAlert size={18} aria-hidden="true" />
          <p>Instructor access is read-only for attempt details.</p>
        </div>
      ) : null}

      <section className={styles.detailGrid}>
        <div className={styles.panel}>
          <div className={styles.panelHeader}>
            <h2 className={styles.panelTitle}>Attempt Summary</h2>
            <span
              className={`${styles.badge} ${
                attempt.passed ? styles.passed : styles.notPassed
              }`}
            >
              {attempt.passed ? "Passed" : "Not Passed"}
            </span>
          </div>

          <dl className={styles.definitionGrid}>
            <div>
              <dt>Learner</dt>
              <dd>{attempt.user?.name ?? attempt.user_name ?? "-"}</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>{attempt.user?.email ?? attempt.user_email ?? "-"}</dd>
            </div>
            <div>
              <dt>Assessment</dt>
              <dd>{attempt.assessment?.title ?? attempt.assessment_title ?? "-"}</dd>
            </div>
            <div>
              <dt>Type</dt>
              <dd>{formatLabel(attempt.assessment_type)}</dd>
            </div>
            <div>
              <dt>Module</dt>
              <dd>{attempt.module?.title ?? attempt.module_title ?? "-"}</dd>
            </div>
            <div>
              <dt>Scene</dt>
              <dd>{attempt.scene?.slug ?? attempt.scene_slug ?? "-"}</dd>
            </div>
            <div>
              <dt>Score</dt>
              <dd>{formatScore(attempt.score)}</dd>
            </div>
            <div>
              <dt>Passing Score</dt>
              <dd>{formatScore(attempt.passing_score)}</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>
                <span className={`${styles.badge} ${styles[attempt.status]}`}>
                  {formatLabel(attempt.status)}
                </span>
              </dd>
            </div>
            <div>
              <dt>Started</dt>
              <dd>{formatDate(attempt.started_at)}</dd>
            </div>
            <div>
              <dt>Completed</dt>
              <dd>{formatDate(attempt.completed_at)}</dd>
            </div>
          </dl>
        </div>

        <aside className={styles.panel}>
          <div className={styles.panelHeader}>
            <h2 className={styles.panelTitle}>Score Result</h2>
          </div>
          <div className={styles.resultBlock}>
            {attempt.passed ? (
              <CheckCircle2 size={34} className={styles.resultIconPassed} />
            ) : (
              <XCircle size={34} className={styles.resultIconFailed} />
            )}
            <strong>{formatScore(attempt.score)}</strong>
            <p>
              Passing threshold: {formatScore(attempt.passing_score)}. Lifecycle status:
              {" "}
              {formatLabel(attempt.status)}.
            </p>
          </div>
        </aside>
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <h2 className={styles.panelTitle}>Answers</h2>
          <span className={styles.answerCount}>{attempt.answers.length}</span>
        </div>

        {attempt.answers.length > 0 ? (
          <div className={styles.answerList}>
            {attempt.answers.map((answer, index) => (
              <article className={styles.answerRow} key={`${answer.question_id}-${index}`}>
                <div className={styles.answerQuestion}>
                  <span>Question {index + 1}</span>
                  <p>{answer.question_text ?? "-"}</p>
                </div>
                <div className={styles.answerMeta}>
                  <div>
                    <dt>Selected</dt>
                    <dd>{answerLabel(answer, "selected")}</dd>
                  </div>
                  <div>
                    <dt>Correct</dt>
                    <dd>{answerLabel(answer, "correct")}</dd>
                  </div>
                  <div>
                    <dt>Result</dt>
                    <dd>
                      <span
                        className={`${styles.badge} ${
                          answer.is_correct ? styles.passed : styles.notPassed
                        }`}
                      >
                        {answer.is_correct ? "Correct" : "Incorrect"}
                      </span>
                    </dd>
                  </div>
                  <div>
                    <dt>Score</dt>
                    <dd>{answer.score}</dd>
                  </div>
                </div>
                {answer.explanation ? (
                  <p className={styles.explanation}>{answer.explanation}</p>
                ) : null}
              </article>
            ))}
          </div>
        ) : (
          <p className={styles.emptyCopy}>No answers were recorded for this attempt.</p>
        )}
      </section>
    </div>
  );
}
