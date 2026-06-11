import { Bell, Search, User } from "lucide-react";
import type { AdminUser } from "@/lib/api";
import styles from "./Header.module.css";

type HeaderProps = {
  user: AdminUser;
};

function formatRole(role: string): string {
  return role
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export default function Header({ user }: HeaderProps) {
  return (
    <header className={styles.header}>
      <div className={styles.searchBar}>
        <Search size={18} className={styles.searchIcon} aria-hidden="true" />
        <input
          type="text"
          placeholder="Search users, modules, sessions..."
          className={styles.searchInput}
          aria-label="Search admin records"
        />
      </div>

      <div className={styles.actions}>
        <button className={styles.iconBtn} aria-label="Notifications">
          <Bell size={20} />
          <span className={styles.badge} />
        </button>

        <div className={styles.divider} />

        <div className={styles.profile}>
          <div className={styles.avatar}>
            <User size={20} aria-hidden="true" />
          </div>
          <div className={styles.profileText}>
            <p className={styles.userName}>{user.name}</p>
            <p className={styles.userRole}>{formatRole(user.role)}</p>
          </div>
        </div>
      </div>
    </header>
  );
}
