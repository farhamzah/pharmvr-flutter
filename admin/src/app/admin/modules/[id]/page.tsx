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
  type AdminModuleDetail,
  type ModuleStatus,
  fetchAdminModuleDetail,
  updateAdminModule,
} from "@/lib/modules";
import styles from "./page.module.css";

type ModuleFormState = {
  title: string;
  description: string;
  status: ModuleStatus;
  difficulty: string;
  estimatedDuration: string;
  order: string;
  sceneSlug: string;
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

function toFormState(moduleItem: AdminModuleDetail): ModuleFormState {
  return {
    title: moduleItem.title,
    description: moduleItem.description ?? "",
    status: moduleItem.status,
    difficulty: moduleItem.difficulty ?? "",
    estimatedDuration: moduleItem.estimated_duration?.toString() ?? "",
    order: moduleItem.order?.toString() ?? "",
    sceneSlug: moduleItem.scene_slug ?? "",
  };
}

function optionalNumber(value: string): number | null {
  return value.trim() === "" ? null : Number(value);
}

export default function AdminModuleDetailPage() {
  const params = useParams<{ id: string }>();
  const moduleId = resolveParamId(params?.id);
  const [moduleItem, setModuleItem] = useState<AdminModuleDetail | null>(null);
  const [currentUser, setCurrentUser] = useState<AdminUser | null>(null);
  const [form, setForm] = useState<ModuleFormState | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadModule() {
      try {
        setIsLoading(true);
        const [detail, adminUser] = await Promise.all([
          fetchAdminModuleDetail(moduleId),
          getCurrentUser(),
        ]);

        if (isMounted) {
          setModuleItem(detail);
          setForm(toFormState(detail));
          setCurrentUser(adminUser);
          setError(null);
        }
      } catch (caughtError) {
        if (isMounted) {
          setError(
            caughtError instanceof Error
              ? caughtError.message
              : "Unable to load module detail."
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    if (moduleId) {
      loadModule();
    }

    return () => {
      isMounted = false;
    };
  }, [moduleId]);

  const canUpdate = useMemo(
    () => Boolean(currentUser && ["super_admin", "admin"].includes(currentUser.role)),
    [currentUser]
  );

  function updateForm<Key extends keyof ModuleFormState>(
    key: Key,
    value: ModuleFormState[Key]
  ): void {
    setForm((current) => (current ? { ...current, [key]: value } : current));
  }

  async function handleSave(): Promise<void> {
    if (!moduleItem || !form || !canUpdate) {
      return;
    }

    try {
      setIsUpdating(true);
      setNotice(null);
      const updated = await updateAdminModule(moduleItem.id, {
        title: form.title,
        description: form.description.trim() === "" ? null : form.description,
        status: form.status,
        difficulty: form.difficulty.trim() === "" ? null : form.difficulty,
        estimated_duration: optionalNumber(form.estimatedDuration),
        order: optionalNumber(form.order),
        scene_slug: form.sceneSlug.trim() === "" ? null : form.sceneSlug,
      });

      setModuleItem(updated);
      setForm(toFormState(updated));
      setNotice("Module updated.");
    } catch (caughtError) {
      setNotice(
        caughtError instanceof Error ? caughtError.message : "Unable to update module."
      );
    } finally {
      setIsUpdating(false);
    }
  }

  if (isLoading) {
    return <LoadingState label="Loading module detail" />;
  }

  if (error || !moduleItem || !form) {
    return (
      <ErrorState
        title="Module detail unavailable"
        description={error || "The selected module could not be loaded."}
        action={
          <Link className="btn-primary" href="/admin/modules">
            Back to Modules
          </Link>
        }
      />
    );
  }

  return (
    <div className={styles.container}>
      <Link href="/admin/modules" className={styles.backLink}>
        <ArrowLeft size={16} aria-hidden="true" />
        <span>Back to modules</span>
      </Link>

      <PageHeader
        eyebrow="Module Detail"
        title={moduleItem.title}
        description="Review and maintain module metadata used by the learning and VR readiness flows."
      />

      <section className={styles.detailGrid}>
        <div className={styles.panel}>
          <div className={styles.panelHeader}>
            <h2 className={styles.panelTitle}>Editable Metadata</h2>
            {!canUpdate ? <span className={styles.readOnlyBadge}>Read only</span> : null}
          </div>

          <div className={styles.formGrid}>
            <label>
              <span>Title</span>
              <input
                value={form.title}
                onChange={(event) => updateForm("title", event.target.value)}
                disabled={!canUpdate}
              />
            </label>
            <label>
              <span>Status</span>
              <select
                value={form.status}
                onChange={(event) => updateForm("status", event.target.value as ModuleStatus)}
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
              <span>Duration Minutes</span>
              <input
                type="number"
                min="0"
                value={form.estimatedDuration}
                onChange={(event) => updateForm("estimatedDuration", event.target.value)}
                disabled={!canUpdate}
              />
            </label>
            <label>
              <span>Order</span>
              <input
                type="number"
                min="0"
                value={form.order}
                onChange={(event) => updateForm("order", event.target.value)}
                disabled={!canUpdate}
              />
            </label>
            <label>
              <span>Scene Slug</span>
              <input
                value={form.sceneSlug}
                onChange={(event) => updateForm("sceneSlug", event.target.value)}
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
              <span>{isUpdating ? "Saving" : "Save module"}</span>
            </button>
          ) : (
            <div className={styles.readOnlyNotice}>
              <ShieldAlert size={18} aria-hidden="true" />
              <p>Instructors can view module metadata but cannot update modules.</p>
            </div>
          )}
          {notice ? <p className={styles.notice}>{notice}</p> : null}
        </div>

        <aside className={styles.panel}>
          <div className={styles.panelHeader}>
            <h2 className={styles.panelTitle}>Contract Fields</h2>
            <span className={`${styles.badge} ${styles[moduleItem.type]}`}>
              {formatLabel(moduleItem.type)}
            </span>
          </div>
          <dl className={styles.definitionList}>
            <div>
              <dt>Module Slug</dt>
              <dd>{moduleItem.slug}</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>
                <span className={`${styles.badge} ${styles[moduleItem.status]}`}>
                  {formatLabel(moduleItem.status)}
                </span>
              </dd>
            </div>
            <div>
              <dt>Learning Objectives</dt>
              <dd>{moduleItem.learning_objectives.join(", ") || "-"}</dd>
            </div>
            <div>
              <dt>CPOB Mapping</dt>
              <dd>{moduleItem.cpob_mapping.join(", ") || "-"}</dd>
            </div>
          </dl>
        </aside>
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <h2 className={styles.panelTitle}>Linked Scenes</h2>
        </div>
        {moduleItem.scenes.length > 0 ? (
          <div className={styles.sceneList}>
            {moduleItem.scenes.map((scene) => (
              <Link key={scene.id} href={`/admin/scenes/${scene.id}`} className={styles.sceneItem}>
                <span>{scene.title}</span>
                <small>{scene.slug} - order {scene.order ?? "-"}</small>
              </Link>
            ))}
          </div>
        ) : (
          <p className={styles.notice}>No linked scenes found for this module.</p>
        )}
      </section>
    </div>
  );
}
