import I18N from '@src/lang/I18N';
import { Alert, Input, Modal, Select } from 'antd';
import dayjs from 'dayjs';
import { useEffect, useState } from 'react';

import style from './index.module.less';
import { call, mutation } from '../../service';
import type { Invite } from '../../types';

const t = I18N.carbonCompetition;
type Props = {
  id: string;
  inviteReview?: Invite;
  busy: boolean;
  run: (operation: () => Promise<unknown>) => Promise<void>;
  onClose: () => void;
  onReviewed: () => Promise<void>;
};
export default function InvitationReview({
  id,
  inviteReview,
  busy,
  run,
  onClose,
  onReviewed,
}: Props) {
  const [inviteReason, setInviteReason] = useState('');
  const [evidenceId, setEvidenceId] = useState<string>();
  useEffect(() => {
    setInviteReason('');
    setEvidenceId(inviteReview?.evidenceCandidates?.[0]?.evidenceId);
  }, [inviteReview]);
  return (
    <Modal
      open={!!inviteReview}
      title={t.attribution}
      onCancel={() => onClose()}
      confirmLoading={busy}
      okButtonProps={{ disabled: !evidenceId || !inviteReason.trim() }}
      onOk={() =>
        run(async () => {
          if (!inviteReview) return;
          await call(`/${id}/invites/${inviteReview.id}/attribution`, {
            ...mutation(inviteReview.version),
            selectedEvidenceId: evidenceId,
            reason: inviteReason,
          });
          onClose();
          await onReviewed();
        })
      }
    >
      <Alert type='info' message={t.evidenceHint} />
      <Select
        className={style.evidence}
        value={evidenceId}
        onChange={setEvidenceId}
        options={inviteReview?.evidenceCandidates?.map(e => ({
          value: e.evidenceId,
          label: `${e.inviterName} · ${dayjs(e.firstOpenedAt).format(
            'YYYY-MM-DD HH:mm:ss.SSS',
          )}`,
        }))}
      />
      <Input.TextArea
        aria-label={t.reason}
        placeholder={t.reason}
        value={inviteReason}
        maxLength={1000}
        onChange={e => setInviteReason(e.target.value)}
      />
    </Modal>
  );
}
