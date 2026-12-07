import I18N from '@src/lang/I18N';
import { Alert, Button, Input, Select, Space, Table } from 'antd';
import { useEffect, useState } from 'react';

import { call, statusLabel } from '../../service';
import type { Page } from '../../types';

type Work = { id: string; taskCode: string; status: string };
type Review = {
  participantId: string;
  name: string;
  track: string;
  submissions: Work[];
};
export default function SubmissionList({
  id,
  taskCode,
}: {
  id: string;
  taskCode?: string;
}) {
  const t = I18N.carbonCompetition;
    const o = t.operations;
  const [task, setTask] = useState(taskCode || 'C_PRODUCT');
  const [keyword, setKeyword] = useState('');
  const [data, setData] = useState<Page<Review>>();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const load = async (pageNum = 1) => {
    setBusy(true);
    setError('');
    try {
      setData(
        await call<Page<Review>>(`/${id}/reviews/page`, {
          pageNum,
          pageSize: 20,
          taskCode: task,
          submittedOnly: true,
          keyword,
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
  }, [id, task]);
  return (
    <Space direction='vertical' style={{ width: '100%' }} size={16}>
      <Alert type='info' message={o.submittedHint} />
      {error && <Alert type='error' message={error} />}
      <Space wrap>
        <Select
          value={task}
          onChange={setTask}
          options={[
            { value: 'C_PRODUCT', label: t.productTask },
            { value: 'C_ENTERPRISE', label: t.enterpriseTask },
          ]}
        />
        <Input.Search
          value={keyword}
          onChange={e => setKeyword(e.target.value)}
          onSearch={() => load()}
          placeholder={o.nameSearch}
        />
        <Button loading={busy} onClick={() => load(data?.pageNum)}>
          {t.retry}
        </Button>
      </Space>
      <Table<Review>
        rowKey='participantId'
        loading={busy}
        dataSource={data?.rows}
        pagination={{
          current: data?.pageNum,
          pageSize: 20,
          total: data?.total,
          showSizeChanger: false,
          onChange: page => load(page),
        }}
        columns={[
          { title: t.name, dataIndex: 'name' },
          {
            title: t.trackScope,
            render: (_, row) =>
              row.track === 'ENTERPRISE' ? t.enterprise : t.individual,
          },
          { title: t.status, render: () => statusLabel('SUBMITTED') },
          {
            title: t.action,
            render: (_, row) => {
              const work = row.submissions.find(
                w => w.taskCode === task && w.status === 'SUBMITTED',
              );
              return (
                work && (
                  <Button
                    type='link'
                    target='_blank'
                    rel='noopener noreferrer'
                    href={`${
                      window.location.pathname
                    }?view=snapshot&competitionId=${encodeURIComponent(
                      id,
                    )}&submissionId=${encodeURIComponent(work.id)}`}
                  >
                    {o.viewSnapshot}
                  </Button>
                )
              );
            },
          },
        ]}
      />
    </Space>
  );
}
