import { Line, LineConfig } from '@components/Charts';
import {
  ArrowLeftOutlined,
  BarChartOutlined,
  CopyOutlined,
  EyeOutlined,
  FundOutlined,
  LinkOutlined,
  LoginOutlined,
  PercentageOutlined,
  ReloadOutlined,
  ShareAltOutlined,
  TeamOutlined,
  UserAddOutlined,
  UserOutlined,
} from '@ant-design/icons';
import {
  Alert,
  Button,
  DatePicker,
  Empty,
  Input,
  Modal,
  Popconfirm,
  Result,
  Space,
  Spin,
  Tag,
  Tooltip,
} from 'antd';
import classNames from 'classnames';
import copy from 'copy-to-clipboard';
import dayjs, { Dayjs } from 'dayjs';
import {
  FC,
  ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useHistory, useParams } from 'react-router-dom';

import config from '@/config';
import { RouteMaps } from '@/router';
import { Toast } from '@/utils/verifty';

import styles from './index.module.less';
import {
  createAgentDashboardShare,
  disableAgentDashboardShare,
  getAgentChannelDashboard,
  getAgentDashboardShareStatus,
  getAgentGlobalDashboard,
  getAgentPublicDashboard,
} from '../service';
import {
  AgentDashboardData,
  AgentDashboardNumeric,
  AgentDashboardShare,
} from '../type';

export type AgentDashboardMode = 'channel' | 'global' | 'public';

interface AgentDashboardProps {
  mode?: AgentDashboardMode;
}

interface DashboardParams {
  channelId?: string;
  accessToken?: string;
}

interface MetricCardProps {
  icon: ReactNode;
  label: string;
  helper: string;
  value: string;
  tone: 'green' | 'blue' | 'amber' | 'violet';
}

interface FunnelStage {
  key: string;
  label: string;
  value: number;
}

type DateRangeValue = [Dayjs, Dayjs];

const { RangePicker } = DatePicker;
const DATE_FORMAT = 'YYYY-MM-DD';
const QUICK_RANGES = [7, 30, 90];

const toNumber = (value?: AgentDashboardNumeric) => {
  const result = Number(value ?? 0);
  return Number.isFinite(result) ? result : 0;
};

const formatCount = (value?: AgentDashboardNumeric) =>
  new Intl.NumberFormat('zh-CN').format(toNumber(value));

const formatAmount = (value?: AgentDashboardNumeric) =>
  new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency: 'CNY',
    minimumFractionDigits: 2,
  }).format(toNumber(value));

const formatRate = (value?: AgentDashboardNumeric) =>
  `${toNumber(value).toFixed(1)}%`;

const buildLocalShareUrl = (accessToken: string) => {
  const baseName = (config.BASENAME || '').replace(/\/$/, '');
  return `${window.location.origin}${baseName}/channel-dashboard/share/${accessToken}`;
};

const MetricCard: FC<MetricCardProps> = ({
  icon,
  label,
  helper,
  value,
  tone,
}) => (
  <section className={styles.metricCard} aria-label={`${label} ${value}`}>
    <div
      className={classNames(styles.metricIcon, styles[`metricIcon_${tone}`])}
    >
      {icon}
    </div>
    <div className={styles.metricCopy}>
      <div className={styles.metricLabel}>{label}</div>
      <div className={styles.metricHelper}>{helper}</div>
    </div>
    <strong className={styles.metricValue}>{value}</strong>
  </section>
);

