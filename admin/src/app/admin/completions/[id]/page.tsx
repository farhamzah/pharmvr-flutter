"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Award, ShieldAlert } from "lucide-react";
import ErrorState from "@/components/ui/ErrorState";
import LoadingState from "@/components/ui/LoadingState";
import PageHeader from "@/components/ui/PageHeader";
import type { AdminUser } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import {
  type CompletionDetail,
  type ModuleCompletionRow,
  fetchAdminCompletionDetail,
} from "@/lib/completions";
import styles from "./page.module.css";

function resolveParamId(param: string | string[] | undefined): string {
  if (Array.isArray(param)) {
    return param[0] || "";
  }

  return param || "";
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

function formatLabel(value: string | null): string {
  if (!value) {
    return "-";
  }

  return value
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function formatScore(value: number | null): string {
  if (value === null || value === undefined) {
    return "-";
  }

  return `${value}%`;
}

function StatusBadge({
  passed,
  label,
}: {
  passed: boolean;
  label: string;
}) {
  return (
    <span className={`${styles.badge} ${passed ? styles.passed : styles.notPassed}`}>
      {label}
    </span>
  );
}

function moduleStatus(row: ModuleCompletionRow): string {
  if (row.is_completed) {
    return "Completed";
  }

  if (row.vr_status === "in_progress") {
    return "In Progress";
  }

  return "Incomplete";
}

export default function AdminCompletionDetailPage() {
  const params = useParams<{ id: string }>();
  const userId = resolveParamId(params?.id);
  const [detail, setDetail] = useState<CompletionDetail | null>(null);
  const [currentUser, setCurrentUser] = useState<AdminUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadDetail() {
      try {
        setIsLoading(true);
        const [completionDetail, adminUser] = await Promise.all([
          fetchAdminCompletionDetail(userId),
          getCurrentUser(),
        ]);

        if (isMounted) {
          setDetail(completionDetail);
          setCurrentUser(adminUser);
          setError(null);
        }
      } catch (caughtError) {
        if (isMounted) {
          setError(
            caughtError instanceof Error
              ? caughtError.message
              : "Unable to load completion detail."
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    if (userId) {
      loadDetail();
    }

    return () => {
      isMounted = false;
    };
  }, [userId]);

  if (isLoading) {
    return <LoadingState label="Loading completion detail" />;
  }

  if (error || !detail) {
    return (
      <ErrorState
        title="Completion detail unavailable"
        description={error || "The selected learner could not be loaded."}
        action={
          <Link className="btn-primary" href="/admin/completions">
            Back to Completions
          </Link>
        }
      />
    );
  }

  return (
    <div className={styles.container}>
      <Link href="/admin/completions" className={styles.backLink}>
        <ArrowLeft size={16} aria-hidden="true" />
        <span>Back to completions</span>
      </Link>

      <PageHeader
        eyebrow="Completion Detail"
        title={detail.user.name ?? "Learner"}
        description={detail.user.email ?? "Learner completion status"}
      />

      {currentUser?.role === "instructor" ? (
        <div className={styles.readOnlyNotice}>
          <ShieldAlert size={18} aria-hidden="true" />
          <p>Instructor access is read-only for learner completion details.</p>
        </div>
      ) : null}

      <section className={styles.detailGrid}>
        <div className={styles.panel}>
          <div className={styles.panelHeader}>
            <h2 className={styles.panelTitle}>Production Path Summary</h2>
            <StatusBadge
              passed={detail.summary.certificate_eligible}
              label={detail.summary.certificate_eligible ? "Eligible" : "Not Eligible"}
            />
          </div>
          <dl className={styles.definitionGrid}>
            <div>
              <dt>Completed Modules</dt>
              <dd>
                {detail.summary.completed_modules}/{detail.summary.required_modules}
              </dd>
            </div>
            <div>
              <dt>Completed Scenes</dt>
              <dd>
                {detail.summary.completed_scenes}/{detail.summary.required_scenes}
              </dd>
            </div>
            <div>
              <dt>Completion Rate</dt>
              <dd>{detail.summary.completion_rate}%</dd>
            </div>
            <div>
              <dt>Last Activity</dt>
              <dd>{formatDate(detail.summary.last_activity_at)}</dd>
            </div>
          </dl>
        </div>

        <aside className={styles.panel}>
          <div className={styles.certificateBlock}>
            <Award size={34} aria-hidden="true" />
            <strong>{detail.certificate.number ?? "No Certificate"}</strong>
            <p>
              Status: {formatLabel(detail.certificate.status)}. Issued:{" "}
              {formatDate(detail.certificate.issued_at)}.
            </p>
            <StatusBadge
              passed={detail.summary.certificate_issued}
              label={detail.summary.certificate_issued ? "Issued" : "Not Issued"}
            />
          </div>
        </aside>
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <h2 className={styles.panelTitle}>Module Readiness</h2>
          <span className={styles.countBadge}>{detail.modules.length}</span>
        </div>
        <div className={styles.tableScroller}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Module</th>
                <th>Pretest</th>
                <th>VR</th>
                <th>Posttest</th>
                <th>Score</th>
                <th>Status</th>
                <th>Last Activity</th>
              </tr>
            </thead>
            <tbody>
              {detail.modules.map((row) => (
                <tr key={row.module_id}>
                  <td>
                    <div className={styles.primaryInfo}>
                      <p className={styles.primaryName}>{row.module_title ?? "-"}</p>
                      <p className={styles.mutedCell}>{row.scene_slug ?? "-"}</p>
                    </div>
                  </td>
                  <td>
                    <StatusBadge
                      passed={row.pretest_passed}
                      label={row.pretest_completed ? "Completed" : "Pending"}
                    />
                  </td>
                  <td>
                    <span
                      className={`${styles.badge} ${
                        row.vr_completed ? styles.passed : styles.pending
                      }`}
                    >
                      {formatLabel(row.vr_status)}
                    </span>
                  </td>
                  <td>
                    <StatusBadge
                      passed={row.posttest_passed}
                      label={row.posttest_completed ? "Completed" : "Pending"}
                    />
                  </td>
                  <td>{formatScore(row.last_score)}</td>
                  <td>
                    <StatusBadge passed={row.is_completed} label={moduleStatus(row)} />
                  </td>
                  <td className={styles.mutedCell}>{formatDate(row.last_activity_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
