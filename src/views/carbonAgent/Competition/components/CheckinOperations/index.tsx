import I18N from '@src/lang/I18N';
import {
  Alert,
  Button,
  Card,
  Collapse,
  Form,
  Input,
  InputNumber,
  Modal,
  Select,
  Space,
  Table,
} from 'antd';
import dayjs from 'dayjs';
import { useEffect, useState } from 'react';

import CarbonAccountEntry from './components/CarbonAccountEntry';
import styles from './index.module.less';
import {
  beijingTime,
  canCompetition,
  confirmCompetitionRules,
  getCompetitionBindings,
  getCompetitionCheckinBatches,
  mutation,
  reviewCompetitionBinding,
  saveCompetitionConfig,
  syncCompetitionCheckin,
} from '../../service';
import type { BindingRow, CheckinBatch, Config, Page } from '../../types';
import CompetitionStatus from '../CompetitionStatus';

const t = I18N.carbonCompetition;
type Fields = {
  start: string;
  end: string;
  interval?: number;
  rulesUrl?: string;
};
export default function CheckinOperations({
  config,
  onSaved,
}: {
  config: Config;
  onSaved: () => Promise<void>;
}) {
  const [form] = Form.useForm<Fields>();
  const [rows, setRows] = useState<Page<BindingRow>>();
  const [batches, setBatches] = useState<Page<CheckinBatch>>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [keyword, setKeyword] = useState('');
  const [review, setReview] = useState<BindingRow>();
  const [conclusion, setConclusion] = useState('RECHECK');
  const [evidence, setEvidence] = useState('');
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
  const loadBatches = async (pageNum = 1) => {
    setBatches(await getCompetitionCheckinBatches(config.id, pageNum));
  };
  const loadBindings = async (pageNum = 1) => {
    setRows(
      await getCompetitionBindings(config.id, {
        pageNum,
        pageSize: 20,
        keyword,
      }),
    );
  };
  const load = async () => {
    await loadBatches();
    await loadBindings();
  };
  useEffect(() => {
    const rule = config.rules.checkin;
    form.setFieldsValue({
      start: rule.behaviorWindowStart
        ? dayjs(rule.behaviorWindowStart).format('YYYY-MM-DDTHH:mm')
        : '',
      end: rule.behaviorWindowEnd
        ? dayjs(rule.behaviorWindowEnd).format('YYYY-MM-DDTHH:mm')
        : '',
      interval: rule.syncIntervalMinutes,
      rulesUrl: rule.rulesUrl,
    });
    run(() => load());
  }, [config.id, config.version]);
  const checkinConfigured = !!(
    config.carbonCompanyId &&
    config.rules.confirmedGroups?.includes('CHECKIN') &&
    config.rules.checkin.behaviorWindowStart &&
    config.rules.checkin.behaviorWindowEnd
  );
  return (
    <section className={styles.panel}>
      {error && <Alert type='error' showIcon message={error} />}
      {canCompetition('config') && (
        <Collapse
          key={`${config.id}-${checkinConfigured}`}
          defaultActiveKey={checkinConfigured ? [] : ['settings']}
          items={[
            {
              key: 'settings',
              label: `${t.ui.checkinConfiguration} · ${
                checkinConfigured ? t.ruleSetup.confirmed : t.ruleSetup.pending
              }`,
              forceRender: true,
              children: (
                <div className={styles.panel}>
                  <CarbonAccountEntry config={config} onSaved={onSaved} />
                  <Card title={t.checkinRules}>
                    <p className={styles.hint}>{t.checkinScopeHint}</p>
                    <Form
                      form={form}
                      layout='vertical'
                      onFinish={values =>
                        run(async () => {
                          const next = await saveCompetitionConfig(config.id, {
                            ...mutation(config.version),
                            name: config.name,
                            status: config.status,
                            carbonCompanyId: config.carbonCompanyId,
                            publicContent: config.publicContent,
                            rules: {
                              ...config.rules,
                              checkin: {
                                teamContributionScope: 'ROSTER_ONLY',
                                behaviorWindowStart: dayjs(
                                  values.start,
                                ).toISOString(),
                                behaviorWindowEnd: dayjs(
                                  values.end,
                                ).toISOString(),
                                syncIntervalMinutes: values.interval,
                                rulesUrl: values.rulesUrl,
                              },
                            },
                          });
                          await confirmCompetitionRules(config.id, {
                            ...mutation(next.version),
                            ruleVersion: next.ruleVersion,
                            groups: ['CHECKIN'],
                            reason: t.checkinRules,
                          });
                          await onSaved();
                        })
                      }
                    >
                      <Form.Item
                        name='start'
                        label={t.behaviorStart}
                        rules={[{ required: true }]}
                      >
                        <Input type='datetime-local' />
                      </Form.Item>
                      <Form.Item
                        name='end'
                        label={t.behaviorEnd}
                        rules={[{ required: true }]}
                      >
                        <Input type='datetime-local' />
                      </Form.Item>
                      <Form.Item name='interval' label={t.syncInterval}>
                        <InputNumber min={1} max={1440} />
                      </Form.Item>
                      <Form.Item
                        name='rulesUrl'
                        label={t.rulesLink}
                        rules={[{ type: 'url' }]}
                      >
                        <Input />
                      </Form.Item>
                      <Button type='primary' htmlType='submit' loading={busy}>
                        {t.saveConfirmCheckin}
                      </Button>
                    </Form>
                  </Card>
                </div>
              ),
            },
          ]}
        />
      )}
      <Card title={t.syncBatches}>
        <Space wrap>
          <Button
            disabled={!canCompetition('checkin:sync') || busy}
            onClick={() =>
              run(async () => {
                await syncCompetitionCheckin(config.id, {
                  ...mutation(),
                  reason: t.manualSync,
                });
                await load();
              })
            }
          >
            {t.syncNow}
          </Button>
          <Button loading={busy} onClick={() => run(() => load())}>
            {t.retry}
          </Button>
        </Space>
        <Table<CheckinBatch>
          rowKey='id'
          dataSource={batches?.rows}
          pagination={{
            current: batches?.pageNum,
            pageSize: 20,
            total: batches?.total,
            showSizeChanger: false,
            disabled: busy,
            onChange: page => run(() => loadBatches(page)),
          }}
          scroll={{ x: 850 }}
          columns={[
            { title: t.code, dataIndex: 'batchNo' },
            {
              title: t.status,
              render: (_, row) => <CompetitionStatus value={row.status} />,
            },
            {
              title: t.updatedAt,
              dataIndex: 'sourceAsOf',
              render: beijingTime,
            },
            {
              title: t.members,
              render: (_, row) =>
                `${row.coveredParticipants}/${row.expectedParticipants}`,
            },
            { title: t.checkinPoints, dataIndex: 'totalPoints' },
            { title: t.reason, dataIndex: 'lastError' },
          ]}
        />
      </Card>
      <Card title={t.binding}>
        <Input.Search
          value={keyword}
          onChange={e => setKeyword(e.target.value)}
          onSearch={() => run(() => loadBindings())}
          placeholder={t.search}
        />
        <Table<BindingRow>
          rowKey='participantId'
          scroll={{ x: 800 }}
          dataSource={rows?.rows}
          pagination={{
            current: rows?.pageNum,
            pageSize: 20,
            total: rows?.total,
            showSizeChanger: false,
            onChange: page => run(() => loadBindings(page)),
          }}
          columns={[
            { title: t.name, dataIndex: 'name' },
            { title: t.company, dataIndex: 'teamName' },
            {
              title: t.status,
              render: (_, row) => <CompetitionStatus value={row.status} />,
            },
            { title: t.reason, dataIndex: 'lastError' },
            {
              title: t.action,
              render: (_, row) => (
                <Button
                  disabled={
                    !canCompetition('checkin:review') ||
                    ['UNBOUND', 'UNREGISTERED'].includes(row.status)
                  }
                  onClick={() => {
                    setReview(row);
                    setEvidence('');
                    setConclusion('RECHECK');
                  }}
                >
                  {t.review}
                </Button>
              ),
            },
          ]}
        />
      </Card>
      <Modal
        open={!!review}
        title={t.bindingReview}
        onCancel={() => setReview(undefined)}
        confirmLoading={busy}
        okButtonProps={{ disabled: !evidence.trim() }}
        onOk={() =>
          run(async () => {
            if (!review) return;
            await reviewCompetitionBinding(config.id, review.participantId, {
              ...mutation(review.bindingVersion),
              conclusion,
              evidence,
            });
            setReview(undefined);
            await load();
          })
        }
      >
        <Alert type='info' message={t.bindingReviewHint} />
        <Select
          value={conclusion}
          onChange={setConclusion}
          options={[
            { value: 'RECHECK', label: t.recheckIdentity },
            { value: 'VERIFIED_NO_PARTICIPATION', label: t.noParticipation },
          ]}
        />
        <Input.TextArea
          value={evidence}
          onChange={e => setEvidence(e.target.value)}
          maxLength={2000}
          placeholder={t.reviewEvidence}
        />
      </Modal>
    </section>
  );
}
