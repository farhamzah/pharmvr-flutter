"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Eye, Filter, Plus, Search } from "lucide-react";
import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";
import LoadingState from "@/components/ui/LoadingState";
import PageHeader from "@/components/ui/PageHeader";
import {
  type AdminVrSceneContent,
  type PaginationMeta,
  type VrSceneContentStatus,
  fetchAdminVrSceneContents,
} from "@/lib/vrSceneContents";
import styles from "./vrSceneContents.module.css";

const defaultMeta: PaginationMeta = {
  current_page: 1,
  per_page: 10,
  total: 0,
  last_page: 1,
};

const statusOptions: Array<{ label: string; value: VrSceneContentStatus | "" }> = [
  { label: "All Statuses", value: "" },
  { label: "Draft", value: "draft" },
  { label: "Published", value: "published" },
  { label: "Archived", value: "archived" },
];

export default function AdminVrSceneContentsPage() {
  const [contents, setContents] = useState<AdminVrSceneContent[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>(defaultMeta);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<VrSceneContentStatus | "">("");
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    const timeoutId = window.setTimeout(async () => {
      try {
        setIsLoading(true);
        const result = await fetchAdminVrSceneContents({
          search,
          status,
          page,
          per_page: 10,
        });

        if (isMounted) {
          setContents(result.contents);
          setMeta(result.meta);
          setError(null);
        }
      } catch (caughtError) {
        if (isMounted) {
          setError(
            caughtError instanceof Error
              ? caughtError.message
              : "Unable to load VR scene contents."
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
  }, [search, status, page]);

  if (isLoading && contents.length === 0) {
    return <LoadingState label="Loading VR scene content" />;
  }

  if (error && contents.length === 0) {
    return <ErrorState title="VR scene content unavailable" description={error} />;
  }

  return (
    <div className={styles.container}>
      <PageHeader
        eyebrow="Content"
        title="VR Scene Content"
        description="Manage educational copy for WebXR scene panels without changing 3D layout, lighting, or interaction logic."
        action={
          <Link href="/admin/vr-scene-contents/new" className="btn-primary">
            <Plus size={16} aria-hidden="true" />
            <span>New Content</span>
          </Link>
        }
      />

      <section className={styles.toolbar} aria-label="VR scene content filters">
        <div className={styles.searchBox}>
          <Search size={18} aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Search title, scene slug, content key, or body"
            aria-label="Search VR scene content"
          />
        </div>
        <div className={styles.filters}>
          <Filter size={18} aria-hidden="true" />
          <select
            className={styles.select}
            value={status}
            onChange={(event) => {
              setStatus(event.target.value as VrSceneContentStatus | "");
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

      <section className={styles.summaryStrip} aria-label="VR content summary">
        <div>
          <p className={styles.summaryValue}>{meta.total}</p>
          <p className={styles.summaryLabel}>matching content records</p>
        </div>
      </section>

      <section className={styles.tablePanel}>
        {contents.length > 0 ? (
          <div className={styles.tableScroller}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Scene</th>
                  <th>Key</th>
                  <th>Locale</th>
                  <th>Status</th>
                  <th>Active</th>
                  <th>Version</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {contents.map((content) => (
                  <tr key={content.id}>
                    <td>
                      <p className={styles.primaryName}>{content.title}</p>
                      <p className={styles.mutedCell}>{content.content_type}</p>
                    </td>
                    <td className={styles.mutedCell}>{content.scene_slug}</td>
                    <td className={styles.mutedCell}>{content.content_key}</td>
                    <td>{content.locale}</td>
                    <td>
                      <span className={`${styles.badge} ${styles[content.status]}`}>
                        {content.status}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`${styles.badge} ${
                          content.is_active ? styles.active : styles.inactive
                        }`}
                      >
                        {content.is_active ? "active" : "inactive"}
                      </span>
                    </td>
                    <td>{content.version}</td>
                    <td>
                      <Link
                        href={`/admin/vr-scene-contents/${content.id}`}
                        className={styles.detailLink}
                      >
                        <Eye size={16} aria-hidden="true" />
                        <span>Edit</span>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            title="No VR scene content found"
            description="Create content records for scene education panels such as 12 Aspek CPOB / GMP."
          />
        )}
      </section>

      <nav className={styles.pagination} aria-label="VR scene content pagination">
        <button
          type="button"
          className={styles.pageButton}
          onClick={() => setPage((current) => Math.max(1, current - 1))}
          disabled={meta.current_page <= 1 || isLoading}
        >
          <ChevronLeft size={16} aria-hidden="true" />
          <span>Previous</span>
        </button>
        <span className={styles.mutedCell}>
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
