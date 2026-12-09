import type { LucideIcon } from "lucide-react";
import styles from "./ui.module.css";

type MetricCardProps = {
  title: string;
  value: string;
  caption: string;
  icon: LucideIcon;
  tone?: "blue" | "green" | "yellow" | "red" | "orange" | "gray";
};

export default function MetricCard({
  title,
  value,
  caption,
  icon: Icon,
  tone = "blue",
}: MetricCardProps) {
  return (
    <section className={styles.metricCard}>
      <div className={`${styles.metricIcon} ${styles[tone]}`}>
        <Icon size={20} aria-hidden="true" />
      </div>
      <div>
        <p className={styles.metricTitle}>{title}</p>
        <p className={styles.metricValue}>{value}</p>
        <p className={styles.metricCaption}>{caption}</p>
      </div>
    </section>
  );
}
