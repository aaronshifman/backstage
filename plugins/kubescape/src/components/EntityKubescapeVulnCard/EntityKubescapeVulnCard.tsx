import { useState } from 'react';
import { EntityInfoCard, useEntity } from '@backstage/plugin-catalog-react';
import { Alert, Button, Skeleton, Text } from '@backstage/ui';
import { RiShieldLine } from '@remixicon/react';
import { CardTitle } from '../CardTitle/CardTitle';
import { SeverityBar } from '../SeverityBar/SeverityBar';
import { CveDialog } from './CveDialog';
import { useVulnerabilities } from '../../hooks/useVulnerabilities';
import { useCves } from '../../hooks/useCves';
import { SeverityCounts } from '../../types';
import styles from '../workloadRow.module.css';

function getContainerSuffix(containerName: string): string {
  return containerName ? ` (${containerName})` : '';
}

function sumSeverities(
  items: Array<{ severities: SeverityCounts }>,
): SeverityCounts {
  return items.reduce(
    (acc, item) => ({
      critical: acc.critical + item.severities.critical,
      high: acc.high + item.severities.high,
      medium: acc.medium + item.severities.medium,
      low: acc.low + item.severities.low,
      negligible: acc.negligible + item.severities.negligible,
    }),
    { critical: 0, high: 0, medium: 0, low: 0, negligible: 0 },
  );
}

export function EntityKubescapeVulnCard() {
  const { entity } = useEntity();
  const ann = entity.metadata.annotations ?? {};
  const namespace = ann['backstage.io/kubernetes-namespace'];
  const labelSelector = ann['backstage.io/kubernetes-label-selector'];

  const {
    value: workloads,
    loading,
    error,
  } = useVulnerabilities(namespace, labelSelector);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedWorkload, setSelectedWorkload] = useState('');

  const {
    value: cves = [],
    loading: cvesLoading,
    error: cvesError,
  } = useCves(namespace ?? '', selectedWorkload, dialogOpen);

  const aggregated = sumSeverities(workloads ?? []);
  const total = Object.values(aggregated).reduce((s, n) => s + n, 0);

  return (
    <EntityInfoCard
      title={
        <CardTitle icon={<RiShieldLine size={18} aria-hidden />}>
          Vulnerability Scan
        </CardTitle>
      }
      headerActions={
        total > 0 ? (
          <Text variant="body-small" color="secondary">
            {total} total
          </Text>
        ) : undefined
      }
    >
      {loading && <Skeleton width="100%" height={12} />}
      {error && (
        <Alert
          status="danger"
          title="Failed to load vulnerability data"
          description={error.message}
        />
      )}
      {!loading && !error && (
        <>
          <SeverityBar counts={aggregated} />
          {(workloads ?? []).map(w => (
            <div
              key={`${w.workloadName}-${w.containerName}`}
              className={styles.row}
            >
              <Text
                as="div"
                variant="body-small"
                color="secondary"
                className={styles.label}
              >
                {w.workloadKind}/{w.workloadName}
                {w.imageTag
                  ? ` · ${w.imageTag}`
                  : getContainerSuffix(w.containerName)}
              </Text>
              <SeverityBar counts={w.severities} />
              <Button
                size="small"
                variant="secondary"
                className={styles.button}
                onPress={() => {
                  setSelectedWorkload(w.workloadName);
                  setDialogOpen(true);
                }}
              >
                View CVEs
              </Button>
            </div>
          ))}
        </>
      )}
      <CveDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        workloadName={selectedWorkload}
        cves={cves}
        loading={cvesLoading}
        error={cvesError}
      />
    </EntityInfoCard>
  );
}
