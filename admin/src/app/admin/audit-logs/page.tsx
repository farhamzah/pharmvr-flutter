"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Eye,
  Filter,
  Search,
  ShieldAlert,
} from "lucide-react";
import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";
import LoadingState from "@/components/ui/LoadingState";
import PageHeader from "@/components/ui/PageHeader";
import type { PaginationMeta } from "@/lib/assessments";
import {
  type AdminAuditLog,
  type AuditLogsQuery,
  fetchAdminAuditLogs,
} from "@/lib/auditLogs";
import styles from "./auditLogs.module.css";

const defaultMeta: PaginationMeta = {
  current_page: 1,
  per_page: 10,
  total: 0,
  last_page: 1,
};

const actionOptions = [
  "user.role.updated",
  "module.updated",
  "scene.updated",
  "assessment.updated",
  "question.created",
  "question.updated",
];

const targetTypeOptions = [
  "user",
  "training_module",
  "scene",
  "assessment",
  "question_bank_item",
];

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

function actorLabel(log: AdminAuditLog): string {
  if (!log.actor) {
    return "System";
  }

  return log.actor.name || log.actor.email || `User #${log.actor.id}`;
}

export default function AdminAuditLogsPage() {
  const [auditLogs, setAuditLogs] = useState<AdminAuditLog[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>(defaultMeta);
  const [search, setSearch] = useState("");
  const [action, setAction] = useState("");
  const [targetType, setTargetType] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    const timeoutId = window.setTimeout(async () => {
      try {
        setIsLoading(true);
        const query: AuditLogsQuery = {
          search,
          action,
          target_type: targetType,
          date_from: dateFrom,
          date_to: dateTo,
          page,
          per_page: 10,
        };
        const result = await fetchAdminAuditLogs(query);

        if (isMounted) {
          setAuditLogs(result.auditLogs);
          setMeta(result.meta);
          setError(null);
        }
      } catch (caughtError) {
        if (isMounted) {
          setError(
            caughtError instanceof Error
              ? caughtError.message
              : "Unable to load audit logs."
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
  }, [search, action, targetType, dateFrom, dateTo, page]);

  if (isLoading && auditLogs.length === 0) {
    return <LoadingState label="Loading audit logs" />;
  }

  if (error && auditLogs.length === 0) {
    return <ErrorState title="Audit logs unavailable" description={error} />;
  }

  return (
    <div className={styles.container}>
      <PageHeader
        eyebrow="Security"
        title="Audit Logs"
        description="Read-only record of high-risk administrative changes."
      />

      <div className={styles.readOnlyNotice}>
        <ShieldAlert size={18} aria-hidden="true" />
        <p>
          Audit logs are read-only. Sensitive payload fields are sanitized before
          display.
        </p>
      </div>

      <section className={styles.toolbar} aria-label="Audit log filters">
        <div className={styles.searchBox}>
          <Search size={18} className={styles.searchIcon} aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Search action, actor, target, or id"
            aria-label="Search audit logs"
          />
        </div>
        <div className={styles.filters}>
          <Filter size={18} aria-hidden="true" />
          <select
            className={styles.select}
            value={action}
            onChange={(event) => {
              setAction(event.target.value);
              setPage(1);
            }}
          >
            <option value="">All Actions</option>
            {actionOptions.map((option) => (
              <option key={option} value={option}>
                {formatAction(option)}
              </option>
            ))}
          </select>
          <select
            className={styles.select}
            value={targetType}
            onChange={(event) => {
              setTargetType(event.target.value);
              setPage(1);
            }}
          >
            <option value="">All Targets</option>
            {targetTypeOptions.map((option) => (
              <option key={option} value={option}>
                {option.replaceAll("_", " ")}
              </option>
            ))}
          </select>
          <label className={styles.dateField}>
            <Calendar size={16} aria-hidden="true" />
            <input
              type="date"
              value={dateFrom}
              onChange={(event) => {
                setDateFrom(event.target.value);
                setPage(1);
              }}
              aria-label="Date from"
            />
          </label>
          <label className={styles.dateField}>
            <Calendar size={16} aria-hidden="true" />
            <input
              type="date"
              value={dateTo}
              onChange={(event) => {
                setDateTo(event.target.value);
                setPage(1);
              }}
              aria-label="Date to"
            />
          </label>
        </div>
      </section>

      <section className={styles.tablePanel}>
        {auditLogs.length > 0 ? (
          <div className={styles.tableScroller}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Action</th>
                  <th>Actor</th>
                  <th>Target</th>
                  <th>Source</th>
                  <th>Timestamp</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {auditLogs.map((log) => (
                  <tr key={log.id}>
                    <td>
                      <div className={styles.primaryInfo}>
                        <span className={styles.actionBadge}>
                          {formatAction(log.action)}
                        </span>
                        <p className={styles.mutedCell}>{log.action}</p>
                      </div>
                    </td>
                    <td>
                      <div className={styles.primaryInfo}>
                        <p className={styles.primaryName}>{actorLabel(log)}</p>
                        <p className={styles.mutedCell}>{log.actor?.email ?? "-"}</p>
                      </div>
                    </td>
                    <td>
                      <div className={styles.primaryInfo}>
                        <p className={styles.primaryName}>
                          {log.target_label ?? `#${log.target_id ?? "-"}`}
                        </p>
                        <div className={styles.targetMeta}>
                          {log.target_type ? (
                            <span className={styles.targetBadge}>
                              {log.target_type.replaceAll("_", " ")}
                            </span>
                          ) : null}
                          <span className={styles.mutedCell}>
                            {log.target_id ? `#${log.target_id}` : "-"}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className={styles.mutedCell}>{log.ip_address ?? "-"}</td>
                    <td className={styles.mutedCell}>{formatDate(log.created_at)}</td>
                    <td>
                      <Link
                        href={`/admin/audit-logs/${log.id}`}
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
            title="No audit logs found"
            description="Adjust the filters to find matching administrative activity."
          />
        )}
      </section>

      <nav className={styles.pagination} aria-label="Audit log pagination">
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
