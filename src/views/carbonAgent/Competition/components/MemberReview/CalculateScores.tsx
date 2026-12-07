import I18N from '@src/lang/I18N';
import { Button, Modal, message } from 'antd';
import { useState } from 'react';

import {
  calculateCompetitionScores,
  canCompetition,
  mutation,
  statusLabel,
} from '../../service';

export default function CalculateScores({
  id,
  onChanged,
  onError,
}: {
  id: string;
  onChanged: () => Promise<void>;
  onError: (message: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  const t = I18N.carbonCompetition;
  if (!canCompetition('score:calculate')) return null;
  return (
    <Button
      loading={busy}
      onClick={() =>
        Modal.confirm({
          title: t.operations.calculateMaterials,
          content: t.operations.calculateHint,
          onOk: async () => {
            setBusy(true);
            try {
              const scores = await calculateCompetitionScores(id, {
                ...mutation(),
                reason: t.operations.calculateMaterials,
              });
              await onChanged();
              const materialScores = scores.filter(
                score =>
                  score.metricCode === 'C_PRODUCT' ||
                  score.metricCode === 'C_ENTERPRISE',
              );
              const pending = materialScores.filter(
                score => score.status !== 'CONFIRMED',
              );
              const summary = I18N.template(t.operations.calculateSummary, {
                confirmed: materialScores.length - pending.length,
                pending: pending.length,
              });
              if (pending.length) {
                Modal.warning({
                  title: t.operations.calculatePendingTitle,
                  content: (
                    <div>
                      <p>{summary}</p>
                      {Array.from(
                        new Set(
                          pending.map(
                            score => score.commentText || score.status,
                          ),
                        ),
                      ).map(issue => (
                        <p key={issue}>{statusLabel(issue)}</p>
                      ))}
                    </div>
                  ),
                });
              } else {
                message.success(
                  materialScores.length ? summary : t.operations.calculateEmpty,
                );
              }
            } catch (e) {
              const errorMessage = e instanceof Error ? e.message : t.failed;
              onError(errorMessage);
              throw e;
            } finally {
              setBusy(false);
            }
          },
        })
      }
    >
      {t.operations.calculateMaterials}
    </Button>
  );
}
