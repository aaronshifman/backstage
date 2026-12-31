import { Text } from '@backstage/ui';
import { SeverityCounts } from '../../types';
import { SEVERITY_COLORS } from '../../severity';
import styles from '../bar.module.css';

const SEVERITY_ORDER: Array<keyof SeverityCounts> = [
  'critical',
  'high',
  'medium',
  'low',
  'negligible',
];

type Props = {
  counts: SeverityCounts;
};

export function SeverityBar({ counts }: Props) {
  const total = Object.values(counts).reduce((sum, n) => sum + n, 0);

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
        {SEVERITY_ORDER.filter(s => counts[s] > 0).map(s => (
          <div
            key={s}
            data-severity={s}
            className={styles.segment}
            style={{
              width: `${(counts[s] / total) * 100}%`,
              backgroundColor: SEVERITY_COLORS[s],
            }}
          />
        ))}
      </div>
      <div className={styles.legend}>
        {SEVERITY_ORDER.map(s => (
          <div key={s} className={styles.legendItem}>
            <Text
              variant="body-small"
              weight="bold"
              style={{ color: SEVERITY_COLORS[s] }}
            >
              {counts[s]}
            </Text>
            <Text
              variant="body-x-small"
              color="secondary"
              className={styles.legendLabel}
            >
              {s}
            </Text>
          </div>
        ))}
      </div>
    </>
  );
}
