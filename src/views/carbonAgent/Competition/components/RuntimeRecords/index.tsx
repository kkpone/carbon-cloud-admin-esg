import I18N from '@src/lang/I18N';
import { Alert, Button, Input, Modal, Table, Tabs } from 'antd';
import { useEffect, useState } from 'react';

import styles from './index.module.less';
import { call, mutation, statusLabel, canCompetition } from '../../service';
import type { Audit, Invite, Notice, Page, Participant } from '../../types';
import CompetitionStatus from '../CompetitionStatus';
import InvitationReview from '../InvitationReview';

const t = I18N.carbonCompetition;
export default function RuntimeRecords({ id }: { id: string }) {
  const [people, setPeople] = useState<Page<Participant>>();
  const [invites, setInvites] = useState<Page<Invite>>();
  const [notices, setNotices] = useState<Page<Notice>>();
  const [audits, setAudits] = useState<Page<Audit>>();
  const [inviteReview, setInviteReview] = useState<Invite>();
  const [keyword, setKeyword] = useState('');
  const allowed: Record<string, string> = {
    participants: 'enrollment:view',
    invites: 'invitation:view',
    notices: 'notice:view',
    audits: 'audit:view',
  };
  const [active, setActive] = useState(
    Object.keys(allowed).find(key => canCompetition(allowed[key])) ||
      'participants',
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const run = async (operation: () => Promise<unknown>) => {
    setBusy(true);
    setError('');
    try {
      await operation();
    } catch (e) {
      setError(e instanceof Error ? e.message : t.failed);
    } finally {
      setBusy(false);
    }
  };
  const page = async (kind: string, pageNum = 1) => {
    const req = { pageNum, pageSize: 20, keyword: keyword.trim() || undefined };
    if (kind === 'participants')
      setPeople(await call<Page<Participant>>(`/${id}/participants/page`, req));
    if (kind === 'invites')
      setInvites(await call<Page<Invite>>(`/${id}/invites/page`, req));
    if (kind === 'notices')
      setNotices(await call<Page<Notice>>(`/${id}/notices/page`, req));
    if (kind === 'audits')
      setAudits(await call<Page<Audit>>(`/${id}/audits/page`, req));
  };
  useEffect(() => {
    run(() => page(active));
  }, [id, active]);
  const pagination = (kind: string, data?: Page<unknown>) => ({
    current: data?.pageNum || 1,
    pageSize: 20,
    total: data?.total || 0,
    showSizeChanger: false,
    onChange: (value: number) => run(() => page(kind, value)),
  });
  return (
    <section className={styles.panel}>
      {error && <Alert type='error' showIcon message={error} />}
      <Input.Search
        value={keyword}
        onChange={e => setKeyword(e.target.value)}
        onSearch={() => run(() => page(active))}
        placeholder={t.search}
        allowClear
      />
      <Tabs
        activeKey={active}
        onChange={setActive}
        items={[
          {
            key: 'participants',
            label: t.operations.benefitRecords,
            children: (
              <Table<Participant>
                rowKey='id'
                scroll={{ x: 900 }}
                tableLayout='fixed'
                loading={busy}
                dataSource={people?.rows}
                pagination={pagination('participants', people)}
                columns={[
                  { title: t.name, dataIndex: 'realName' },
                  { title: t.mobile, dataIndex: 'mobileMasked' },
                  {
                    title: t.benefit,
                    render: (_, row) => statusLabel(row.benefitStatus),
                  },
                  { title: t.reason, dataIndex: 'benefitErrorCode' },
                  {
                    title: t.status,
                    render: (_, row) => (
                      <CompetitionStatus value={row.status} />
                    ),
                  },
                  {
                    title: t.action,
                    render: (_, row) => (
                      <Button
                        disabled={!canCompetition('benefit:retry')}
                        onClick={() =>
                          Modal.confirm({
                            title: t.benefit,
                            content: t.pending,
                            onOk: () =>
                              run(async () => {
                                await call(
                                  `/${id}/participants/${row.id}/benefit/retry`,
                                  { ...mutation(), reason: t.benefit },
                                );
                              }),
                          })
                        }
                      >
                        {t.retry}
                      </Button>
                    ),
                  },
                ]}
              />
            ),
          },
          {
            key: 'invites',
            label: t.operations.invitationRecords,
            children: (
              <Table<Invite>
                rowKey='id'
                scroll={{ x: 900 }}
                tableLayout='fixed'
                dataSource={invites?.rows}
                pagination={pagination('invites', invites)}
                columns={[
                  { title: t.name, dataIndex: 'inviteeName' },
                  { title: t.inviter, dataIndex: 'inviterName' },
                  {
                    title: t.attribution,
                    render: (_, row) => statusLabel(row.attributionStatus),
                  },
                  { title: t.mobile, dataIndex: 'mobileMasked' },
                  {
                    title: t.action,
                    render: (_, row) => (
                      <Button
                        disabled={
                          !canCompetition('invitation:review') ||
                          row.attributionStatus !== 'CONFLICT'
                        }
                        onClick={() => {
                          setInviteReview(row);
                        }}
                      >
                        {t.review}
                      </Button>
                    ),
                  },
                  {
                    title: t.personalBonus,
                    render: (_, row) => (
                      <CompetitionStatus value={row.personalEligibility} />
                    ),
                  },
                ]}
              />
            ),
          },
          {
            key: 'notices',
            label: t.notices,
            children: (
              <Table<Notice>
                rowKey='id'
                scroll={{ x: 900 }}
                tableLayout='fixed'
                dataSource={notices?.rows}
                pagination={pagination('notices', notices)}
                columns={[
                  { title: t.name, dataIndex: 'recipientMasked' },
                  {
                    title: t.status,
                    render: (_, row) => (
                      <CompetitionStatus value={row.status} />
                    ),
                  },
                  { title: t.reason, dataIndex: 'lastError' },
                  {
                    title: t.action,
                    render: (_, row) => (
                      <Button
                        disabled={
                          !canCompetition('notice:retry') ||
                          !['FAILED', 'UNKNOWN'].includes(row.status)
                        }
                        onClick={() =>
                          Modal.confirm({
                            title: t.resend,
                            content: t.resendWarning,
                            onOk: () =>
                              run(async () => {
                                await call(`/${id}/notices/${row.id}/retry`, {
                                  ...mutation(row.version),
                                  reason: t.resendWarning,
                                });
                                await page('notices');
                              }),
                          })
                        }
                      >
                        {t.resend}
                      </Button>
                    ),
                  },
                ]}
              />
            ),
          },
          {
            key: 'audits',
            label: t.audits,
            children: (
              <Table<Audit>
                rowKey='id'
                scroll={{ x: 900 }}
                tableLayout='fixed'
                dataSource={audits?.rows}
                pagination={pagination('audits', audits)}
                columns={[
                  { title: t.action, dataIndex: 'action' },
                  { title: t.role, dataIndex: 'actorType' },
                  { title: t.reason, dataIndex: 'reason' },
                  { title: t.date, dataIndex: 'createTime' },
                ]}
              />
            ),
          },
        ].filter(item => canCompetition(allowed[item.key]))}
      />
      <InvitationReview
        id={id}
        inviteReview={inviteReview}
        busy={busy}
        run={run}
        onClose={() => setInviteReview(undefined)}
        onReviewed={() => page('invites')}
      />
    </section>
  );
}
