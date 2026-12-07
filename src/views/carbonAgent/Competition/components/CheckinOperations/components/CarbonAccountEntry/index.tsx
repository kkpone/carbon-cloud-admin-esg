import { downloadFile } from '@src/components/DownLoadFile';
import I18N from '@src/lang/I18N';
import { Alert, Button, Card, Descriptions, Select, Space, Spin } from 'antd';
import { useEffect, useState } from 'react';

import styles from './index.module.less';
import {
  getCompetitionCarbonCompanies,
  getCompetitionCarbonCompany,
  mutation,
  saveCompetitionConfig,
} from '../../../../service';
import type { CarbonCompany, Config } from '../../../../types';

const t = I18N.carbonCompetition;
export default function CarbonAccountEntry({
  config,
  onSaved,
}: {
  config: Config;
  onSaved: () => Promise<void>;
}) {
  const [options, setOptions] = useState<CarbonCompany[]>([]);
  const [entry, setEntry] = useState<CarbonCompany>();
  const [selected, setSelected] = useState<string>();
  const [keyword, setKeyword] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [reload, setReload] = useState(0);
  useEffect(() => {
    let cancelled = false;
    setEntry(undefined);
    setSelected(config.carbonCompanyId);
    setError('');
    if (!config.carbonCompanyId) {
      setLoading(false);
      return undefined;
    }
    setLoading(true);
    getCompetitionCarbonCompany(config.id)
      .then(value => {
        if (!cancelled) setEntry(value);
      })
      .catch(e => {
        if (!cancelled) setError(e instanceof Error ? e.message : t.failed);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [config.id, config.carbonCompanyId, reload]);
  useEffect(() => {
    if (config.carbonCompanyId) return undefined;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      setLoading(true);
      getCompetitionCarbonCompanies(config.id, keyword)
        .then(values => {
          if (!cancelled) setOptions(values);
        })
        .catch(e => {
          if (!cancelled) setError(e instanceof Error ? e.message : t.failed);
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    }, 300);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [config.id, config.carbonCompanyId, keyword]);
  return (
    <Card title={t.carbonEntry.title}>
      <Space direction='vertical' className={styles.content}>
        <Alert type='info' showIcon message={t.carbonEntry.hint} />
        {error && <Alert type='error' showIcon message={error} />}
        {config.carbonCompanyId ? (
          <Descriptions column={1}>
            <Descriptions.Item label={t.company}>
              {entry?.companyName || config.carbonCompanyId}
            </Descriptions.Item>
            <Descriptions.Item label={t.carbonEntry.companyNum}>
              {entry?.companyNum || '—'}
            </Descriptions.Item>
            <Descriptions.Item label={t.carbonCompanyId}>
              {config.carbonCompanyId}
            </Descriptions.Item>
            <Descriptions.Item label={t.carbonEntry.inviteCode}>
              {entry?.inviteCode || '—'}
            </Descriptions.Item>
          </Descriptions>
        ) : (
          <Space wrap className={styles.controls}>
            <Select
              className={styles.select}
              showSearch
              filterOption={false}
              value={selected}
              onChange={setSelected}
              onSearch={setKeyword}
              loading={loading}
              placeholder={t.carbonEntry.select}
              options={options.map(item => ({
                value: item.companyId,
                label: `${item.companyName || '—'} (${
                  item.companyNum || item.companyId
                })`,
              }))}
            />
            <Button
              type='primary'
              loading={saving}
              disabled={!selected}
              onClick={async () => {
                setSaving(true);
                setError('');
                try {
                  await saveCompetitionConfig(config.id, {
                    ...mutation(config.version),
                    name: config.name,
                    status: config.status,
                    carbonCompanyId: selected,
                    publicContent: config.publicContent,
                    rules: config.rules,
                  });
                  await onSaved();
                } catch (e) {
                  setError(e instanceof Error ? e.message : t.failed);
                } finally {
                  setSaving(false);
                }
              }}
            >
              {t.carbonEntry.save}
            </Button>
          </Space>
        )}
        {config.carbonCompanyId && (
          <Spin spinning={loading}>
            <Space direction='vertical'>
              {entry?.qrCodeUrl && /^https?:\/\//i.test(entry.qrCodeUrl) && (
                <>
                  <img
                    className={styles.qr}
                    src={entry.qrCodeUrl}
                    alt={t.carbonEntry.title}
                  />
                  <Button
                    onClick={() =>
                      downloadFile('carbon-account-qr.png', entry.qrCodeUrl!)
                    }
                  >
                    {t.carbonEntry.download}
                  </Button>
                </>
              )}
              <Button
                disabled={loading}
                onClick={() => setReload(value => value + 1)}
              >
                {t.retry}
              </Button>
            </Space>
          </Spin>
        )}
      </Space>
    </Card>
  );
}
