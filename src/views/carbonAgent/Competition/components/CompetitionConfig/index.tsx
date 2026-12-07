import I18N from '@src/lang/I18N';
import {
  Button,
  Card,
  Checkbox,
  Form,
  Input,
  message,
  Space,
  Upload,
} from 'antd';
import { useEffect, useState } from 'react';

import style from './index.module.less';
import { beijingTime, call, mutation } from '../../service';
import type { Config } from '../../types';

const t = I18N.carbonCompetition;
type ConfigFields = {
  name: string;
  bannerSubtitle: string;
  backgroundText: string;
  publicRuleText: string;
  inviteCutoff: string;
  accountCutoff: string;
};
type Props = {
  config: Config;
  busy: boolean;
  run: (operation: () => Promise<unknown>) => Promise<void>;
  onSaved: () => Promise<void>;
};
export default function CompetitionConfig({
  config: savedConfig,
  busy,
  run,
  onSaved,
}: Props) {
  const { id } = savedConfig;
  const [form] = Form.useForm<ConfigFields>();
  const [enabled, setEnabled] = useState(false);
  const [contentFiles, setContentFiles] = useState<{
    groupQrFileKey?: string;
    assistantQrFileKey?: string;
  }>({});
  useEffect(() => {
    const c = savedConfig;
    const local = (value?: string) =>
      value ? beijingTime(value).replace(' ', 'T') : '';
    form.setFieldsValue({
      name: c.name,
      bannerSubtitle: c.publicContent.bannerSubtitle,
      backgroundText: c.publicContent.backgroundText,
      publicRuleText: c.publicContent.publicRuleText,
      inviteCutoff: local(c.rules.invite.inviteRecordedBefore),
      accountCutoff: local(c.rules.invite.accountRegisteredBefore),
    });
    setContentFiles({
      groupQrFileKey: c.publicContent.groupQrFileKey,
      assistantQrFileKey: c.publicContent.assistantQrFileKey,
    });
    setEnabled(c.status === 'OPEN');
  }, [savedConfig, form]);
  async function saveConfig() {
    const config = savedConfig;
    const v = await form.validateFields();
    let status = 'CLOSED';
    if (enabled) status = 'OPEN';
    else if (config.status === 'DRAFT') status = 'DRAFT';
    await call<Config>(`/${id}/config`, {
      ...mutation(config.version),
      name: v.name,
      status,
      publicContent: {
        ...config.publicContent,
        ...contentFiles,
        bannerSubtitle: v.bannerSubtitle,
        backgroundText: v.backgroundText,
        publicRuleText: v.publicRuleText,
      },
      rules: {
        ...config.rules,
        invite: {
          ...config.rules.invite,
          inviteRecordedBefore: v.inviteCutoff
            ? new Date(`${v.inviteCutoff}+08:00`).toISOString()
            : null,
          accountRegisteredBefore: v.accountCutoff
            ? new Date(`${v.accountCutoff}+08:00`).toISOString()
            : null,
        },
      },
    });
    await onSaved();
    message.success(t.saved);
  }

  return (
    <Card>
      <Form form={form} layout='vertical' className={style.form}>
        <section className={style.section}>
          <h3>{t.ui.basicInformation}</h3>
          <p className={style.hint}>{t.operations.contentHint}</p>
          <div className={style.fields}>
            <Form.Item
              name='name'
              label={t.operations.configName}
              rules={[{ required: true, max: 200 }]}
            >
              <Input />
            </Form.Item>
            <Form.Item
              name='bannerSubtitle'
              label={t.operations.configSubtitle}
            >
              <Input />
            </Form.Item>
            <Form.Item name='backgroundText' label={t.introBackground}>
              <Input.TextArea rows={3} />
            </Form.Item>
            <Form.Item
              name='publicRuleText'
              label={t.operations.configSupplement}
            >
              <Input.TextArea rows={5} />
            </Form.Item>
          </div>
        </section>
        <section className={style.section}>
          <h3>{t.ui.invitationStatisticsCutoffs}</h3>
          <p className={style.hint}>{t.ui.invitationStatisticsHint}</p>
          <div className={style.fields}>
            <Form.Item name='inviteCutoff' label={t.inviteCutoff}>
              <Input type='datetime-local' step={1} />
            </Form.Item>
            <Form.Item name='accountCutoff' label={t.accountCutoff}>
              <Input type='datetime-local' step={1} />
            </Form.Item>
          </div>
        </section>
        <section className={style.section}>
          <h3>{t.benefit}</h3>
          <p className={style.benefit}>{t.operations.signupBenefit}</p>
        </section>
        <section className={style.section}>
          <h3>{t.ui.contactEntries}</h3>
          <div className={style.fields}>
            {(['groupQrFileKey', 'assistantQrFileKey'] as const).map(key => (
              <Form.Item
                key={key}
                label={key === 'groupQrFileKey' ? t.groupQr : t.assistantQr}
              >
                <Upload
                  accept='.png,.jpg,.jpeg'
                  showUploadList={false}
                  beforeUpload={file => {
                    run(async () => {
                      const data = new FormData();
                      data.append('file', file);
                      data.append('requestId', crypto.randomUUID());
                      data.append('category', 'CONTENT');
                      const result = await call<{ fileKey: string }>(
                        `/${id}/files/upload`,
                        data,
                      );
                      setContentFiles(previous => ({
                        ...previous,
                        [key]: result.fileKey,
                      }));
                    });
                    return false;
                  }}
                >
                  <Button>{contentFiles[key] ? t.edit : t.upload}</Button>
                </Upload>
              </Form.Item>
            ))}
          </div>
        </section>
        <Space className={style.actions}>
          <Checkbox
            checked={enabled}
            onChange={e => setEnabled(e.target.checked)}
          >
            {t.open}
          </Checkbox>
          <Button type='primary' loading={busy} onClick={() => run(saveConfig)}>
            {t.save}
          </Button>
        </Space>
      </Form>
    </Card>
  );
}
