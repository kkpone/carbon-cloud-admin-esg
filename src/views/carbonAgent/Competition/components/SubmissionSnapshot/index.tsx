import I18N from '@src/lang/I18N';
import {
  Alert,
  Button,
  Card,
  Collapse,
  Descriptions,
  Space,
  Spin,
  Steps,
  Table,
} from 'antd';
import { useCallback, useEffect, useMemo, useState } from 'react';

import ProductModel from './components/ProductModel';
import { emissionBreakdown, shareText } from './emissionBreakdown';
import styles from './index.module.less';
import type {
  Computation,
  FactorGas,
  Key,
  SnapshotContent,
  Source,
} from './snapshotTypes';
import { getCompetitionSnapshot } from '../../service';
import type { FixedSnapshot } from '../../types';

const t = I18N.carbonCompetition;
const o = t.operations;
const numberText = (value?: Key) => (value == null ? '—' : String(value));
const sourceName = (sources: Source[] | undefined, parentId?: Key) =>
  sources?.find(source => numberText(source.id) === numberText(parentId))?.name;
export default function SubmissionSnapshot({
  id,
  submissionId,
  draftVersion,
}: {
  id: string;
  submissionId: string;
  draftVersion?: string;
}) {
  const [snapshot, setSnapshot] = useState<FixedSnapshot>();
  const [content, setContent] = useState<SnapshotContent>();
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');
  const [exporting, setExporting] = useState(false);
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    setBusy(true);
    setError('');
    setSnapshot(undefined);
    setContent(undefined);
    try {
      const value = await getCompetitionSnapshot(
        id,
        submissionId,
        draftVersion,
      );
      const data: SnapshotContent = value.contentJson
        ? JSON.parse(value.contentJson)
        : {};
      setSnapshot(value);
      setContent(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : t.failed);
    } finally {
      setBusy(false);
    }
  }, [id, submissionId, draftVersion]);
  useEffect(() => {
    load();
  }, [load]);
  const breakdown = useMemo(
    () => emissionBreakdown(content ?? {}, snapshot?.summary?.totalEmission),
    [content, snapshot],
  );
  const title =
    snapshot?.summary?.title ||
    content?.product?.productName ||
    content?.account?.accountName ||
    submissionId;
  const exportSnapshot = async () => {
    if (!snapshot || !content) return;
    setExporting(true);
    try {
      const { buildSnapshotWorkbook } = await import('./snapshotWorkbook');
      const filename = [title, snapshot.snapshotCode || submissionId]
        .join('-')
        .replace(/[\\/:*?"<>|\s]+/g, '-');
      await buildSnapshotWorkbook(snapshot, content).toFile(`${filename}.xlsx`);
    } catch (e) {
      setError(e instanceof Error ? e.message : t.failed);
    } finally {
      setExporting(false);
    }
  };
  const categories = new Map(
    (content?.categories ?? []).map(
      category =>
        [numberText(category.sourceCategoryId), category.name] as const,
    ),
  );
  const note = (values?: (string | undefined)[]) =>
    values?.filter(Boolean).join('；') || '—';
  const accountTypeLabel = (type?: number) => {
    if (type === 0) return o.accountTypeResult;
    if (type === 1) return o.accountTypeProcess;
    return '—';
  };
  const factorSourceLabel = (value?: number) => {
    if (value === 1) return o.factorLibrary;
    if (value === 2) return o.orgFactor;
    return '—';
  };
  const references = Array.from(
    new Set([
      ...(content?.referencedModels ?? []).map(
        model =>
          model.account?.accountName ||
          model.product?.productName ||
          o.referencedModel,
      ),
      ...(content?.referencedSnapshots ?? []).map(
        model => model.account?.accountName || o.referencedSnapshot,
      ),
    ]),
  );
  const snapshotLabel =
    draftVersion !== undefined ? o.draftSnapshot : t.fixedSnapshot;
  const product = !!content?.account;
  const showOverview = !product || step === 1;
  const overview = snapshot && (
    <Card title={snapshot.summary?.title || content?.product?.productName}>
      {product && (
        <dl className={styles.metrics}>
          <div>
            <dt>{o.accountEmissionTotal}</dt>
            <dd>
              {breakdown.total ?? '—'}{' '}
              <small>{snapshot.summary?.emissionUnit || 'kgCO₂e'}</small>
            </dd>
          </div>
          <div>
            <dt>{o.intensity}</dt>
            <dd>
              {snapshot.summary?.intensity ?? '—'}{' '}
              <small>{snapshot.summary?.intensityUnit}</small>
            </dd>
          </div>
        </dl>
      )}
      <Descriptions column={{ xs: 1, sm: 2, lg: 3 }}>
        <Descriptions.Item label={o.snapshotCode}>
          {snapshot.snapshotCode || '—'}
        </Descriptions.Item>
        <Descriptions.Item label={t.status}>
          {snapshot.complete ? o.snapshotReady : t.pending}
        </Descriptions.Item>
        <Descriptions.Item label={o.submitRevision}>
          {snapshot.submitRevision ?? '—'}
        </Descriptions.Item>
        {!product && (
          <Descriptions.Item label={o.totalEmission}>
            {breakdown.total ?? '—'} {snapshot.summary?.emissionUnit}
          </Descriptions.Item>
        )}
        {!product && (
          <Descriptions.Item label={o.intensity}>
            {snapshot.summary?.intensity ?? '—'}{' '}
            {snapshot.summary?.intensityUnit}
          </Descriptions.Item>
        )}
        <Descriptions.Item label={o.year}>
          {snapshot.summary?.year || '—'}
        </Descriptions.Item>
        <Descriptions.Item label={o.inputCount}>
          {snapshot.summary?.inputCount ?? '—'}
        </Descriptions.Item>
        <Descriptions.Item label={o.accountType}>
          {accountTypeLabel(content?.account?.type)}
        </Descriptions.Item>
        <Descriptions.Item label={o.accountAmount}>
          {content?.account?.amount || '—'} {content?.account?.unitName}
        </Descriptions.Item>
        <Descriptions.Item label={o.specification}>
          {content?.product?.specification ||
            content?.account?.specification ||
            '—'}
        </Descriptions.Item>
      </Descriptions>
      {content?.product?.productDesc && <p>{content.product.productDesc}</p>}
    </Card>
  );
  return (
    <main className={product ? styles.productPage : styles.page}>
      <header className={product ? styles.toolbar : styles.actions}>
        <h2>{product ? title : snapshotLabel}</h2>
        {product && (
          <Steps
            className={styles.steps}
            current={step}
            onChange={setStep}
            size='small'
            responsive={false}
            items={[
              { title: I18N.carbonFootprint3.buildingModels },
              { title: I18N.carbonFootprint3.carbonFootprintResults },
            ]}
          />
        )}
        <Space wrap>
          <Button loading={busy} onClick={load}>
            {t.retry}
          </Button>
          <Button
            disabled={!snapshot || !content}
            loading={exporting}
            onClick={exportSnapshot}
          >
            {o.snapshotExport}
          </Button>
        </Space>
      </header>
      {error && <Alert type='error' showIcon message={error} />}
      <Alert
        type='info'
        showIcon
        message={
          draftVersion !== undefined ? o.draftSnapshotHint : o.snapshotHint
        }
      />
      <Spin spinning={busy}>
        {snapshot && (
          <div className={styles.content}>
            {showOverview && overview}
            {product && (
              <Card size='small' title={o.stageEmissionSummary}>
                {step === 0 && (
                  <p>
                    {o.accountEmissionTotal}{' '}
                    <strong>{numberText(breakdown.total)} kgCO₂e</strong>
                  </p>
                )}
                <Table
                  size='small'
                  dataSource={breakdown.stages}
                  rowKey='key'
                  pagination={false}
                  columns={[
                    {
                      title: I18N.carbonFootprint.lifeCycleStage,
                      dataIndex: 'name',
                    },
                    {
                      title: I18N.carbonFootprint.emissionKg,
                      dataIndex: 'amount',
                      align: 'right',
                      render: value => numberText(value),
                    },
                    {
                      title: o.accountEmissionShare,
                      align: 'right',
                      render: (_, stage) =>
                        shareText(stage.amount, breakdown.total),
                    },
                  ]}
                />
              </Card>
            )}
            {product && step === 1 && snapshot.summary?.contributions && (
              <Card title={o.emissionDetails}>
                <Table
                  rowKey='name'
                  dataSource={Object.entries(
                    snapshot.summary.contributions,
                  ).map(([name, amount]) => ({ name, amount }))}
                  pagination={{ pageSize: 20, hideOnSinglePage: true }}
                  columns={[
                    { title: o.itemName, dataIndex: 'name' },
                    {
                      title: [o.totalEmission, snapshot.summary.emissionUnit]
                        .filter(Boolean)
                        .join(' · '),
                      dataIndex: 'amount',
                    },
                    ...(content.account?.type === 1
                      ? [
                          {
                            title: o.allocatedEmission,
                            align: 'right' as const,
                            render: (_: unknown, row: { amount: number }) =>
                              numberText(
                                breakdown.contributionAmount(row.amount),
                              ),
                          },
                        ]
                      : []),
                    {
                      title: o.accountEmissionShare,
                      align: 'right',
                      render: (_, row) =>
                        shareText(
                          breakdown.contributionAmount(row.amount),
                          breakdown.total,
                        ),
                    },
                  ]}
                />
              </Card>
            )}
            {product && step === 0 && (
              <ProductModel content={content} breakdown={breakdown} />
            )}
            {!!content?.computations?.length && (
              <Card title={o.computationScope}>
                <Table<Computation>
                  rowKey='computationId'
                  dataSource={content.computations}
                  scroll={{ x: 1000 }}
                  pagination={false}
                  columns={[
                    { title: o.itemName, dataIndex: 'name' },
                    {
                      title: o.year,
                      dataIndex: 'cYear',
                      render: value => value || '—',
                    },
                    { title: o.scopeOne, dataIndex: 'emissionScopeOne' },
                    { title: o.scopeTwo, dataIndex: 'emissionScopeTwo' },
                    { title: o.scopeThree, dataIndex: 'emissionScopeThree' },
                    { title: o.totalEmission, dataIndex: 'totalQuantity' },
                  ]}
                />
              </Card>
            )}
            {!!content?.sources?.length && (
              <Card title={o.emissionDetails}>
                <Table<Source>
                  rowKey='sourceId'
                  dataSource={content.sources}
                  scroll={{ x: 1900 }}
                  pagination={{ pageSize: 20, showSizeChanger: false }}
                  columns={[
                    {
                      title: o.sourceCategory,
                      render: (_: unknown, row: Source) =>
                        categories.get(numberText(row.categoryId)) || '—',
                    },
                    { title: o.itemName, dataIndex: 'name', width: 180 },
                    {
                      title: o.facility,
                      dataIndex: 'facility',
                      render: value => value || '—',
                    },
                    {
                      title: o.ghgClassify,
                      dataIndex: 'ghgClassify',
                      render: value => value || '—',
                    },
                    {
                      title: o.ghgCategory,
                      dataIndex: 'ghgCategory',
                      render: value => value || '—',
                    },
                    { title: o.activityData, dataIndex: 'activityData' },
                    { title: t.unit, dataIndex: 'activityUnit' },
                    {
                      title: o.activityDept,
                      dataIndex: 'activityDept',
                      render: value => value || '—',
                    },
                    {
                      title: o.activityCategory,
                      dataIndex: 'activityCategory',
                      render: value => value || '—',
                    },
                    {
                      title: o.factorName,
                      dataIndex: 'factorName',
                      render: value => value || '—',
                    },
                    {
                      title: o.factorSource,
                      dataIndex: 'factorSource',
                      render: value => value || '—',
                    },
                    { title: o.totalEmission, dataIndex: 'emissionQuantity' },
                    {
                      title: o.accountEmissionShare,
                      align: 'right',
                      render: (_, row) =>
                        shareText(row.emissionQuantity, breakdown.total),
                    },
                    {
                      title: o.notes,
                      width: 300,
                      render: (_: unknown, row: Source) =>
                        note([row.remark, row.descr]),
                    },
                  ]}
                />
              </Card>
            )}
            {!!content?.gases?.length && (
              <Card title={o.factorDetails}>
                <Table<FactorGas>
                  rowKey={(row, index) => `${row.sourceId}-${index}`}
                  dataSource={content.gases}
                  scroll={{ x: 1100 }}
                  pagination={{ pageSize: 20, showSizeChanger: false }}
                  columns={[
                    {
                      title: o.itemName,
                      render: (_: unknown, row: FactorGas) =>
                        sourceName(content.sources, row.sourceId) || '—',
                    },
                    {
                      title: o.greenhouseGas,
                      render: (_: unknown, row: FactorGas) =>
                        row.greenhouseGases || row.greenhouseGasesType || '—',
                    },
                    {
                      title: o.factor,
                      dataIndex: 'factorValue',
                      render: value => value || '—',
                    },
                    {
                      title: o.factorUnit,
                      dataIndex: 'factorUnit',
                      render: value => value || '—',
                    },
                    {
                      title: o.factorUnitM,
                      dataIndex: 'factorUnitM',
                      render: value => value || '—',
                    },
                    {
                      title: o.factorSource,
                      render: (_: unknown, row: FactorGas) =>
                        factorSourceLabel(row.factorSource),
                    },
                  ]}
                />
              </Card>
            )}
            {!!references.length && (!product || step === 0) && (
              <Card title={o.referencedItems}>
                <ul className={styles.list}>
                  {references.map(name => (
                    <li key={name}>{name}</li>
                  ))}
                </ul>
              </Card>
            )}
            <Collapse
              items={[
                {
                  key: 'full',
                  label: o.fullSnapshot,
                  children: (
                    <pre className={styles.json}>
                      {snapshot.contentJson
                        ? JSON.stringify(content, null, 2)
                        : '—'}
                    </pre>
                  ),
                },
              ]}
            />
          </div>
        )}
      </Spin>
    </main>
  );
}
