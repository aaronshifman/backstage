import { ReactNode } from 'react';
import { EntityInfoCard, useEntity } from '@backstage/plugin-catalog-react';
import { Flex, Tag, TagGroup, Text } from '@backstage/ui';
import {
  RiCheckboxCircleFill,
  RiCloseCircleFill,
  RiDatabase2Line,
} from '@remixicon/react';
import { timeAgo } from '../../utils/timeAgo';
import styles from './EntityCnpgCard.module.css';

function StatusChip({ ok, label }: { ok: boolean; label: string }) {
  const Icon = ok ? RiCheckboxCircleFill : RiCloseCircleFill;
  return (
    <TagGroup aria-label={label}>
      <Tag
        icon={<Icon size={14} />}
        className={ok ? styles.tagOk : styles.tagErr}
      >
        {label}
      </Tag>
    </TagGroup>
  );
}

function Stat({ value, label }: { value: ReactNode; label: string }) {
  return (
    <div className={styles.stat}>
      <Text as="div" variant="title-medium" weight="bold">
        {value}
      </Text>
      <Text
        as="div"
        variant="body-x-small"
        color="secondary"
        className={styles.statLabel}
      >
        {label}
      </Text>
    </div>
  );
}

function StatusRow({
  label,
  time,
  ok,
  okLabel,
  errLabel,
}: {
  label: string;
  time: string;
  ok: boolean;
  okLabel: string;
  errLabel: string;
}) {
  return (
    <div className={styles.statusRow}>
      <Text variant="body-small" color="secondary">
        {label}
      </Text>
      <Flex align="center" gap="2">
        <Text variant="body-x-small" color="secondary">
          {time}
        </Text>
        <StatusChip ok={ok} label={ok ? okLabel : errLabel} />
      </Flex>
    </div>
  );
}

export function EntityCnpgCard() {
  const { entity } = useEntity();
  const ann = entity.metadata.annotations ?? {};

  const clusterName = ann['cnpg.io/cluster-name'] ?? entity.metadata.name;
  const namespace = ann['cnpg.io/namespace'] ?? '';
  const pgVersion = ann['cnpg.io/pg-version'] ?? '';
  const instances = ann['cnpg.io/instances'] ?? '';
  const clusterStatus = ann['cnpg.io/cluster-status'] ?? '';
  const backupOk = ann['cnpg.io/backup-status'] === 'True';
  const archivingOk = ann['cnpg.io/continuous-archiving'] === 'True';
  const isHealthy = clusterStatus.toLowerCase().includes('healthy');
  const lastBackupTime = timeAgo(ann['cnpg.io/last-backup-time'] ?? '');
  const lastArchiveTime = timeAgo(ann['cnpg.io/last-archive-time'] ?? '');

  return (
    <EntityInfoCard
      title={
        <span className={styles.title}>
          <RiDatabase2Line size={18} aria-hidden />
          CNPG Cluster
        </span>
      }
    >
      <Text
        as="p"
        variant="body-small"
        color="secondary"
        className={styles.subtitle}
      >
        <span>{namespace}</span>
        {' / '}
        <span>{clusterName}</span>
      </Text>

      <div className={styles.stats}>
        <Stat value={pgVersion || '—'} label="PG Version" />
        <Stat value={instances || '—'} label="Instances" />
        <Stat
          value={
            <span className={isHealthy ? styles.healthy : styles.degraded}>
              ●
            </span>
          }
          label={isHealthy ? 'Healthy' : 'Degraded'}
        />
      </div>

      <StatusRow
        label="Continuous Archiving"
        time={lastArchiveTime}
        ok={archivingOk}
        okLabel="Active"
        errLabel="Inactive"
      />
      <StatusRow
        label="Last Backup"
        time={lastBackupTime}
        ok={backupOk}
        okLabel="Succeeded"
        errLabel="Failed"
      />
    </EntityInfoCard>
  );
}
