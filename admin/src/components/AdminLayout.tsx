"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AdminApiError, type AdminUser, fetchCurrentAdminUser } from "@/lib/api";
import Sidebar from "./Sidebar";
import Header from "./Header";
import ErrorState from "./ui/ErrorState";
import LoadingState from "./ui/LoadingState";
import styles from "./AdminLayout.module.css";

type AuthState =
  | { status: "loading"; user: null; message?: string }
  | { status: "authenticated"; user: AdminUser; message?: string }
  | { status: "unauthenticated"; user: null; message: string }
  | { status: "forbidden"; user: null; message: string };

const allowedAdminRoles = ["super_admin", "admin", "instructor"];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [authState, setAuthState] = useState<AuthState>({
    status: "loading",
    user: null,
  });

  useEffect(() => {
    let isMounted = true;

    async function loadCurrentUser() {
      try {
        const user = await fetchCurrentAdminUser();

        if (!allowedAdminRoles.includes(user.role)) {
          if (isMounted) {
            setAuthState({
              status: "forbidden",
              user: null,
              message: "Your account is not allowed to access the admin panel.",
            });
          }
          return;
        }

        if (isMounted) {
          setAuthState({ status: "authenticated", user });
        }
      } catch (error) {
        if (!isMounted) {
          return;
        }

        if (error instanceof AdminApiError && error.status === 403) {
          setAuthState({
            status: "forbidden",
            user: null,
            message: error.message,
          });
          return;
        }

        setAuthState({
          status: "unauthenticated",
          user: null,
          message:
            "Admin session was not found or could not be verified. Connect Laravel auth before using protected admin data.",
        });
      }
    }

    loadCurrentUser();

    function handleUnauthorized() {
      setAuthState({
        status: "unauthenticated",
        user: null,
        message: "Your admin session expired. Please sign in again.",
      });
    }

    window.addEventListener("pharmvr:admin-unauthorized", handleUnauthorized);

    return () => {
      isMounted = false;
      window.removeEventListener("pharmvr:admin-unauthorized", handleUnauthorized);
    };
  }, []);

  if (authState.status === "loading") {
    return <LoadingState />;
  }

  if (authState.status === "unauthenticated") {
    return (
      <ErrorState
        title="Admin access requires authentication"
        description={authState.message}
        action={
          <Link className="btn-primary" href="/auth/login">
            Open Login
          </Link>
        }
      />
    );
  }

  if (authState.status === "forbidden") {
    return (
      <ErrorState
        title="Admin access denied"
        description={authState.message}
        action={
          <Link className="btn-primary" href="/auth/login">
            Use another account
          </Link>
        }
      />
    );
  }

  return (
    <div className={styles.container}>
      <Sidebar role={authState.user.role} />
      <div className={styles.mainWrapper}>
        <Header user={authState.user} />
        <main className={styles.content}>{children}</main>
      </div>
    </div>
  );
}
