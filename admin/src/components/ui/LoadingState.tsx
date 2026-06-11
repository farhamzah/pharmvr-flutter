import styles from "./ui.module.css";

type LoadingStateProps = {
  label?: string;
};

export default function LoadingState({ label = "Loading admin workspace" }: LoadingStateProps) {
  return (
    <div className={styles.centerState}>
      <div className={styles.spinner} aria-hidden="true" />
      <p>{label}</p>
    </div>
  );
}
