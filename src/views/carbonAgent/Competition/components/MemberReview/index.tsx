import I18N from '@src/lang/I18N';
import {
  Alert,
  Button,
  Checkbox,
  Form,
  Input,
  InputNumber,
  Modal,
  Table,
  Tag,
} from 'antd';
import BigNumber from 'bignumber.js';
import { useEffect, useState } from 'react';

import CalculateScores from './CalculateScores';
import styles from './index.module.less';
import {
  canCompetition,
  getCompetitionScores,
  getCompetitionReviewDraft,
  competitionSnapshotPath,
  saveCompetitionDraftFeedback,
  getCompetitionPaperDownload,
  mutation,
  saveCompetitionScore,
  statusLabel,
} from '../../service';
import type {
  Config,
  MaterialStatus,
  Participant,
  ResultRow,
  Score,
  ManualRubric,
  ReviewDraft,
} from '../../types';

const t = I18N.carbonCompetition;
const o = t.operations;
type Editing = {
  person: Participant;
  material: MaterialStatus;
  score?: Score;
  draft?: ReviewDraft;
};
export default function MemberReview({
  config,
  members,
  title,
  teamResult,
  summaries,
  onClose,
  onChanged,
}: {
  config: Config;
  members?: Participant[];
  title: string;
  teamResult?: ResultRow;
  summaries: ResultRow[];
  onClose: () => void;
  onChanged: () => Promise<void>;
}) {
  const [scores, setScores] = useState<Score[]>([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [edit, setEdit] = useState<Editing>();
  const [form] = Form.useForm<{
    score?: number;
    rubric?: ManualRubric;
    reason: string;
    confirmed: boolean;
  }>();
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
  const load = async () => setScores(await getCompetitionScores(config.id));
  useEffect(() => {
    if (members) run(load);
  }, [config.id, members]);
  const find = (p: Participant, task: string) =>
    scores.find(
      s =>
        s.subjectType === 'PARTICIPANT' &&
        s.subjectId === p.id &&
        s.metricCode === task,
    );
  const openEditor = (
    person: Participant,
    material: MaterialStatus,
    score?: Score,
  ) => {
    form.resetFields();
    let rubric: ManualRubric | undefined;
    try {
      rubric = score?.calculationSnapshotJson
        ? (
            JSON.parse(score.calculationSnapshotJson) as {
              rubric?: ManualRubric;
            }
          ).rubric
        : undefined;
    } catch {
      /* Historical rows may lack rubric details. */
    }
    form.setFieldsValue({ score: score?.score, rubric, confirmed: false });
    setEdit({ person, material, score });
  };
  const openDraft = async (
    person: Participant,
    material: MaterialStatus,
    id: string,
  ) => {
    const draft = await getCompetitionReviewDraft(config.id, id);
    if (
      draft.status !== 'DRAFT' ||
      draft.dataSource !== 'OWN' ||
      !draft.summary
    ) {
      throw new Error(o.draftChanged);
    }
    form.resetFields();
    form.setFieldsValue({
      rubric: draft.draftFeedback?.rubric,
      reason: draft.draftFeedback?.comment,
    });
    setEdit({ person, material, draft });
  };
  const summary = edit?.draft?.summary;
  const snapshotSubmissionId = edit?.draft?.id ?? edit?.material.submissionId;
  const override = edit?.material.dataSource !== 'OWN';
  const materialColumn = (task: string) => ({
    title: task === 'C_PRODUCT' ? t.productTask : t.enterpriseTask,
    width: 390,
    render: (_: unknown, person: Participant) => {
      const material = person.materials?.find(m => m.taskCode === task);
      const score = find(person, task);
      const live = summaries.find(
        r => r.subjectType === 'PARTICIPANT' && r.subjectId === person.id,
      );
      const validScore =
        task === 'C_PRODUCT' ? live?.productScore : live?.enterpriseScore;
      const displayedScore =
        validScore ??
        (score?.status !== 'CONFIRMED' ? score?.score : undefined);
      const stale = score?.status === 'CONFIRMED' && validScore == null;
      let issue =
        score?.status === 'WAITING_RULE' ? score.commentText || '' : '';
      let basis: {
        actualValue?: number | null;
        referenceValue?: number | null;
        structure?: {
          deviation: number;
          components?: {
            metric: keyof typeof t.paperScoring.componentNames;
            actual?: number | null;
            reference?: number | null;
            unit: string;
            deviation: number;
            weight: number;
            score: number;
          }[];
          rows: {
            code: string;
            amount: number;
            actualShare: number;
            standardShare: number;
            deviation: number;
          }[];
        };
        unit?: string;
        issue?: string;
      } = {};
      if (score?.calculationSnapshotJson) {
        try {
          basis = JSON.parse(score.calculationSnapshotJson);
          issue = basis.issue || issue;
        } catch {
          issue = o.scoreDetailUnavailable;
        }
      }
      const source =
        material?.dataSource === 'STANDARD'
          ? t.preliminary.standardSource
          : t.preliminary.ownSource;
      return (
        <div className={styles.task}>
          <div className={styles.taskHeading}>
            <div className={styles.tags}>
              {material?.dataSource && (
                <Tag
                  color={material.dataSource === 'OWN' ? 'orange' : undefined}
                >
                  {source}
                </Tag>
              )}
              {score && (
                <Tag
                  color={
                    validScore != null && score.status === 'CONFIRMED'
                      ? 'cyan'
                      : 'default'
                  }
                >
                  {stale ? t.staleResult : statusLabel(score.status)}
                </Tag>
              )}
            </div>
            <span className={styles.taskScore}>
              {displayedScore != null ? (
                <>
                  <strong>{displayedScore}</strong>
                  <span> / 30</span>
                </>
              ) : (
                <span>{material?.submissionId ? o.pendingScore : '—'}</span>
              )}
            </span>
          </div>
          {material?.dataSource === 'STANDARD' && (
            <div className={styles.paperTitle}>
              {material.paperTitle || t.preliminary.paperUnavailable}
            </div>
          )}
          {!material?.submissionId && (
            <span className={styles.muted}>
              {material?.status ? statusLabel(material.status) : o.noMaterial}
              {displayedScore === 0 && <span> · {o.notSubmittedZero}</span>}
            </span>
          )}
          {issue && <div className={styles.issue}>{statusLabel(issue)}</div>}
          <div className={styles.actions}>
            {material?.dataSource === 'STANDARD' && material.paperId && (
              <Button
                type='link'
                size='small'
                disabled={!canCompetition('paper:view')}
                onClick={() =>
                  run(async () => {
                    const file = await getCompetitionPaperDownload(
                      config.id,
                      material.paperId!,
                      task,
                    );
                    window.open(file.url, '_blank', 'noopener,noreferrer');
                  })
                }
              >
                {t.preliminary.viewPaper}
              </Button>
            )}
            {material?.submissionId && (
              <Button
                type='link'
                size='small'
                href={competitionSnapshotPath(config.id, material.submissionId)}
                target='_blank'
                rel='noopener noreferrer'
              >
                {o.viewSnapshot}
              </Button>
            )}
            {material?.draftReviewId &&
              material.draftVersion != null &&
              canCompetition('score:view') && (
                <Button
                  type='link'
                  size='small'
                  href={competitionSnapshotPath(
                    config.id,
                    material.draftReviewId,
                    material.draftVersion,
                  )}
                  target='_blank'
                  rel='noopener noreferrer'
                >
                  {o.draftSnapshot}
                </Button>
              )}
            {material?.draftReviewId &&
              canCompetition('score:view') &&
              canCompetition('score:edit') && (
                <Button
                  type='link'
                  size='small'
                  disabled={busy}
                  onClick={() =>
                    run(() =>
                      openDraft(person, material, material.draftReviewId!),
                    )
                  }
                >
                  {material.draftReviewed
                    ? o.reviseDraftFeedback
                    : o.reviewDraft}
                </Button>
              )}
            {material?.submissionId &&
              canCompetition('score:edit') &&
              (material.dataSource === 'OWN' ||
                canCompetition('score:override')) && (
                <Button
                  type='link'
                  size='small'
                  disabled={busy || (material.dataSource !== 'OWN' && !score)}
                  onClick={() => openEditor(person, material, score)}
                >
                  {t.editScore}
                </Button>
              )}
          </div>
          {basis.structure && (
            <details className={styles.basis}>
              <summary>{o.scoreBasis}</summary>
              {basis.structure.components && (
                <table>
                  <thead>
                    <tr>
                      {t.paperScoring.componentColumns.map(label => (
                        <th key={label}>{label}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {basis.structure.components.map(part => (
                      <tr key={part.metric}>
                        <td>{t.paperScoring.componentNames[part.metric]}</td>
                        <td>{part.actual ?? '—'}</td>
                        <td>{part.reference ?? '—'}</td>
                        <td>{part.unit}</td>
                        <td>{(part.deviation * 100).toFixed(2)}%</td>
                        <td>{part.weight}</td>
                        <td>{part.score.toFixed(4)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
              <table>
                <thead>
                  <tr>
                    {t.paperScoring.structureColumns.map(label => (
                      <th key={label}>{label}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[...basis.structure.rows]
                    .sort((a, b) => b.deviation - a.deviation)
                    .map(row => (
                      <tr key={row.code}>
                        <td>{row.code}</td>
                        <td>{row.amount}</td>
                        <td>{(100 * row.standardShare).toFixed(2)}%</td>
                        <td>{(100 * row.actualShare).toFixed(2)}%</td>
                        <td>{row.deviation.toFixed(4)}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </details>
          )}
          {material?.dataSource === 'STANDARD' &&
            basis.actualValue != null &&
            Number.isFinite(basis.actualValue) &&
            basis.referenceValue != null &&
            Number.isFinite(basis.referenceValue) && (
              <details className={styles.basis}>
                <summary>{o.scoreBasis}</summary>
                <dl>
                  <div>
                    <dt>{t.preliminary.actualValue}</dt>
                    <dd>
                      {basis.actualValue} {basis.unit}
                    </dd>
                  </div>
                  <div>
                    <dt>{t.preliminary.referenceValue}</dt>
                    <dd>
                      {basis.referenceValue} {basis.unit}
                    </dd>
                  </div>
                  <div>
                    <dt>{t.preliminary.relativeError}</dt>
                    <dd>
                      {basis.referenceValue
                        ? `${(
                            (Math.abs(
                              basis.actualValue - basis.referenceValue,
                            ) /
                              Math.abs(basis.referenceValue)) *
                            100
                          ).toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}%`
                        : '—'}
                    </dd>
                  </div>
                </dl>
              </details>
            )}
        </div>
      );
    },
  });
  const subtotal = (p: Participant) =>
    summaries.find(r => r.subjectType === 'PARTICIPANT' && r.subjectId === p.id)
      ?.cScore ?? t.pending;
  const teamBonus = teamResult?.bonusRate;
  const boostedC =
    teamResult?.cScore != null && teamBonus != null
      ? new BigNumber(teamResult.cScore)
          .times(new BigNumber(1).plus(teamBonus))
          .decimalPlaces(6)
          .toString()
      : t.pending;
  const changed = async () => {
    await load();
    await onChanged();
  };
  return (
    <>
      <Modal
        open={!!members}
        title={`${o.memberReviewTitle} · ${title}`}
        width={1240}
        style={{ top: 24 }}
        styles={{
          body: { maxHeight: 'calc(100dvh - 130px)', overflowY: 'auto' },
        }}
        footer={null}
        onCancel={onClose}
      >
        <div className={styles.panel}>
          {error && <Alert type='error' showIcon message={error} />}
          <div className={styles.toolbar}>
            <p>{t.preliminary.reviewScoreHint}</p>
            <CalculateScores
              id={config.id}
              onChanged={changed}
              onError={setError}
            />
          </div>
          {members?.some(p => p.track === 'ENTERPRISE') && (
            <section className={styles.summary} aria-label={o.teamC}>
              {[
                {
                  label: o.productMean,
                  value: teamResult?.productScore,
                  max: 30,
                },
                {
                  label: o.enterpriseMean,
                  value: teamResult?.enterpriseScore,
                  max: 30,
                },
                { label: o.baseCScore, value: teamResult?.cScore, max: 60 },
              ].map(item => (
                <div key={item.label} className={styles.summaryItem}>
                  <span>{item.label}</span>
                  <div>
                    <strong>{item.value ?? t.pending}</strong>
                    {item.value != null && <span> / {item.max}</span>}
                  </div>
                  {item.label === o.baseCScore && (
                    <dl className={styles.bonusSummary}>
                      <div>
                        <dt>{o.reviewTeamBonus}</dt>
                        <dd>
                          {teamBonus == null
                            ? t.pending
                            : `+${new BigNumber(teamBonus)
                                .times(100)
                                .toString()}%`}
                        </dd>
                      </div>
                      <div>
                        <dt>{o.boostedCScore}</dt>
                        <dd>{boostedC}</dd>
                      </div>
                    </dl>
                  )}
                </div>
              ))}
              <p className={styles.summaryHint}>{o.reviewBonusHint}</p>
            </section>
          )}
          {teamResult?.exclusionReason && (
            <Alert
              type='warning'
              showIcon
              message={statusLabel(teamResult.exclusionReason)}
            />
          )}
          <Table<Participant>
            rowKey='id'
            dataSource={members}
            loading={busy}
            pagination={false}
            className={styles.members}
            scroll={{ x: 1100 }}
            columns={[
              {
                title: o.memberInfo,
                width: 210,
                render: (_, person) => (
                  <div className={styles.member}>
                    <div className={styles.memberName}>
                      <strong>{person.realName || '—'}</strong>
                      <Tag>{statusLabel(person.role)}</Tag>
                    </div>
                    <span className={styles.muted}>
                      {person.mobile || person.mobileMasked || '—'}
                    </span>
                  </div>
                ),
              },
              materialColumn('C_PRODUCT'),
              materialColumn('C_ENTERPRISE'),
              {
                title: o.baseSubtotal,
                width: 110,
                align: 'right',
                render: (_, person) => (
                  <strong className={styles.subtotal}>
                    {subtotal(person)}
                  </strong>
                ),
              },
            ]}
          />
        </div>
      </Modal>
      <Modal
        open={!!edit}
        title={`${edit?.draft ? o.reviewDraft : t.editScore} · ${
          edit?.person.realName || ''
        }`}
        okText={edit?.draft ? o.sendFeedback : undefined}
        confirmLoading={busy}
        onCancel={() => setEdit(undefined)}
        onOk={() =>
          run(async () => {
            if (!edit) return;
            const values = await form.validateFields();
            if (edit.draft) {
              if (!values.rubric) return;
              await saveCompetitionDraftFeedback(config.id, edit.draft.id, {
                ...mutation(edit.draft.draftFeedback?.version ?? 0),
                draftVersion: edit.draft.version,
                rubric: values.rubric,
                reason: values.reason,
              });
              setEdit(undefined);
              await onChanged();
              return;
            }
            if (!edit.material.submissionId) return;
            await saveCompetitionScore(
              config.id,
              {
                ...mutation(edit.score?.version),
                ...values,
                submissionId: edit.material.submissionId,
              },
              override ? edit.score?.id : undefined,
            );
            setEdit(undefined);
            await changed();
          })
        }
      >
        {error && <Alert type='error' message={error} />}
        {edit && snapshotSubmissionId && (
          <Button
            type='link'
            target='_blank'
            rel='noopener noreferrer'
            href={competitionSnapshotPath(
              config.id,
              snapshotSubmissionId,
              edit.draft?.version,
            )}
          >
            {edit.draft ? o.draftSnapshot : o.viewSnapshot}
          </Button>
        )}
        {edit?.draft && summary && (
          <>
            <Alert type='info' showIcon message={o.referenceOnly} />
            <h4>{summary.title}</h4>
            <dl>
              {(
                [
                  [o.year, summary.year],
                  [o.inputCount, summary.inputCount],
                  [
                    o.totalEmission,
                    summary.totalEmission,
                    summary.emissionUnit,
                  ],
                  [o.intensity, summary.intensity, summary.intensityUnit],
                  [o.scopeOne, summary.scopeOne, summary.emissionUnit],
                  [o.scopeTwo, summary.scopeTwo, summary.emissionUnit],
                  [o.scopeThree, summary.scopeThree, summary.emissionUnit],
                ] as const
              ).map(
                ([label, value, unit]) =>
                  value != null && (
                    <div key={label}>
                      <dt>{label}</dt>
                      <dd>
                        {value} {unit}
                      </dd>
                    </div>
                  ),
              )}
            </dl>
            {summary.contributions &&
              Object.keys(summary.contributions).length > 0 && (
                <details>
                  <summary>{o.emissionDetails}</summary>
                  <dl>
                    {Object.entries(summary.contributions).map(
                      ([name, amount]) => (
                        <div key={name}>
                          <dt>{name}</dt>
                          <dd>
                            {amount} {summary.emissionUnit}
                          </dd>
                        </div>
                      ),
                    )}
                  </dl>
                </details>
              )}
          </>
        )}
        {override && <Alert type='warning' message={t.overrideScore} />}
        <Form form={form} layout='vertical'>
          {override ? (
            <Form.Item
              name='score'
              label={t.score}
              rules={[{ required: true }]}
            >
              <InputNumber min={0} max={30} precision={2} />
            </Form.Item>
          ) : (
            <>
              {(
                [
                  ['boundary', 3],
                  ['activity', 8],
                  ['calculation', 8],
                  ['quality', 8],
                  ['traceability', 3],
                ] as const
              ).map(([key, max]) => (
                <Form.Item
                  key={key}
                  name={['rubric', key]}
                  label={`${t.preliminary[key]} / ${max}`}
                  rules={[{ required: true, type: 'number', min: 0, max }]}
                >
                  <InputNumber min={0} max={max} precision={2} />
                </Form.Item>
              ))}
              <Form.Item shouldUpdate noStyle>
                {() => (
                  <p>
                    {t.preliminary.rubricTotal}:{' '}
                    {Object.values(
                      form.getFieldValue('rubric') || {},
                    ).reduce<number>(
                      (sum, n) => sum + (typeof n === 'number' ? n : 0),
                      0,
                    )}{' '}
                    / 30
                  </p>
                )}
              </Form.Item>
            </>
          )}
          <Form.Item
            name='reason'
            label={edit?.draft ? o.feedbackComment : o.scoreReason}
            rules={[{ required: true, whitespace: true, max: 1000 }]}
          >
            <Input.TextArea maxLength={1000} />
          </Form.Item>
          {!edit?.draft && (
            <Form.Item name='confirmed' valuePropName='checked'>
              <Checkbox>{t.confirmScore}</Checkbox>
            </Form.Item>
          )}
        </Form>
        {edit?.score?.scoreSource === 'MANUAL' &&
          edit.score.status === 'DRAFT' && (
            <Button
              disabled={busy}
              onClick={() =>
                run(async () => {
                  const values = await form.validateFields();
                  await saveCompetitionScore(config.id, {
                    ...mutation(edit.score!.version),
                    ...values,
                    submissionId: edit.material.submissionId!,
                    confirmed: true,
                  });
                  setEdit(undefined);
                  await changed();
                })
              }
            >
              {t.confirmScore}
            </Button>
          )}
      </Modal>
    </>
  );
}
