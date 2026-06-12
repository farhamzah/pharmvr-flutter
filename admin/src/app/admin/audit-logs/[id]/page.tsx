"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, ShieldAlert } from "lucide-react";
import ErrorState from "@/components/ui/ErrorState";
import LoadingState from "@/components/ui/LoadingState";
import PageHeader from "@/components/ui/PageHeader";
import {
  type AdminAuditLogDetail,
  type AuditLogChanges,
  fetchAdminAuditLogDetail,
} from "@/lib/auditLogs";
import styles from "./page.module.css";

function resolveParamId(param: string | string[] | undefined): string {
  if (Array.isArray(param)) {
    return param[0] || "";
  }

  return param || "";
}

function formatAction(value: string): string {
  return value
    .split(".")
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

function actorLabel(log: AdminAuditLogDetail): string {
  if (!log.actor) {
    return "System";
  }

  return log.actor.name || log.actor.email || `User #${log.actor.id}`;
}

function valueLabel(value: unknown): string {
  if (value === null || value === undefined || value === "") {
    return "-";
  }

  if (typeof value === "boolean") {
    return value ? "true" : "false";
  }

  if (typeof value === "object") {
    return JSON.stringify(value);
  }

  return String(value);
}

function ChangePanel({
  title,
  changes,
}: {
  title: string;
  changes: AuditLogChanges | null;
}) {
  const entries = Object.entries(changes ?? {});

  return (
    <section className={styles.panel}>
      <div className={styles.panelHeader}>
        <h2 className={styles.panelTitle}>{title}</h2>
        <span className={styles.count}>{entries.length}</span>
      </div>
      {entries.length > 0 ? (
        <dl className={styles.changeList}>
          {entries.map(([key, value]) => (
            <div key={key}>
              <dt>{key.replaceAll("_", " ")}</dt>
              <dd>{valueLabel(value)}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className={styles.emptyCopy}>No change snapshot was recorded.</p>
      )}
    </section>
  );
}

export default function AdminAuditLogDetailPage() {
  const params = useParams<{ id: string }>();
  const auditLogId = resolveParamId(params?.id);
  const [auditLog, setAuditLog] = useState<AdminAuditLogDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadAuditLog() {
      try {
        setIsLoading(true);
        const detail = await fetchAdminAuditLogDetail(auditLogId);

        if (isMounted) {
          setAuditLog(detail);
          setError(null);
        }
      } catch (caughtError) {
        if (isMounted) {
          setError(
            caughtError instanceof Error
              ? caughtError.message
              : "Unable to load audit log detail."
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    if (auditLogId) {
      loadAuditLog();
    }

    return () => {
      isMounted = false;
    };
  }, [auditLogId]);

  if (isLoading) {
    return <LoadingState label="Loading audit log detail" />;
  }

  if (error || !auditLog) {
    return (
      <ErrorState
        title="Audit log unavailable"
        description={error || "The selected audit log could not be loaded."}
        action={
          <Link className="btn-primary" href="/admin/audit-logs">
            Back to Audit Logs
          </Link>
        }
      />
    );
  }

  return (
    <div className={styles.container}>
      <Link href="/admin/audit-logs" className={styles.backLink}>
        <ArrowLeft size={16} aria-hidden="true" />
        <span>Back to audit logs</span>
      </Link>

      <PageHeader
        eyebrow="Audit Detail"
        title={formatAction(auditLog.action)}
        description={`${auditLog.target_type ?? "target"} #${
          auditLog.target_id ?? "-"
        }`}
      />

      <div className={styles.readOnlyNotice}>
        <ShieldAlert size={18} aria-hidden="true" />
        <p>
          This record is immutable from the admin panel. Sensitive values are
          removed from the change snapshot.
        </p>
      </div>

      <section className={styles.detailGrid}>
        <div className={styles.panel}>
          <div className={styles.panelHeader}>
            <h2 className={styles.panelTitle}>Event Summary</h2>
          </div>

          <dl className={styles.definitionGrid}>
            <div>
              <dt>Action</dt>
              <dd>{auditLog.action}</dd>
            </div>
            <div>
              <dt>Actor</dt>
              <dd>{actorLabel(auditLog)}</dd>
            </div>
            <div>
              <dt>Actor Email</dt>
              <dd>{auditLog.actor?.email ?? "-"}</dd>
            </div>
            <div>
              <dt>Actor Role</dt>
              <dd>{auditLog.actor?.role ?? "-"}</dd>
            </div>
            <div>
              <dt>Target</dt>
              <dd>{auditLog.target_label ?? "-"}</dd>
            </div>
            <div>
              <dt>Target Type</dt>
              <dd>{auditLog.target_type ?? "-"}</dd>
            </div>
            <div>
              <dt>Target ID</dt>
              <dd>{auditLog.target_id ?? "-"}</dd>
            </div>
            <div>
              <dt>Timestamp</dt>
              <dd>{formatDate(auditLog.created_at)}</dd>
            </div>
            <div>
              <dt>IP Address</dt>
              <dd>{auditLog.ip_address ?? "-"}</dd>
            </div>
            <div>
              <dt>User Agent</dt>
              <dd>{auditLog.user_agent ?? "-"}</dd>
            </div>
          </dl>
        </div>
      </section>

      <div className={styles.changeGrid}>
        <ChangePanel title="Before" changes={auditLog.before_changes} />
        <ChangePanel title="After" changes={auditLog.after_changes} />
      </div>
    </div>
  );
}
