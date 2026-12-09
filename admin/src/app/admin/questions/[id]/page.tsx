"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Save, ShieldAlert } from "lucide-react";
import ErrorState from "@/components/ui/ErrorState";
import LoadingState from "@/components/ui/LoadingState";
import PageHeader from "@/components/ui/PageHeader";
import type { AdminUser } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import type { AssessmentStatus } from "@/lib/assessments";
import {
  type AdminQuestionDetail,
  type QuestionOption,
  type QuestionUsageScope,
  fetchAdminQuestionDetail,
  updateAdminQuestion,
} from "@/lib/questions";
import styles from "./page.module.css";

type QuestionFormState = {
  assessmentId: string;
  questionText: string;
  usageScope: QuestionUsageScope;
  status: AssessmentStatus;
  difficulty: string;
  explanation: string;
  correctAnswer: string;
  options: QuestionOption[];
};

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

function normalizeOptions(options: QuestionOption[]): QuestionOption[] {
  const fallbackKeys = ["A", "B", "C", "D"];
  const normalized = options.length > 0 ? options : fallbackKeys.map((key) => ({ key, text: "" }));

  return normalized.map((option, index) => ({
    key: option.key || fallbackKeys[index] || String.fromCharCode(65 + index),
    text: option.text,
  }));
}

function toFormState(question: AdminQuestionDetail): QuestionFormState {
  const options = normalizeOptions(question.options);

  return {
    assessmentId: question.assessment_id?.toString() ?? "",
    questionText: question.question_text,
    usageScope: question.usage_scope,
    status: question.status,
    difficulty: question.difficulty ?? "",
    explanation: question.explanation ?? "",
    correctAnswer: question.correct_answer ?? options[0]?.key ?? "A",
    options,
  };
}

