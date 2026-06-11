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
import {
  type AdminAssessmentDetail,
  type AssessmentStatus,
  type AssessmentType,
  fetchAdminAssessmentDetail,
  updateAdminAssessment,
} from "@/lib/assessments";
import styles from "./page.module.css";

type AssessmentFormState = {
  title: string;
  description: string;
  type: AssessmentType;
  status: AssessmentStatus;
  passingScore: string;
  questionsToTake: string;
  timeLimitMinutes: string;
  moduleId: string;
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

function toFormState(assessment: AdminAssessmentDetail): AssessmentFormState {
  return {
    title: assessment.title,
    description: assessment.description ?? "",
    type: assessment.type,
    status: assessment.status,
    passingScore: assessment.passing_score.toString(),
    questionsToTake: assessment.number_of_questions_to_take.toString(),
    timeLimitMinutes: assessment.time_limit_minutes?.toString() ?? "",
    moduleId: assessment.module_id.toString(),
  };
}

function requiredNumber(value: string): number {
  return Number(value);
}

function optionalNumber(value: string): number | null {
  return value.trim() === "" ? null : Number(value);
}

export default function AdminAssessmentDetailPage() {
  const params = useParams<{ id: string }>();
  const assessmentId = resolveParamId(params?.id);
  const [assessment, setAssessment] = useState<AdminAssessmentDetail | null>(null);
  const [currentUser, setCurrentUser] = useState<AdminUser | null>(null);
  const [form, setForm] = useState<AssessmentFormState | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadAssessment() {
      try {
        setIsLoading(true);
        const [detail, adminUser] = await Promise.all([
          fetchAdminAssessmentDetail(assessmentId),
          getCurrentUser(),
        ]);

        if (isMounted) {
          setAssessment(detail);
          setForm(toFormState(detail));
          setCurrentUser(adminUser);
          setError(null);
        }
      } catch (caughtError) {
        if (isMounted) {
          setError(
            caughtError instanceof Error
              ? caughtError.message
              : "Unable to load assessment detail."
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    if (assessmentId) {
      loadAssessment();
    }

    return () => {
      isMounted = false;
    };
  }, [assessmentId]);

  const canUpdate = useMemo(
    () => Boolean(currentUser && ["super_admin", "admin"].includes(currentUser.role)),
    [currentUser]
  );

  function updateForm<Key extends keyof AssessmentFormState>(
    key: Key,
    value: AssessmentFormState[Key]
  ): void {
    setForm((current) => (current ? { ...current, [key]: value } : current));
  }

  async function handleSave(): Promise<void> {
    if (!assessment || !form || !canUpdate) {
      return;
    }

    try {
      setIsUpdating(true);
      setNotice(null);
      const updated = await updateAdminAssessment(assessment.id, {
        title: form.title,
        description: form.description.trim() === "" ? null : form.description,
        type: form.type,
        status: form.status,
        passing_score: requiredNumber(form.passingScore),
        number_of_questions_to_take: requiredNumber(form.questionsToTake),
        time_limit_minutes: optionalNumber(form.timeLimitMinutes),
        module_id: requiredNumber(form.moduleId),
      });

      setAssessment(updated);
      setForm(toFormState(updated));
      setNotice("Assessment updated.");
    } catch (caughtError) {
      setNotice(
        caughtError instanceof Error
          ? caughtError.message
          : "Unable to update assessment."
      );
    } finally {
      setIsUpdating(false);
    }
  }

  if (isLoading) {
    return <LoadingState label="Loading assessment detail" />;
  }

  if (error || !assessment || !form) {
    return (
      <ErrorState
        title="Assessment detail unavailable"
        description={error || "The selected assessment could not be loaded."}
        action={
          <Link className="btn-primary" href="/admin/assessments">
            Back to Assessments
          </Link>
        }
      />
    );
  }

  return (
    <div className={styles.container}>
      <Link href="/admin/assessments" className={styles.backLink}>
        <ArrowLeft size={16} aria-hidden="true" />
        <span>Back to assessments</span>
      </Link>

      <PageHeader
        eyebrow="Assessment Detail"
        title={assessment.title}
        description="Maintain pretest and posttest settings without changing student scoring logic."
      />

      <section className={styles.detailGrid}>
        <div className={styles.panel}>
          <div className={styles.panelHeader}>
            <h2 className={styles.panelTitle}>Editable Configuration</h2>
            {!canUpdate ? <span className={styles.readOnlyBadge}>Read only</span> : null}
          </div>

          <div className={styles.formGrid}>
            <label className={styles.fullWidth}>
              <span>Title</span>
              <input
                value={form.title}
                onChange={(event) => updateForm("title", event.target.value)}
                disabled={!canUpdate}
              />
            </label>
            <label>
              <span>Type</span>
              <select
                value={form.type}
                onChange={(event) =>
                  updateForm("type", event.target.value as AssessmentType)
                }
                disabled={!canUpdate}
              >
                <option value="pretest">Pretest</option>
                <option value="posttest">Posttest</option>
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
              <span>Passing Score</span>
              <input
                type="number"
                min="0"
                max="100"
                value={form.passingScore}
                onChange={(event) => updateForm("passingScore", event.target.value)}
                disabled={!canUpdate}
              />
            </label>
            <label>
              <span>Questions To Take</span>
              <input
                type="number"
                min="1"
                value={form.questionsToTake}
                onChange={(event) => updateForm("questionsToTake", event.target.value)}
                disabled={!canUpdate}
              />
            </label>
            <label>
              <span>Time Limit Minutes</span>
              <input
                type="number"
                min="1"
                value={form.timeLimitMinutes}
                onChange={(event) => updateForm("timeLimitMinutes", event.target.value)}
                disabled={!canUpdate}
              />
            </label>
            <label>
              <span>Module ID</span>
              <input
                type="number"
                min="1"
                value={form.moduleId}
                onChange={(event) => updateForm("moduleId", event.target.value)}
                disabled={!canUpdate}
              />
            </label>
            <label className={styles.fullWidth}>
              <span>Description</span>
              <textarea
                rows={5}
                value={form.description}
                onChange={(event) => updateForm("description", event.target.value)}
                disabled={!canUpdate}
              />
            </label>
          </div>

          {canUpdate ? (
            <button
              type="button"
              className={styles.saveButton}
              onClick={handleSave}
              disabled={isUpdating}
            >
              <Save size={16} aria-hidden="true" />
              <span>{isUpdating ? "Saving" : "Save assessment"}</span>
            </button>
          ) : (
            <div className={styles.readOnlyNotice}>
              <ShieldAlert size={18} aria-hidden="true" />
              <p>Instructors can view assessment settings but cannot update them.</p>
            </div>
          )}
          {notice ? <p className={styles.notice}>{notice}</p> : null}
        </div>

        <aside className={styles.panel}>
          <div className={styles.panelHeader}>
            <h2 className={styles.panelTitle}>Contract Fields</h2>
            <span className={`${styles.badge} ${styles[assessment.type]}`}>
              {formatLabel(assessment.type)}
            </span>
          </div>
          <dl className={styles.definitionList}>
            <div>
              <dt>Module</dt>
              <dd>{assessment.module_title ?? "-"}</dd>
            </div>
            <div>
              <dt>Scene</dt>
              <dd>{assessment.scene_slug ?? "-"}</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>
                <span className={`${styles.badge} ${styles[assessment.status]}`}>
                  {formatLabel(assessment.status)}
                </span>
              </dd>
            </div>
            <div>
              <dt>Randomize Questions</dt>
              <dd>{assessment.randomize_questions ? "Yes" : "No"}</dd>
            </div>
            <div>
              <dt>Randomize Options</dt>
              <dd>{assessment.randomize_options ? "Yes" : "No"}</dd>
            </div>
            <div>
              <dt>Eligible Questions</dt>
              <dd>{assessment.question_count}</dd>
            </div>
          </dl>
        </aside>
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <h2 className={styles.panelTitle}>Linked Question Bank Items</h2>
          <Link
            href={`/admin/questions/new?assessment_id=${assessment.id}`}
            className={styles.secondaryButton}
          >
            Add question
          </Link>
        </div>
        {assessment.questions.length > 0 ? (
          <div className={styles.itemList}>
            {assessment.questions.map((question) => (
              <Link
                key={question.id}
                href={`/admin/questions/${question.id}`}
                className={styles.itemLink}
              >
                <span>{question.question_text}</span>
                <small>
                  {formatLabel(question.usage_scope)} - {question.difficulty ?? "-"}
                </small>
              </Link>
            ))}
          </div>
        ) : (
          <p className={styles.notice}>No eligible question bank items found.</p>
        )}
      </section>
    </div>
  );
}
