import I18N from '@src/lang/I18N';
import { Alert, Button, Checkbox, Form, Input, Select, message } from 'antd';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import { useEffect, useState } from 'react';

import styles from './index.module.less';
import { mutation, saveCompetitionPhases } from '../../service';
import type { Config } from '../../types';

dayjs.extend(utc);
const toInstant = (value: string) => dayjs(`${value}+08:00`).toISOString();
const t = I18N.carbonCompetition;
type Fields = {
  opensAt: string;
  closesAt: string;
  questionReleaseAt?: string;
  publishNotBefore?: string;
  enabled: boolean;
  confirmed: boolean;
};
export default function TaskSchedule({
  config,
  onSaved,
}: {
  config: Config;
  onSaved: () => Promise<void>;
}) {
  const [task, setTask] = useState('C_PRODUCT');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [form] = Form.useForm<Fields>();
  useEffect(() => {
    const phase = config.phases.find(p => p.code === task);
    form.resetFields();
    const local = (v?: string) =>
      v ? dayjs(v).utcOffset(480).format('YYYY-MM-DDTHH:mm:ss') : '';
    form.setFieldsValue({
      opensAt: local(phase?.opensAt),
      closesAt: local(phase?.closesAt),
      questionReleaseAt: local(phase?.questionReleaseAt),
      publishNotBefore: local(phase?.publishNotBefore),
      enabled: !!phase?.enabled,
      confirmed: !!phase?.confirmed,
    });
  }, [config, task, form]);
  return (
    <section className={styles.panel}>
      <Alert type='info' showIcon message={t.timelineConfigHint} />
      {task === 'E_CHECKIN' && (
        <Alert type='info' showIcon message={t.checkinExtendHint} />
      )}
      {error && <Alert type='error' message={error} />}
      <Select
        value={task}
        aria-label={t.scheduleNode}
        disabled={busy}
        onChange={setTask}
        options={[
          { value: 'REGISTRATION', label: t.registrationWindow },
          { value: 'TRAINING', label: t.training },
          { value: 'C_PRODUCT', label: t.productTask },
          { value: 'C_ENTERPRISE', label: t.enterpriseTask },
          { value: 'E_CHECKIN', label: t.checkinTask },
          { value: 'PRELIMINARY_REVIEW', label: t.preliminaryReview },
          { value: 'PRELIMINARY_PUBLISH', label: t.preliminaryAnnouncement },
          { value: 'FINAL', label: t.finalPreparation },
          { value: 'FINAL_PUBLISH', label: t.finalAnnouncement },
        ]}
      />
      <Form
        name='competitionSchedule'
        form={form}
        layout='vertical'
        disabled={busy}
        onFinish={async v => {
          setBusy(true);
          setError('');
          try {
            const phase = config.phases.find(p => p.code === task);
            await saveCompetitionPhases(config.id, {
              ...mutation(config.version),
              phases: [
                {
                  code: task,
                  version: phase?.version,
                  ...v,
                  opensAt: toInstant(v.opensAt),
                  closesAt: toInstant(v.closesAt),
                  questionReleaseAt: v.questionReleaseAt
                    ? toInstant(v.questionReleaseAt)
                    : null,
                  publishNotBefore: v.publishNotBefore
                    ? toInstant(v.publishNotBefore)
                    : null,
                },
              ],
            });
            await onSaved();
            message.success(t.saved);
          } catch (e) {
            setError(e instanceof Error ? e.message : t.failed);
          } finally {
            setBusy(false);
          }
        }}
      >
        <Form.Item
          name='opensAt'
          label={t.scheduleOpensAt}
          rules={[{ required: true }]}
        >
          <Input type='datetime-local' step={1} />
        </Form.Item>
        <Form.Item
          name='closesAt'
          label={t.scheduleClosesAt}
          dependencies={['opensAt']}
          rules={[
            { required: true },
            ({ getFieldValue }) => ({
              validator(_, value) {
                return !value ||
                  !getFieldValue('opensAt') ||
                  dayjs(value).isAfter(dayjs(getFieldValue('opensAt')))
                  ? Promise.resolve()
                  : Promise.reject(new Error(t.scheduleRangeInvalid));
              },
            }),
          ]}
        >
          <Input type='datetime-local' step={1} />
        </Form.Item>
        {task.startsWith('C_') && (
          <Form.Item
            name='questionReleaseAt'
            label={t.questionReleaseAt}
            rules={[{ required: true }]}
          >
            <Input type='datetime-local' step={1} />
          </Form.Item>
        )}
        {task.endsWith('_PUBLISH') && (
          <Form.Item
            name='publishNotBefore'
            label={t.publishNotBefore}
            rules={[{ required: true }]}
          >
            <Input type='datetime-local' step={1} />
          </Form.Item>
        )}
        <Form.Item name='enabled' valuePropName='checked'>
          <Checkbox>{t.activate}</Checkbox>
        </Form.Item>
        <Form.Item name='confirmed' valuePropName='checked'>
          <Checkbox>{t.confirmSchedule}</Checkbox>
        </Form.Item>
        <Button htmlType='submit' type='primary' loading={busy}>
          {t.save}
        </Button>
      </Form>
    </section>
  );
}
