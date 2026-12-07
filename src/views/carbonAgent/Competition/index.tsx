import I18N from '@src/lang/I18N';
import {
  Alert,
  Button,
  Card,
  Col,
  Collapse,
  Empty,
  Skeleton,
  Tooltip,
  Form,
  Input,
  Modal,
  Row,
  Select,
  Space,
  Statistic,
  Tabs,
} from 'antd';
import { useEffect, useRef, useState } from 'react';

import CheckinOperations from './components/CheckinOperations';
import CompetitionConfig from './components/CompetitionConfig';
import CompetitionSettings from './components/CompetitionSettings';
import CompetitionStatus from './components/CompetitionStatus';
import EnrollmentManagement from './components/EnrollmentManagement';
import FinalReview from './components/FinalReview';
import NoticeSchedule from './components/NoticeSchedule';
import PaperLibrary from './components/PaperLibrary';
import PromotionSelection from './components/PromotionSelection';
import RuntimeRecords from './components/RuntimeRecords';
import ScoringOperations from './components/ScoringOperations';
import ScoreRules, {
  ScoreRuleStatus,
} from './components/ScoringOperations/components/ScoreRules';
import SubmissionList from './components/SubmissionList';
import SubmissionSnapshot from './components/SubmissionSnapshot';
import TaskSchedule from './components/TaskSchedule';
import style from './index.module.less';
import { call, mutation, canCompetition } from './service';
import type { Config, Overview, Summary } from './types';

