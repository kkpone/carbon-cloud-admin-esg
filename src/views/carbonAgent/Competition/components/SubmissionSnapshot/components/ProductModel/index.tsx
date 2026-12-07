import I18N from '@src/lang/I18N';
import { Button, Card, Empty, Menu, Table, Tooltip } from 'antd';
import { useState } from 'react';

import {
  ALL_EMISSION_LABEL,
  PROCESS_PRODUCT_OUTPUT_TYPE_LABEL,
} from '@/views/subModules/CarbonFootprintModel/constant';

import SourceDetail from './components/SourceDetail';
import styles from './index.module.less';
import {
  snapshotRoutes,
  sourceAttachments,
  stageKey,
  stageLabels,
  type RowKind,
} from './snapshotModel';
import {
  factorName,
  quantity,
  type ModelRow,
  type ProductContent,
  type Value,
} from './types';
import { shareText, type EmissionBreakdown } from '../../emissionBreakdown';

const t = I18N.carbonCompetition;
const o = t.operations;
const typeLabels: Record<number, string> = ALL_EMISSION_LABEL();
const outputLabels: Record<number, string> = PROCESS_PRODUCT_OUTPUT_TYPE_LABEL;
export default function ProductModel({
  content,
  breakdown,
}: {
  content: ProductContent;
  breakdown: EmissionBreakdown;
}) {
  const [selected, setSelected] = useState('all');
  const [detail, setDetail] = useState<{ row: ModelRow; kind: RowKind }>();
  const emissions = content.emissions ?? [];
  const inputs = content.inputs ?? [];
  const outputs = content.outputs ?? [];
  const processes = content.processes ?? [];
  const isProcess = content.account?.type === 1;
  const processNames = new Map(
    processes.map(process => [String(process.id), process.name]),
  );
  const stages = Array.from(
    new Set(emissions.map(row => stageKey(row.stage))),
  ).sort();
  const items = isProcess
    ? processes.map(process => ({
        key: String(process.id),
        label: process.name || String(process.id),
      }))
    : stages.map(stage => ({
        key: `stage-${stage}`,
        label: stageLabels[stage] || stage || '—',
      }));
  const all = selected === 'all';
  const filteredEmissions = all
    ? emissions
    : emissions.filter(row => `stage-${stageKey(row.stage)}` === selected);
  const filteredInputs = all
    ? inputs
    : inputs.filter(row => String(row.processId) === selected);
  const filteredOutputs = all
    ? outputs
    : outputs.filter(row => String(row.processId) === selected);
  function table(title: string, rows: ModelRow[], kind: RowKind) {
    if (!rows.length) return null;
    return (
      <Card title={title} size='small'>
        <Table<ModelRow>
          size='middle'
          rowKey='id'
          dataSource={rows}
          scroll={{ x: kind === 'input' ? 1050 : 850 }}
          pagination={{
            pageSize: 20,
            showSizeChanger: false,
            hideOnSinglePage: true,
          }}
          onRow={row => ({
            onClick: () => setDetail({ row, kind }),
            className: styles.clickable,
          })}
          columns={[
            {
              title: o.itemName,
              dataIndex: 'name',
              width: 160,
              render: (name, row) => (
                <Button
                  type='link'
                  className={styles.name}
                  onClick={event => {
                    event.stopPropagation();
                    setDetail({ row, kind });
                  }}
                >
                  {name || row.id}
                </Button>
              ),
            },
            {
              title:
                kind === 'emission'
                  ? I18N.carbonFootprint.lifeCycleStage
                  : o.process,
              render: (_, row) =>
                kind === 'emission'
                  ? stageLabels[stageKey(row.stage)] || '—'
                  : processNames.get(String(row.processId)) || '—',
            },
            {
              title: o.activityData,
              render: (_, row) => quantity(row.amount, row.unitName),
            },
            {
              title: o.factorName,
              render: (_, row) => factorName(row),
              ellipsis: true,
            },
            ...(kind === 'output'
              ? []
              : [
                  {
                    title: I18N.carbonFootprint3.transportationEmissionsK,
                    dataIndex: 'transTotal',
                    render: (value?: Value) => quantity(value),
                  },
                ]),
            {
              title: I18N.carbonFootprint.emissionKg,
              dataIndex: 'emissionTotal',
              render: (value?: Value) => quantity(value),
            },
            ...(kind === 'input'
              ? [
                  {
                    title: (
                      <Tooltip title={o.processAllocationHint}>
                        <span>{o.allocatedEmission}</span>
                      </Tooltip>
                    ),
                    align: 'right' as const,
                    render: (_: unknown, row: ModelRow) =>
                      quantity(breakdown.sourceAmount(row)),
                  },
                ]
              : []),
            ...(kind === 'output'
              ? []
              : [
                  {
                    title: o.accountEmissionShare,
                    align: 'right' as const,
                    render: (_: unknown, row: ModelRow) =>
                      shareText(breakdown.sourceAmount(row), breakdown.total),
                  },
                ]),
          ]}
        />
      </Card>
    );
  }
  return (
    <div className={styles.layout}>
      <aside className={styles.sidebar}>
        <div className={styles.account}>
          <strong>
            {content.account?.accountName || content.product?.productName}
          </strong>
          <span>
            {o.accountAmount} · {content.account?.amount ?? '—'}{' '}
            {content.account?.unitName}
          </span>
        </div>
        <Menu
          aria-label={
            isProcess ? o.process : I18N.carbonFootprint.lifeCycleStage
          }
          mode='inline'
          selectedKeys={[selected]}
          onClick={({ key }) => setSelected(key)}
          items={[{ key: 'all', label: I18N.carbonFootprint3.whole }, ...items]}
        />
      </aside>
      <section className={styles.details}>
        {table(o.emissionDetails, filteredEmissions, 'emission')}
        {table(o.processInputs, filteredInputs, 'input')}
        {table(o.processOutputs, filteredOutputs, 'output')}
        {detail && (
          <SourceDetail
            row={detail.row}
            typeName={
              detail.row.typeName ||
              (detail.kind === 'output' ? outputLabels : typeLabels)[
                Number(detail.row.type)
              ]
            }
            attachments={sourceAttachments(
              detail.row,
              detail.kind,
              content.attachments,
            )}
            output={detail.kind === 'output'}
            routes={snapshotRoutes(
              detail.row,
              detail.kind,
              detail.kind === 'input'
                ? content.transports?.filter(
                    leg => String(leg.emisionId) === String(detail.row.id),
                  )
                : undefined,
            )}
            onClose={() => setDetail(undefined)}
          />
        )}
        {!filteredEmissions.length &&
          !filteredInputs.length &&
          !filteredOutputs.length && (
            <Card>
              <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
            </Card>
          )}
      </section>
    </div>
  );
}
