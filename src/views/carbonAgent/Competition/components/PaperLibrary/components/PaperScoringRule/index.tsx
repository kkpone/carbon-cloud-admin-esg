import I18N from '@src/lang/I18N';
import {
  Alert,
  AutoComplete,
  Button,
  Form,
  Input,
  InputNumber,
  Modal,
  Select,
  Tag,
  message,
} from 'antd';
import { useState } from 'react';

import styles from './index.module.less';
import { mutation, saveCompetitionPaperRule } from '../../../../service';
import type { Paper, PaperRule, ReferenceRule } from '../../../../types';

const t = I18N.carbonCompetition;
const copy = t.paperScoring;
const tasks = ['productRule', 'enterpriseRule'] as const;
const units = ['gCO2e', 'kgCO2e', 'tCO2e'].map(value => ({ value }));
type Fields = {
  answerNo: number;
  productRule: ReferenceRule;
  enterpriseRule: ReferenceRule;
  reason: string;
};
type Props = {
  id: string;
  rule: PaperRule;
  paper: Paper;
  onCancel: () => void;
  onSaved: () => void;
};

export default function PaperScoringRule({
  id,
  rule,
  paper,
  onCancel,
  onSaved,
}: Props) {
  const [form] = Form.useForm<Fields>();
  const productMetric = Form.useWatch(['productRule', 'metric'], form);
  const enterpriseMetric = Form.useWatch(['enterpriseRule', 'metric'], form);
  const [saving, setSaving] = useState<'draft' | 'confirm'>();
  const [error, setError] = useState('');
  const save = async (confirmed: boolean) => {
    try {
      await form.validateFields(confirmed ? undefined : ['reason']);
    } catch {
      return;
    }
    const values = form.getFieldsValue();
    setSaving(confirmed ? 'confirm' : 'draft');
    setError('');
    try {
      await saveCompetitionPaperRule(id, rule.paperId, {
        ...mutation(rule.version),
        rules: rule.structureScoring
          ? { answerNo: values.answerNo }
          : {
              productRule: values.productRule,
              enterpriseRule: values.enterpriseRule,
            },
        reason: values.reason.trim(),
        confirmed,
      });
      message.success(confirmed ? copy.confirmedSuccess : copy.draftSuccess);
      onSaved();
    } catch (e) {
      setError(e instanceof Error ? e.message : t.failed);
    } finally {
      setSaving(undefined);
    }
  };
  return (
    <Modal
      open
      width={840}
      title={t.privateRule}
      onCancel={onCancel}
      closable={!saving}
      maskClosable={!saving}
      keyboard={!saving}
      footer={[
        <Button key='cancel' disabled={!!saving} onClick={onCancel}>
          {t.cancel}
        </Button>,
        <Button
          key='draft'
          disabled={!!saving}
          loading={saving === 'draft'}
          onClick={() => save(false)}
        >
          {copy.saveDraft}
        </Button>,
        <Button
          key='confirm'
          type='primary'
          disabled={!!saving}
          loading={saving === 'confirm'}
          onClick={() => save(true)}
        >
          {copy.confirm}
        </Button>,
      ]}
    >
      <div className={styles.body}>
        <div className={styles.summary}>
          <Tag color={rule.status === 'CONFIRMED' ? 'cyan' : 'default'}>
            {rule.status === 'CONFIRMED' ? copy.confirmed : copy.draft}
          </Tag>
          <span>{copy.privateHint}</span>
        </div>
        <p className={styles.intro}>
          {rule.structureScoring ? copy.structureIntro : copy.intro}
        </p>
        {error && <Alert showIcon type='error' message={error} />}
        <Form
          form={form}
          layout='vertical'
          initialValues={rule.rules}
          disabled={!!saving}
        >
          {rule.structureScoring ? (
            <Form.Item
              name='answerNo'
              label={copy.answerSet}
              rules={[{ required: true }]}
            >
              <Select
                options={Array.from({ length: 10 }, (_, i) => ({
                  value: i + 1,
                  label: copy.answerTitles[i],
                }))}
              />
            </Form.Item>
          ) : (
            <div className={styles.tasks}>
              {tasks.map((key, index) => (
                <section key={key} className={styles.task}>
                  <header className={styles.heading}>
                    <span className={styles.number}>{index + 1}</span>
                    <div>
                      <h3>
                        {key === 'productRule'
                          ? t.productTask
                          : t.enterpriseTask}
                      </h3>
                      <p>
                        {key === 'productRule'
                          ? paper.productTitle
                          : paper.enterpriseTitle}
                      </p>
                    </div>
                  </header>
                  <Form.Item
                    name={[key, 'metric']}
                    label={copy.metric}
                    rules={[
                      { required: true, message: copy.metricRequired },
                      {
                        type: 'enum',
                        enum: ['totalEmission', 'intensity'],
                        message: copy.metricRequired,
                      },
                    ]}
                  >
                    <Select
                      placeholder={copy.metricPlaceholder}
                      options={[
                        { value: 'totalEmission', label: copy.totalEmission },
                        { value: 'intensity', label: copy.intensity },
                      ]}
                    />
                  </Form.Item>
                  <Form.Item
                    name={[key, 'referenceValue']}
                    label={copy.answer}
                    extra={copy.answerHint}
                    rules={[
                      { required: true, message: copy.answerRequired },
                      {
                        type: 'number',
                        min: Number.MIN_VALUE,
                        message: copy.answerPositive,
                      },
                    ]}
                  >
                    <InputNumber
                      className={styles.input}
                      placeholder={copy.answerPlaceholder}
                    />
                  </Form.Item>
                  <Form.Item
                    name={[key, 'unit']}
                    label={copy.unit}
                    dependencies={[[key, 'metric']]}
                    extra={copy.unitHint}
                    rules={[
                      {
                        required: true,
                        whitespace: true,
                        message: copy.unitRequired,
                      },
                      ({ getFieldValue }) => ({
                        validator: (_rule, value: string) =>
                          getFieldValue([key, 'metric']) === 'totalEmission' &&
                          value &&
                          !units.some(unit => unit.value === value)
                            ? Promise.reject(new Error(copy.totalUnitRequired))
                            : Promise.resolve(),
                      }),
                    ]}
                    normalize={(value: string) => value?.trim()}
                  >
                    {(key === 'productRule'
                      ? productMetric
                      : enterpriseMetric) === 'totalEmission' ? (
                      <Select
                        options={units}
                        placeholder={copy.unitPlaceholder}
                      />
                    ) : (
                      <AutoComplete
                        options={units}
                        placeholder={copy.unitPlaceholder}
                      />
                    )}
                  </Form.Item>
                </section>
              ))}
            </div>
          )}
          <Form.Item
            name='reason'
            label={copy.reason}
            rules={[
              {
                required: true,
                whitespace: true,
                message: copy.reasonRequired,
              },
            ]}
          >
            <Input.TextArea
              autoSize={{ minRows: 2, maxRows: 4 }}
              placeholder={copy.reasonPlaceholder}
            />
          </Form.Item>
        </Form>
        <div className={styles.nextStep}>
          <strong>{copy.nextTitle}</strong>
          <p>{copy.nextHint}</p>
          <p>{copy.draftHint}</p>
        </div>
      </div>
    </Modal>
  );
}
