import { useState } from 'react';
import { EntityInfoCard, useEntity } from '@backstage/plugin-catalog-react';
import { Alert, Button, Skeleton, Text } from '@backstage/ui';
import { RiFileShieldLine } from '@remixicon/react';
import { CardTitle } from '../CardTitle/CardTitle';
import { ConfigBar } from './ConfigBar';
import { FailingControlsDialog } from './FailingControlsDialog';
import { useConfigScans } from '../../hooks/useConfigScans';
import { useFailingControls } from '../../hooks/useFailingControls';
import styles from '../workloadRow.module.css';

function sumControls(
  items: Array<{
    controlResults: { passed: number; failed: number; skipped: number };
  }>,
) {
  return items.reduce(
    (acc, item) => ({
      passed: acc.passed + item.controlResults.passed,
      failed: acc.failed + item.controlResults.failed,
      skipped: acc.skipped + item.controlResults.skipped,
    }),
    { passed: 0, failed: 0, skipped: 0 },
  );
}

export function EntityKubescapeConfigCard() {
  const { entity } = useEntity();
  const ann = entity.metadata.annotations ?? {};
  const namespace = ann['backstage.io/kubernetes-namespace'];
  const labelSelector = ann['backstage.io/kubernetes-label-selector'];

  const {
    value: workloads,
    loading,
    error,
  } = useConfigScans(namespace, labelSelector);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedKind, setSelectedKind] = useState('');
  const [selectedWorkload, setSelectedWorkload] = useState('');

  const {
    value: controls = [],
    loading: controlsLoading,
    error: controlsError,
  } = useFailingControls(namespace, selectedKind, selectedWorkload, dialogOpen);

  const aggregated = sumControls(workloads ?? []);

  return (
    <EntityInfoCard
      title={
        <CardTitle icon={<RiFileShieldLine size={18} aria-hidden />}>
          Configuration Scan
        </CardTitle>
      }
    >
      {loading && <Skeleton width="100%" height={12} />}
      {error && (
        <Alert
          status="danger"
          title="Failed to load config scan data"
          description={error.message}
        />
      )}
      {!loading && !error && (
        <>
          <ConfigBar counts={aggregated} />
          {(workloads ?? []).map(w => (
            <div key={w.workloadName} className={styles.row}>
              <Text
                as="div"
                variant="body-small"
                color="secondary"
                className={styles.label}
              >
                {w.workloadKind}/{w.workloadName}
              </Text>
              <ConfigBar counts={w.controlResults} />
              {w.controlResults.failed > 0 && (
                <Button
                  size="small"
                  variant="secondary"
                  className={styles.button}
                  onPress={() => {
                    setSelectedKind(w.workloadKind);
                    setSelectedWorkload(w.workloadName);
                    setDialogOpen(true);
                  }}
                >
                  View failing controls
                </Button>
              )}
            </div>
          ))}
        </>
      )}
      <FailingControlsDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        workloadKind={selectedKind}
        workloadName={selectedWorkload}
        controls={controls}
        loading={controlsLoading}
        error={controlsError}
      />
    </EntityInfoCard>
  );
}