export default function AdminQuestionDetailPage() {
  const params = useParams<{ id: string }>();
  const questionId = resolveParamId(params?.id);
  const [question, setQuestion] = useState<AdminQuestionDetail | null>(null);
  const [currentUser, setCurrentUser] = useState<AdminUser | null>(null);
  const [form, setForm] = useState<QuestionFormState | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadQuestion() {
      try {
        setIsLoading(true);
        const [detail, adminUser] = await Promise.all([
          fetchAdminQuestionDetail(questionId),
          getCurrentUser(),
        ]);

        if (isMounted) {
          setQuestion(detail);
          setForm(toFormState(detail));
          setCurrentUser(adminUser);
          setError(null);
        }
      } catch (caughtError) {
        if (isMounted) {
          setError(
            caughtError instanceof Error
              ? caughtError.message
              : "Unable to load question detail."
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    if (questionId) {
      loadQuestion();
    }

    return () => {
      isMounted = false;
    };
  }, [questionId]);

  const canUpdate = useMemo(
    () => Boolean(currentUser && ["super_admin", "admin"].includes(currentUser.role)),
    [currentUser]
  );

  function updateForm<Key extends keyof QuestionFormState>(
    key: Key,
    value: QuestionFormState[Key]
  ): void {
    setForm((current) => (current ? { ...current, [key]: value } : current));
  }

  function updateOption(index: number, field: keyof QuestionOption, value: string): void {
    setForm((current) => {
      if (!current) {
        return current;
      }

      const nextOptions = current.options.map((option, optionIndex) =>
        optionIndex === index ? { ...option, [field]: value } : option
      );

      const nextCorrect =
        field === "key" && current.correctAnswer === current.options[index]?.key
          ? value
          : current.correctAnswer;

      return { ...current, options: nextOptions, correctAnswer: nextCorrect };
    });
  }

  async function handleSave(): Promise<void> {
    if (!question || !form || !canUpdate) {
      return;
    }

    try {
      setIsUpdating(true);
      setNotice(null);
      const updated = await updateAdminQuestion(question.id, {
        assessment_id:
          form.assessmentId.trim() === "" ? undefined : Number(form.assessmentId),
        question_text: form.questionText,
        type: "multiple_choice",
        usage_scope: form.usageScope,
        options: form.options,
        correct_answer: form.correctAnswer,
        explanation: form.explanation.trim() === "" ? null : form.explanation,
        difficulty: form.difficulty.trim() === "" ? null : form.difficulty,
        status: form.status,
      });

      setQuestion(updated);
      setForm(toFormState(updated));
      setNotice("Question updated.");
    } catch (caughtError) {
      setNotice(
        caughtError instanceof Error ? caughtError.message : "Unable to update question."
      );
    } finally {
      setIsUpdating(false);
    }
  }

  if (isLoading) {
    return <LoadingState label="Loading question detail" />;
  }

  if (error || !question || !form) {
    return (
      <ErrorState
        title="Question detail unavailable"
        description={error || "The selected question could not be loaded."}
        action={
          <Link className="btn-primary" href="/admin/questions">
            Back to Question Bank
          </Link>
        }
      />
    );
  }

  return (
    <div className={styles.container}>
      <Link href="/admin/questions" className={styles.backLink}>
        <ArrowLeft size={16} aria-hidden="true" />
        <span>Back to question bank</span>
      </Link>

      <PageHeader
        eyebrow="Question Detail"
        title={`Question #${question.id}`}
        description="Edit admin-only question bank metadata while preserving student assessment flow."
      />

      <section className={styles.detailGrid}>
        <div className={styles.panel}>
          <div className={styles.panelHeader}>
            <h2 className={styles.panelTitle}>Question Content</h2>
            {!canUpdate ? <span className={styles.readOnlyBadge}>Read only</span> : null}
          </div>

          <div className={styles.formGrid}>
            <label className={styles.fullWidth}>
              <span>Question Text</span>
              <textarea
                rows={5}
                value={form.questionText}
                onChange={(event) => updateForm("questionText", event.target.value)}
                disabled={!canUpdate}
              />
            </label>
            <label>
              <span>Assessment ID</span>
              <input
                type="number"
                min="1"
                value={form.assessmentId}
                onChange={(event) => updateForm("assessmentId", event.target.value)}
                disabled={!canUpdate}
              />
            </label>
            <label>
              <span>Question Type</span>
              <input value="Multiple Choice" disabled />
            </label>
            <label>
              <span>Usage Scope</span>
              <select
                value={form.usageScope}
                onChange={(event) =>
                  updateForm("usageScope", event.target.value as QuestionUsageScope)
                }
                disabled={!canUpdate}
              >
                <option value="pretest">Pretest</option>
                <option value="posttest">Posttest</option>
                <option value="both">Both</option>
              </select>
            </label>
            <label>
              <span>Status</span>
              <select
                value={form.status}
                onChange={(event) =>
                  updateForm("status", event.target.value as AssessmentStatus)
                }
                disabled={!canUpdate}
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </label>
            <label>
              <span>Difficulty</span>
              <input
                value={form.difficulty}
                onChange={(event) => updateForm("difficulty", event.target.value)}
                disabled={!canUpdate}
              />
            </label>
            <label>
              <span>Correct Answer</span>
              <select
                value={form.correctAnswer}
                onChange={(event) => updateForm("correctAnswer", event.target.value)}
                disabled={!canUpdate}
              >
                {form.options.map((option) => (
                  <option key={option.key} value={option.key}>
                    {option.key}
                  </option>
                ))}
              </select>
            </label>
            <label className={styles.fullWidth}>
              <span>Explanation</span>
              <textarea
                rows={4}
                value={form.explanation}
                onChange={(event) => updateForm("explanation", event.target.value)}
                disabled={!canUpdate}
              />
            </label>
          </div>

          <div className={styles.optionGrid}>
            {form.options.map((option, index) => (
              <div className={styles.optionRow} key={`${option.key}-${index}`}>
                <label>
                  <span>Key</span>
                  <input
                    value={option.key}
                    maxLength={5}
                    onChange={(event) => updateOption(index, "key", event.target.value)}
                    disabled={!canUpdate}
                  />
                </label>
                <label>
                  <span>Option Text</span>
                  <input
                    value={option.text}
                    onChange={(event) => updateOption(index, "text", event.target.value)}
                    disabled={!canUpdate}
                  />
                </label>
              </div>
            ))}
          </div>

          {canUpdate ? (
            <button
              type="button"
              className={styles.saveButton}
              onClick={handleSave}
              disabled={isUpdating}
            >
              <Save size={16} aria-hidden="true" />
              <span>{isUpdating ? "Saving" : "Save question"}</span>
            </button>
          ) : (
            <div className={styles.readOnlyNotice}>
              <ShieldAlert size={18} aria-hidden="true" />
              <p>Instructors can view question bank details but cannot update them.</p>
            </div>
          )}
          {notice ? <p className={styles.notice}>{notice}</p> : null}
        </div>

        <aside className={styles.panel}>
          <div className={styles.panelHeader}>
            <h2 className={styles.panelTitle}>Admin Context</h2>
            <span className={`${styles.badge} ${styles[question.usage_scope]}`}>
              {formatLabel(question.usage_scope)}
            </span>
          </div>
          <dl className={styles.definitionList}>
            <div>
              <dt>Assessment</dt>
              <dd>{question.assessment_title ?? "-"}</dd>
            </div>
            <div>
              <dt>Module</dt>
              <dd>{question.module_title ?? "-"}</dd>
            </div>
            <div>
              <dt>Scene</dt>
              <dd>{question.scene_slug ?? "-"}</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>
                <span className={`${styles.badge} ${styles[question.status]}`}>
                  {formatLabel(question.status)}
                </span>
              </dd>
            </div>
            <div>
              <dt>Topic</dt>
              <dd>{question.topic ?? "-"}</dd>
            </div>
            <div>
              <dt>Tag</dt>
              <dd>{question.tag ?? "-"}</dd>
            </div>
          </dl>
        </aside>
      </section>
    </div>
  );
}