const t = I18N.carbonCompetition;
const o = t.operations;
const preliminaryPermissions: Record<string, string> = {
  c: 'score:view',
  e: 'checkin:view',
  result: 'result:view',
  rules: 'config',
};
function CompetitionDashboard() {
  const [id, setId] = useState('');
  const [events, setEvents] = useState<Overview[]>([]);
  const [config, setConfig] = useState<Config>();
  const [metrics, setMetrics] = useState<Summary>();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [active, setActive] = useState('overview');
  const [memberTab, setMemberTab] = useState('teams');
  const [preliminaryTab, setPreliminaryTab] = useState('c');
  const currentPreliminaryTab = canCompetition(
    preliminaryPermissions[preliminaryTab],
  )
    ? preliminaryTab
    : Object.keys(preliminaryPermissions).find(key =>
        canCompetition(preliminaryPermissions[key]),
      );
  const [reviewTab, setReviewTab] = useState('enterpriseReview');
  const [qualificationStatus, setQualificationStatus] = useState<string>();
  const [materialTask, setMaterialTask] = useState<string>();
  const [navigationVersion, setNavigationVersion] = useState(0);
  const [createOpen, setCreateOpen] = useState(false);
  const [createForm] = Form.useForm<{ name: string; code: string }>();
  const generation = useRef(0);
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
  const load = async (target = id) => {
    const request = ++generation.current;
    const [c, summary] = await Promise.all([
      call<Config>(`/${target}/config`),
      call<Summary>(`/${target}/summary`),
    ]);
    if (request !== generation.current) return;
    setConfig(c);
    setMetrics(summary);
    setId(c.id);
    localStorage.setItem('competition-admin-id', c.id);
  };
  const loadEvents = async () => {
    const list = await call<Overview[]>('/events');
    setEvents(list);
    return list;
  };
  useEffect(() => {
    run(async () => {
      const list = await loadEvents();
      const remembered = localStorage.getItem('competition-admin-id');
      const event =
        list.find(e => e.id === remembered) || list[list.length - 1];
      if (event) await load(event.id);
    });
    return () => {
      generation.current += 1;
    };
  }, []);
  const navigate = (tab: string, key?: keyof Summary) => {
    if (tab === 'teams' || tab === 'individuals') {
      setMemberTab(tab);
      setActive('members');
    } else if (tab === 'enterpriseReview' || tab === 'individualReview') {
      setReviewTab(tab);
      setPreliminaryTab('c');
      setActive('review');
    } else if (tab === 'scoring' || tab === 'checkin') {
      setPreliminaryTab(tab === 'scoring' ? 'result' : 'e');
      setActive('review');
    } else {
      if (tab === 'qualification')
        setQualificationStatus(
          key === 'pendingReviewCount' ? 'PENDING_REVIEW' : undefined,
        );
      if (tab === 'materials')
        setMaterialTask(
          key === 'productSubmittedCount' ? 'C_PRODUCT' : 'C_ENTERPRISE',
        );
      setActive(tab);
    }
    setNavigationVersion(v => v + 1);
  };
  const refreshMetrics = async () =>
    setMetrics(await call<Summary>(`/${id}/summary`));
  const metric = (key: keyof Summary, title: string, tab: string) => (
    <Col xs={24} sm={12} xl={6} key={key}>
      <Card className={style.metricCard}>
        <Statistic
          title={title}
          value={
            !(
              ['activeCheckinPeople', 'checkinPoints'].includes(key) &&
              (!!metrics?.unavailableMetrics.length ||
                metrics?.checkinPoints == null)
            ) && typeof metrics?.[key] === 'number'
              ? (metrics[key] as number)
              : '—'
          }
        />
        <Button
          type='link'
          disabled={
            !canCompetition(
              ['qualification', 'teams', 'individuals'].includes(tab)
                ? 'enrollment:view'
                : tab === 'materials'
                ? 'score:view'
                : tab === 'scoring'
                ? 'result:view'
                : 'checkin:view',
            )
          }
          onClick={() => navigate(tab, key)}
        >
          {o.viewDetails} →
        </Button>
      </Card>
    </Col>
  );
  return (
    <main className={style.page}>
      <header className={style.header}>
        <div className={style.title}>
          <h2>{t.title}</h2>
          {config && <CompetitionStatus value={config.status} />}
        </div>
        <Space wrap className={style.eventActions}>
          <Select
            className={style.eventSelect}
            value={id || undefined}
            showSearch
            optionFilterProp='label'
            placeholder={o.selectEvent}
            loading={busy}
            options={events.map(e => ({
              value: e.id,
              label: `${e.name} · ${e.code}`,
            }))}
            onChange={value => {
              setId(value);
              setConfig(undefined);
              setMetrics(undefined);
              setActive('overview');
              run(() => load(value));
            }}
          />
          <Button
            loading={busy}
            onClick={() =>
              run(async () => {
                const list = await loadEvents();
                const target = id || list[list.length - 1]?.id;
                if (target) await load(target);
              })
            }
          >
            {t.retry}
          </Button>
          {canCompetition('config') && (
            <Button onClick={() => setCreateOpen(true)}>{t.create}</Button>
          )}
        </Space>
      </header>
      {busy && !config && <Skeleton active paragraph={{ rows: 5 }} />}
      {error && <Alert type='error' showIcon message={error} />}
      {!config && !busy && !error && <Empty description={o.selectEvent} />}
      {config && (
        <Tabs
          className={style.workspace}
          tabPosition='left'
          key={config.id}
          activeKey={active}
          onChange={value => {
            setActive(value);
            if (value === 'overview') run(refreshMetrics);
          }}
          destroyOnHidden
          items={[
            {
              key: 'overview',
              label: o.overview,
              children: (
                <div className={style.dashboard}>
                  <section className={style.metricSection}>
                    <div className={style.sectionTitle}>
                      <h3>{t.ui.registrationOverview}</h3>
                      <Tooltip title={o.registrationHint}>
                        <button type='button' className={style.help}>
                          {t.ui.metricDefinitions}
                        </button>
                      </Tooltip>
                    </div>
                    <Row gutter={[16, 16]}>
                      {metric(
                        'enterpriseApplicationCount',
                        o.enterpriseApplications,
                        'qualification',
                      )}
                      {metric(
                        'pendingReviewCount',
                        o.pendingApplications,
                        'qualification',
                      )}
                      {metric(
                        'enterpriseParticipantCount',
                        o.enterprisePeople,
                        'teams',
                      )}
                      {metric(
                        'individualParticipantCount',
                        o.individualPeople,
                        'individuals',
                      )}
                    </Row>
                  </section>
                  <section className={style.metricSection}>
                    <div className={style.sectionTitle}>
                      <h3>{o.cMetrics}</h3>
                    </div>
                    <Row gutter={[16, 16]}>
                      {metric(
                        'productSubmittedCount',
                        t.productSubmitted,
                        'materials',
                      )}
                      {metric(
                        'enterpriseSubmittedCount',
                        t.enterpriseSubmitted,
                        'materials',
                      )}
                      {metric('pendingScoreCount', t.pendingScores, 'scoring')}
                    </Row>
                  </section>
                  <section className={style.metricSection}>
                    <div className={style.sectionTitle}>
                      <h3>{o.eMetrics}</h3>
                      <Tooltip title={t.checkinScopeHint}>
                        <button type='button' className={style.help}>
                          {t.ui.metricDefinitions}
                        </button>
                      </Tooltip>
                    </div>
                    <Row gutter={[16, 16]}>
                      {metric('activeCheckinPeople', t.activePeople, 'checkin')}
                      {metric('checkinPoints', t.checkinPoints, 'checkin')}
                    </Row>
                    {(!!metrics?.unavailableMetrics.length ||
                      metrics?.checkinPoints == null) && (
                      <Alert
                        type='warning'
                        message={o.unavailable}
                        description={metrics?.unavailableMetrics.join('、')}
                      />
                    )}
                  </section>
                </div>
              ),
            },
            {
              key: 'qualification',
              label: o.qualification,
              children: (
                <EnrollmentManagement
                  key={`${config.id}-${navigationVersion}`}
                  config={config}
                  mode='qualification'
                  initialStatus={qualificationStatus}
                  onChanged={refreshMetrics}
                />
              ),
            },
            {
              key: 'members',
              label: o.memberManagement,
              children: (
                <Tabs
                  activeKey={memberTab}
                  onChange={setMemberTab}
                  destroyOnHidden
                  items={(['teams', 'individuals'] as const).map(mode => ({
                    key: mode,
                    label: o[mode],
                    children: (
                      <EnrollmentManagement config={config} mode={mode} />
                    ),
                  }))}
                />
              ),
            },
            {
              key: 'papers',
              label: t.papers,
              children: <PaperLibrary id={config.id} />,
            },
            {
              key: 'review',
              label: t.preliminary.preliminaryManagement,
              children: (
                <div className={style.reviewWorkspace}>
                  {currentPreliminaryTab !== 'rules' &&
                    currentPreliminaryTab !== 'result' && (
                      <ScoreRuleStatus
                        config={config}
                        onConfigure={
                          canCompetition('config')
                            ? () => setPreliminaryTab('rules')
                            : undefined
                        }
                      />
                    )}
                  <Tabs
                    activeKey={currentPreliminaryTab}
                    onChange={setPreliminaryTab}
                    destroyOnHidden
                    items={[
                      {
                        key: 'c',
                        label: t.preliminary.cReview,
                        children: (
                          <Tabs
                            activeKey={reviewTab}
                            onChange={setReviewTab}
                            destroyOnHidden
                            items={(
                              ['enterpriseReview', 'individualReview'] as const
                            ).map(mode => ({
                              key: mode,
                              label: o[mode],
                              children: (
                                <EnrollmentManagement
                                  config={config}
                                  mode={mode}
                                />
                              ),
                            }))}
                          />
                        ),
                      },
                      {
                        key: 'e',
                        label: t.preliminary.eReview,
                        children: (
                          <>
                            <CheckinOperations
                              config={config}
                              onSaved={() => load()}
                            />
                            {canCompetition('result:view') && (
                              <ScoringOperations config={config} mode='e' />
                            )}
                          </>
                        ),
                      },
                      {
                        key: 'result',
                        label: t.preliminary.finalReview,
                        children: (
                          <div className={style.reviewWorkspace}>
                            <PromotionSelection
                              key={config.id}
                              id={config.id}
                            />
                            <Collapse
                              items={[
                                {
                                  key: 'scores',
                                  label: t.promotions.scoreDetails,
                                  children: (
                                    <ScoringOperations config={config} />
                                  ),
                                },
                              ]}
                            />
                          </div>
                        ),
                      },
                      {
                        key: 'rules',
                        label: t.ruleSetup.tab,
                        children: (
                          <ScoreRules config={config} onSaved={() => load()} />
                        ),
                      },
                    ].filter(item =>
                      canCompetition(preliminaryPermissions[item.key]),
                    )}
                  />
                </div>
              ),
            },
            {
              key: 'finalReview',
              label: o.finalReview,
              children: <FinalReview id={config.id} />,
            },
            {
              key: 'materials',
              label: o.submittedMaterials,
              children: (
                <SubmissionList
                  key={`${config.id}-${navigationVersion}`}
                  id={config.id}
                  taskCode={materialTask}
                />
              ),
            },
            {
              key: 'settings',
              label: o.settings,
              children: (
                <Tabs
                  items={[
                    {
                      key: 'runtime',
                      label: t.runtimeSettings,
                      children: (
                        <CompetitionSettings configVersion={config.version} />
                      ),
                    },
                    {
                      key: 'config',
                      label: t.config,
                      children: (
                        <CompetitionConfig
                          config={config}
                          busy={busy}
                          run={run}
                          onSaved={() => load()}
                        />
                      ),
                    },
                    {
                      key: 'schedule',
                      label: t.taskSchedule,
                      children: (
                        <TaskSchedule config={config} onSaved={() => load()} />
                      ),
                    },
                    {
                      key: 'notices',
                      label: t.noticeSchedule,
                      children: (
                        <NoticeSchedule
                          config={config}
                          onSaved={() => load()}
                        />
                      ),
                    },
                  ].filter(() => canCompetition('config'))}
                />
              ),
            },
            {
              key: 'operations',
              label: o.operations,
              children: <RuntimeRecords id={config.id} />,
            },
          ].filter(item => {
            const permission: Record<string, string> = {
              overview: 'view',
              qualification: 'enrollment:view',
              members: 'enrollment:view',
              papers: 'paper:view',
              review: 'score:view',
              finalReview: 'score:view',
              materials: 'score:view',
              scoring: 'result:view',
              checkin: 'checkin:view',
              settings: 'config',
              operations: 'enrollment:view',
            };
            if (item.key === 'review')
              return [
                'score:view',
                'checkin:view',
                'result:view',
                'config',
              ].some(canCompetition);
            if (item.key === 'operations')
              return [
                'enrollment:view',
                'invitation:view',
                'notice:view',
                'audit:view',
              ].some(canCompetition);
            return canCompetition(permission[item.key]);
          })}
        />
      )}
      <Modal
        open={createOpen}
        title={t.create}
        confirmLoading={busy}
        onCancel={() => setCreateOpen(false)}
        onOk={() =>
          run(async () => {
            const values = await createForm.validateFields();
            const created = await call<Overview>('', {
              ...mutation(),
              ...values,
            });
            setCreateOpen(false);
            await loadEvents();
            await load(created.id);
            setActive('settings');
          })
        }
      >
        <Form form={createForm} layout='vertical'>
          <Form.Item
            name='code'
            label={t.code}
            rules={[{ required: true, pattern: /^[A-Za-z0-9_-]{1,64}$/ }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name='name'
            label={t.title}
            rules={[{ required: true, max: 200 }]}
          >
            <Input />
          </Form.Item>
        </Form>
      </Modal>
    </main>
  );
}

export default function CompetitionAdmin() {
  const query = new URLSearchParams(window.location.search);
  const id = query.get('competitionId');
  const submissionId = query.get('submissionId');
  if (query.get('view') === 'snapshot' && id && submissionId) {
    return (
      <SubmissionSnapshot
        id={id}
        submissionId={submissionId}
        draftVersion={query.get('draftVersion') ?? undefined}
      />
    );
  }
  return <CompetitionDashboard />;
}
