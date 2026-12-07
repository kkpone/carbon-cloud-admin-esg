import I18N from '@src/lang/I18N';
import { Alert, Button, Card, Select, Space, message } from 'antd';
import { useEffect, useState } from 'react';

import { call, canCompetition, mutation } from '../../service';
import type { ResultBatch } from '../../types';

type Options = {
  publishedBatchId?: string;
  teams: { id: string; name: string; qualified: boolean }[];
};

const t = I18N.carbonCompetition;

export default function PromotionSelection({ id }: { id: string }) {
  const [options, setOptions] = useState<Options>();
  const [selected, setSelected] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refresh, setRefresh] = useState(0);
  const endpoint = `/${id}/promotions`;
  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    call<Options>(endpoint)
      .then(next => {
        if (active) {
          setOptions(next);
          setSelected(
            next.teams.filter(team => team.qualified).map(team => team.id),
          );
        }
      })
      .catch(e => {
        if (active) setError(e instanceof Error ? e.message : t.failed);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [endpoint, refresh]);
  const canPublish = canCompetition('result:publish');
  const publish = async () => {
    if (!options || loading || selected.length !== 10) return;
    setLoading(true);
    setError('');
    try {
      const result = await call<ResultBatch>(endpoint, {
        ...mutation(),
        previousBatchId: options.publishedBatchId,
        teamIds: selected,
      });
      setOptions({
        publishedBatchId: result.id,
        teams: options.teams.map(team => ({
          ...team,
          qualified: selected.includes(team.id),
        })),
      });
      message.success(t.promotions.published);
    } catch (e) {
      const msg = e instanceof Error ? e.message : t.failed;
      setError(
        (
          {
            VERSION_CONFLICT: t.promotions.conflict,
            TEN_DISTINCT_TEAMS_REQUIRED: t.promotions.invalid,
            TEAM_NOT_FOUND: t.promotions.invalid,
          } as Record<string, string>
        )[msg] || msg,
      );
    } finally {
      setLoading(false);
    }
  };
  return (
    <Card title={t.promotions.title}>
      <Space direction='vertical' style={{ width: '100%' }}>
        {error && (
          <Alert
            showIcon
            type='error'
            message={error}
            action={
              <Button
                size='small'
                disabled={loading}
                onClick={() => setRefresh(value => value + 1)}
              >
                {t.retry}
              </Button>
            }
          />
        )}
        <Select
          mode='multiple'
          showSearch
          optionFilterProp='label'
          aria-label={t.promotions.choose}
          placeholder={t.promotions.choose}
          style={{ width: '100%' }}
          value={selected}
          loading={loading}
          disabled={loading || !canPublish || !options}
          options={options?.teams.map(team => ({
            value: team.id,
            label: team.name,
            disabled: selected.length >= 10 && !selected.includes(team.id),
          }))}
          onChange={setSelected}
        />
        <Space>
          <span>{selected.length} / 10</span>
          {canPublish && (
            <Button
              type='primary'
              loading={loading}
              disabled={loading || selected.length !== 10}
              onClick={publish}
            >
              {t.promotions.publish}
            </Button>
          )}
        </Space>
      </Space>
    </Card>
  );
}
