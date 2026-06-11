"use client";

import { FormEvent, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Lock, Mail } from "lucide-react";
import { AdminApiError } from "@/lib/api";
import { login } from "@/lib/auth";
import styles from "./AdminLoginForm.module.css";

function firstBackendError(errors?: Record<string, string[]>): string | null {
  if (!errors) {
    return null;
  }

  const firstKey = Object.keys(errors)[0];
  const firstMessage = firstKey ? errors[firstKey]?.[0] : null;

  return firstMessage || null;
}

export default function AdminLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const normalizedEmail = email.trim();

    if (!normalizedEmail || !password) {
      setError("Email and password are required.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      await login(normalizedEmail, password);
      router.replace("/admin");
      router.refresh();
    } catch (caughtError) {
      if (caughtError instanceof AdminApiError) {
        setError(firstBackendError(caughtError.errors) || caughtError.message);
      } else {
        setError("Unable to sign in. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className={styles.authPage}>
      <section className={`${styles.loginCard} card`} aria-labelledby="admin-login-title">
        <div className={styles.logoHeader}>
          <Image src="/brand/logo.png" alt="PharmVR Logo" width={60} height={60} />
          <h1 id="admin-login-title" className={styles.brandTitle}>
            PharmVR
          </h1>
          <p className={styles.loginSubtitle}>Internal Administration Portal</p>
        </div>

        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={styles.inputGroup}>
            <label htmlFor="email">Email Address</label>
            <div className={styles.inputWrapper}>
              <Mail size={18} className={styles.inputIcon} aria-hidden="true" />
              <input
                type="email"
                id="email"
                autoComplete="email"
                placeholder="admin@pharmvr.local"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                disabled={isSubmitting}
              />
            </div>
          </div>

          <div className={styles.inputGroup}>
            <label htmlFor="password">Password</label>
            <div className={styles.inputWrapper}>
              <Lock size={18} className={styles.inputIcon} aria-hidden="true" />
              <input
                type="password"
                id="password"
                autoComplete="current-password"
                placeholder="Password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                disabled={isSubmitting}
              />
            </div>
          </div>

          {error ? (
            <p className={styles.errorMessage} role="alert">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            className={`btn-primary ${styles.submitButton}`}
            disabled={isSubmitting}
          >
            {isSubmitting ? "Signing in..." : "Sign In to Portal"}
          </button>
        </form>

        <p className={styles.footer}>Use your authorized PharmVR admin account.</p>
      </section>

      <div className={styles.accentGlow} />
    </div>
  );
}
