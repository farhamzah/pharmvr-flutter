import Image from "next/image";
import Link from "next/link";
import { LogOut } from "lucide-react";
import { getNavigationForRole } from "@/lib/adminNavigation";
import type { AdminRole } from "@/lib/api";
import styles from "./Sidebar.module.css";

type SidebarProps = {
  role: AdminRole;
};

export default function Sidebar({ role }: SidebarProps) {
  const navigation = getNavigationForRole(role);
  const groups = Array.from(new Set(navigation.map((item) => item.group)));

  return (
    <aside className={styles.sidebar}>
      <div className={styles.logoContainer}>
        <Image
          src="/brand/logo.png"
          alt="PharmVR Logo"
          width={40}
          height={40}
          className={styles.logo}
        />
        <span className={styles.brandName}>
          PharmVR <span className={styles.adminTag}>Admin</span>
        </span>
      </div>

      <nav className={styles.nav} aria-label="Admin navigation">
        {groups.map((group) => (
          <div key={group} className={styles.navGroup}>
            <p className={styles.groupLabel}>{group}</p>
            {navigation
              .filter((item) => item.group === group)
              .map((item) => {
                const Icon = item.icon;

                if (item.disabled) {
                  return (
                    <span
                      key={item.label}
                      className={`${styles.navLink} ${styles.disabledLink}`}
                      title="Coming soon"
                    >
                      <Icon size={18} aria-hidden="true" />
                      <span>{item.label}</span>
                      <span className={styles.soonBadge}>Soon</span>
                    </span>
                  );
                }

                return (
                  <Link key={item.label} href={item.path} className={styles.navLink}>
                    <Icon size={18} aria-hidden="true" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
          </div>
        ))}
      </nav>

      <div className={styles.footer}>
        <Link href="/auth/login" className={styles.logoutBtn}>
          <LogOut size={18} aria-hidden="true" />
          <span>Logout</span>
        </Link>
      </div>
    </aside>
  );
}
