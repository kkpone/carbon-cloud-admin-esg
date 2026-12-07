import I18N from '@src/lang/I18N';
import {
  Alert,
  Button,
  Input,
  Modal,
  Select,
  Space,
  Table,
  Tag,
  Tooltip,
} from 'antd';
import { useEffect, useRef, useState } from 'react';

import styles from './index.module.less';
import {
  beijingTime,
  bonusLabel,
  call,
  getCompetitionScores,
  getCompetitionReviewSummary,
  canCompetition,
  statusLabel,
} from '../../service';
import type {
  BossTeam,
  Config,
  FileRef,
  Invite,
  Page,
  Participant,
  ResultRow,
  Score,
} from '../../types';
import CompetitionStatus from '../CompetitionStatus';
import FilePreview from '../FilePreview';
import MemberReview from '../MemberReview';
import CalculateScores from '../MemberReview/CalculateScores';
import QualificationReview from '../QualificationReview';

const t = I18N.carbonCompetition;
const o = t.operations;
export type EnrollmentMode =
  | 'qualification'
  | 'teams'
  | 'individuals'
  | 'enterpriseReview'
  | 'individualReview';
export default function EnrollmentManagement({
  config,
  mode,
  initialStatus,
  onChanged,
}: {
  config: Config;
  mode: EnrollmentMode;
  initialStatus?: string;
  onChanged?: () => Promise<void>;
}) {
  const { id } = config;
  const individual = mode === 'individuals' || mode === 'individualReview';
  const reviewing = mode === 'enterpriseReview' || mode === 'individualReview';
  const [data, setData] = useState<Page<BossTeam | Participant>>();
  const [keyword, setKeyword] = useState('');
  const [status, setStatus] = useState<string | undefined>(initialStatus);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [selected, setSelected] = useState<BossTeam>();
  const [members, setMembers] = useState<Participant[]>();
  const [memberTitle, setMemberTitle] = useState('');
  const [reviewTeamId, setReviewTeamId] = useState<string>();
  const [file, setFile] = useState<{ teamId: string; file: FileRef }>();
  const [inviter, setInviter] = useState<Participant>();
  const [invites, setInvites] = useState<Page<Invite>>();
  const [scores, setScores] = useState<Score[]>([]);
  const generation = useRef(0);
  const run = async (action: () => Promise<unknown>) => {
    setBusy(true);
    setError('');
    try {
      await action();
    } catch (e) {
      setError(e instanceof Error ? e.message : t.failed);
    } finally {
      setBusy(false);
    }
  };
  const [reviewScope, setReviewScope] = useState('eligible');
  const [ownDraftScope, setOwnDraftScope] = useState('all');
  const [summaries, setSummaries] = useState<ResultRow[]>([]);
  const current = (subjectId: string, subjectType: string) =>
    summaries.find(
      r => r.subjectId === subjectId && r.subjectType === subjectType,
    );
  const load = async (pageNum = 1) => {
    const request = ++generation.current;
    const rows = await call<Page<BossTeam | Participant>>(
      `/${id}/${individual ? 'participants' : 'teams'}/page`,
      {
        pageNum,
        pageSize: 20,
        keyword: keyword.trim() || undefined,
        track: individual ? 'INDIVIDUAL' : undefined,
        qualificationStatus: mode === 'qualification' ? status : undefined,
        applicationOnly: mode === 'qualification',
        reviewEligible:
          mode === 'enterpriseReview' ? reviewScope === 'eligible' : undefined,
        ownDraftPendingFeedback:
          mode === 'enterpriseReview' && ownDraftScope === 'pending'
            ? true
            : undefined,
      },
    );
    if (request !== generation.current) return;
    setData(rows);
    if (mode === 'enterpriseReview' && reviewTeamId) {
      const team = rows.rows.find(row => row.id === reviewTeamId);
      if (team && 'members' in team) setMembers(open => open && team.members);
    }
    if (reviewing) {
      const [values, currentRows] = await Promise.all([
        getCompetitionScores(id),
        getCompetitionReviewSummary(id),
      ]);
      if (request !== generation.current) return;
      setScores(values);
      setSummaries(currentRows);
    }
  };
  useEffect(() => {
    run(() => load());
    return () => {
      generation.current += 1;
    };
  }, [id, mode, status, reviewScope, ownDraftScope]);
  const score = (p: Participant, task: string) =>
    scores.find(s => s.subjectId === p.id && s.metricCode === task);
  const scoreText = (p: Participant, task: string) => {
    const value = current(p.id, 'PARTICIPANT');
    const confirmed =
      task === 'C_PRODUCT' ? value?.productScore : value?.enterpriseScore;
    const item = score(p, task);
    return (
      confirmed ??
      (item && item.status !== 'CONFIRMED'
        ? statusLabel(item.status)
        : o.pendingScore)
    );
  };
  const loadInvites = async (person: Participant, pageNum = 1) => {
    setInvites(
      await call<Page<Invite>>(`/${id}/invites/page`, {
        pageNum,
        pageSize: 20,
        inviterParticipantId: person.id,
      }),
    );
  };
  const showMembers = (team: BossTeam) => {
    setMembers(team.members);
    setMemberTitle(team.enterpriseName);
    setReviewTeamId(team.id);
  };
  const resultColumns = (type: string) => [
    {
      title: o.cScore,
      render: (_: unknown, row: BossTeam | Participant) =>
        current(row.id, type)?.cScore ?? o.pendingScore,
    },
  ];
  return (
    <section className={styles.panel}>
      {error && <Alert type='error' showIcon message={error} />}
      {reviewing && (
        <Alert type='info' showIcon message={t.preliminary.reviewScoreHint} />
      )}
      <Space wrap>
        {reviewing && (
          <CalculateScores
            id={id}
            onChanged={() => load(data?.pageNum)}
            onError={setError}
          />
        )}
        {mode === 'enterpriseReview' && (
          <Select
            value={reviewScope}
            onChange={setReviewScope}
            options={[
              { value: 'eligible', label: o.eligibleTeams },
              { value: 'incomplete', label: o.incompleteTeams },
            ]}
          />
        )}
        {mode === 'enterpriseReview' && (
          <Select
            value={ownDraftScope}
            onChange={setOwnDraftScope}
            options={[
              { value: 'all', label: o.allTeams },
              { value: 'pending', label: o.ownDraftPendingFeedback },
            ]}
          />
        )}
        <Input.Search
          value={keyword}
          onChange={e => setKeyword(e.target.value)}
          onSearch={() => run(() => load())}
          placeholder={individual ? o.personSearch : o.teamSearch}
          allowClear
        />
        {mode === 'qualification' && (
          <Select
            value={status}
            onChange={setStatus}
            allowClear
            placeholder={o.allStatuses}
            style={{ minWidth: 180 }}
            options={['PENDING_REVIEW', 'APPROVED', 'REJECTED'].map(value => ({
              value,
              label: statusLabel(value),
            }))}
          />
        )}
        <Button loading={busy} onClick={() => run(() => load(data?.pageNum))}>
          {t.retry}
        </Button>
      </Space>
      {individual ? (
        <Table<Participant>
          rowKey='id'
          loading={busy}
          dataSource={data?.rows as Participant[]}
          scroll={{ x: reviewing ? 900 : 750 }}
          pagination={{
            current: data?.pageNum,
            total: data?.total,
            pageSize: 20,
            showSizeChanger: false,
            onChange: page => run(() => load(page)),
          }}
          columns={[
            { title: t.name, dataIndex: 'realName' },
            {
              title: t.mobile,
              render: (_, row) => row.mobile || row.mobileMasked,
            },
            ...(!reviewing
              ? [
                  {
                    title: o.successfulInvites,
                    render: (_: unknown, row: Participant) => (
                      <Button
                        type='link'
                        disabled={!canCompetition('invitation:view')}
                        onClick={() => {
                          setInviter(row);
                          setInvites(undefined);
                          run(() => loadInvites(row));
                        }}
                      >
                        {row.successfulInviteCount ?? 0}
                      </Button>
                    ),
                  },
                ]
              : []),
            {
              title: t.personalBonus,
              render: (_, row) => bonusLabel(row.personalBonusRate),
            },
            ...(reviewing
              ? [
                  {
                    title: o.productScore,
                    render: (_: unknown, row: Participant) =>
                      scoreText(row, 'C_PRODUCT'),
                  },
                  {
                    title: o.enterpriseScore,
                    render: (_: unknown, row: Participant) =>
                      scoreText(row, 'C_ENTERPRISE'),
                  },
                  ...resultColumns('PARTICIPANT'),
                  {
                    title: t.action,
                    fixed: 'right' as const,
                    width: 140,
                    render: (_: unknown, row: Participant) => (
                      <Button
                        type='link'
                        onClick={() => {
                          setMembers([row]);
                          setMemberTitle(row.realName);
                          setReviewTeamId(undefined);
                        }}
                      >
                        {o.reviewMembers}
                      </Button>
                    ),
                  },
                ]
              : [
                  {
                    title: o.registrationStatus,
                    render: (_: unknown, row: Participant) => (
                      <CompetitionStatus value={row.status} />
                    ),
                  },
                ]),
          ]}
        />
      ) : (
        <Table<BossTeam>
          rowKey='id'
          loading={busy}
          dataSource={data?.rows as BossTeam[]}
          scroll={{ x: reviewing ? 1200 : 900 }}
          pagination={{
            current: data?.pageNum,
            total: data?.total,
            pageSize: 20,
            showSizeChanger: false,
            onChange: page => run(() => load(page)),
          }}
          columns={[
            {
              title: t.company,
              width: 220,
              render: (_: unknown, row: BossTeam) => (
                <div className={styles.cell}>
                  <strong>{row.enterpriseName}</strong>
                  {mode === 'qualification' && <span>{row.creditCode}</span>}
                </div>
              ),
            },
            ...(mode === 'qualification'
              ? [
                  {
                    title: t.ui.qualificationFiles,
                    width: 130,
                    render: (_: unknown, row: BossTeam) => (
                      <div className={styles.files}>
                        {(['licenseFile', 'logoFile'] as const).map(
                          key =>
                            row[key] && (
                              <Button
                                key={key}
                                type='link'
                                onClick={() =>
                                  setFile({ teamId: row.id, file: row[key]! })
                                }
                              >
                                {key === 'licenseFile' ? t.license : t.logo}
                              </Button>
                            ),
                        )}
                      </div>
                    ),
                  },
                ]
              : []),
            ...(!reviewing
              ? [
                  {
                    title: o.captain,
                    width: 150,
                    render: (_: unknown, row: BossTeam) => (
                      <div className={styles.cell}>
                        <strong>{row.captainName || '—'}</strong>
                        <span>{row.captainMobile || '—'}</span>
                      </div>
                    ),
                  },
                ]
              : []),
            ...(mode === 'qualification'
              ? [
                  {
                    title: o.appliedAt,
                    width: 160,
                    render: (_: unknown, row: BossTeam) =>
                      beijingTime(row.appliedAt),
                  },
                  {
                    title: t.status,
                    render: (_: unknown, row: BossTeam) => (
                      <div className={styles.cell}>
                        <CompetitionStatus value={row.qualificationStatus} />
                        <Tooltip title={t.precheck}>
                          <span>{statusLabel(row.precheckStatus)}</span>
                        </Tooltip>
                      </div>
                    ),
                  },
                  {
                    title: t.action,
                    fixed: 'right' as const,
                    width: 100,
                    render: (_: unknown, row: BossTeam) => (
                      <Button type='link' onClick={() => setSelected(row)}>
                        {row.qualificationStatus === 'PENDING_REVIEW' &&
                        canCompetition('qualification:review')
                          ? t.review
                          : o.viewDetails}
                      </Button>
                    ),
                  },
                ]
              : [
                  { title: t.size, dataIndex: 'memberCount' },
                  ...(!reviewing || reviewScope === 'incomplete'
                    ? [
                        {
                          title: o.qualificationStatus,
                          render: (_: unknown, row: BossTeam) => (
                            <CompetitionStatus
                              value={row.qualificationStatus}
                            />
                          ),
                        },
                        {
                          title: o.registrationStatus,
                          render: (_: unknown, row: BossTeam) => (
                            <CompetitionStatus value={row.registrationStatus} />
                          ),
                        },
                      ]
                    : []),
                  {
                    title: t.teamBonus,
                    render: (_: unknown, row: BossTeam) =>
                      bonusLabel(row.teamBonusRate, row.teamBonusPendingItems),
                  },
                  ...(reviewing
                    ? [
                        {
                          title: o.productCount,
                          dataIndex: 'productSubmittedCount',
                        },
                        {
                          title: o.enterpriseCount,
                          dataIndex: 'enterpriseSubmittedCount',
                        },
                        {
                          title: o.ownPaperSelected,
                          width: 170,
                          render: (_: unknown, row: BossTeam) =>
                            row.ownDataMemberCount ? (
                              <Tag color='orange'>{o.yes}</Tag>
                            ) : (
                              <Tag>{o.no}</Tag>
                            ),
                        },
                        ...resultColumns('TEAM'),
                      ]
                    : []),
                  {
                    title: t.action,
                    fixed: 'right' as const,
                    width: 140,
                    render: (_: unknown, row: BossTeam) => (
                      <Button type='link' onClick={() => showMembers(row)}>
                        {reviewing ? o.reviewMembers : o.viewMembers}
                      </Button>
                    ),
                  },
                ]),
          ]}
        />
      )}
      <QualificationReview
        id={id}
        selected={selected}
        onClose={() => setSelected(undefined)}
        onReviewed={async () => {
          await load(data?.pageNum);
          await onChanged?.();
        }}
      />
      <FilePreview
        id={id}
        teamId={file?.teamId}
        file={file?.file}
        onClose={() => setFile(undefined)}
      />
      <Modal
        open={!!inviter}
        title={`${o.inviteDetails} · ${inviter?.realName || ''}`}
        width={1050}
        footer={null}
        onCancel={() => setInviter(undefined)}
      >
        <Table<Invite>
          rowKey='id'
          loading={busy}
          dataSource={invites?.rows}
          scroll={{ x: 900 }}
          pagination={{
            current: invites?.pageNum,
            pageSize: 20,
            total: invites?.total,
            showSizeChanger: false,
            onChange: page => inviter && run(() => loadInvites(inviter, page)),
          }}
          columns={[
            { title: t.name, dataIndex: 'inviteeName' },
            { title: t.mobile, dataIndex: 'mobileMasked' },
            {
              title: t.trackScope,
              render: (_, row) =>
                row.track === 'ENTERPRISE'
                  ? t.enterprise
                  : row.track === 'INDIVIDUAL'
                  ? t.individual
                  : '—',
            },
            {
              title: o.registrationStatus,
              render: (_, row) => (
                <CompetitionStatus value={row.registrationStatus} />
              ),
            },
            {
              title: o.joinedAt,
              render: (_, row) =>
                beijingTime(row.firstOpenedAt || row.recordedAt),
            },
            {
              title: t.status,
              render: (_, row) => statusLabel(row.personalEligibility),
            },
          ]}
        />
      </Modal>
      {reviewing ? (
        <MemberReview
          config={config}
          members={members}
          title={memberTitle}
          teamResult={reviewTeamId ? current(reviewTeamId, 'TEAM') : undefined}
          summaries={summaries}
          onClose={() => setMembers(undefined)}
          onChanged={() => load(data?.pageNum)}
        />
      ) : (
        <Modal
          open={!!members}
          title={memberTitle}
          width={1150}
          footer={null}
          onCancel={() => setMembers(undefined)}
        >
          <Table<Participant>
            rowKey='id'
            dataSource={members}
            pagination={false}
            scroll={{ x: 1000 }}
            columns={[
              { title: t.role, render: (_, row) => statusLabel(row.role) },
              { title: t.name, dataIndex: 'realName' },
              {
                title: t.mobile,
                render: (_, row) => row.mobile || row.mobileMasked,
              },
              { title: t.inviter, render: (_, row) => row.inviterName || '—' },
              {
                title: o.registrationStatus,
                render: (_, row) => <CompetitionStatus value={row.status} />,
              },
              ...(['C_PRODUCT', 'C_ENTERPRISE'] as const).map(task => ({
                title:
                  task === 'C_PRODUCT' ? o.productStatus : o.enterpriseStatus,
                render: (_: unknown, row: Participant) =>
                  statusLabel(
                    row.materials?.find(m => m.taskCode === task)?.status,
                  ),
              })),
            ]}
          />
        </Modal>
      )}
    </section>
  );
}
