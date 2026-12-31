import {
  Alert,
  Cell,
  Column,
  Dialog,
  DialogBody,
  DialogHeader,
  Row,
  Skeleton,
  TableBody,
  TableHeader,
  TableRoot,
  Text,
} from '@backstage/ui';
import { CveEntry } from '../../types';
import { severityRank } from '../../severity';
import { SeverityTag } from '../SeverityTag/SeverityTag';

type Props = {
  open: boolean;
  onClose: () => void;
  workloadName: string;
  cves: CveEntry[];
  loading: boolean;
  error?: Error;
};

export function CveDialog({
  open,
  onClose,
  workloadName,
  cves,
  loading,
  error,
}: Props) {
  const sorted = [...cves].sort(
    (a, b) => severityRank(a.severity) - severityRank(b.severity),
  );

  return (
    <Dialog
      isOpen={open}
      onOpenChange={isOpen => {
        if (!isOpen) onClose();
      }}
      width={1000}
    >
      <DialogHeader>CVEs — {workloadName}</DialogHeader>
      <DialogBody>
        {loading && <Skeleton width="100%" height={120} />}
        {error && (
          <Alert
            status="danger"
            title="Failed to load CVEs"
            description={error.message}
          />
        )}
        {!loading && !error && sorted.length === 0 && (
          <Text>
            No CVE details available (manifest may have been garbage collected).
          </Text>
        )}
        {!loading && !error && sorted.length > 0 && (
          <TableRoot aria-label="CVEs">
            <TableHeader>
              <Column isRowHeader>CVE ID</Column>
              <Column>Severity</Column>
              <Column>Package</Column>
              <Column>Current Version</Column>
              <Column>Fixed In</Column>
              <Column>Description</Column>
            </TableHeader>
            <TableBody>
              {sorted.map(cve => (
                <Row key={`${cve.id}-${cve.packageName}`}>
                  <Cell>{cve.id}</Cell>
                  <Cell>
                    <SeverityTag severity={cve.severity} />
                  </Cell>
                  <Cell>{cve.packageName}</Cell>
                  <Cell>{cve.packageVersion}</Cell>
                  <Cell>{cve.fixedVersion || '—'}</Cell>
                  <Cell style={{ maxWidth: 300, wordBreak: 'break-word' }}>
                    {cve.title}
                  </Cell>
                </Row>
              ))}
            </TableBody>
          </TableRoot>
        )}
      </DialogBody>
    </Dialog>
  );
}
