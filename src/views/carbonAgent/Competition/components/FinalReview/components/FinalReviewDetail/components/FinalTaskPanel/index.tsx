import I18N from '@src/lang/I18N';
import { Alert, Button, Input, InputNumber, Space, Tag } from 'antd';
import { useEffect, useState } from 'react';

import styles from './index.module.less';
import {
  mutation,
  saveFinalScore,
  statusLabel,
} from '../../../../../../service';
import type { FinalTaskState } from '../../../../../../types';

const t = I18N.carbonCompetition;
const o = t.operations;

export default function FinalTaskPanel({
  id,
  teamId,
  task,
  canEdit,
  onSaved,
}: {
  id: string;
  teamId: string;
  task: FinalTaskState;
  canEdit: boolean;
  onSaved: () => Promise<void>;
}) {
  const [score, setScore] = useState<number>();
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setScore(task.score?.score);
    setReason('');
    setError('');
  }, [
    teamId,
    task.taskCode,
    task.submissionId,
    task.score?.score,
    task.score?.version,
  ]);

  const save = async (confirmed: boolean) => {
    const maximum = Number(task.maxScore);
    if (
      score == null ||
      !Number.isFinite(score) ||
      score < 0 ||
      score > maximum
    ) {
      setError(I18N.template(o.finalScoreRange, { max: maximum }));
      return;
    }
    if (!reason.trim()) {
      setError(o.finalReasonRequired);
      return;
    }
    if (!task.submissionId) return;
    setBusy(true);
    setError('');
    try {
      await saveFinalScore(
        id,
        teamId,
        {
          ...mutation(task.score?.version),
          teamId,
          taskCode: task.taskCode,
          submissionId: task.submissionId,
          score,
          confirmed,
          reason: reason.trim(),
        },
        task.score?.id,
      );
      setReason('');
      await onSaved();
    } catch (e) {
      setError(e instanceof Error ? e.message : t.failed);
    } finally {
      setBusy(false);
    }
  };

  if (task.status !== 'SUBMITTED') {
    return <Alert type='info' showIcon message={o.finalNotSubmitted} />;
  }

  return (
    <div className={styles.panel}>
      {error && <Alert type='error' showIcon message={error} />}
      <section className={styles.scoreSection}>
        <Space wrap>
          <span>{o.finalScore}</span>
          {task.score ? (
            <>
              <strong>{task.score.score ?? '—'}</strong>
              <span>/ {task.maxScore}</span>
              <Tag
                color={task.score.status === 'CONFIRMED' ? 'cyan' : 'default'}
              >
                {statusLabel(task.score.status)}
              </Tag>
            </>
          ) : (
            <Tag color='gold'>{o.finalPending}</Tag>
          )}
        </Space>
        {canEdit && (
          <>
            <Space wrap>
              <InputNumber
                min={0}
                max={Number(task.maxScore)}
                precision={2}
                value={score}
                onChange={value =>
                  setScore(typeof value === 'number' ? value : undefined)
                }
              />
              <span>/ {task.maxScore}</span>
            </Space>
            <Input.TextArea
              rows={2}
              maxLength={1000}
              value={reason}
              placeholder={o.finalScoreReason}
              onChange={e => setReason(e.target.value)}
            />
            <Space wrap>
              {task.score?.status !== 'CONFIRMED' && (
                <Button loading={busy} onClick={() => save(false)}>
                  {o.saveDraft}
                </Button>
              )}
              <Button type='primary' loading={busy} onClick={() => save(true)}>
                {task.score?.status === 'CONFIRMED'
                  ? o.reviseFinalScore
                  : o.confirmFinalScore}
              </Button>
            </Space>
          </>
        )}
      </section>
    </div>
  );
}
