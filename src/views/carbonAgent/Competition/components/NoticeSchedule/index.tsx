import I18N from '@src/lang/I18N';
import {
  Alert,
  Button,
  Card,
  Form,
  DatePicker,
  Modal,
  Space,
  Switch,
  Table,
  Tag,
} from 'antd';
import dayjs from 'dayjs';
import type { Dayjs } from 'dayjs';
import { useEffect, useState } from 'react';

import styles from './index.module.less';
import { beijingTime, call, mutation } from '../../service';
import type { Config, NoticeSchedule as Schedule } from '../../types';

const t = I18N.carbonCompetition;
const ui = t.noticeConfig;
const renderTemplate = (row: (typeof t.noticeTemplates)[number]) => (
  <p className={styles.copy}>{row.body}</p>
);
type ScheduleForm = {
  scheduledAt: Dayjs;
  expiresAt: Dayjs;
  enabled: boolean;
};

export default function NoticeSchedule({
  config,
  onSaved,
}: {
  config: Config;
  onSaved: () => Promise<void>;
}) {
  const [form] = Form.useForm<ScheduleForm>();
  const [editing, setEditing] = useState<Schedule>();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const schedules = (config.rules.notices || []).filter(
    row => row.event === 'CHECKIN_RANKING_UPDATED',
  );
  const templates = t.noticeTemplates;
  const edit = (row?: Schedule) => {
    setEditing(row);
    setError('');
    form.resetFields();
    form.setFieldsValue({
      scheduledAt: row ? dayjs(beijingTime(row.scheduledAt)) : undefined,
      expiresAt: row ? dayjs(beijingTime(row.expiresAt)) : undefined,
      enabled: row?.enabled ?? true,
    });
    setOpen(true);
  };
  useEffect(() => {
    setOpen(false);
    setError('');
    setSaved(false);
  }, [config.id]);
  const save = async (notices: Schedule[]) => {
    await call<Config>(`/${config.id}/notices/schedules`, {
      ...mutation(config.version),
      notices,
    });
    await onSaved();
    setSaved(true);
  };
  return (
    <section className={styles.panel}>
      <div className={styles.heading}>
        <div>
          <span className={styles.muted}>{ui.currentEvent}</span>
          <h3>{config.name}</h3>
        </div>
        <Tag>{ui.channels}</Tag>
      </div>
      {error && !open && <Alert type='error' showIcon message={error} />}
      {saved && <Alert type='success' showIcon message={ui.saved} />}
      <Card title={ui.templates}>
        <Table
          rowKey='id'
          dataSource={templates}
          pagination={false}
          scroll={{ x: 720 }}
          expandable={{
            expandedRowRender: renderTemplate,
          }}
          columns={[
            {
              title: ui.trigger,
              dataIndex: 'name',
              render: (name, row) => (
                <div>
                  <div>{name}</div>
                  <span className={styles.muted}>{row.id}</span>
                </div>
              ),
            },
            { title: ui.recipients, dataIndex: 'recipients' },
            {
              title: ui.timing,
              render: (_, row) => (
                <Tag
                  color={
                    row.event === 'CHECKIN_RANKING_UPDATED' ? 'blue' : 'green'
                  }
                >
                  {row.event === 'CHECKIN_RANKING_UPDATED'
                    ? ui.scheduled
                    : ui.immediate}
                </Tag>
              ),
            },
          ]}
        />
        <p className={styles.hint}>{ui.channelsHint}</p>
      </Card>
      <Card
        title={ui.rankingPlans}
        extra={
          <Button type='primary' disabled={busy} onClick={() => edit()}>
            {ui.add}
          </Button>
        }
      >
        <p className={styles.hint}>{ui.scheduleHint}</p>
        <Table<Schedule>
          rowKey='code'
          dataSource={[...schedules].sort((a, b) =>
            a.scheduledAt.localeCompare(b.scheduledAt),
          )}
          pagination={false}
          scroll={{ x: 640 }}
          locale={{ emptyText: ui.empty }}
          columns={[
            { title: ui.sendAt, dataIndex: 'scheduledAt', render: beijingTime },
            {
              title: ui.expiresAt,
              dataIndex: 'expiresAt',
              render: beijingTime,
            },
            {
              title: t.status,
              render: (_, row) => (
                <Tag color={row.enabled ? 'green' : undefined}>
                  {row.enabled ? ui.enabled : ui.disabled}
                </Tag>
              ),
            },
            {
              title: t.action,
              width: 160,
              render: (_, row) => (
                <Space>
                  <Button type='link' disabled={busy} onClick={() => edit(row)}>
                    {t.edit}
                  </Button>
                  <Button
                    type='link'
                    disabled={busy}
                    onClick={async () => {
                      setBusy(true);
                      setError('');
                      setSaved(false);
                      try {
                        await save(
                          schedules.map(item =>
                            item.code === row.code
                              ? { ...item, enabled: !item.enabled }
                              : item,
                          ),
                        );
                      } catch (e) {
                        setError(e instanceof Error ? e.message : t.failed);
                      } finally {
                        setBusy(false);
                      }
                    }}
                  >
                    {row.enabled ? ui.disable : ui.enable}
                  </Button>
                </Space>
              ),
            },
          ]}
        />
      </Card>
      <Modal
        title={editing ? ui.edit : ui.add}
        open={open}
        confirmLoading={busy}
        onCancel={() => {
          if (!busy) setOpen(false);
        }}
        onOk={() => form.submit()}
        okText={t.save}
        destroyOnClose
      >
        {error && <Alert type='error' showIcon message={error} />}
        <p className={styles.hint}>{ui.modalHint}</p>
        <Form
          form={form}
          layout='vertical'
          disabled={busy}
          onFinish={async values => {
            setBusy(true);
            setError('');
            setSaved(false);
            try {
              const row: Schedule = {
                code: editing?.code || crypto.randomUUID().replace(/-/g, ''),
                event: 'CHECKIN_RANKING_UPDATED',
                taskCode: 'E_CHECKIN',
                templateCode: 'SMS_512543386',
                scheduledAt: new Date(
                  `${values.scheduledAt.format('YYYY-MM-DDTHH:mm:ss')}+08:00`,
                ).toISOString(),
                expiresAt: new Date(
                  `${values.expiresAt.format('YYYY-MM-DDTHH:mm:ss')}+08:00`,
                ).toISOString(),
                enabled: values.enabled,
              };
              await save([
                ...schedules.filter(item => item.code !== row.code),
                row,
              ]);
              setOpen(false);
            } catch (e) {
              setError(e instanceof Error ? e.message : t.failed);
            } finally {
              setBusy(false);
            }
          }}
        >
          <Form.Item
            name='scheduledAt'
            label={ui.sendAt}
            rules={[{ required: true, message: ui.timeRequired }]}
          >
            <DatePicker
              showTime
              format='YYYY-MM-DD HH:mm:ss'
              className={styles.time}
            />
          </Form.Item>
          <Form.Item
            name='expiresAt'
            label={ui.expiresAt}
            extra={ui.expiryHint}
            dependencies={['scheduledAt']}
            rules={[
              { required: true, message: ui.timeRequired },
              ({ getFieldValue }) => ({
                validator(_, value: Dayjs) {
                  const start = getFieldValue('scheduledAt') as Dayjs;
                  return !value || !start || value.isAfter(start)
                    ? Promise.resolve()
                    : Promise.reject(new Error(ui.expiryInvalid));
                },
              }),
            ]}
          >
            <DatePicker
              showTime
              format='YYYY-MM-DD HH:mm:ss'
              className={styles.time}
            />
          </Form.Item>
          <Form.Item name='enabled' label={ui.enabled} valuePropName='checked'>
            <Switch />
          </Form.Item>
        </Form>
      </Modal>
    </section>
  );
}
