import { Text } from '@backstage/ui';
import styles from '../bar.module.css';

type ConfigCounts = { passed: number; failed: number; skipped: number };

const COLORS: Record<keyof ConfigCounts, string> = {
  passed: '#2e7d32',
  failed: '#e53935',
  skipped: '#9e9e9e',
};

const ORDER: Array<keyof ConfigCounts> = ['passed', 'failed', 'skipped'];

type Props = { counts: ConfigCounts };

export function ConfigBar({ counts }: Props) {
  const total = counts.passed + counts.failed + counts.skipped;

  if (total === 0) {
    return (
      <Text variant="body-small" color="secondary">
        No scan data available
      </Text>
    );
  }

  return (
    <>
      <div className={styles.bar}>
        {ORDER.filter(key => counts[key] > 0).map(key => (
          <div
            key={key}
            data-config-status={key}
            className={styles.segment}
            style={{
              width: `${(counts[key] / total) * 100}%`,
              backgroundColor: COLORS[key],
            }}
          />
        ))}
      </div>
      <div className={styles.legend}>
        {ORDER.map(key => (
          <div key={key} className={styles.legendItem}>
            <Text
              variant="body-small"
              weight="bold"
              style={{ color: COLORS[key] }}
            >
              {counts[key]}
            </Text>
            <Text
              variant="body-x-small"
              color="secondary"
              className={styles.legendLabel}
            >
              {key}
            </Text>
          </div>
        ))}
      </div>
    </>
  );
}
