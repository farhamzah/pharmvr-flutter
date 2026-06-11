import {
  Activity,
  ClipboardCheck,
  HeartPulse,
  ServerCog,
  Users,
  Vibrate,
} from "lucide-react";
import EmptyState from "@/components/ui/EmptyState";
import MetricCard from "@/components/ui/MetricCard";
import PageHeader from "@/components/ui/PageHeader";
import StatusBadge from "@/components/ui/StatusBadge";
import styles from "./page.module.css";

const metrics = [
  {
    title: "Active Users",
    value: "--",
    caption: "Static placeholder until admin dashboard summary endpoint is connected.",
    icon: Users,
    tone: "blue" as const,
  },
  {
    title: "Active VR Sessions",
    value: "--",
    caption: "Will use backend VR session monitoring data.",
    icon: Vibrate,
    tone: "yellow" as const,
  },
  {
    title: "Completion Rate",
    value: "--%",
    caption: "Will be calculated by Laravel report services.",
    icon: Activity,
    tone: "green" as const,
  },
  {
    title: "Average Posttest Score",
    value: "--",
    caption: "Will use canonical assessment attempts and passing scores.",
    icon: ClipboardCheck,
    tone: "orange" as const,
  },
];

const readinessExamples = [
  { label: "Locked", tone: "locked" as const },
  { label: "Ready", tone: "ready" as const },
  { label: "In Progress", tone: "in-progress" as const },
  { label: "Completed", tone: "completed" as const },
  { label: "Failed", tone: "failed" as const },
  { label: "Remedial", tone: "remedial" as const },
];

export default function AdminDashboardPage() {
  return (
    <div className={styles.dashboard}>
      <PageHeader
        eyebrow="Admin Control Center"
        title="PharmVR Operations Dashboard"
        description="Protected admin skeleton for monitoring learning progress, VR sessions, assessment outcomes, certificates, and research-ready reports."
      />

      <section className={styles.notice}>
        <HeartPulse size={18} aria-hidden="true" />
        <div>
          <p className={styles.noticeTitle}>MVP skeleton mode</p>
          <p className={styles.noticeText}>
            These dashboard values are static placeholders until the Laravel admin
            dashboard/report endpoints are verified and connected.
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
              <p className={styles.panelSubtitle}>Read-only monitoring placeholder.</p>
            </div>
            <StatusBadge label="Polling later" tone="ready" />
          </div>
          <EmptyState
            title="No live VR session data connected yet"
            description="Task 02G should connect this panel to backend VR session endpoints with scoped access."
          />
        </div>

        <div className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2 className={styles.panelTitle}>Latest Assessment Attempts</h2>
              <p className={styles.panelSubtitle}>Canonical pass logic placeholder.</p>
            </div>
            <StatusBadge label="Backend source" tone="completed" />
          </div>
          <EmptyState
            title="Assessment feed is waiting for admin API wiring"
            description="Task 02F should load attempts using passed boolean, passing_score, and lifecycle status."
          />
        </div>

        <div className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2 className={styles.panelTitle}>System Health</h2>
              <p className={styles.panelSubtitle}>Operational readiness placeholder.</p>
            </div>
            <ServerCog size={20} className={styles.panelIcon} aria-hidden="true" />
          </div>
          <EmptyState
            title="Health checks are not connected"
            description="Later tasks can surface API health, queue status, storage status, and telemetry error rate."
          />
        </div>
      </section>
    </div>
  );
}
