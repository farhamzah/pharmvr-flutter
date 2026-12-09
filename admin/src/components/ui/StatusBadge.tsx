import styles from "./ui.module.css";

export type StatusTone =
  | "locked"
  | "ready"
  | "in-progress"
  | "completed"
  | "failed"
  | "remedial";

type StatusBadgeProps = {
  label: string;
  tone: StatusTone;
};

export default function StatusBadge({ label, tone }: StatusBadgeProps) {
  return <span className={`${styles.statusBadge} ${styles[tone]}`}>{label}</span>;
}
