import { severityColor, severityTextColor } from '../../severity';
import styles from './SeverityTag.module.css';

export function SeverityTag({ severity }: { severity: string }) {
  return (
    <span
      className={styles.tag}
      data-severity-tag={severity.toLowerCase()}
      style={{
        backgroundColor: severityColor(severity),
        color: severityTextColor(severity),
      }}
    >
      {severity}
    </span>
  );
}
