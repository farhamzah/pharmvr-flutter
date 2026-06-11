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
import type { ModuleStatus } from "@/lib/modules";
import {
  type AdminSceneDetail,
  fetchAdminSceneDetail,
  updateAdminScene,
} from "@/lib/scenes";
import styles from "./page.module.css";

type SceneFormState = {
  name: string;
  description: string;
  status: ModuleStatus;
  difficulty: string;
  estimatedDurationMinutes: string;
  order: string;
  moduleSlug: string;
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

function toFormState(scene: AdminSceneDetail): SceneFormState {
  return {
    name: scene.name,
    description: scene.description ?? "",
    status: scene.status,
    difficulty: scene.difficulty ?? "",
    estimatedDurationMinutes: scene.estimated_duration_minutes?.toString() ?? "",
    order: scene.order?.toString() ?? "",
    moduleSlug: scene.module_slug ?? "",
  };
}

function optionalNumber(value: string): number | null {
  return value.trim() === "" ? null : Number(value);
}

export default function AdminSceneDetailPage() {
  const params = useParams<{ id: string }>();
  const sceneId = resolveParamId(params?.id);
  const [scene, setScene] = useState<AdminSceneDetail | null>(null);
  const [currentUser, setCurrentUser] = useState<AdminUser | null>(null);
  const [form, setForm] = useState<SceneFormState | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadScene() {
      try {
        setIsLoading(true);
        const [detail, adminUser] = await Promise.all([
          fetchAdminSceneDetail(sceneId),
          getCurrentUser(),
        ]);

        if (isMounted) {
          setScene(detail);
          setForm(toFormState(detail));
          setCurrentUser(adminUser);
          setError(null);
        }
      } catch (caughtError) {
        if (isMounted) {
          setError(
            caughtError instanceof Error
              ? caughtError.message
              : "Unable to load scene detail."
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    if (sceneId) {
      loadScene();
    }

    return () => {
      isMounted = false;
    };
  }, [sceneId]);

  const canUpdate = useMemo(
    () => Boolean(currentUser && ["super_admin", "admin"].includes(currentUser.role)),
    [currentUser]
  );

  function updateForm<Key extends keyof SceneFormState>(
    key: Key,
    value: SceneFormState[Key]
  ): void {
    setForm((current) => (current ? { ...current, [key]: value } : current));
  }

  async function handleSave(): Promise<void> {
    if (!scene || !form || !canUpdate) {
      return;
    }

    try {
      setIsUpdating(true);
      setNotice(null);
      const updated = await updateAdminScene(scene.id, {
        name: form.name,
        description: form.description.trim() === "" ? null : form.description,
        status: form.status,
        difficulty: form.difficulty.trim() === "" ? null : form.difficulty,
        estimated_duration_minutes: optionalNumber(form.estimatedDurationMinutes),
        order: optionalNumber(form.order),
        module_slug: form.moduleSlug.trim() === "" ? null : form.moduleSlug,
      });

      setScene(updated);
      setForm(toFormState(updated));
      setNotice("Scene updated.");
    } catch (caughtError) {
      setNotice(
        caughtError instanceof Error ? caughtError.message : "Unable to update scene."
      );
    } finally {
      setIsUpdating(false);
    }
  }

  if (isLoading) {
    return <LoadingState label="Loading scene detail" />;
  }

  if (error || !scene || !form) {
    return (
      <ErrorState
        title="Scene detail unavailable"
        description={error || "The selected scene could not be loaded."}
        action={
          <Link className="btn-primary" href="/admin/scenes">
            Back to Scenes
          </Link>
        }
      />
    );
  }

  return (
    <div className={styles.container}>
      <Link href="/admin/scenes" className={styles.backLink}>
        <ArrowLeft size={16} aria-hidden="true" />
        <span>Back to scenes</span>
      </Link>

      <PageHeader
        eyebrow="Scene Detail"
        title={scene.name}
        description="Review and maintain scene registry metadata used by WebXR launch and learning flows."
      />

      <section className={styles.detailGrid}>
        <div className={styles.panel}>
          <div className={styles.panelHeader}>
            <h2 className={styles.panelTitle}>Editable Metadata</h2>
            {!canUpdate ? <span className={styles.readOnlyBadge}>Read only</span> : null}
          </div>

          <div className={styles.formGrid}>
            <label>
              <span>Name</span>
              <input
                value={form.name}
                onChange={(event) => updateForm("name", event.target.value)}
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
              <select
                value={form.difficulty}
                onChange={(event) => updateForm("difficulty", event.target.value)}
                disabled={!canUpdate}
              >
                <option value="">Unset</option>
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </label>
            <label>
              <span>Duration Minutes</span>
              <input
                type="number"
                min="0"
                value={form.estimatedDurationMinutes}
                onChange={(event) =>
                  updateForm("estimatedDurationMinutes", event.target.value)
                }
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
              <span>Module Slug</span>
              <input
                value={form.moduleSlug}
                onChange={(event) => updateForm("moduleSlug", event.target.value)}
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
              <span>{isUpdating ? "Saving" : "Save scene"}</span>
            </button>
          ) : (
            <div className={styles.readOnlyNotice}>
              <ShieldAlert size={18} aria-hidden="true" />
              <p>Instructors can view scene metadata but cannot update scenes.</p>
            </div>
          )}
          {notice ? <p className={styles.notice}>{notice}</p> : null}
        </div>

        <aside className={styles.panel}>
          <div className={styles.panelHeader}>
            <h2 className={styles.panelTitle}>Registry Fields</h2>
            <span className={`${styles.badge} ${styles[scene.type]}`}>
              {formatLabel(scene.type)}
            </span>
          </div>
          <dl className={styles.definitionList}>
            <div>
              <dt>Scene Slug</dt>
              <dd>{scene.slug}</dd>
            </div>
            <div>
              <dt>Module</dt>
              <dd>
                {scene.module_title ?? "-"}
                {scene.module_slug ? ` (${scene.module_slug})` : ""}
              </dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>
                <span className={`${styles.badge} ${styles[scene.status]}`}>
                  {formatLabel(scene.status)}
                </span>
              </dd>
            </div>
            <div>
              <dt>Priority</dt>
              <dd>{scene.priority ?? "-"}</dd>
            </div>
            <div>
              <dt>Environment Asset</dt>
              <dd>{scene.environment_asset ?? "-"}</dd>
            </div>
            <div>
              <dt>Learning Objectives</dt>
              <dd>{scene.learning_objectives.join(", ") || "-"}</dd>
            </div>
            <div>
              <dt>Required Previous Scene</dt>
              <dd>{scene.required_previous_scene_id ?? "-"}</dd>
            </div>
          </dl>
        </aside>
      </section>
    </div>
  );
}