const AgentChannelDashboard: FC<AgentDashboardProps> = ({
  mode = 'channel',
}) => {
  const history = useHistory();
  const params = useParams<DashboardParams>();
  const channelId = Number(params.channelId);
  const accessToken = params.accessToken || '';
  const isGlobal = mode === 'global';
  const isPublic = mode === 'public';
  const isChannel = mode === 'channel';
  const targetValid =
    isGlobal ||
    (isChannel && channelId > 0) ||
    (isPublic && accessToken.length > 0);

  const [dateRange, setDateRange] = useState<DateRangeValue>(() => [
    dayjs().subtract(29, 'day'),
    dayjs(),
  ]);
  const [dashboard, setDashboard] = useState<AgentDashboardData>();
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [shareOpen, setShareOpen] = useState(false);
  const [shareLoading, setShareLoading] = useState(false);
  const [shareStatus, setShareStatus] = useState<AgentDashboardShare>();
  const [generatedShareUrl, setGeneratedShareUrl] = useState('');

  const startDate = dateRange[0].format(DATE_FORMAT);
  const endDate = dateRange[1].format(DATE_FORMAT);

  const loadDashboard = useCallback(async () => {
    if (!targetValid) {
      setLoadError('看板地址无效');
      setLoading(false);
      return;
    }

    setLoading(true);
    setLoadError('');
    try {
      const query = { startDate, endDate };
      const response = isGlobal
        ? await getAgentGlobalDashboard(query)
        : isPublic
        ? await getAgentPublicDashboard(accessToken, query)
        : await getAgentChannelDashboard(channelId, query);
      setDashboard(response.data.data);
    } catch {
      setDashboard(undefined);
      setLoadError(
        isPublic
          ? '分享链接无效、已停用或数据暂时无法加载'
          : '数据看板加载失败，请稍后重试',
      );
    } finally {
      setLoading(false);
    }
  }, [
    accessToken,
    channelId,
    endDate,
    isGlobal,
    isPublic,
    startDate,
    targetValid,
  ]);

  const loadShareStatus = useCallback(async () => {
    if (!isChannel || channelId <= 0) return;
    try {
      const response = await getAgentDashboardShareStatus(channelId);
      const nextStatus = response.data.data;
      const nextUrl = nextStatus?.enabled
        ? nextStatus.shareUrl ||
          (nextStatus.accessToken
            ? buildLocalShareUrl(nextStatus.accessToken)
            : '')
        : '';
      setShareStatus(nextStatus);
      setGeneratedShareUrl(nextUrl);
    } catch {
      setShareStatus(undefined);
      setGeneratedShareUrl('');
    }
  }, [channelId, isChannel]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  useEffect(() => {
    loadShareStatus();
  }, [loadShareStatus]);

  const trendData = useMemo(
    () =>
      (dashboard?.trend || []).flatMap(item => [
        {
          date: item.date,
          metric: '页面访问 PV',
          value: toNumber(item.pageViews),
        },
        {
          date: item.date,
          metric: '访问浏览器 UV',
          value: toNumber(item.browserUv),
        },
        {
          date: item.date,
          metric: '登录用户 UV',
          value: toNumber(item.loginUserUv),
        },
      ]),
    [dashboard?.trend],
  );

  const trendConfig: LineConfig = {
    data: trendData,
    xField: 'date',
    yField: 'value',
    seriesField: 'metric',
    color: ['#08a991', '#6688f4', '#f1a340'],
    smooth: true,
    height: 330,
    point: {
      size: 3,
      shape: 'circle',
    },
    legend: {
      position: 'top-right',
    },
    xAxis: {
      tickCount: 7,
      label: {
        formatter: value => value.slice(5),
      },
    },
    yAxis: {
      min: 0,
      label: {
        formatter: value =>
          new Intl.NumberFormat('zh-CN').format(Number(value)),
      },
    },
    tooltip: {
      shared: true,
      showMarkers: true,
    },
  };

  const funnelStages: FunnelStage[] = useMemo(
    () => [
      {
        key: 'anonymous',
        label: '匿名浏览器 UV',
        value: toNumber(dashboard?.funnel?.anonymousBrowserUv),
      },
      {
        key: 'gate',
        label: '使用意图点击',
        value: toNumber(dashboard?.funnel?.loginGateClickUv),
      },
      {
        key: 'modal',
        label: '登录层打开',
        value: toNumber(dashboard?.funnel?.authModalViewUv),
      },
      {
        key: 'submit',
        label: '身份信息提交',
        value: toNumber(dashboard?.funnel?.authSubmitUv),
      },
      {
        key: 'success',
        label: '身份验证成功',
        value: toNumber(dashboard?.funnel?.authSuccessUv),
      },
    ],
    [dashboard?.funnel],
  );

  const funnelMaximum = Math.max(...funnelStages.map(item => item.value), 1);
  const funnelStageWidths = funnelStages.reduce<number[]>(
    (widths, stage, index) => {
      const scaledWidth = 28 + (stage.value / funnelMaximum) * 72;
      const previousWidth = index === 0 ? 100 : widths[index - 1];
      widths.push(Math.min(previousWidth, scaledWidth));
      return widths;
    },
    [],
  );

  const activeQuickRange = QUICK_RANGES.find(
    days =>
      dateRange[1].isSame(dayjs(), 'day') &&
      dateRange[0].isSame(dayjs().subtract(days - 1, 'day'), 'day'),
  );

  const applyQuickRange = (days: number) => {
    setDateRange([dayjs().subtract(days - 1, 'day'), dayjs()]);
  };

  const copyText = (text: string, successText: string) => {
    if (!text) {
      Toast('warn', '暂无可复制的链接');
      return;
    }
    copy(text);
    Toast('success', successText);
  };

  const handleCreateShare = async () => {
    if (channelId <= 0) return;
    setShareLoading(true);
    try {
      const response = await createAgentDashboardShare(channelId);
      const nextStatus = response.data.data;
      const nextUrl =
        nextStatus?.shareUrl ||
        (nextStatus?.accessToken
          ? buildLocalShareUrl(nextStatus.accessToken)
          : '');
      setShareStatus(nextStatus);
      setGeneratedShareUrl(nextUrl);
      Toast('success', '免登录看板链接已生成');
    } catch {
      Toast('error', '分享链接生成失败');
    } finally {
      setShareLoading(false);
    }
  };

  const handleDisableShare = async () => {
    if (channelId <= 0) return;
    setShareLoading(true);
    try {
      const response = await disableAgentDashboardShare(channelId);
      setShareStatus(response.data.data);
      setGeneratedShareUrl('');
      Toast('success', '免登录看板链接已停用');
    } catch {
      Toast('error', '停用分享链接失败');
    } finally {
      setShareLoading(false);
    }
  };

  const overview = dashboard?.overview;
  const lifecycleMetrics = [
    {
      key: 'activation',
      label: '新用户激活率',
      helper: '注册后 24 小时内首次有效提问',
      value: toNumber(overview?.activationRate),
    },
    {
      key: 'd1',
      label: 'D1 激活留存',
      helper: '首次激活后 24～48 小时再次有效提问',
      value: toNumber(overview?.d1RetentionRate),
    },
    {
      key: 'd7',
      label: 'D7 激活留存',
      helper: '首次激活后第 2～7 日再次有效提问',
      value: toNumber(overview?.d7RetentionRate),
    },
  ];
  const dashboardTitle = isGlobal
    ? '全渠道数据看板'
    : dashboard?.channelName || '渠道数据看板';

  return (
    <main
      className={classNames(styles.page, {
        [styles.publicPage]: isPublic,
      })}
    >
      {isPublic && (
        <header className={styles.publicHeader}>
          <div className={styles.brandMark}>碳云 AI Agent</div>
          <Tag className={styles.readOnlyTag}>渠道数据 · 只读分享</Tag>
        </header>
      )}

      <div className={styles.content}>
        {!isPublic && (
          <Button
            type='link'
            icon={<ArrowLeftOutlined />}
            className={styles.backButton}
            onClick={() => history.push(RouteMaps.carbonAgentChannel)}
          >
            返回渠道列表
          </Button>
        )}

        <section className={styles.hero}>
          <div>
            <div className={styles.titleRow}>
              <h1>{dashboardTitle}</h1>
              {isGlobal ? (
                <Tag className={styles.scopeTag}>全部渠道</Tag>
              ) : (
                dashboard?.channelCode && (
                  <Tag className={styles.scopeTag}>{dashboard.channelCode}</Tag>
                )
              )}
            </div>
            <p>
              {isGlobal
                ? '汇总查看所有第三方渠道的访问、登录与注册数据。'
                : '查看该渠道的访问、登录、注册与充值数据。'}
            </p>
          </div>

          <div className={styles.rangeControls} aria-label='看板日期范围'>
            <Space size={8} wrap>
              {QUICK_RANGES.map(days => (
                <Button
                  key={days}
                  type={activeQuickRange === days ? 'primary' : 'default'}
                  className={styles.rangeButton}
                  onClick={() => applyQuickRange(days)}
                >
                  近 {days} 天
                </Button>
              ))}
            </Space>
            <RangePicker
              allowClear={false}
              value={dateRange}
              format={DATE_FORMAT}
              disabledDate={current => current.isAfter(dayjs(), 'day')}
              onChange={values => {
                if (values?.[0] && values?.[1]) {
                  setDateRange([values[0], values[1]]);
                }
              }}
            />
          </div>
        </section>

        {loading ? (
          <div className={styles.loadingPanel}>
            <Spin size='large' />
            <span>正在加载渠道数据…</span>
          </div>
        ) : loadError ? (
          <Result
            status={isPublic ? '403' : 'warning'}
            title={loadError}
            subTitle={
              isPublic
                ? '请联系渠道负责人获取新的分享链接。'
                : '请检查网络连接或缩小日期范围后重试。'
            }
            extra={
              !isPublic && (
                <Button
                  type='primary'
                  icon={<ReloadOutlined />}
                  onClick={loadDashboard}
                >
                  重新加载
                </Button>
              )
            }
          />
        ) : (
          <>
            <section className={styles.summaryStrip}>
              {!isGlobal && (
                <div className={styles.linkSummary}>
                  <div className={styles.summaryIcon}>
                    <LinkOutlined />
                  </div>
                  <div className={styles.linkCopy}>
                    <span>渠道推广链接</span>
                    <Tooltip title={dashboard?.registerUrl || '暂无推广链接'}>
                      <strong>{dashboard?.registerUrl || '-'}</strong>
                    </Tooltip>
                  </div>
                  <Button
                    icon={<CopyOutlined />}
                    disabled={!dashboard?.registerUrl}
                    onClick={() =>
                      copyText(
                        dashboard?.registerUrl || '',
                        '渠道推广链接已复制',
                      )
                    }
                  >
                    复制链接
                  </Button>
                </div>
              )}

              <div
                className={classNames(
                  styles.businessSummary,
                  !isGlobal && styles.channelBusinessSummary,
                )}
              >
                <div>
                  <span>{isGlobal ? '总注册用户数' : '关联用户数'}</span>
                  <strong>{formatCount(overview?.totalUsers)} 人</strong>
                </div>
                {!isGlobal && (
                  <div>
                    <Tooltip title='该渠道直接关联用户通过个人分享邀请带来的全部层级 Agent 用户，按用户去重'>
                      <span>裂变邀请用户数</span>
                    </Tooltip>
                    <strong>
                      {formatCount(overview?.fissionInviteUsers)} 人
                    </strong>
                  </div>
                )}
                <div>
                  <span>充值笔数</span>
                  <strong>
                    {formatCount(overview?.rechargeOrderCount)} 笔
                  </strong>
                </div>
                <div>
                  <span>累计充值金额</span>
                  <strong>{formatAmount(overview?.rechargeAmount)}</strong>
                </div>
              </div>

              {isChannel && (
                <Button
                  type='primary'
                  ghost
                  icon={<ShareAltOutlined />}
                  className={styles.shareButton}
                  onClick={() => setShareOpen(true)}
                >
                  免登录分享
                </Button>
              )}
            </section>

            <section className={styles.metricGrid} aria-label='核心数据指标'>
              <MetricCard
                icon={<BarChartOutlined />}
                label='页面访问 PV'
                helper='ca_page_view 事件次数'
                value={formatCount(overview?.pageViews)}
                tone='green'
              />
              <MetricCard
                icon={<TeamOutlined />}
                label='访问浏览器 UV'
                helper='按 browser_id 去重'
                value={formatCount(overview?.browserUv)}
                tone='blue'
              />
              <MetricCard
                icon={<LoginOutlined />}
                label='登录用户 UV'
                helper='按 user_id 去重'
                value={formatCount(overview?.loginUserUv)}
                tone='green'
              />
              <MetricCard
                icon={<EyeOutlined />}
                label='匿名浏览器 UV'
                helper='未携带 user_id 的访问'
                value={formatCount(overview?.anonymousBrowserUv)}
                tone='blue'
              />
              <MetricCard
                icon={<UserAddOutlined />}
                label='新用户注册'
                helper='首次加入 Agent 组织'
                value={`${formatCount(overview?.newAgentUsers)} 人`}
                tone='amber'
              />
              <MetricCard
                icon={<PercentageOutlined />}
                label={isGlobal ? '全渠道注册率' : '渠道注册率'}
                helper={
                  isGlobal
                    ? '去重新注册用户 / 全渠道匿名浏览器 UV'
                    : '新注册用户 / 匿名浏览器 UV'
                }
                value={formatRate(overview?.registrationRate)}
                tone='violet'
              />
            </section>

            <section className={styles.chartCard}>
              <div className={styles.sectionHeader}>
                <div>
                  <h2>渠道流量趋势</h2>
                  <p>分别展示页面访问、浏览器访客与登录用户变化</p>
                </div>
                <span className={styles.updatedAt}>
                  数据更新时间：{dashboard?.dataUpdatedAt || '-'}
                </span>
              </div>
              <div className={styles.chartBody}>
                {trendData.length > 0 ? (
                  <Line {...trendConfig} />
                ) : (
                  <Empty description='所选日期范围暂无趋势数据' />
                )}
              </div>
              <div className={styles.definitionBar}>
                <strong>指标说明</strong>
                <span>页面访问 PV：页面访问事件总次数。</span>
                <span>访问浏览器 UV：按 browser_id 去重后的浏览器数。</span>
                <span>登录用户 UV：携带 user_id 的访问按 user_id 去重。</span>
              </div>
            </section>

            <section className={styles.funnelCard}>
              <div className={styles.sectionHeader}>
                <div>
                  <h2>注册漏斗</h2>
                  <p>从渠道访问到身份验证成功的关键转化路径</p>
                </div>
              </div>
              <div className={styles.funnelBody} role='list'>
                {funnelStages.map((stage, index) => {
                  const stageWidth = funnelStageWidths[index];
                  const nextWidth =
                    funnelStageWidths[index + 1] || stageWidth * 0.82;
                  const bottomInset =
                    ((stageWidth - nextWidth) / stageWidth) * 50;
                  return (
                    <div
                      key={stage.key}
                      role='listitem'
                      className={classNames(
                        styles.funnelStage,
                        styles[`funnelStage_${index + 1}`],
                      )}
                      style={{
                        width: `${stageWidth}%`,
                        clipPath: `polygon(0 0, 100% 0, ${
                          100 - bottomInset
                        }% 100%, ${bottomInset}% 100%)`,
                      }}
                    >
                      <span>{stage.label}</span>
                      <strong>{formatCount(stage.value)}</strong>
                    </div>
                  );
                })}
              </div>
              <div className={styles.identityResults}>
                <div>
                  <UserAddOutlined />
                  <span>新用户注册</span>
                  <strong>
                    {formatCount(dashboard?.funnel?.newAgentUsers)} 人
                  </strong>
                </div>
                <div>
                  <UserOutlined />
                  <span>已有用户登录</span>
                  <strong>
                    {formatCount(dashboard?.funnel?.existingUserLogins)} 人
                  </strong>
                </div>
              </div>
              <div className={styles.definitionBar}>
                <strong>指标说明</strong>
                <span>
                  漏斗各阶段均按浏览器或用户去重，避免重复操作放大转化。
                </span>
                <span>
                  新用户指首次加入 Agent 组织的用户，包括既有系统用户。
                </span>
              </div>
            </section>

            {isGlobal && (
              <section className={styles.retentionCard}>
                <div className={styles.sectionHeader}>
                  <div>
                    <h2>激活与留存</h2>
                    <p>新 Agent 用户首次有效使用及后续回访表现</p>
                  </div>
                </div>
                <div className={styles.retentionBody} role='list'>
                  {lifecycleMetrics.map(metric => (
                    <div
                      key={metric.key}
                      className={styles.retentionRow}
                      role='listitem'
                    >
                      <div className={styles.retentionCopy}>
                        <strong>{metric.label}</strong>
                        <span>{metric.helper}</span>
                      </div>
                      <div className={styles.retentionTrack} aria-hidden='true'>
                        <span
                          style={{
                            width: `${Math.min(
                              100,
                              Math.max(0, metric.value),
                            )}%`,
                          }}
                        />
                      </div>
                      <strong className={styles.retentionValue}>
                        {formatRate(metric.value)}
                      </strong>
                    </div>
                  ))}
                </div>
                <div className={styles.definitionBar}>
                  <strong>指标说明</strong>
                  <span>激活：注册后 24 小时内至少一次有效提问。</span>
                  <span>D1/D7：均以首批已激活新用户为分母。</span>
                </div>
              </section>
            )}

            <div className={styles.scopeNote}>
              <FundOutlined />
              数据范围：
              {isGlobal
                ? '汇总所有渠道'
                : `仅统计 ${dashboard?.channelCode || '当前渠道'}`}
              ，日期按 {dashboard?.timezone || 'Asia/Shanghai'} 计算。
            </div>
          </>
        )}
      </div>

      <Modal
        title='渠道看板免登录分享'
        open={shareOpen}
        width={600}
        footer={null}
        destroyOnHidden
        onCancel={() => setShareOpen(false)}
      >
        <div className={styles.shareModalBody}>
          <Alert
            showIcon
            type='info'
            message='获得链接的人无需登录即可查看当前渠道看板'
            description='分享页为只读，并由不可猜测令牌锁定当前渠道；停用或重新生成后，旧链接立即失效。'
          />

          {generatedShareUrl ? (
            <div className={styles.shareUrlBox}>
              <div className={styles.shareUrlLabel}>当前分享链接</div>
              <Input.Group compact>
                <Input
                  id='agent-dashboard-share-url'
                  readOnly
                  value={generatedShareUrl}
                  style={{ width: 'calc(100% - 104px)' }}
                />
                <Button
                  type='primary'
                  icon={<CopyOutlined />}
                  onClick={() =>
                    copyText(generatedShareUrl, '免登录看板链接已复制')
                  }
                >
                  复制链接
                </Button>
              </Input.Group>
              <span>重新生成链接后，当前链接将立即失效。</span>
            </div>
          ) : shareStatus?.enabled ? (
            <Alert
              showIcon
              type='success'
              message={`分享链接已启用（令牌前缀 ${
                shareStatus.tokenPrefix || '-'
              }）`}
              description='该链接由旧版本生成，无法读取完整链接；如需复制，请重新生成一次。'
            />
          ) : (
            <Alert showIcon type='warning' message='当前未启用免登录分享链接' />
          )}

          <div className={styles.shareActions}>
            <Popconfirm
              title={
                shareStatus?.enabled
                  ? '确认重新生成分享链接？'
                  : '确认生成分享链接？'
              }
              description={
                shareStatus?.enabled
                  ? '重新生成后，原分享链接将立即失效。'
                  : '生成后，任何获得链接的人均可只读查看当前渠道数据。'
              }
              okText='确认'
              cancelText='取消'
              onConfirm={handleCreateShare}
            >
              <Button
                type='primary'
                loading={shareLoading}
                icon={<ShareAltOutlined />}
              >
                {shareStatus?.enabled ? '重新生成链接' : '生成分享链接'}
              </Button>
            </Popconfirm>
            {shareStatus?.enabled && (
              <Popconfirm
                title='确认停用免登录分享？'
                description='停用后，当前分享链接将立即无法访问。'
                okText='确认停用'
                cancelText='取消'
                onConfirm={handleDisableShare}
              >
                <Button danger loading={shareLoading}>
                  停用分享
                </Button>
              </Popconfirm>
            )}
          </div>
        </div>
      </Modal>
    </main>
  );
};

export default AgentChannelDashboard;
