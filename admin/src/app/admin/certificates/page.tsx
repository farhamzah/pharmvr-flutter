"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  Filter,
  Search,
  ShieldAlert,
  Users,
  XCircle,
} from "lucide-react";
import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";
import LoadingState from "@/components/ui/LoadingState";
import PageHeader from "@/components/ui/PageHeader";
import type { AdminUser } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import type { PaginationMeta } from "@/lib/assessments";
import type { BooleanFilter } from "@/lib/completions";
import {
  type AdminCertificate,
  type CertificateEligibilityRow,
  fetchAdminCertificateEligibility,
  fetchAdminCertificates,
} from "@/lib/certificates";
import styles from "./certificates.module.css";

const defaultMeta: PaginationMeta = {
  current_page: 1,
  per_page: 10,
  total: 0,
  last_page: 1,
};

function formatDate(value: string | null): string {
  if (!value) {
    return "-";
  }

  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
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

export default function AdminCertificatesPage() {
  const [currentUser, setCurrentUser] = useState<AdminUser | null>(null);
  const [certificates, setCertificates] = useState<AdminCertificate[]>([]);
  const [eligibility, setEligibility] = useState<CertificateEligibilityRow[]>([]);
  const [certificateMeta, setCertificateMeta] =
    useState<PaginationMeta>(defaultMeta);
  const [eligibilityMeta, setEligibilityMeta] = useState<PaginationMeta>(defaultMeta);
  const [search, setSearch] = useState("");
  const [eligible, setEligible] = useState<BooleanFilter>("");
  const [issued, setIssued] = useState<BooleanFilter>("");
  const [certificatePage, setCertificatePage] = useState(1);
  const [eligibilityPage, setEligibilityPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadUser() {
      try {
        const adminUser = await getCurrentUser();
        if (isMounted) {
          setCurrentUser(adminUser);
        }
      } catch {
        if (isMounted) {
          setCurrentUser(null);
        }
      }
    }

    loadUser();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;
    const timeoutId = window.setTimeout(async () => {
      try {
        setIsLoading(true);
        const [certificateResult, eligibilityResult] = await Promise.all([
          fetchAdminCertificates({
            search,
            issued,
            page: certificatePage,
            per_page: 10,
          }),
          fetchAdminCertificateEligibility({
            search,
            eligible,
            issued,
            page: eligibilityPage,
            per_page: 10,
          }),
        ]);

        if (isMounted) {
          setCertificates(certificateResult.certificates);
          setCertificateMeta(certificateResult.meta);
          setEligibility(eligibilityResult.eligibility);
          setEligibilityMeta(eligibilityResult.meta);
          setError(null);
        }
      } catch (caughtError) {
        if (isMounted) {
          setError(
            caughtError instanceof Error
              ? caughtError.message
              : "Unable to load certificate data."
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
  }, [search, eligible, issued, certificatePage, eligibilityPage]);

  if (isLoading && certificates.length === 0 && eligibility.length === 0) {
    return <LoadingState label="Loading certificates" />;
  }

  if (error && certificates.length === 0 && eligibility.length === 0) {
    return <ErrorState title="Certificates unavailable" description={error} />;
  }

  return (
    <div className={styles.container}>
      <PageHeader
        eyebrow="Certificates"
        title="Certificate Management"
        description="Review issued certificates and production path certificate eligibility."
      />

      {currentUser?.role === "instructor" ? (
        <div className={styles.readOnlyNotice}>
          <ShieldAlert size={18} aria-hidden="true" />
          <p>Instructor access is read-only for certificate management.</p>
        </div>
      ) : null}

      {error ? <div className={styles.inlineError}>{error}</div> : null}

      <section className={styles.metrics} aria-label="Certificate summary">
        <div className={styles.metricCard}>
          <Award size={18} aria-hidden="true" />
          <div>
            <p>Certificates</p>
            <strong>{certificateMeta.total}</strong>
          </div>
        </div>
        <div className={styles.metricCard}>
          <Users size={18} aria-hidden="true" />
          <div>
            <p>Eligibility Rows</p>
            <strong>{eligibilityMeta.total}</strong>
          </div>
        </div>
        <div className={styles.metricCard}>
          <CheckCircle2 size={18} aria-hidden="true" />
          <div>
            <p>Eligible on Page</p>
            <strong>{eligibility.filter((row) => row.eligible).length}</strong>
          </div>
        </div>
        <div className={styles.metricCard}>
          <XCircle size={18} aria-hidden="true" />
          <div>
            <p>Pending on Page</p>
            <strong>{eligibility.filter((row) => !row.eligible).length}</strong>
          </div>
        </div>
      </section>

      <section className={styles.toolbar} aria-label="Certificate filters">
        <div className={styles.searchBox}>
          <Search size={18} className={styles.searchIcon} aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setCertificatePage(1);
              setEligibilityPage(1);
            }}
            placeholder="Search learner, email, or certificate number"
            aria-label="Search certificates"
          />
        </div>
        <div className={styles.filters}>
          <Filter size={18} aria-hidden="true" />
          <select
            className={styles.select}
            value={eligible}
            onChange={(event) => {
              setEligible(event.target.value as BooleanFilter);
              setEligibilityPage(1);
            }}
          >
            <option value="">All Eligibility</option>
            <option value="1">Eligible</option>
            <option value="0">Not Eligible</option>
          </select>
          <select
            className={styles.select}
            value={issued}
            onChange={(event) => {
              setIssued(event.target.value as BooleanFilter);
              setCertificatePage(1);
              setEligibilityPage(1);
            }}
          >
            <option value="">All Certificate Status</option>
            <option value="1">Issued</option>
            <option value="0">Not Issued</option>
          </select>
        </div>
      </section>

      <section className={styles.tablePanel}>
        <div className={styles.tableHeader}>
          <h2>Eligibility</h2>
          <span>{eligibilityMeta.total} records</span>
        </div>
        {eligibility.length > 0 ? (
          <div className={styles.tableScroller}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Learner</th>
                  <th>Required Modules</th>
                  <th>Eligibility</th>
                  <th>Certificate</th>
                  <th>Missing Modules</th>
                  <th>Last Activity</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {eligibility.map((row) => (
                  <tr key={row.user_id}>
                    <td>
                      <div className={styles.primaryInfo}>
                        <p className={styles.primaryName}>{row.user_name ?? "-"}</p>
                        <p className={styles.mutedCell}>{row.user_email ?? "-"}</p>
                      </div>
                    </td>
                    <td>
                      {row.completed_required_modules}/{row.total_required_modules}
                    </td>
                    <td>
                      <span
                        className={`${styles.badge} ${
                          row.eligible ? styles.passed : styles.notPassed
                        }`}
                      >
                        {row.eligible ? "Eligible" : "Not Eligible"}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`${styles.badge} ${
                          row.certificate_issued ? styles.passed : styles.pending
                        }`}
                      >
                        {row.certificate_issued ? row.certificate_number : "Not Issued"}
                      </span>
                    </td>
                    <td className={styles.mutedCell}>
                      {row.missing_modules.length > 0
                        ? row.missing_modules.join(", ")
                        : "-"}
                    </td>
                    <td className={styles.mutedCell}>{formatDate(row.last_activity_at)}</td>
                    <td>
                      <Link
                        href={`/admin/completions/${row.user_id}`}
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
            title="No eligibility records found"
            description="Adjust filters to review certificate eligibility."
          />
        )}
        <Pagination
          label="Eligibility pagination"
          meta={eligibilityMeta}
          isLoading={isLoading}
          onPrevious={() => setEligibilityPage((current) => Math.max(1, current - 1))}
          onNext={() =>
            setEligibilityPage((current) =>
              Math.min(eligibilityMeta.last_page, current + 1)
            )
          }
        />
      </section>

      <section className={styles.tablePanel}>
        <div className={styles.tableHeader}>
          <h2>Issued Certificates</h2>
          <span>{certificateMeta.total} records</span>
        </div>
        {certificates.length > 0 ? (
          <div className={styles.tableScroller}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Certificate</th>
                  <th>Learner</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Issued</th>
                </tr>
              </thead>
              <tbody>
                {certificates.map((certificate) => (
                  <tr key={certificate.id}>
                    <td>
                      <div className={styles.primaryInfo}>
                        <p className={styles.primaryName}>
                          {certificate.number ?? "-"}
                        </p>
                        <p className={styles.mutedCell}>{certificate.title ?? "-"}</p>
                      </div>
                    </td>
                    <td>
                      <div className={styles.primaryInfo}>
                        <p className={styles.primaryName}>
                          {certificate.user?.name ?? "-"}
                        </p>
                        <p className={styles.mutedCell}>
                          {certificate.user?.email ?? "-"}
                        </p>
                      </div>
                    </td>
                    <td>{formatLabel(certificate.type)}</td>
                    <td>
                      <span
                        className={`${styles.badge} ${
                          certificate.status === "issued"
                            ? styles.passed
                            : styles.pending
                        }`}
                      >
                        {formatLabel(certificate.status)}
                      </span>
                    </td>
                    <td className={styles.mutedCell}>
                      {formatDate(certificate.issued_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            title="No certificates found"
            description="Issued certificates will appear here after the backend certificate flow creates them."
          />
        )}
        <Pagination
          label="Certificates pagination"
          meta={certificateMeta}
          isLoading={isLoading}
          onPrevious={() => setCertificatePage((current) => Math.max(1, current - 1))}
          onNext={() =>
            setCertificatePage((current) =>
              Math.min(certificateMeta.last_page, current + 1)
            )
          }
        />
      </section>
    </div>
  );
}

function Pagination({
  label,
  meta,
  isLoading,
  onPrevious,
  onNext,
}: {
  label: string;
  meta: PaginationMeta;
  isLoading: boolean;
  onPrevious: () => void;
  onNext: () => void;
}) {
  return (
    <nav className={styles.pagination} aria-label={label}>
      <button
        type="button"
        className={styles.pageButton}
        onClick={onPrevious}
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
        onClick={onNext}
        disabled={meta.current_page >= meta.last_page || isLoading}
      >
        <span>Next</span>
        <ChevronRight size={16} aria-hidden="true" />
      </button>
    </nav>
  );
}
