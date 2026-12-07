import I18N from '@src/lang/I18N';
import {
  Alert,
  Button,
  Checkbox,
  Form,
  Input,
  InputNumber,
  Tag,
  message,
} from 'antd';
import { useEffect, useState } from 'react';

import styles from './index.module.less';
import {
  confirmCompetitionRules,
  mutation,
  saveCompetitionConfig,
} from '../../../../service';
import type { Config } from '../../../../types';

const t = I18N.carbonCompetition;
type Fields = {
  winners?: number;
  override: boolean;
  reason: string;
};
export function ScoreRuleStatus({
  config,
  onConfigure,
}: {
  config: Config;
  onConfigure?: () => void;
}) {
  const groups = config.rules.confirmedGroups || [];
  const statuses = [
    {
      key: 'C_SCORE',
      label: t.ruleSetup.cLabel,
      ready:
        groups.includes('C_SCORE') &&
        config.rules.cScore?.enterpriseAlgorithm === 'C_RUBRIC_30_V2' &&
        config.rules.cScore?.individualAlgorithm === 'C_RUBRIC_30_V2',
    },
    {
      key: 'E_SCORE',
      label: t.ruleSetup.eLabel,
      ready:
        groups.includes('E_SCORE') &&
        config.rules.eScore?.algorithm === 'DAILY_AVERAGE_LINEAR_V2',
    },
    {
      key: 'RANKING',
      label: t.ruleSetup.rankingLabel,
      ready: groups.includes('RANKING'),
    },
  ];
  return (
    <div className={styles.readiness}>
      <div>
        <strong>{t.ruleSetup.readinessTitle}</strong>
        <div className={styles.statuses}>
          {statuses.map(item => (
            <span key={item.key}>
              {item.label}
              <Tag color={item.ready ? 'cyan' : 'orange'}>
                {item.ready ? t.ruleSetup.confirmed : t.ruleSetup.pending}
              </Tag>
            </span>
          ))}
        </div>
        <p>{t.ruleSetup.readinessHint}</p>
      </div>
      {onConfigure && <Button onClick={onConfigure}>{t.ruleSetup.open}</Button>}
    </div>
  );
}
export default function ScoreRules({
  config,
  onSaved,
}: {
  config: Config;
  onSaved: () => Promise<void>;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [form] = Form.useForm<Fields>();
  useEffect(() => {
    const r = config.rules;
    form.setFieldsValue({
      winners: r.ranking?.individualWinnerCount,
      override: r.cScore?.autoOverridePolicy === 'REASON_REQUIRED',
    });
  }, [config, form]);
  return (
    <section className={styles.panel}>
      <ScoreRuleStatus config={config} />
      {error && <Alert type='error' showIcon message={error} />}
      <div className={styles.policyCards}>
        {[
          { title: t.ruleSetup.cLabel, text: t.preliminary.fixedScorePolicy },
          { title: t.ruleSetup.eLabel, text: t.preliminary.fixedEPolicy },
          {
            title: t.ruleSetup.rankingLabel,
            text: t.preliminary.fixedTiePolicy,
          },
        ].map(item => (
          <section className={styles.policy} key={item.title}>
            <h3>{item.title}</h3>
            <p>{item.text}</p>
          </section>
        ))}
      </div>
      <Form
        form={form}
        layout='vertical'
        disabled={busy}
        onFinish={async v => {
          setBusy(true);
          setError('');
          try {
            const next = await saveCompetitionConfig(config.id, {
              ...mutation(config.version),
              name: config.name,
              status: config.status,
              carbonCompanyId: config.carbonCompanyId,
              publicContent: config.publicContent,
              rules: {
                ...config.rules,
                cScore: {
                  enterpriseAlgorithm: 'C_RUBRIC_30_V2',
                  individualAlgorithm: 'C_RUBRIC_30_V2',
                  individualProductMax: 30,
                  individualEnterpriseMax: 30,
                  missingSubmissionPolicy: 'REGISTERED_CUTOFF_ZERO',
                  autoOverridePolicy: v.override
                    ? 'REASON_REQUIRED'
                    : undefined,
                },
                eScore: {
                  algorithm: 'DAILY_AVERAGE_LINEAR_V2',
                  maximum: 40,
                  individualMaximum: 40,
                },
                ranking: {
                  enterprisePromotionCount: 10,
                  individualWinnerCount: v.winners,
                  tiePolicy: 'SCORE_TIEBREAK_INCLUDE_ALL_V2',
                  unboundPolicy: 'VERIFIED_ONLY',
                  eligibilityPolicy: 'REVIEWED_EXCLUSION',
                },
              },
            });
            await confirmCompetitionRules(config.id, {
              ...mutation(next.version),
              ruleVersion: next.ruleVersion,
              groups: Array.from(
                new Set([
                  ...(config.rules.confirmedGroups || []).filter(
                    group => !['C_SCORE', 'E_SCORE', 'RANKING'].includes(group),
                  ),
                  'C_SCORE',
                  'E_SCORE',
                  ...(v.winners ? ['RANKING'] : []),
                ]),
              ),
              reason: v.reason.trim(),
            });
            await onSaved();
            form.setFieldValue('reason', '');
            message.success(t.ruleSetup.saved);
          } catch (e) {
            setError(e instanceof Error ? e.message : t.failed);
            // Reload versions if saving succeeded but confirmation failed.
            await onSaved();
          } finally {
            setBusy(false);
          }
        }}
      >
        <div className={styles.rules}>
          <Form.Item
            name='winners'
            label={t.individualWinners}
            extra={t.ruleSetup.winnersHint}
          >
            <InputNumber min={1} precision={0} />
          </Form.Item>
          <Form.Item name='override' valuePropName='checked'>
            <Checkbox>{t.allowOverride}</Checkbox>
          </Form.Item>
        </div>
        <Form.Item
          name='reason'
          label={t.ruleSetup.reason}
          extra={t.ruleSetup.reasonHint}
          rules={[
            {
              required: true,
              whitespace: true,
              message: t.ruleSetup.reasonRequired,
            },
          ]}
        >
          <Input.TextArea
            rows={2}
            maxLength={1000}
            placeholder={t.ruleSetup.reasonPlaceholder}
          />
        </Form.Item>
        <Button type='primary' htmlType='submit' loading={busy}>
          {t.saveScoreRules}
        </Button>
      </Form>
    </section>
  );
}
