import {
  FileTextOutlined,
  PictureOutlined,
  RightOutlined,
} from '@ant-design/icons';
import I18N from '@src/lang/I18N';
import { Alert, Button, Input, Modal, Space, Table, Descriptions } from 'antd';
import { useEffect, useState } from 'react';

import style from './index.module.less';
import {
  call,
  mutation,
  statusLabel,
  canCompetition,
  beijingTime,
} from '../../service';
import type { BossTeam, Participant, FileRef } from '../../types';
import CompetitionStatus from '../CompetitionStatus';
import FilePreview from '../FilePreview';

const t = I18N.carbonCompetition;
type Props = {
  id: string;
  selected?: BossTeam;
  onClose: () => void;
  onReviewed: () => Promise<void>;
};
export default function QualificationReview({
  id,
  selected: initial,
  onClose,
  onReviewed,
}: Props) {
  const [selected, setSelected] = useState<BossTeam>();
  const [loading, setLoading] = useState(false);
  const [reason, setReason] = useState('');
  const [rejectOpen, setRejectOpen] = useState(false);
  const [error, setError] = useState('');
  const [file, setFile] = useState<FileRef>();
  useEffect(() => {
    setSelected(initial);
    setReason('');
    setRejectOpen(false);
    setError('');
    setFile(undefined);
    if (!initial) return undefined;
    let active = true;
    let timer: ReturnType<typeof setTimeout>;
    const refresh = async () => {
      try {
        const current = await call<BossTeam>(`/${id}/teams/${initial.id}`);
        if (!active) return;
        setSelected(current);
        // 仅读取已经保存的校验状态，不发起企业查询。
        if (
          ['PENDING_REVIEW', 'APPROVED'].includes(
            current.qualificationStatus,
          ) &&
          ['NOT_RUN', 'PROCESSING'].includes(current.precheckStatus)
        )
          timer = setTimeout(refresh, 5000);
      } catch (e) {
        if (active) setError(e instanceof Error ? e.message : t.failed);
      }
    };
    refresh();
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [initial, id]);
  async function review(decision: string) {
    if (!selected) return;
    setLoading(true);
    try {
      await call<BossTeam>(`/${id}/teams/${selected.id}/qualification/review`, {
        ...mutation(selected.version),
        decision,
        reason,
      });
      onClose();
      setReason('');
      await onReviewed();
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Modal
        className={style.dialog}
        open={!!initial}
        width={860}
        centered
        title={t.operations.qualification}
        styles={{
          header: { marginBottom: 0 },
          body: { maxHeight: 'calc(100dvh - 200px)', overflowY: 'auto' },
        }}
        onCancel={() => onClose()}
        footer={
          <Space>
            <Button onClick={onClose}>{t.operations.closeDetail}</Button>
            {selected?.qualificationStatus === 'PENDING_REVIEW' &&
              canCompetition('qualification:review') && (
                <>
                  <Button
                    danger
                    disabled={
                      !canCompetition('qualification:review') ||
                      selected?.qualificationStatus !== 'PENDING_REVIEW'
                    }
                    onClick={() => setRejectOpen(true)}
                  >
                    {t.reject}
                  </Button>
                  <Button
                    type='primary'
                    disabled={
                      !canCompetition('qualification:review') ||
                      selected?.qualificationStatus !== 'PENDING_REVIEW'
                    }
                    onClick={() =>
                      Modal.confirm({
                        title: t.operations.approveConfirm,
                        content: t.operations.approveHint,
                        onOk: () =>
                          review('APPROVE').catch(e => {
                            Modal.error({
                              title: t.failed,
                              content:
                                e instanceof Error ? e.message : t.failed,
                            });
                            throw e;
                          }),
                      })
                    }
                  >
                    {t.approve}
                  </Button>
                </>
              )}
          </Space>
        }
      >
        {selected && (
          <>
            <div className={style.summary}>
              <h2>{selected.enterpriseName}</h2>
              <CompetitionStatus value={selected.qualificationStatus} />
            </div>
            {error && <Alert type='error' showIcon message={error} />}
            {selected.rejectReason && (
              <Alert
                type='error'
                showIcon
                message={t.reject}
                description={selected.rejectReason}
              />
            )}
            <section className={style.section}>
              <h3>{t.operations.companyInformation}</h3>
              <Descriptions
                column={{ xs: 1, sm: 2, md: 2, lg: 2, xl: 2, xxl: 2 }}
                size='small'
                className={style.details}
                items={[
                  {
                    key: 'credit',
                    span: 2,
                    label: t.credit,
                    children: selected.creditCode || '—',
                  },
                  {
                    key: 'captain',
                    label: t.operations.captain,
                    children: selected.captainName || '—',
                  },
                  {
                    key: 'phone',
                    label: t.operations.captainMobile,
                    children: selected.captainMobile || '—',
                  },
                  {
                    key: 'applied',
                    span: 2,
                    label: t.operations.appliedAt,
                    children: beijingTime(selected.appliedAt),
                  },
                ]}
              />
            </section>
            <section
              className={`${style.precheck} ${
                selected.precheckStatus === 'MATCH' ? style.matched : ''
              }`}
            >
              <h3>
                {t.precheck}
                <CompetitionStatus value={selected.precheckStatus} />
              </h3>
              <p className={style.matchMessage}>
                {(
                  {
                    MATCH: t.operations.matchSuccess,
                    MISMATCH: t.operations.matchMismatch,
                    NOT_FOUND: t.operations.matchNotFound,
                    NOT_RUN: t.operations.matchQueued,
                    PROCESSING: t.operations.matchProcessing,
                    UNAVAILABLE:
                      selected.precheck?.errorKey === 'NAME_LENGTH_UNSUPPORTED'
                        ? t.operations.matchNameUnsupported
                        : t.operations.matchUnavailable,
                  } as Record<string, string>
                )[selected.precheckStatus] || t.operations.matchUnavailable}
              </p>
              <div className={style.matchMeta}>
                <span>{t.ui.precheckHint}</span>
                {selected.precheck?.checkedAt &&
                  selected.precheckStatus !== 'PROCESSING' && (
                    <span>
                      {t.ui.checkedAt}：
                      {beijingTime(selected.precheck.checkedAt)}
                    </span>
                  )}
              </div>
            </section>
            <section className={style.section}>
              <h3>{t.ui.qualificationFiles}</h3>
              <div className={style.files}>
                <Button
                  disabled={!selected.licenseFile}
                  onClick={() => setFile(selected.licenseFile)}
                >
                  <FileTextOutlined />
                  <span>{t.license}</span>
                  <RightOutlined />
                </Button>
                <Button
                  disabled={!selected.logoFile}
                  onClick={() => setFile(selected.logoFile)}
                >
                  <PictureOutlined />
                  <span>{t.logo}</span>
                  <RightOutlined />
                </Button>
              </div>
            </section>
            <FilePreview
              id={id}
              teamId={selected.id}
              file={file}
              onClose={() => setFile(undefined)}
            />
            {!!selected.members?.length && (
              <section className={style.section}>
                <h3>
                  {t.operations.rosterTitle}
                  <span className={style.count}>
                    {selected.members.length} / 10
                  </span>
                </h3>
                <Table<Participant>
                  className={style.members}
                  rowKey='id'
                  pagination={false}
                  size='small'
                  scroll={{ x: 500 }}
                  dataSource={selected.members}
                  columns={[
                    { title: t.name, dataIndex: 'realName' },
                    {
                      title: t.role,
                      render: (_, row) => statusLabel(row.role),
                    },
                    { title: t.mobile, dataIndex: 'mobile' },
                    {
                      title: t.status,
                      render: (_, row) => (
                        <CompetitionStatus value={row.status} />
                      ),
                    },
                  ]}
                />
              </section>
            )}
          </>
        )}
      </Modal>
      <Modal
        open={rejectOpen}
        title={t.reject}
        onCancel={() => setRejectOpen(false)}
        okText={t.reject}
        confirmLoading={loading}
        okButtonProps={{ danger: true, disabled: !reason.trim() }}
        onOk={async () => {
          try {
            await review('REJECT');
            setRejectOpen(false);
          } catch (e) {
            setError(e instanceof Error ? e.message : t.failed);
          }
        }}
      >
        {error && <Alert type='error' message={error} />}
        <Input.TextArea
          aria-label={t.reason}
          placeholder={t.reason}
          maxLength={1000}
          value={reason}
          onChange={e => setReason(e.target.value)}
        />
      </Modal>
    </>
  );
}
