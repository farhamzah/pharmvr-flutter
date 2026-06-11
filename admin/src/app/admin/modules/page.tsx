"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen, ChevronLeft, ChevronRight, Eye, Filter, Search } from "lucide-react";
import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";
import LoadingState from "@/components/ui/LoadingState";
import PageHeader from "@/components/ui/PageHeader";
import {
  type AdminModule,
  type ModuleStatus,
  type ModuleType,
  type PaginationMeta,
  fetchAdminModules,
} from "@/lib/modules";
import styles from "./modules.module.css";

const defaultMeta: PaginationMeta = {
  current_page: 1,
  per_page: 10,
  total: 0,
  last_page: 1,
};

const statusOptions: Array<{ label: string; value: ModuleStatus | "" }> = [
  { label: "All Statuses", value: "" },
  { label: "Active", value: "active" },
  { label: "Inactive", value: "inactive" },
];

const typeOptions: Array<{ label: string; value: ModuleType | "" }> = [
  { label: "All Types", value: "" },
  { label: "Production", value: "production" },
  { label: "Support", value: "support" },
  { label: "General", value: "general" },
];

function formatLabel(value: string | null): string {
  if (!value) {
    return "-";
  }

  return value
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export default function AdminModulesPage() {
  const [modules, setModules] = useState<AdminModule[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>(defaultMeta);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<ModuleStatus | "">("");
  const [type, setType] = useState<ModuleType | "">("");
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    const timeoutId = window.setTimeout(async () => {
      try {
        setIsLoading(true);
        const result = await fetchAdminModules({
          search,
          status,
          type,
          page,
          per_page: 10,
        });

        if (isMounted) {
          setModules(result.modules);
          setMeta(result.meta);
          setError(null);
        }
      } catch (caughtError) {
        if (isMounted) {
          setError(
            caughtError instanceof Error
              ? caughtError.message
              : "Unable to load modules."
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
  }, [search, status, type, page]);

  if (isLoading && modules.length === 0) {
    return <LoadingState label="Loading modules" />;
  }

  if (error && modules.length === 0) {
    return <ErrorState title="Modules unavailable" description={error} />;
  }

  return (
    <div className={styles.container}>
      <PageHeader
        eyebrow="Learning"
        title="Modules"
        description="Review module metadata, production/support classification, status, and linked VR scene data from Laravel."
      />

      <section className={styles.toolbar} aria-label="Module filters">
        <div className={styles.searchBox}>
          <Search size={18} className={styles.searchIcon} aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Search title, slug, or description"
            aria-label="Search modules"
          />
        </div>

        <div className={styles.filters}>
          <Filter size={18} aria-hidden="true" />
          <select
            className={styles.select}
            value={type}
            onChange={(event) => {
              setType(event.target.value as ModuleType | "");
              setPage(1);
            }}
            aria-label="Filter by type"
          >
            {typeOptions.map((option) => (
              <option key={option.label} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <select
            className={styles.select}
            value={status}
            onChange={(event) => {
              setStatus(event.target.value as ModuleStatus | "");
              setPage(1);
            }}
            aria-label="Filter by status"
          >
            {statusOptions.map((option) => (
              <option key={option.label} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </section>

      <section className={styles.summaryStrip} aria-label="Module summary">
        <div className={styles.summaryIcon}>
          <BookOpen size={20} aria-hidden="true" />
        </div>
        <div>
          <p className={styles.summaryValue}>{meta.total}</p>
          <p className={styles.summaryLabel}>matching modules</p>
        </div>
        {isLoading ? <span className={styles.syncLabel}>Refreshing</span> : null}
      </section>

      <section className={styles.tablePanel}>
        {modules.length > 0 ? (
          <div className={styles.tableScroller}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Module</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Order</th>
                  <th>Scene</th>
                  <th>Duration</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {modules.map((moduleItem) => (
                  <tr key={moduleItem.id}>
                    <td>
                      <div className={styles.primaryInfo}>
                        <p className={styles.primaryName}>{moduleItem.title}</p>
                        <p className={styles.mutedCell}>{moduleItem.slug}</p>
                      </div>
                    </td>
                    <td>
                      <span className={`${styles.badge} ${styles[moduleItem.type]}`}>
                        {formatLabel(moduleItem.type)}
                      </span>
                    </td>
                    <td>
                      <span className={`${styles.badge} ${styles[moduleItem.status]}`}>
                        {formatLabel(moduleItem.status)}
                      </span>
                    </td>
                    <td className={styles.mutedCell}>{moduleItem.order ?? "-"}</td>
                    <td className={styles.mutedCell}>{moduleItem.scene_slug ?? "-"}</td>
                    <td className={styles.mutedCell}>
                      {moduleItem.estimated_duration ?? "-"} min
                    </td>
                    <td>
                      <Link
                        href={`/admin/modules/${moduleItem.id}`}
                        className={styles.detailLink}
                        aria-label={`View ${moduleItem.title}`}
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
            title="No modules found"
            description="Adjust the search or filters to find matching modules."
          />
        )}
      </section>

      <nav className={styles.pagination} aria-label="Modules pagination">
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
