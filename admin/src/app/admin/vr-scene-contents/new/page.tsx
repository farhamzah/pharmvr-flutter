"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import PageHeader from "@/components/ui/PageHeader";
import {
  createAdminVrSceneContent,
  type VrSceneContentPayload,
} from "@/lib/vrSceneContents";
import VrSceneContentForm from "../VrSceneContentForm";
import styles from "../vrSceneContents.module.css";

export default function AdminNewVrSceneContentPage() {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  async function handleCreate(payload: VrSceneContentPayload): Promise<void> {
    try {
      setIsSaving(true);
      const created = await createAdminVrSceneContent(payload);
      setNotice("VR scene content created.");
      router.push(`/admin/vr-scene-contents/${created.id}`);
    } catch (caughtError) {
      setNotice(
        caughtError instanceof Error
          ? caughtError.message
          : "Unable to create VR scene content."
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className={styles.container}>
      <PageHeader
        eyebrow="Content"
        title="New VR Scene Content"
        description="Create educational panel content for a WebXR scene. Keep layout and 3D interaction changes in VRXR source."
      />
      <VrSceneContentForm
        mode="create"
        onSubmit={handleCreate}
        isSaving={isSaving}
        notice={notice}
      />
    </div>
  );
}
