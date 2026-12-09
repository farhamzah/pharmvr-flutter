"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Save } from "lucide-react";
import type {
  AdminVrSceneContentDetail,
  VrSceneContentPayload,
  VrSceneContentStatus,
} from "@/lib/vrSceneContents";
import styles from "./vrSceneContents.module.css";

type FormState = {
  scene_slug: string;
  content_key: string;
  content_type: string;
  locale: string;
  title: string;
  subtitle: string;
  body: string;
  items_json: string;
  metadata_json: string;
  sort_order: string;
  is_active: boolean;
  status: VrSceneContentStatus;
  version: string;
};

type VrSceneContentFormProps = {
  initialContent?: AdminVrSceneContentDetail | null;
  mode: "create" | "edit";
  onSubmit: (payload: VrSceneContentPayload) => Promise<void>;
  isSaving?: boolean;
  notice?: string | null;
};

const defaultItems = [
  {
    number: 1,
    title: "Sistem Mutu",
    description: "Sistem mutu memastikan aktivitas produksi terkendali.",
    location_hint: "Panel status ruang dan checklist kesiapan.",
    cpob_key: "quality_system",
    is_active: true,
    sort_order: 1,
  },
];

function toFormState(content?: AdminVrSceneContentDetail | null): FormState {
  return {
    scene_slug: content?.scene_slug ?? "gmp_standard_room",
    content_key: content?.content_key ?? "cpob_12_aspects",
    content_type: content?.content_type ?? "grid_panel",
    locale: content?.locale ?? "id",
    title: content?.title ?? "12 Aspek CPOB / GMP",
    subtitle: content?.subtitle ?? "",
    body: content?.body ?? "",
    items_json: JSON.stringify(content?.items_json ?? defaultItems, null, 2),
    metadata_json: JSON.stringify(content?.metadata_json ?? {}, null, 2),
    sort_order: content?.sort_order?.toString() ?? "1",
    is_active: content?.is_active ?? true,
    status: content?.status ?? "published",
    version: content?.version?.toString() ?? "1",
  };
}

function parseJsonArray(value: string): unknown[] {
  const parsed = JSON.parse(value);
  if (!Array.isArray(parsed)) {
    throw new Error("items_json must be a JSON array.");
  }

  return parsed;
}

function parseJsonObject(value: string): Record<string, unknown> {
  if (value.trim() === "") {
    return {};
  }

  const parsed = JSON.parse(value);
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("metadata_json must be a JSON object.");
  }

  return parsed as Record<string, unknown>;
}

export default function VrSceneContentForm({
  initialContent,
  mode,
  onSubmit,
  isSaving = false,
  notice,
}: VrSceneContentFormProps) {
  const [form, setForm] = useState<FormState>(() => toFormState(initialContent));
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    setForm(toFormState(initialContent));
  }, [initialContent]);

  function updateForm<Key extends keyof FormState>(
    key: Key,
    value: FormState[Key]
  ): void {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    try {
      const payload: VrSceneContentPayload = {
        scene_slug: form.scene_slug.trim(),
        content_key: form.content_key.trim(),
        content_type: form.content_type.trim(),
        locale: form.locale.trim(),
        title: form.title.trim(),
        subtitle: form.subtitle.trim() === "" ? null : form.subtitle,
        body: form.body.trim() === "" ? null : form.body,
        items_json: parseJsonArray(form.items_json),
        metadata_json: parseJsonObject(form.metadata_json),
        sort_order: Number(form.sort_order || 0),
        is_active: form.is_active,
        status: form.status,
        version: Number(form.version || 1),
      };

      await onSubmit(payload);
    } catch (caughtError) {
      setFormError(
        caughtError instanceof Error
          ? caughtError.message
          : "Unable to save VR scene content."
      );
    }
  }

  return (
    <form className={styles.formPanel} onSubmit={handleSubmit}>
      <div className={styles.formGrid}>
        <label className={styles.field}>
          <span>Scene Slug</span>
          <input
            value={form.scene_slug}
            onChange={(event) => updateForm("scene_slug", event.target.value)}
            required
          />
        </label>
        <label className={styles.field}>
          <span>Content Key</span>
          <input
            value={form.content_key}
            onChange={(event) => updateForm("content_key", event.target.value)}
            required
          />
        </label>
        <label className={styles.field}>
          <span>Content Type</span>
          <select
            className={styles.select}
            value={form.content_type}
            onChange={(event) => updateForm("content_type", event.target.value)}
            required
          >
            <option value="grid_panel">grid_panel</option>
            <option value="text_panel">text_panel</option>
            <option value="checklist">checklist</option>
            <option value="hotspot_copy">hotspot_copy</option>
          </select>
        </label>
        <label className={styles.field}>
          <span>Locale</span>
          <input
            value={form.locale}
            onChange={(event) => updateForm("locale", event.target.value)}
            required
          />
        </label>
        <label className={styles.field}>
          <span>Status</span>
          <select
            className={styles.select}
            value={form.status}
            onChange={(event) =>
              updateForm("status", event.target.value as VrSceneContentStatus)
            }
          >
            <option value="draft">draft</option>
            <option value="published">published</option>
            <option value="archived">archived</option>
          </select>
        </label>
        <label className={styles.field}>
          <span>Active</span>
          <select
            className={styles.select}
            value={form.is_active ? "true" : "false"}
            onChange={(event) =>
              updateForm("is_active", event.target.value === "true")
            }
          >
            <option value="true">active</option>
            <option value="false">inactive</option>
          </select>
        </label>
        <label className={styles.field}>
          <span>Sort Order</span>
          <input
            type="number"
            min="0"
            value={form.sort_order}
            onChange={(event) => updateForm("sort_order", event.target.value)}
          />
        </label>
        <label className={styles.field}>
          <span>Version</span>
          <input
            type="number"
            min="1"
            value={form.version}
            onChange={(event) => updateForm("version", event.target.value)}
          />
        </label>
        <label className={`${styles.field} ${styles.fullWidth}`}>
          <span>Title</span>
          <input
            value={form.title}
            onChange={(event) => updateForm("title", event.target.value)}
            required
          />
        </label>
        <label className={`${styles.field} ${styles.fullWidth}`}>
          <span>Subtitle</span>
          <input
            value={form.subtitle}
            onChange={(event) => updateForm("subtitle", event.target.value)}
          />
        </label>
        <label className={`${styles.field} ${styles.fullWidth}`}>
          <span>Body</span>
          <textarea
            value={form.body}
            onChange={(event) => updateForm("body", event.target.value)}
          />
        </label>
        <label className={`${styles.field} ${styles.fullWidth}`}>
          <span>Items JSON</span>
          <textarea
            value={form.items_json}
            onChange={(event) => updateForm("items_json", event.target.value)}
            spellCheck={false}
            required
          />
        </label>
        <label className={`${styles.field} ${styles.fullWidth}`}>
          <span>Metadata JSON</span>
          <textarea
            value={form.metadata_json}
            onChange={(event) => updateForm("metadata_json", event.target.value)}
            spellCheck={false}
          />
        </label>
      </div>

      {formError ? <p className={styles.errorText}>{formError}</p> : null}
      {notice ? <p className={styles.summaryLabel}>{notice}</p> : null}

      <div className={styles.formActions}>
        <Link href="/admin/vr-scene-contents" className={styles.secondaryButton}>
          Back
        </Link>
        <button type="submit" className="btn-primary" disabled={isSaving}>
          <Save size={16} aria-hidden="true" />
          <span>{isSaving ? "Saving" : mode === "create" ? "Create" : "Save"}</span>
        </button>
      </div>
    </form>
  );
}
