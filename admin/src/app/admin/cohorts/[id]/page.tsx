"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Plus, Save, ShieldAlert, Trash2 } from "lucide-react";
import ErrorState from "@/components/ui/ErrorState";
import LoadingState from "@/components/ui/LoadingState";
import PageHeader from "@/components/ui/PageHeader";
import type { AdminUser } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import {
  type AdminCohortDetail,
  type CohortMemberRole,
  type CohortStatus,
  addCohortMember,
  fetchAdminCohortDetail,
  removeCohortMember,
  updateAdminCohort,
} from "@/lib/cohorts";
import styles from "./page.module.css";

type CohortFormState = {
  name: string;
  code: string;
  description: string;
  status: CohortStatus;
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

function toFormState(cohort: AdminCohortDetail): CohortFormState {
  return {
    name: cohort.name,
    code: cohort.code ?? "",
    description: cohort.description ?? "",
    status: cohort.status,
  };
}

export default function AdminCohortDetailPage() {
  const params = useParams<{ id: string }>();
  const cohortId = resolveParamId(params?.id);
  const [cohort, setCohort] = useState<AdminCohortDetail | null>(null);
  const [currentUser, setCurrentUser] = useState<AdminUser | null>(null);
  const [form, setForm] = useState<CohortFormState | null>(null);
  const [memberUserId, setMemberUserId] = useState("");
  const [memberRole, setMemberRole] = useState<CohortMemberRole>("student");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isMemberSaving, setIsMemberSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const canManage = useMemo(
    () => Boolean(currentUser && ["super_admin", "admin"].includes(currentUser.role)),
    [currentUser]
  );

  useEffect(() => {
    let isMounted = true;

    async function loadCohort() {
      try {
        setIsLoading(true);
        const [detail, adminUser] = await Promise.all([
          fetchAdminCohortDetail(cohortId),
          getCurrentUser(),
        ]);

        if (isMounted) {
          setCohort(detail);
          setForm(toFormState(detail));
          setCurrentUser(adminUser);
          setError(null);
        }
      } catch (caughtError) {
        if (isMounted) {
          setError(
            caughtError instanceof Error
              ? caughtError.message
              : "Unable to load cohort detail."
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    if (cohortId) {
      loadCohort();
    }

    return () => {
      isMounted = false;
    };
  }, [cohortId]);

  function updateForm<Key extends keyof CohortFormState>(
    key: Key,
    value: CohortFormState[Key]
  ): void {
    setForm((current) => (current ? { ...current, [key]: value } : current));
  }

  async function handleSave(): Promise<void> {
    if (!cohort || !form || !canManage) {
      return;
    }

    try {
      setIsSaving(true);
      setNotice(null);
      const updated = await updateAdminCohort(cohort.id, {
        name: form.name,
        code: form.code.trim() === "" ? null : form.code,
        description: form.description.trim() === "" ? null : form.description,
        status: form.status,
      });
      setCohort(updated);
      setForm(toFormState(updated));
      setNotice("Cohort updated.");
    } catch (caughtError) {
      setNotice(
        caughtError instanceof Error ? caughtError.message : "Unable to update cohort."
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleAddMember(): Promise<void> {
    if (!cohort || !memberUserId.trim() || !canManage) {
      return;
    }

    try {
      setIsMemberSaving(true);
      setNotice(null);
      const members = await addCohortMember(cohort.id, memberUserId, memberRole);
      setCohort({ ...cohort, members });
      setMemberUserId("");
      setNotice("Member updated.");
    } catch (caughtError) {
      setNotice(
        caughtError instanceof Error ? caughtError.message : "Unable to update member."
      );
    } finally {
      setIsMemberSaving(false);
    }
  }

  async function handleRemoveMember(userId: number): Promise<void> {
    if (!cohort || !canManage) {
      return;
    }

    try {
      setIsMemberSaving(true);
      setNotice(null);
      const members = await removeCohortMember(cohort.id, userId);
      setCohort({ ...cohort, members });
      setNotice("Member removed.");
    } catch (caughtError) {
      setNotice(
        caughtError instanceof Error ? caughtError.message : "Unable to remove member."
      );
    } finally {
      setIsMemberSaving(false);
    }
  }

  if (isLoading) {
    return <LoadingState label="Loading cohort detail" />;
  }

  if (error || !cohort || !form) {
    return (
      <ErrorState
        title="Cohort detail unavailable"
        description={error || "The selected cohort could not be loaded."}
        action={
          <Link className="btn-primary" href="/admin/cohorts">
            Back to Cohorts
          </Link>
        }
      />
    );
  }

  return (
    <div className={styles.container}>
      <Link href="/admin/cohorts" className={styles.backLink}>
        <ArrowLeft size={16} aria-hidden="true" />
        <span>Back to cohorts</span>
      </Link>

      <PageHeader
        eyebrow="Cohort Detail"
        title={cohort.name}
        description="Manage class membership used for instructor-scoped admin data."
      />

      <section className={styles.detailGrid}>
        <div className={styles.panel}>
          <div className={styles.panelHeader}>
            <h2 className={styles.panelTitle}>Cohort Metadata</h2>
            {!canManage ? <span className={styles.readOnlyBadge}>Read only</span> : null}
          </div>

          <div className={styles.formGrid}>
            <label>
              <span>Name</span>
              <input
                value={form.name}
                onChange={(event) => updateForm("name", event.target.value)}
                disabled={!canManage}
              />
            </label>
            <label>
              <span>Code</span>
              <input
                value={form.code}
                onChange={(event) => updateForm("code", event.target.value)}
                disabled={!canManage}
              />
            </label>
            <label>
              <span>Status</span>
              <select
                value={form.status}
                onChange={(event) => updateForm("status", event.target.value as CohortStatus)}
                disabled={!canManage}
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </label>
            <label className={styles.fullWidth}>
              <span>Description</span>
              <textarea
                rows={5}
                value={form.description}
                onChange={(event) => updateForm("description", event.target.value)}
                disabled={!canManage}
              />
            </label>
          </div>

          {canManage ? (
            <button
              type="button"
              className={styles.saveButton}
              onClick={handleSave}
              disabled={isSaving}
            >
              <Save size={16} aria-hidden="true" />
              <span>{isSaving ? "Saving" : "Save cohort"}</span>
            </button>
          ) : (
            <div className={styles.readOnlyNotice}>
              <ShieldAlert size={18} aria-hidden="true" />
              <p>Instructors can inspect assigned cohorts but cannot update membership.</p>
            </div>
          )}
          {notice ? <p className={styles.notice}>{notice}</p> : null}
        </div>

        <aside className={styles.panel}>
          <div className={styles.panelHeader}>
            <h2 className={styles.panelTitle}>Scope Summary</h2>
            <span className={`${styles.badge} ${styles[cohort.status]}`}>
              {formatLabel(cohort.status)}
            </span>
          </div>
          <dl className={styles.definitionList}>
            <div>
              <dt>Students</dt>
              <dd>{cohort.members.filter((member) => member.role_in_cohort === "student").length}</dd>
            </div>
            <div>
              <dt>Instructors</dt>
              <dd>{cohort.members.filter((member) => member.role_in_cohort === "instructor").length}</dd>
            </div>
            <div>
              <dt>Code</dt>
              <dd>{cohort.code ?? "-"}</dd>
            </div>
          </dl>
        </aside>
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <h2 className={styles.panelTitle}>Members</h2>
        </div>

        {canManage ? (
          <div className={styles.memberForm}>
            <input
              type="number"
              min="1"
              value={memberUserId}
              onChange={(event) => setMemberUserId(event.target.value)}
              placeholder="User ID"
              aria-label="Member user ID"
            />
            <select
              value={memberRole}
              onChange={(event) => setMemberRole(event.target.value as CohortMemberRole)}
              aria-label="Member role"
            >
              <option value="student">Student</option>
              <option value="instructor">Instructor</option>
            </select>
            <button
              type="button"
              className={styles.saveButton}
              onClick={handleAddMember}
              disabled={isMemberSaving || !memberUserId.trim()}
            >
              <Plus size={16} aria-hidden="true" />
              <span>Add member</span>
            </button>
          </div>
        ) : null}

        {cohort.members.length > 0 ? (
          <div className={styles.tableScroller}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Status</th>
                  {canManage ? <th>Action</th> : null}
                </tr>
              </thead>
              <tbody>
                {cohort.members.map((member) => (
                  <tr key={member.id}>
                    <td>
                      <p className={styles.primaryName}>{member.name}</p>
                      <p className={styles.mutedCell}>{member.email}</p>
                    </td>
                    <td>
                      <span className={`${styles.badge} ${styles[member.role_in_cohort]}`}>
                        {formatLabel(member.role_in_cohort)}
                      </span>
                    </td>
                    <td>
                      <span className={`${styles.badge} ${styles[member.status]}`}>
                        {formatLabel(member.status)}
                      </span>
                    </td>
                    {canManage ? (
                      <td>
                        <button
                          type="button"
                          className={styles.removeButton}
                          onClick={() => handleRemoveMember(member.id)}
                          disabled={isMemberSaving}
                          aria-label={`Remove ${member.name}`}
                        >
                          <Trash2 size={16} aria-hidden="true" />
                          <span>Remove</span>
                        </button>
                      </td>
                    ) : null}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className={styles.notice}>No cohort members found.</p>
        )}
      </section>
    </div>
  );
}
