"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save, ShieldAlert } from "lucide-react";
import ErrorState from "@/components/ui/ErrorState";
import LoadingState from "@/components/ui/LoadingState";
import PageHeader from "@/components/ui/PageHeader";
import type { AdminUser } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import {
  type AdminAssessment,
  type AssessmentStatus,
  fetchAdminAssessments,
} from "@/lib/assessments";
import {
  type QuestionOption,
  type QuestionUsageScope,
  createAdminQuestion,
} from "@/lib/questions";
import styles from "./page.module.css";

type NewQuestionFormState = {
  assessmentId: string;
  questionText: string;
  usageScope: QuestionUsageScope;
  status: AssessmentStatus;
  difficulty: string;
  explanation: string;
  correctAnswer: string;
  options: QuestionOption[];
};

const defaultOptions: QuestionOption[] = [
  { key: "A", text: "" },
  { key: "B", text: "" },
  { key: "C", text: "" },
  { key: "D", text: "" },
];

const defaultForm: NewQuestionFormState = {
  assessmentId: "",
  questionText: "",
  usageScope: "pretest",
  status: "active",
  difficulty: "",
  explanation: "",
  correctAnswer: "A",
  options: defaultOptions,
};

function assessmentLabel(assessment: AdminAssessment): string {
  return `${assessment.title} (${assessment.type}, module ${assessment.module_id})`;
}

export default function AdminNewQuestionPage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<AdminUser | null>(null);
  const [assessments, setAssessments] = useState<AdminAssessment[]>([]);
  const [form, setForm] = useState<NewQuestionFormState>(defaultForm);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadFormData() {
      try {
        setIsLoading(true);
        const [adminUser, assessmentResult] = await Promise.all([
          getCurrentUser(),
          fetchAdminAssessments({ per_page: 50 }),
        ]);

        if (isMounted) {
          const params = new URLSearchParams(window.location.search);
          const requestedAssessmentId = params.get("assessment_id") || "";
          const firstAssessment = assessmentResult.assessments[0];
          const selectedAssessment =
            assessmentResult.assessments.find(
              (assessment) => String(assessment.id) === requestedAssessmentId
            ) ?? firstAssessment;

          setCurrentUser(adminUser);
          setAssessments(assessmentResult.assessments);
          setForm((current) => ({
            ...current,
            assessmentId: selectedAssessment ? String(selectedAssessment.id) : "",
            usageScope: selectedAssessment?.type ?? current.usageScope,
          }));
          setError(null);
        }
      } catch (caughtError) {
        if (isMounted) {
          setError(
            caughtError instanceof Error
              ? caughtError.message
              : "Unable to load assessment options."
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadFormData();

    return () => {
      isMounted = false;
    };
  }, []);

  const canCreate = useMemo(
    () => Boolean(currentUser && ["super_admin", "admin"].includes(currentUser.role)),
    [currentUser]
  );

  function updateForm<Key extends keyof NewQuestionFormState>(
    key: Key,
    value: NewQuestionFormState[Key]
  ): void {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function updateAssessment(assessmentId: string): void {
    const selected = assessments.find((assessment) => String(assessment.id) === assessmentId);
    setForm((current) => ({
      ...current,
      assessmentId,
      usageScope: selected?.type ?? current.usageScope,
    }));
  }

  function updateOption(index: number, field: keyof QuestionOption, value: string): void {
    setForm((current) => {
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

  async function handleCreate(): Promise<void> {
    if (!canCreate) {
      return;
    }

    try {
      setIsCreating(true);
      setNotice(null);
      const created = await createAdminQuestion({
        assessment_id: Number(form.assessmentId),
        question_text: form.questionText,
        type: "multiple_choice",
        usage_scope: form.usageScope,
        options: form.options,
        correct_answer: form.correctAnswer,
        explanation: form.explanation.trim() === "" ? null : form.explanation,
        difficulty: form.difficulty.trim() === "" ? null : form.difficulty,
        status: form.status,
      });

      router.push(`/admin/questions/${created.id}`);
    } catch (caughtError) {
      setNotice(
        caughtError instanceof Error ? caughtError.message : "Unable to create question."
      );
    } finally {
      setIsCreating(false);
    }
  }

  if (isLoading) {
    return <LoadingState label="Loading question form" />;
  }

  if (error) {
    return (
      <ErrorState
        title="Question form unavailable"
        description={error}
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
        eyebrow="Question Bank"
        title="New Question"
        description="Create a multiple-choice question for an existing pretest or posttest assessment."
      />

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <h2 className={styles.panelTitle}>Question Content</h2>
          {!canCreate ? <span className={styles.readOnlyBadge}>Read only</span> : null}
        </div>

        {!canCreate ? (
          <div className={styles.readOnlyNotice}>
            <ShieldAlert size={18} aria-hidden="true" />
            <p>Instructors can view the question bank but cannot create questions.</p>
          </div>
        ) : null}

        <div className={styles.formGrid}>
          <label className={styles.fullWidth}>
            <span>Assessment</span>
            <select
              value={form.assessmentId}
              onChange={(event) => updateAssessment(event.target.value)}
              disabled={!canCreate || assessments.length === 0}
            >
              {assessments.length > 0 ? (
                assessments.map((assessment) => (
                  <option key={assessment.id} value={assessment.id}>
                    {assessmentLabel(assessment)}
                  </option>
                ))
              ) : (
                <option value="">No assessments available</option>
              )}
            </select>
          </label>
          <label className={styles.fullWidth}>
            <span>Question Text</span>
            <textarea
              rows={5}
              value={form.questionText}
              onChange={(event) => updateForm("questionText", event.target.value)}
              disabled={!canCreate}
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
              disabled={!canCreate}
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
              disabled={!canCreate}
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
              disabled={!canCreate}
            />
          </label>
          <label>
            <span>Correct Answer</span>
            <select
              value={form.correctAnswer}
              onChange={(event) => updateForm("correctAnswer", event.target.value)}
              disabled={!canCreate}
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
              disabled={!canCreate}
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
                  disabled={!canCreate}
                />
              </label>
              <label>
                <span>Option Text</span>
                <input
                  value={option.text}
                  onChange={(event) => updateOption(index, "text", event.target.value)}
                  disabled={!canCreate}
                />
              </label>
            </div>
          ))}
        </div>

        {canCreate ? (
          <button
            type="button"
            className={styles.saveButton}
            onClick={handleCreate}
            disabled={isCreating || assessments.length === 0}
          >
            <Save size={16} aria-hidden="true" />
            <span>{isCreating ? "Creating" : "Create question"}</span>
          </button>
        ) : null}
        {notice ? <p className={styles.notice}>{notice}</p> : null}
      </section>
    </div>
  );
}
