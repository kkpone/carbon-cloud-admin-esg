import I18N from '@src/lang/I18N';
import { Alert, Button, Input, Space, Table, Tag } from 'antd';
import { useEffect, useState } from 'react';

import FinalReviewDetail from './components/FinalReviewDetail';
import styles from './index.module.less';
import { canCompetition, getFinalReviews, statusLabel } from '../../service';
import type { FinalReviewRow, FinalTaskState, Page } from '../../types';

const t = I18N.carbonCompetition;
const o = t.operations;

const finalStatusColor = (status: string) => {
  if (status === 'CONFIRMED') return 'cyan';
  if (status === 'ABSENT') return 'red';
  if (status === 'PENDING') return 'gold';
  return 'default';
};

const finalStatusText = (status: string) => {
  if (status === 'CONFIRMED') return o.finalConfirmed;
  if (status === 'ABSENT') return o.finalAbsent;
  if (status === 'PENDING') return o.finalPending;
  if (status === 'NOT_SUBMITTED') return o.finalNotSubmitted;
  return statusLabel(status);
};

function TaskScore({ task }: { task?: FinalTaskState }) {
  if (!task || task.status !== 'SUBMITTED')
    return <span className={styles.muted}>{o.finalNotSubmitted}</span>;
  if (!task.score) return <Tag color='gold'>{o.finalPending}</Tag>;
  return (
    <div className={styles.taskScore}>
      <span>
        <strong>{task.score.score ?? '—'}</strong>
        <span> / {task.maxScore}</span>
      </span>
      <Tag color={task.score.status === 'CONFIRMED' ? 'cyan' : 'default'}>
        {statusLabel(task.score.status)}
      </Tag>
    </div>
  );
}

export default function FinalReview({ id }: { id: string }) {
  const [keyword, setKeyword] = useState('');
  const [data, setData] = useState<Page<FinalReviewRow>>();
  const [selected, setSelected] = useState<string>();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const canEdit = canCompetition('score:edit');

  const load = async (pageNum = 1) => {
    setBusy(true);
    setError('');
    try {
      setData(
        await getFinalReviews(id, {
          pageNum,
          pageSize: 20,
          keyword: keyword.trim() || undefined,
        }),
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : t.failed);
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  const taskColumn = (code: string, title: string) => ({
    title,
    width: 140,
    render: (_: unknown, row: FinalReviewRow) => (
      <TaskScore task={row.tasks.find(task => task.taskCode === code)} />
    ),
  });

  return (
    <Space direction='vertical' style={{ width: '100%' }} size={16}>
      <Alert type='info' message={o.finalReviewHint} />
      {error && <Alert type='error' showIcon message={error} />}
      <Space wrap>
        <Input.Search
          value={keyword}
          onChange={e => setKeyword(e.target.value)}
          onSearch={() => load()}
          placeholder={o.finalTeamSearch}
          allowClear
        />
        <Button loading={busy} onClick={() => load(data?.pageNum)}>
          {t.retry}
        </Button>
      </Space>
      <p className={styles.hint}>{o.finalReviewRuleHint}</p>
      <Table<FinalReviewRow>
        rowKey='teamId'
        loading={busy}
        dataSource={data?.rows}
        locale={{ emptyText: o.finalReviewEmpty }}
        pagination={{
          current: data?.pageNum,
          pageSize: 20,
          total: data?.total,
          showSizeChanger: false,
          onChange: page => load(page),
        }}
        scroll={{ x: 1180 }}
        columns={[
          { title: t.title, dataIndex: 'teamName', width: 220 },
          {
            title: o.preliminaryScore,
            width: 130,
            render: (_, row) => row.preliminaryScore ?? '—',
          },
          taskColumn('R', o.finalR),
          taskColumn('O', o.finalO),
          taskColumn('S', o.finalS),
          {
            title: o.finalScore,
            width: 140,
            render: (_, row) => (
              <Space size={4}>
                <strong>{row.finalScore ?? 0}</strong>
                <span>/ 50</span>
                <Tag color={finalStatusColor(row.finalStatus)}>
                  {finalStatusText(row.finalStatus)}
                </Tag>
              </Space>
            ),
          },
          {
            title: o.grandTotal,
            width: 120,
            render: (_, row) => row.grandTotal ?? '—',
          },
          {
            title: t.action,
            width: 100,
            render: (_, row) => (
              <Button type='link' onClick={() => setSelected(row.teamId)}>
                {o.finalReview}
              </Button>
            ),
          },
        ]}
      />
      {selected && (
        <FinalReviewDetail
          id={id}
          teamId={selected}
          canEdit={canEdit}
          onClose={() => setSelected(undefined)}
          onChanged={() => load(data?.pageNum)}
        />
      )}
    </Space>
  );
}
