import I18N from '@src/lang/I18N';
import {
  Alert,
  Button,
  Card,
  Collapse,
  Input,
  Modal,
  Pagination,
  Select,
  Space,
  Table,
  Tooltip,
  Empty,
  Tag,
  Segmented,
  Descriptions,
} from 'antd';
import { useEffect, useState } from 'react';

import styles from './index.module.less';
import {
  buildCompetitionResult,
  beijingTime,
  canCompetition,
  decideCompetitionResult,
  exportCompetitionResult,
  getCompetitionCheckinBatches,
  getCompetitionResultBatch,
  getCompetitionResultBatches,
  mutation,
  statusLabel,
  updateCompetitionResult,
} from '../../service';
import type {
  CheckinBatch,
  Config,
  Page,
  ResultBatch,
  ResultBatchSummary,
  ResultRow,
} from '../../types';

const t = I18N.carbonCompetition;
export default function ScoringOperations({
  config,
  mode = 'result',
}: {
  config: Config;
  mode?: 'e' | 'result';
}) {
  const [batches, setBatches] = useState<Page<ResultBatchSummary>>();
  const [checkins, setCheckins] = useState<Page<CheckinBatch>>();
  const [checkinId, setCheckinId] = useState<string>();
  const [selected, setSelected] = useState<ResultBatch>();
  const [operation, setOperation] = useState<'verify' | 'publish'>();
  const [detail, setDetail] = useState<ResultRow>();
  const [keyword, setKeyword] = useState('');
  const [decision, setDecision] = useState<ResultRow>();
  const [subjectType, setSubjectType] = useState('TEAM');
  const [disposition, setDisposition] = useState('INCLUDED');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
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
  const issueLabel = (issue: string) => {
    const parts = issue.split(':');
    if (
      ['TEAM', 'PARTICIPANT'].includes(parts[0]) &&
      /^\d+$/.test(parts[1] || '')
    )
      parts.splice(0, 2);
    return parts
      .filter(part => !/^\d+$/.test(part))
      .map(statusLabel)
      .join(' · ');
  };
  const issuesText = (issues: string[]) =>
    Array.from(new Set(issues.map(issueLabel)));
  const load = async (selectedId?: string) => {
    const next = await getCompetitionResultBatches(config.id, mode);
    setBatches(next);
    const id = selectedId || next.rows[0]?.id;
    setSelected(
      id ? await getCompetitionResultBatch(config.id, id) : undefined,
    );
    if (mode === 'e' && canCompetition('checkin:view')) {
      const coins = await getCompetitionCheckinBatches(config.id, 1, true);
      setCheckins(coins);
      setCheckinId(coins.rows[0]?.id);
    }
  };
  const select = async (id: string) =>
    setSelected(await getCompetitionResultBatch(config.id, id));
  useEffect(() => {
    run(load);
  }, [config.id, config.version, mode]);
  const operate = async (action: 'verify' | 'publish') => {
    if (!selected) return;
    setSelected(
      await updateCompetitionResult(config.id, selected.id, action, {
        ...mutation(selected.version),
        reason,
      }),
    );
    await load(selected.id);
  };
  const eIssue = (issue: string) =>
    /(^|:)(CHECKIN_[A-Z_]+|E_[A-Z_]+)(:|$)/.test(issue);
  const visibleIssues = (batch: ResultBatch) =>
    issuesText(mode === 'e' ? batch.issues.filter(eIssue) : batch.issues);
  const rows = (selected?.results || [])
    .filter(row => row.subjectType === subjectType)
    .filter(
      row =>
        !keyword.trim() ||
        row.displayName.toLowerCase().includes(keyword.trim().toLowerCase()),
    )
    .sort((a, b) => {
      const excludedA = a.participationStatus === 'EXCLUDED';
      const excludedB = b.participationStatus === 'EXCLUDED';
      if (mode !== 'e' && excludedA !== excludedB) return excludedA ? 1 : -1;
      const scoreA = mode === 'e' ? a.eScore : a.totalScore;
      const scoreB = mode === 'e' ? b.eScore : b.totalScore;
      if (scoreA == null) return scoreB == null ? 0 : 1;
      if (scoreB == null) return -1;
      if (scoreA !== scoreB) return scoreB - scoreA;
      // 展示分数相同时，沿用服务端的精确排名和同分判定。
      const rankA = mode === 'e' ? a.evidence?.eRank : a.ranking;
      const rankB = mode === 'e' ? b.evidence?.eRank : b.ranking;
      if (rankA == null) return rankB == null ? 0 : 1;
      if (rankB == null) return -1;
      return rankA - rankB;
    });
  const eUnavailable = rows.some(
    row => row.participationStatus !== 'EXCLUDED' && row.eScore == null,
  );
  const unverifiedMembers = new Set(
    rows.flatMap(row => row.evidence?.unverifiedCheckinMemberIds || []),
  );
  const bindingNote = (row: ResultRow) => {
    const ids = row.evidence?.unverifiedCheckinMemberIds || [];
    if (!ids.length) return undefined;
    const names = ids
      .map(
        id =>
          selected?.results?.find(
            item => item.subjectType === 'PARTICIPANT' && item.subjectId === id,
          )?.displayName,
      )
      .filter(Boolean);
    return `${t.preliminary.unverifiedCoinsNote} · ${
      names.length ? names.join('、') : ids.length
    }`;
  };
  const batchStatus = (batch: { status: string; stale?: boolean }) =>
    batch.stale
      ? t.staleResult
      : batch.status === 'DRAFT'
      ? t.preliminary.previewStatus
      : statusLabel(batch.status);
  const disabledReason = !canCompetition('result:calculate')
    ? t.preliminary.noCalculationPermission
    : mode === 'e' && !checkinId
    ? t.preliminary.noCoinData
    : undefined;
  const rowReason = (row: ResultRow) => {
    if (mode === 'e' && row.eScore != null) return bindingNote(row) || '—';
    if (mode !== 'e' || row.participationStatus === 'EXCLUDED')
      return (
        [
          row.exclusionReason ? issueLabel(row.exclusionReason) : undefined,
          bindingNote(row),
        ]
          .filter(Boolean)
          .join('；') || '—'
      );
    if (row.exclusionReason && eIssue(row.exclusionReason)) {
      const memberId = row.exclusionReason.split(':')[1];
      const member = selected?.results?.find(
        item =>
          item.subjectType === 'PARTICIPANT' && item.subjectId === memberId,
      );
      return [issueLabel(row.exclusionReason), member?.displayName]
        .filter(Boolean)
        .join(' · ');
    }
    return t.states.E_RANKING_INPUT_INCOMPLETE;
  };
  const scoreText = (value?: number) =>
    value == null
      ? t.preliminary.awaitingScore
      : Number(value).toLocaleString(undefined, { maximumFractionDigits: 2 });
  const rowScore = (row: ResultRow, value?: number) =>
    row.participationStatus === 'EXCLUDED' ? '—' : scoreText(value);
  const qualificationText = (row: ResultRow) => {
    if (row.participationStatus === 'EXCLUDED') return t.excludeSubject;
    if (row.qualified == null || selected?.stale) return t.pending;
    if (!row.qualified)
      return selected?.publishedAt
        ? t.preliminary.notQualified
        : t.preliminary.notYetQualified;
    if (!selected?.publishedAt)
      return row.subjectType === 'TEAM'
        ? t.preliminary.expectedPromotion
        : t.preliminary.expectedWinner;
    return row.subjectType === 'TEAM'
      ? t.preliminary.promoted
      : t.preliminary.winner;
  };
  const operationDisabled = (action: 'verify' | 'publish') => {
    if (!canCompetition(`result:${action}`))
      return t.preliminary.noActionPermission;
    if (!selected) return t.preliminary.noResultYet;
    if (selected.publishedAt) return t.preliminary.alreadyPublished;
    if (selected.stale) return t.staleResult;
    if (selected.issues.length) return t.preliminary.resolveIssuesFirst;
    if (
      action === 'publish' &&
      !selected.scoreSum &&
      selected.status !== 'VERIFIED'
    )
      return t.preliminary.verifyFirst;
    if (action === 'verify' && selected.status === 'VERIFIED')
      return t.preliminary.alreadyVerified;
    return undefined;
  };
  return (
    <section className={styles.panel}>
      {error && <Alert type='error' showIcon message={error} />}
      <p className={styles.hint}>
        {mode === 'e' ? t.preliminary.eWorkflow : t.preliminary.previewHint}
      </p>
      <Card
        title={
          mode === 'e'
            ? t.preliminary.eCalculation
            : t.preliminary.resultCalculation
        }
      >
        <div className={styles.toolbar}>
          {mode === 'e' && (
            <label
              className={styles.dataSelect}
              htmlFor={`score-coins-${mode}`}
            >
              <span>{t.preliminary.dataSource}</span>
              <Select
                id={`score-coins-${mode}`}
                aria-label={t.preliminary.dataSource}
                value={checkinId}
                onChange={setCheckinId}
                placeholder={t.preliminary.selectFrozenBatch}
                options={checkins?.rows.map(b => ({
                  value: b.id,
                  label: `${beijingTime(b.sourceAsOf)} · ${t.checkinPoints} ${
                    b.totalPoints
                  }`,
                }))}
              />
            </label>
          )}
          {mode === 'e' && checkins && checkins.total > checkins.pageSize && (
            <Pagination
              size='small'
              current={checkins.pageNum}
              pageSize={checkins.pageSize}
              total={checkins.total}
              disabled={busy}
              showSizeChanger={false}
              onChange={page =>
                run(async () => {
                  setCheckins(
                    await getCompetitionCheckinBatches(config.id, page, true),
                  );
                })
              }
            />
          )}
          <Tooltip title={disabledReason}>
            <span>
              <Button
                type='primary'
                disabled={!!disabledReason || busy}
                loading={busy}
                onClick={() =>
                  run(async () => {
                    await buildCompetitionResult(config.id, {
                      ...mutation(),
                      reason: reason.trim() || t.preliminary.previewAudit,
                      ...(mode === 'e'
                        ? { checkinReview: true, checkinBatchId: checkinId }
                        : {}),
                    });
                    await load();
                  })
                }
              >
                {mode === 'e'
                  ? t.preliminary.eCalculation
                  : t.preliminary.calculatePreview}
              </Button>
            </span>
          </Tooltip>
          <Button onClick={() => run(load)} disabled={busy}>
            {t.retry}
          </Button>
        </div>
        <p className={styles.hint}>
          {disabledReason ||
            (mode === 'e'
              ? t.preliminary.calculateHint
              : t.preliminary.scoreSnapshotHint)}
        </p>
      </Card>
      {!selected && !busy && <Empty description={t.preliminary.noResultYet} />}
      {selected && (
        <Card
          className={styles.result}
          extra={
            mode === 'result' && (
              <Tag
                color={
                  selected.stale
                    ? 'orange'
                    : selected.status === 'PUBLISHED'
                    ? 'green'
                    : 'blue'
                }
              >
                {batchStatus(selected)}
              </Tag>
            )
          }
          title={`${mode === 'e' ? t.preliminary.eResult : t.resultDetail} · ${
            t.preliminary.calculationNumber
          } ${selected.batchVersion}`}
        >
          {selected.stale && <Alert type='warning' message={t.staleResult} />}
          {mode === 'e' && rows.length > 0 && (
            <Alert
              showIcon
              type={eUnavailable ? 'warning' : 'info'}
              message={
                eUnavailable
                  ? t.preliminary.noRanking
                  : t.preliminary.calculated
              }
              description={
                eUnavailable
                  ? t.preliminary.eBlockedHint
                  : t.preliminary.ePreviewHint
              }
            />
          )}
          {mode === 'e' && unverifiedMembers.size > 0 && (
            <Alert
              type='info'
              showIcon
              message={`${t.preliminary.unverifiedMembers} · ${unverifiedMembers.size}`}
              description={t.preliminary.nonBlockingBindings}
            />
          )}
          {!!visibleIssues(selected).length && (
            <Collapse
              items={[
                {
                  key: 'issues',
                  label: `${
                    mode === 'e'
                      ? t.preliminary.blockingReasons
                      : t.preliminary.publishingIssues
                  } · ${visibleIssues(selected).length}`,
                  children: (
                    <ul>
                      {visibleIssues(selected).map(issue => (
                        <li key={issue}>{issue}</li>
                      ))}
                    </ul>
                  ),
                },
              ]}
            />
          )}
          {mode === 'result' && (
            <div className={styles.resultActions}>
              {!selected.scoreSum && (
                <span className={styles.hint}>{t.preliminary.publishFlow}</span>
              )}
              <Space wrap>
                {!selected.scoreSum && (
                  <Tooltip title={operationDisabled('verify')}>
                    <span>
                      <Button
                        disabled={busy || !!operationDisabled('verify')}
                        onClick={() => {
                          setReason('');
                          setError('');
                          setOperation('verify');
                        }}
                      >
                        {t.verifyResult}
                      </Button>
                    </span>
                  </Tooltip>
                )}
                <Tooltip title={operationDisabled('publish')}>
                  <span>
                    <Button
                      type='primary'
                      disabled={busy || !!operationDisabled('publish')}
                      onClick={() => {
                        setReason('');
                        setError('');
                        setOperation('publish');
                      }}
                    >
                      {t.publishResult}
                    </Button>
                  </span>
                </Tooltip>
                <Button
                  disabled={!canCompetition('result:export')}
                  onClick={() =>
                    run(async () => {
                      const csv = await exportCompetitionResult(
                        config.id,
                        selected.id,
                      );
                      const url = URL.createObjectURL(
                        new Blob(['﻿', csv], {
                          type: 'text/csv;charset=utf-8',
                        }),
                      );
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = `competition-${selected.id}.csv`;
                      a.click();
                      URL.revokeObjectURL(url);
                    })
                  }
                >
                  {t.exportResults}
                </Button>
              </Space>
            </div>
          )}
          <div className={styles.resultActions}>
            <Segmented
              value={subjectType}
              onChange={value => {
                setSubjectType(String(value));
                setKeyword('');
              }}
              options={[
                { value: 'TEAM', label: t.preliminary.enterpriseSubjects },
                { value: 'PARTICIPANT', label: t.preliminary.personalSubjects },
              ]}
            />
            {mode === 'result' && (
              <Input.Search
                className={styles.search}
                allowClear
                value={keyword}
                onChange={e => setKeyword(e.target.value)}
                placeholder={t.preliminary.searchResults}
                aria-label={t.preliminary.searchResults}
              />
            )}
          </div>
          {mode === 'result' && (
            <div className={styles.summary}>
              <div>
                <span>{t.preliminary.displayedSubjects}</span>
                <strong>{rows.length}</strong>
              </div>
              <div>
                <span>{t.preliminary.scoredSubjects}</span>
                <strong>
                  {
                    rows.filter(
                      row =>
                        row.participationStatus !== 'EXCLUDED' &&
                        row.totalScore != null,
                    ).length
                  }
                </strong>
              </div>
              <div>
                <span>{t.preliminary.pendingSubjects}</span>
                <strong>
                  {
                    rows.filter(
                      row =>
                        row.participationStatus !== 'EXCLUDED' &&
                        row.totalScore == null,
                    ).length
                  }
                </strong>
              </div>
              <div>
                <span>{t.preliminary.excludedSubjects}</span>
                <strong>
                  {
                    rows.filter(row => row.participationStatus === 'EXCLUDED')
                      .length
                  }
                </strong>
              </div>
            </div>
          )}
          <Table<ResultRow>
            rowKey={row => `${row.subjectType}-${row.subjectId}`}
            dataSource={rows}
            scroll={{ x: mode === 'e' ? 1200 : 960 }}
            columns={[
              {
                hidden: mode === 'e',
                title: t.rank,
                dataIndex: 'ranking',
                width: 90,
                render: value => value ?? '—',
              },
              {
                title: subjectType === 'TEAM' ? t.company : t.name,
                dataIndex: 'displayName',
                width: mode === 'e' ? 200 : 180,
              },

              {
                hidden: mode === 'e',
                title: 'C / 60',
                width: 95,
                render: (_, r) => (
                  <Tooltip
                    title={`${t.preliminary.productScore}: ${scoreText(
                      r.productScore,
                    )} · ${t.preliminary.enterpriseScore}: ${scoreText(
                      r.enterpriseScore,
                    )}`}
                  >
                    {rowScore(r, r.cScore)}
                  </Tooltip>
                ),
              },
              {
                hidden: mode === 'result' || subjectType !== 'TEAM',
                title: (
                  <Tooltip title={t.preliminary.denominatorHint}>
                    {t.preliminary.denominator}
                  </Tooltip>
                ),
                render: (_, r) =>
                  r.evidence?.eMemberIds?.length ??
                  r.evidence?.denominator ??
                  '—',
              },
              {
                hidden: mode === 'result',
                title: t.checkinPoints,
                dataIndex: 'checkinPoints',
              },
              {
                hidden: mode === 'result',
                title: (
                  <Tooltip title={t.preliminary.daysHint}>
                    {t.preliminary.joinedDays}
                  </Tooltip>
                ),
                render: (_, r) => r.evidence?.joinedDays ?? '—',
              },
              {
                hidden: mode === 'result',
                title: (
                  <Tooltip
                    title={
                      subjectType === 'TEAM'
                        ? t.preliminary.averageTeamHint
                        : t.preliminary.averagePersonHint
                    }
                  >
                    {t.preliminary.dailyAverage}
                  </Tooltip>
                ),
                render: (_, r) =>
                  r.evidence?.dailyAverage == null
                    ? '—'
                    : Number(r.evidence.dailyAverage).toLocaleString('zh-CN', {
                        maximumFractionDigits: 4,
                      }),
              },
              {
                hidden: mode === 'result',
                title: t.preliminary.eRank,
                render: (_, r) =>
                  r.evidence?.eRank
                    ? r.evidence.eRank
                    : r.eScore === 0
                    ? r.evidence?.unverifiedCheckinMemberIds?.length
                      ? t.preliminary.noCountedCoins
                      : t.preliminary.zeroRank
                    : t.preliminary.noRanking,
              },
              {
                title: mode === 'result' ? 'E / 40' : t.preliminary.eScoreLabel,
                width: mode === 'result' ? 95 : undefined,
                render: (_, r) =>
                  r.eScore ??
                  (r.participationStatus === 'EXCLUDED' ? '—' : t.pending),
              },
              {
                hidden: mode === 'e' || selected.scoreSum,
                title: t.bonus,
                render: (_, r) =>
                  r.bonusRate == null
                    ? '—'
                    : `${(r.bonusRate * 100).toFixed(0)}%`,
              },
              {
                hidden: mode === 'e',
                title: t.totalScore,
                width: 100,
                render: (_, r) => (
                  <strong className={styles.score}>
                    {rowScore(r, r.totalScore)}
                  </strong>
                ),
              },
              {
                hidden: mode === 'e' || selected.scoreSum,
                title: t.qualified,
                width: 120,
                render: (_, r) => (
                  <Tag
                    color={r.qualified && !selected.stale ? 'green' : undefined}
                  >
                    {qualificationText(r)}
                  </Tag>
                ),
              },
              {
                hidden: mode === 'result',
                title: t.status,
                render: (_, r) =>
                  mode === 'e' && r.eScore != null
                    ? t.preliminary.calculated
                    : r.participationStatus === 'PENDING'
                    ? t.pending
                    : statusLabel(r.participationStatus),
              },
              {
                hidden: mode === 'result',
                title: t.preliminary.resultReason,
                width: 250,
                fixed: 'right',
                render: (_, r) => rowReason(r),
              },
              {
                hidden: mode === 'e',
                title: t.action,
                width: 120,
                fixed: 'right',
                render: (_, r) => (
                  <Button type='link' onClick={() => setDetail(r)}>
                    {t.preliminary.scoreDetails}
                  </Button>
                ),
              },
            ]}
          />
        </Card>
      )}
      {batches && batches.total > 0 && (
        <Collapse
          items={[
            {
              key: 'history',
              label: t.preliminary.history,
              children: (
                <Table<ResultBatchSummary>
                  rowKey='id'
                  dataSource={batches.rows}
                  pagination={{
                    current: batches.pageNum,
                    pageSize: batches.pageSize,
                    total: batches.total,
                    showSizeChanger: false,
                    disabled: busy,
                    onChange: page =>
                      run(async () => {
                        setBatches(
                          await getCompetitionResultBatches(
                            config.id,
                            mode,
                            page,
                          ),
                        );
                      }),
                  }}
                  columns={[
                    {
                      title: t.preliminary.calculationNumber,
                      dataIndex: 'batchVersion',
                    },
                    {
                      title: t.status,
                      render: (_, r) =>
                        batchStatus(selected?.id === r.id ? selected : r),
                    },
                    {
                      title: t.action,
                      render: (_, r) => (
                        <Button onClick={() => run(() => select(r.id))}>
                          {t.viewResult}
                        </Button>
                      ),
                    },
                  ]}
                />
              ),
            },
          ]}
        />
      )}
      <Modal
        open={!!operation}
        title={operation === 'publish' ? t.publishResult : t.verifyResult}
        confirmLoading={busy}
        okButtonProps={{
          disabled:
            !reason.trim() || !!(operation && operationDisabled(operation)),
        }}
        onCancel={() => setOperation(undefined)}
        onOk={() =>
          run(async () => {
            if (operation) {
              await operate(operation);
              setOperation(undefined);
            }
          })
        }
      >
        {error && <Alert type='error' showIcon message={error} />}
        <p>
          {operation === 'publish' ? t.publishHint : t.preliminary.verifyHint}
        </p>
        <Input.TextArea
          value={reason}
          onChange={e => setReason(e.target.value)}
          placeholder={t.preliminary.confirmReason}
          aria-label={t.preliminary.confirmReason}
          maxLength={1000}
          rows={3}
        />
      </Modal>
      <Modal
        open={!!detail}
        title={`${t.preliminary.scoreDetails} · ${detail?.displayName || ''}`}
        onCancel={() => setDetail(undefined)}
        footer={null}
        width={760}
      >
        {detail && (
          <div className={styles.detail}>
            <p className={styles.hint}>
              {selected?.scoreSum
                ? t.preliminary.previewHint
                : t.preliminary.zeroScoreHint}
            </p>
            <Descriptions
              column={2}
              bordered
              size='small'
              items={[
                {
                  key: 'product',
                  label: t.preliminary.productScore,
                  children: scoreText(detail.productScore),
                },
                {
                  key: 'enterprise',
                  label: t.preliminary.enterpriseScore,
                  children: scoreText(detail.enterpriseScore),
                },
                {
                  key: 'c',
                  label: 'C / 60',
                  children: scoreText(detail.cScore),
                },
                {
                  key: 'e',
                  label: 'E / 40',
                  children: scoreText(detail.eScore),
                },
                {
                  key: 'bonus',
                  label: t.bonus,
                  children:
                    detail.bonusRate == null
                      ? t.pending
                      : `${(detail.bonusRate * 100).toFixed(0)}%`,
                },
                {
                  key: 'total',
                  label: t.totalScore,
                  children: <strong>{scoreText(detail.totalScore)}</strong>,
                },
                {
                  key: 'people',
                  label: t.preliminary.denominator,
                  children:
                    (mode === 'e'
                      ? detail.evidence?.eMemberIds?.length
                      : undefined) ??
                    detail.evidence?.denominator ??
                    detail.registeredMemberCount ??
                    '—',
                },
                {
                  key: 'coins',
                  label: t.checkinPoints,
                  children: detail.checkinPoints ?? '—',
                },
                {
                  key: 'days',
                  label: t.preliminary.joinedDays,
                  children: detail.evidence?.joinedDays ?? '—',
                },
                {
                  key: 'average',
                  label: t.preliminary.dailyAverage,
                  children:
                    detail.evidence?.dailyAverage == null
                      ? '—'
                      : Number(detail.evidence.dailyAverage).toLocaleString(
                          undefined,
                          { maximumFractionDigits: 4 },
                        ),
                },
              ].filter(
                item =>
                  !selected?.scoreSum ||
                  !['bonus', 'coins', 'days', 'average'].includes(item.key),
              )}
            />
            <p className={styles.hint}>
              {selected?.scoreSum
                ? t.preliminary.scoreSnapshotHint
                : t.preliminary.totalFormula}
            </p>
            {rowReason(detail) !== '—' && (
              <Alert type='info' showIcon message={rowReason(detail)} />
            )}
            {!selected?.scoreSum && (
              <Button
                disabled={
                  !!selected?.publishedAt || !canCompetition('result:edit')
                }
                onClick={() => {
                  setDecision(detail);
                  setDisposition(
                    detail.participationStatus === 'EXCLUDED'
                      ? 'EXCLUDED'
                      : 'INCLUDED',
                  );
                  setReason('');
                  setDetail(undefined);
                }}
              >
                {t.qualificationDecision}
              </Button>
            )}
          </div>
        )}
      </Modal>
      <Modal
        open={!!decision}
        title={t.qualificationDecision}
        confirmLoading={busy}
        okButtonProps={{ disabled: !reason.trim() }}
        onCancel={() => setDecision(undefined)}
        onOk={() =>
          run(async () => {
            if (!decision || !selected) return;
            setSelected(
              await decideCompetitionResult(config.id, selected.id, {
                ...mutation(selected.version),
                reason,
                subjectType: decision.subjectType,
                subjectId: decision.subjectId,
                decision: disposition,
              }),
            );
            setDecision(undefined);
            await load(selected.id);
          })
        }
      >
        <Alert type='info' message={t.decisionHint} />
        <Input.TextArea
          value={reason}
          onChange={e => setReason(e.target.value)}
          placeholder={t.preliminary.confirmReason}
          aria-label={t.preliminary.confirmReason}
          maxLength={1000}
          rows={3}
        />
        <Select
          value={disposition}
          onChange={setDisposition}
          options={[
            { value: 'INCLUDED', label: t.includeSubject },
            { value: 'EXCLUDED', label: t.excludeSubject },
          ]}
        />
      </Modal>
    </section>
  );
}
