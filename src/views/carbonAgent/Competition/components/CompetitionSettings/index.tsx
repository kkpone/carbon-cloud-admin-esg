import I18N from '@src/lang/I18N';
import { Alert, Button, Form, Select, Switch } from 'antd';
import { useCallback, useEffect, useState } from 'react';

import styles from './index.module.less';
import {
  call,
  getCompetitionSettings,
  mutation,
  saveCompetitionSettings,
  statusLabel,
} from '../../service';
import type { Overview, Settings } from '../../types';

const t = I18N.carbonCompetition;
export default function CompetitionSettings({
  configVersion,
}: {
  configVersion: number;
}) {
  const [form] = Form.useForm<Settings>();
  const [settings, setSettings] = useState<Settings>();
  const [events, setEvents] = useState<Overview[]>([]);
  const enabled = Form.useWatch('enabled', form);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const reload = useCallback(async () => {
    setBusy(true);
    setError('');
    setSaved(false);
    try {
      const [value, list] = await Promise.all([
        getCompetitionSettings(),
        call<Overview[]>('/events'),
      ]);
      setEvents(list);
      setSettings(value);
      form.setFieldsValue(value);
    } catch (e) {
      setError(e instanceof Error ? e.message : t.failed);
    } finally {
      setBusy(false);
    }
  }, [form]);
  useEffect(() => {
    reload();
  }, [reload, configVersion]);
  return (
    <section className={styles.panel}>
      <h3>{t.runtimeSettings}</h3>
      <p className={styles.hint}>{t.runtimeSettingsHint}</p>
      {error && <Alert type='error' showIcon message={error} />}
      {saved && <Alert type='success' showIcon message={t.runtimeSaved} />}
      <Form
        form={form}
        layout='vertical'
        disabled={busy || !settings}
        onValuesChange={() => setSaved(false)}
        onFinish={async values => {
          if (!settings) return;
          setBusy(true);
          setError('');
          setSaved(false);
          try {
            const value = await saveCompetitionSettings({
              ...values,
              ...mutation(settings.version),
            });
            setSettings(value);
            form.setFieldsValue(value);
            setSaved(true);
          } catch (e) {
            setError(e instanceof Error ? e.message : t.failed);
          } finally {
            setBusy(false);
          }
        }}
      >
        <Form.Item
          name='enabled'
          label={t.masterSwitch}
          valuePropName='checked'
          extra={
            settings
              ? settings.enabled
                ? t.runtimeEnabled
                : t.runtimeDisabled
              : undefined
          }
        >
          <Switch />
        </Form.Item>
        <Form.Item
          name='currentCode'
          label={t.currentCompetitionCode}
          rules={[{ required: !!enabled, message: t.operations.selectEvent }]}
          extra={t.currentCompetitionHint}
        >
          <Select
            showSearch
            optionFilterProp='label'
            placeholder={t.operations.selectEvent}
            loading={busy}
            options={events.map(event => ({
              value: event.code,
              label: `${event.name} · ${event.code} · ${statusLabel(
                event.status,
              )}`,
              disabled: !!enabled && !['OPEN', 'CLOSED'].includes(event.status),
            }))}
          />
        </Form.Item>
        <Button
          type='primary'
          htmlType='submit'
          loading={busy}
          disabled={!settings}
        >
          {t.save}
        </Button>
      </Form>
      <Button loading={busy} onClick={() => reload()}>
        {t.reloadSettings}
      </Button>
    </section>
  );
}
