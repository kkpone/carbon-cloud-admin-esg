import I18N from '@src/lang/I18N';
import { Alert, Button, Checkbox, Input, Modal, Space, Tabs, Tag } from 'antd';
import { useCallback, useEffect, useState } from 'react';

import FinalTaskPanel from './components/FinalTaskPanel';
import styles from './index.module.less';
import {
  beijingTime,
  getFinalReview,
  getFinalReviewFile,
  mutation,
  saveFinalAbsence,
  statusLabel,
} from '../../../../service';
import type { FinalReviewDetail as FinalDetail } from '../../../../types';

const t = I18N.carbonCompetition;
const o = t.operations;

const sizeLabel = (bytes: number) =>
  bytes >= 1024 * 1024
    ? `${(bytes / 1024 / 1024).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`;

const taskLabel = (code: string) => {
  if (code === 'R') return o.finalR;
  if (code === 'O') return o.finalO;
  return o.finalS;
};

const finalStatusColor = (status: string) => {
  if (status === 'CONFIRMED') return 'cyan';
  if (status === 'ABSENT') return 'red';
  if (status === 'PENDING') return 'gold';
  return 'default';
};

const finalStatusText = (status: string) => {
  if (status === 'CONFIRMED') return o.finalConfirmed;
  if (status === 'ABSENT') return o.finalAbsent;
  if (status === 'PENDING') return o.finalPending;
  if (status === 'NOT_SUBMITTED') return o.finalNotSubmitted;
  return statusLabel(status);
};

export default function FinalReviewDetail({
  id,
  teamId,
  canEdit,
  onClose,
  onChanged,
}: {
  id: string;
  teamId: string;
  canEdit: boolean;
  onClose: () => void;
  onChanged: () => Promise<void>;
}) {
  const [detail, setDetail] = useState<FinalDetail>();
  const [absent, setAbsent] = useState(false);
  const [absenceReason, setAbsenceReason] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const material = detail?.tasks.find(
    task => task.taskCode === 'O' && task.status === 'SUBMITTED',
  );

  const load = useCallback(async () => {
    const value = await getFinalReview(id, teamId);
    setDetail(value);
    setAbsent(value.absent);
    setAbsenceReason(value.absenceReason || '');
  }, [id, teamId]);

  useEffect(() => {
    setBusy(true);
    setError('');
    load()
      .catch(e => setError(e instanceof Error ? e.message : t.failed))
      .finally(() => setBusy(false));
  }, [load]);

  const saveAbsence = async () => {
    if (!absenceReason.trim()) {
      setError(o.finalReasonRequired);
      return;
    }
    setBusy(true);
    setError('');
    try {
      const value = await saveFinalAbsence(id, teamId, {
        ...mutation(detail?.absenceVersion),
        teamId,
        absent,
        reason: absenceReason.trim(),
      });
      setDetail(value);
      setAbsent(value.absent);
      setAbsenceReason(value.absenceReason || '');
      await onChanged();
    } catch (e) {
      setError(e instanceof Error ? e.message : t.failed);
    } finally {
      setBusy(false);
    }
  };

  const openFile = async (taskCode: string, fileKey: string) => {
    setError('');
    try {
      const file = await getFinalReviewFile(id, teamId, taskCode, fileKey);
      window.open(file.url, '_blank', 'noopener,noreferrer');
    } catch (e) {
      setError(e instanceof Error ? e.message : t.failed);
    }
  };

  return (
    <Modal
      open
      title={`${o.finalReview} · ${detail?.teamName || ''}`}
      width={1240}
      style={{ top: 24 }}
      styles={{
        body: { maxHeight: 'calc(100dvh - 130px)', overflowY: 'auto' },
      }}
      footer={null}
      onCancel={onClose}
    >
      {error && <Alert type='error' showIcon message={error} />}
      {detail && (
        <div className={styles.body}>
          <section className={styles.metrics}>
            <div>
              <span>{o.preliminaryScore}</span>
              <strong>{detail.preliminaryScore ?? '—'}</strong>
              {detail.preliminaryRank != null && (
                <em>
                  {o.preliminaryRank} {detail.preliminaryRank}
                </em>
              )}
            </div>
            <div>
              <span>{o.finalScore}</span>
              <strong>{detail.finalScore ?? 0}</strong>
              <em> / 50</em>
            </div>
            <div>
              <span>{o.grandTotal}</span>
              <strong>{detail.grandTotal ?? '—'}</strong>
            </div>
            <Tag color={finalStatusColor(detail.finalStatus)}>
              {finalStatusText(detail.finalStatus)}
            </Tag>
          </section>
          <section className={styles.absence}>
            <Space wrap>
              <Checkbox
                checked={absent}
                disabled={!canEdit || busy}
                onChange={e => setAbsent(e.target.checked)}
              >
                {o.finalAbsent}
              </Checkbox>
              {canEdit && (
                <Button
                  loading={busy}
                  disabled={absent === detail.absent}
                  onClick={saveAbsence}
                >
                  {absent ? o.saveAbsence : o.cancelAbsence}
                </Button>
              )}
            </Space>
            <Input.TextArea
              rows={2}
              maxLength={1000}
              value={absenceReason}
              disabled={!canEdit || busy}
              placeholder={o.finalAbsenceReason}
              onChange={e => setAbsenceReason(e.target.value)}
            />
            {detail.absent && (
              <Alert
                type='warning'
                showIcon
                message={o.finalAbsentHint}
                description={detail.absenceReason}
              />
            )}
          </section>
          {material && (
            <section className={styles.material}>
              <Space wrap>
                <Tag>{statusLabel(material.status)}</Tag>
                {material.submittedAt && (
                  <span className={styles.muted}>
                    {o.finalSubmittedAt}: {beijingTime(material.submittedAt)}
                  </span>
                )}
              </Space>
              <section>
                <h4>{o.finalSummary}</h4>
                <div className={styles.summaryText}>
                  {material.summaryText || '—'}
                </div>
              </section>
              <section>
                <h4>{o.finalFiles}</h4>
                {material.files?.length ? (
                  material.files.map(file => (
                    <div key={file.fileKey} className={styles.file}>
                      <span>{file.fileName}</span>
                      <span className={styles.muted}>
                        {sizeLabel(file.fileSize)}
                      </span>
                      <Button
                        type='link'
                        size='small'
                        onClick={() =>
                          openFile(material.taskCode, file.fileKey)
                        }
                      >
                        {o.finalDownload}
                      </Button>
                    </div>
                  ))
                ) : (
                  <span className={styles.muted}>{o.finalNoFiles}</span>
                )}
              </section>
            </section>
          )}
          <Tabs
            items={detail.tasks.map(task => ({
              key: task.taskCode,
              label: taskLabel(task.taskCode),
              children: (
                <FinalTaskPanel
                  id={id}
                  teamId={teamId}
                  task={task}
                  canEdit={canEdit}
                  onSaved={async () => {
                    await load();
                    await onChanged();
                  }}
                />
              ),
            }))}
          />
        </div>
      )}
    </Modal>
  );
}
