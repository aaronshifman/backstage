import {
  Alert,
  Cell,
  Column,
  Dialog,
  DialogBody,
  DialogHeader,
  Link,
  Row,
  Skeleton,
  TableBody,
  TableHeader,
  TableRoot,
  Text,
} from '@backstage/ui';
import { FailingControl } from '../../types';
import { SeverityTag } from '../SeverityTag/SeverityTag';

type Props = {
  open: boolean;
  onClose: () => void;
  workloadKind: string;
  workloadName: string;
  controls: FailingControl[];
  loading: boolean;
  error?: Error;
};

export function FailingControlsDialog({
  open,
  onClose,
  workloadKind,
  workloadName,
  controls,
  loading,
  error,
}: Props) {
  return (
    <Dialog
      isOpen={open}
      onOpenChange={isOpen => {
        if (!isOpen) onClose();
      }}
      width={800}
    >
      <DialogHeader>
        Failing Controls — {workloadKind}/{workloadName}
      </DialogHeader>
      <DialogBody>
        {loading && <Skeleton width="100%" height={120} />}
        {error && (
          <Alert
            status="danger"
            title="Failed to load controls"
            description={error.message}
          />
        )}
        {!loading && !error && controls.length === 0 && (
          <Text>No failing controls found.</Text>
        )}
        {!loading && !error && controls.length > 0 && (
          <TableRoot aria-label="Failing controls">
            <TableHeader>
              <Column isRowHeader>Control</Column>
              <Column>Severity</Column>
              <Column>Score</Column>
              <Column>Info</Column>
            </TableHeader>
            <TableBody>
              {controls.map(c => (
                <Row key={c.controlID}>
                  <Cell>
                    <Link
                      href={`https://kubescape.io/docs/controls/${c.controlID.toLowerCase()}/`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {c.controlID}
                    </Link>
                  </Cell>
                  <Cell>
                    <SeverityTag severity={c.severity} />
                  </Cell>
                  <Cell>{c.scoreFactor}</Cell>
                  <Cell>{c.info || '—'}</Cell>
                </Row>
              ))}
            </TableBody>
          </TableRoot>
        )}
      </DialogBody>
    </Dialog>
  );
}
