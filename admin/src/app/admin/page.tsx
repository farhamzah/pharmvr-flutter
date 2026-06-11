"use client";

import { useEffect, useState } from "react";
import {
  Activity,
  Award,
  ClipboardCheck,
  FileCheck2,
  HeartPulse,
  ServerCog,
  Users,
  Vibrate,
} from "lucide-react";
import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";
import LoadingState from "@/components/ui/LoadingState";
import MetricCard from "@/components/ui/MetricCard";
import PageHeader from "@/components/ui/PageHeader";
import StatusBadge, { type StatusTone } from "@/components/ui/StatusBadge";
import {
  type AdminDashboardSummary,
  fetchAdminDashboardSummary,
} from "@/lib/dashboard";
import styles from "./page.module.css";

const readinessExamples = [
  { label: "Locked", tone: "locked" as const },
  { label: "Ready", tone: "ready" as const },
  { label: "In Progress", tone: "in-progress" as const },
  { label: "Completed", tone: "completed" as const },
  { label: "Failed", tone: "failed" as const },
  { label: "Remedial", tone: "remedial" as const },
];

function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(value);
}

function formatScore(value: number): string {
  return value > 0 ? value.toFixed(1).replace(".0", "") : "0";
}

function formatDate(value: string | null): string {
  if (!value) {
    return "-";
  }

  return new Intl.DateTimeFormat("en-US", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function healthTone(value: string): StatusTone {
  if (value === "ok") {
    return "completed";
  }

  if (value === "unknown") {
    return "ready";
  }

  return "failed";
}

export default function AdminDashboardPage() {
  const [summary, setSummary] = useState<AdminDashboardSummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function loadSummary() {
      try {
        const data = await fetchAdminDashboardSummary();

        if (isMounted) {
          setSummary(data);
          setError(null);
        }
      } catch (caughtError) {
        if (isMounted) {
          setError(
            caughtError instanceof Error
              ? caughtError.message
              : "Unable to load admin dashboard summary."
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadSummary();

    return () => {
      isMounted = false;
    };
  }, []);

  if (isLoading) {
    return <LoadingState label="Loading dashboard summary" />;
  }

  if (error || !summary) {
    return (
      <ErrorState
        title="Dashboard summary unavailable"
        description={error || "The dashboard endpoint did not return data."}
      />
    );
  }

  const metrics = [
    {
      title: "Active Users",
      value: formatNumber(summary.metrics.active_users),
      caption: "Active accounts tracked by Laravel.",
      icon: Users,
      tone: "blue" as const,
    },
    {
      title: "Active VR Sessions",
      value: formatNumber(summary.metrics.active_vr_sessions),
      caption: "Recently active VR/WebXR sessions.",
      icon: Vibrate,
      tone: "yellow" as const,
    },
    {
      title: "Completion Rate",
      value: `${formatScore(summary.metrics.completion_rate)}%`,
      caption: "Average learning progress completion.",
      icon: Activity,
      tone: "green" as const,
    },
    {
      title: "Average Pretest Score",
      value: formatScore(summary.metrics.average_pretest_score),
      caption: "Mean score for completed pretest attempts.",
      icon: ClipboardCheck,
      tone: "gray" as const,
    },
    {
      title: "Average Posttest Score",
      value: formatScore(summary.metrics.average_posttest_score),
      caption: "Mean score for completed posttest attempts.",
      icon: FileCheck2,
      tone: "orange" as const,
    },
    {
      title: "Certificate Eligible",
      value: formatNumber(summary.metrics.certificate_eligible),
      caption: "Issued production-path certificates in MVP summary.",
      icon: Award,
      tone: "green" as const,
    },
  ];

  return (
    <div className={styles.dashboard}>
      <PageHeader
        eyebrow="Admin Control Center"
        title="PharmVR Operations Dashboard"
        description="Live MVP summary from Laravel for learning progress, VR sessions, assessment outcomes, certificates, and system readiness."
      />

      <section className={styles.notice}>
        <HeartPulse size={18} aria-hidden="true" />
        <div>
          <p className={styles.noticeTitle}>Backend connected</p>
          <p className={styles.noticeText}>
            Dashboard values are loaded from the protected Laravel endpoint
            <span className={styles.inlineCode}> /api/v1/admin/dashboard/summary</span>.
          </p>
        </div>
      </section>

      <section className={styles.metricsGrid} aria-label="Dashboard metrics">
        {metrics.map((metric) => (
          <MetricCard key={metric.title} {...metric} />
        ))}
      </section>

      <section className={styles.statusStrip} aria-label="Readiness status colors">
        {readinessExamples.map((status) => (
          <StatusBadge key={status.label} label={status.label} tone={status.tone} />
        ))}
      </section>

      <section className={styles.dashboardGrid}>
        <div className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2 className={styles.panelTitle}>Latest VR Sessions</h2>
              <p className={styles.panelSubtitle}>Read-only monitoring feed.</p>
            </div>
            <StatusBadge label="Backend source" tone="completed" />
          </div>

          {summary.latest_vr_sessions.length > 0 ? (
            <div className={styles.list}>
              {summary.latest_vr_sessions.map((session) => (
                <div key={session.id} className={styles.listRow}>
                  <div>
                    <p className={styles.rowTitle}>
                      {session.user?.name || "Unknown participant"}
                    </p>
                    <p className={styles.rowMeta}>
                      {session.scene?.title || session.module?.title || "Unmapped scene"} -{" "}
                      {formatDate(session.started_at)}
                    </p>
                  </div>
                  <div className={styles.rowRight}>
                    <StatusBadge
                      label={session.status}
                      tone={session.status === "completed" ? "completed" : "in-progress"}
                    />
                    <span className={styles.rowValue}>{session.progress_percentage}%</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              title="No VR sessions yet"
              description="VR sessions will appear here after learners launch WebXR or headset sessions."
            />
          )}
        </div>

        <div className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2 className={styles.panelTitle}>Latest Assessment Attempts</h2>
              <p className={styles.panelSubtitle}>Pretest/posttest outcomes.</p>
            </div>
            <StatusBadge label="Canonical pass" tone="ready" />
          </div>

          {summary.latest_assessment_attempts.length > 0 ? (
            <div className={styles.list}>
              {summary.latest_assessment_attempts.map((attempt) => (
                <div key={attempt.id} className={styles.listRow}>
                  <div>
                    <p className={styles.rowTitle}>
                      {attempt.user?.name || "Unknown participant"}
                    </p>
                    <p className={styles.rowMeta}>
                      {attempt.assessment?.title || "Assessment"} -{" "}
                      {attempt.assessment?.type || "unknown"}
                    </p>
                  </div>
                  <div className={styles.rowRight}>
                    <StatusBadge
                      label={attempt.passed ? "Passed" : "Review"}
                      tone={attempt.passed ? "completed" : "remedial"}
                    />
                    <span className={styles.rowValue}>{attempt.score ?? 0}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              title="No assessment attempts yet"
              description="Submitted learner attempts will appear here after pretest or posttest activity."
            />
          )}
        </div>

        <div className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2 className={styles.panelTitle}>System Health</h2>
              <p className={styles.panelSubtitle}>Read-only service status.</p>
            </div>
            <ServerCog size={20} className={styles.panelIcon} aria-hidden="true" />
          </div>

          <div className={styles.healthGrid}>
            {Object.entries(summary.system_health).map(([name, value]) => (
              <div key={name} className={styles.healthItem}>
                <span className={styles.healthName}>{name}</span>
                <StatusBadge label={value} tone={healthTone(value)} />
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
