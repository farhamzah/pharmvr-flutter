"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import ErrorState from "@/components/ui/ErrorState";
import LoadingState from "@/components/ui/LoadingState";
import PageHeader from "@/components/ui/PageHeader";
import {
  type AdminVrSceneContentDetail,
  type VrSceneContentPayload,
  fetchAdminVrSceneContentDetail,
  updateAdminVrSceneContent,
} from "@/lib/vrSceneContents";
import VrSceneContentForm from "../VrSceneContentForm";
import styles from "../vrSceneContents.module.css";

function resolveParamId(param: string | string[] | undefined): string {
  if (Array.isArray(param)) {
    return param[0] || "";
  }

  return param || "";
}

export default function AdminVrSceneContentDetailPage() {
  const params = useParams<{ id: string }>();
  const contentId = resolveParamId(params?.id);
  const [content, setContent] = useState<AdminVrSceneContentDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadContent() {
      try {
        setIsLoading(true);
        const detail = await fetchAdminVrSceneContentDetail(contentId);
        if (isMounted) {
          setContent(detail);
          setError(null);
        }
      } catch (caughtError) {
        if (isMounted) {
          setError(
            caughtError instanceof Error
              ? caughtError.message
              : "Unable to load VR scene content."
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    if (contentId) {
      loadContent();
    }

    return () => {
      isMounted = false;
    };
  }, [contentId]);

  async function handleUpdate(payload: VrSceneContentPayload): Promise<void> {
    if (!content) return;

    try {
      setIsSaving(true);
      const updated = await updateAdminVrSceneContent(content.id, payload);
      setContent(updated);
      setNotice("VR scene content updated.");
    } catch (caughtError) {
      setNotice(
        caughtError instanceof Error
          ? caughtError.message
          : "Unable to update VR scene content."
      );
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading) {
    return <LoadingState label="Loading VR scene content detail" />;
  }

  if (error || !content) {
    return (
      <ErrorState
        title="VR scene content unavailable"
        description={error || "The selected content record could not be loaded."}
      />
    );
  }

  return (
    <div className={styles.container}>
      <PageHeader
        eyebrow="Content Detail"
        title={content.title}
        description={`${content.scene_slug} / ${content.content_key} / ${content.locale}`}
      />
      <VrSceneContentForm
        mode="edit"
        initialContent={content}
        onSubmit={handleUpdate}
        isSaving={isSaving}
        notice={notice}
      />
    </div>
  );
}
