import styles from "./ui.module.css";

type ErrorStateProps = {
  title: string;
  description: string;
  action?: React.ReactNode;
};

export default function ErrorState({ title, description, action }: ErrorStateProps) {
  return (
    <div className={styles.centerState}>
      <div className={styles.errorPanel}>
        <p className={styles.stateTitle}>{title}</p>
        <p className={styles.stateDescription}>{description}</p>
        {action ? <div className={styles.stateAction}>{action}</div> : null}
      </div>
    </div>
  );
}
