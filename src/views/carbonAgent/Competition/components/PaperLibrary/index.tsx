import I18N from '@src/lang/I18N';
import {
  Alert,
  Button,
  Form,
  Input,
  InputNumber,
  Modal,
  message,
  Select,
  Space,
  Table,
  Upload,
} from 'antd';
import { useCallback, useEffect, useState } from 'react';

import PaperScoringRule from './components/PaperScoringRule';
import styles from './index.module.less';
import {
  canCompetition,
  deleteCompetitionPaper,
  getCompetitionPaperDownload,
  getCompetitionPaperRule,
  getCompetitionPapers,
  mutation,
  saveCompetitionPaper,
  setCompetitionPaperActive,
  statusLabel,
  uploadCompetitionPaper,
} from '../../service';
import type { Page, Paper, PaperRule } from '../../types';

const t = I18N.carbonCompetition;
const trackLabels: Record<string, string> = {
  ENTERPRISE: t.enterprise,
  INDIVIDUAL: t.individual,
  BOTH: t.bothTracks,
};
type Props = { id: string };
export default function PaperLibrary({ id }: Props) {
  const editable = canCompetition('paper:edit');
  const [data, setData] = useState<Page<Paper>>();
  const [keyword, setKeyword] = useState('');
  const [fileNames, setFileNames] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState<Paper | null>();
  const [rule, setRule] = useState<{ detail: PaperRule; paper: Paper }>();
  const [form] = Form.useForm<Paper>();
  const load = useCallback(
    async (pageNum = 1, search = '') => {
      setData(
        await getCompetitionPapers(id, {
          pageNum,
          pageSize: 20,
          keyword: search,
        }),
      );
    },
    [id],
  );
  const run = async (action: () => Promise<unknown>) => {
    setBusy(true);
    setError('');
    try {
      await action();
    } catch (e) {
      setError(e instanceof Error ? e.message : t.failed);
    } finally {
      setBusy(false);
    }
  };
  useEffect(() => {
    run(() => load());
  }, [load]);
  const download = async (row: Paper, taskCode: string) => {
    const result = await getCompetitionPaperDownload(id, row.id, taskCode);
    window.location.assign(result.url);
  };
  return (
    <section className={styles.panel}>
      {error && <Alert type='error' showIcon message={error} />}
      <Alert
        type='info'
        message={t.paperHint}
        description={t.operations.downloadedTeamsHint}
      />
      <div className={styles.toolbar}>
        <Input.Search
          className={styles.search}
          value={keyword}
          onChange={e => setKeyword(e.target.value)}
          onSearch={() => run(() => load(1, keyword))}
          placeholder={t.operations.paperSearch}
        />
        {editable && (
          <Button
            type='primary'
            onClick={() => {
              form.resetFields();
              setFileNames({});
              form.setFieldsValue({
                packageVersion: 1,
                packageCode: crypto.randomUUID(),
                trackScope: 'BOTH',
              });
              setEditing(null);
            }}
          >
            {t.operations.paperPair}
          </Button>
        )}
        <Button
          loading={busy}
          onClick={() => run(() => load(data?.pageNum, keyword))}
        >
          {t.retry}
        </Button>
      </div>
      <Table<Paper>
        rowKey='id'
        loading={busy}
        dataSource={data?.rows}
        scroll={{ x: 1000 }}
        pagination={{
          current: data?.pageNum,
          pageSize: 20,
          total: data?.total,
          onChange: page => run(() => load(page, keyword)),
        }}
        columns={[
          {
            title: t.operations.productTitle,
            width: 220,
            render: (_, row) => (
              <Button
                type='link'
                className={styles.paperLink}
                onClick={() => run(() => download(row, 'C_PRODUCT'))}
              >
                {row.productTitle}
              </Button>
            ),
          },
          {
            title: t.operations.enterpriseTitle,
            width: 220,
            render: (_, row) => (
              <Button
                type='link'
                className={styles.paperLink}
                onClick={() => run(() => download(row, 'C_ENTERPRISE'))}
              >
                {row.enterpriseTitle}
              </Button>
            ),
          },
          {
            title: t.trackScope,
            width: 130,
            render: (_: unknown, row: Paper) =>
              trackLabels[row.trackScope] || row.trackScope,
          },
          {
            title: t.status,
            width: 90,
            render: (_: unknown, row: Paper) => statusLabel(row.status),
          },
          { title: t.downloadedTeams, dataIndex: 'assignedTeams', width: 110 },
          {
            title: t.action,
            width: 230,
            fixed: 'right',
            render: (_, row) => (
              <Space wrap>
                {editable && (
                  <>
                    <Button
                      disabled={row.status !== 'DRAFT'}
                      onClick={() => {
                        form.setFieldsValue(row);
                        setFileNames({ product: t.saved, enterprise: t.saved });
                        setEditing(row);
                      }}
                    >
                      {t.edit}
                    </Button>
                    <Button
                      onClick={() =>
                        run(async () => {
                          await setCompetitionPaperActive(
                            id,
                            row.id,
                            row.status !== 'ACTIVE',
                            mutation(row.version),
                          );
                          await load(data?.pageNum, keyword);
                        })
                      }
                    >
                      {row.status === 'ACTIVE' ? t.disable : t.activate}
                    </Button>
                  </>
                )}
                {editable && (
                  <Button
                    type='link'
                    danger
                    onClick={() =>
                      Modal.confirm({
                        title: t.operations.deletePaper,
                        content: t.operations.deletePaperHint,
                        onOk: async () => {
                          try {
                            await deleteCompetitionPaper(id, row);
                            await load(1, keyword);
                          } catch (e) {
                            message.error(
                              e instanceof Error ? e.message : t.failed,
                            );
                            throw e;
                          }
                        },
                      })
                    }
                  >
                    {t.operations.deletePaper}
                  </Button>
                )}
                {canCompetition('paper:score') && (
                  <Button
                    onClick={() =>
                      run(async () => {
                        const r = await getCompetitionPaperRule(id, row.id);
                        setRule({ detail: r, paper: row });
                      })
                    }
                  >
                    {t.privateRule}
                  </Button>
                )}
              </Space>
            ),
          },
        ]}
      />
      <Modal
        open={editing !== undefined}
        title={editing ? t.edit : t.operations.paperPair}
        okText={editing ? t.save : t.operations.addAndPublish}
        confirmLoading={busy}
        onCancel={() => setEditing(undefined)}
        onOk={() =>
          run(async () => {
            const values = await form.validateFields();
            await saveCompetitionPaper(
              id,
              { ...mutation(editing?.version), ...values },
              editing?.id,
            );
            setEditing(undefined);
            await load(data?.pageNum, keyword);
          })
        }
      >
        {error && <Alert type='error' showIcon message={error} />}
        <Form form={form} layout='vertical' className={styles.form}>
          <Form.Item
            name='packageCode'
            hidden
            label={t.code}
            rules={[{ required: true, pattern: /^[A-Za-z0-9_-]{1,64}$/ }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name='packageVersion'
            hidden
            label={t.version}
            rules={[{ required: true }]}
          >
            <InputNumber min={1} precision={0} />
          </Form.Item>
          <Form.Item
            name='trackScope'
            label={t.trackScope}
            rules={[{ required: true }]}
          >
            <Select
              options={[
                { value: 'ENTERPRISE', label: t.enterprise },
                { value: 'INDIVIDUAL', label: t.individual },
                { value: 'BOTH', label: t.bothTracks },
              ]}
            />
          </Form.Item>
          {(['product', 'enterprise'] as const).map(kind => (
            <div key={kind}>
              <Form.Item
                name={`${kind}Title`}
                label={
                  kind === 'product'
                    ? t.operations.productTitle
                    : t.operations.enterpriseTitle
                }
                rules={[{ required: true, max: 200 }]}
              >
                <Input />
              </Form.Item>
              <Form.Item
                name={`${kind}FileKey`}
                label={
                  kind === 'product'
                    ? t.operations.productAttachment
                    : t.operations.enterpriseAttachment
                }
                rules={[{ required: true }]}
              >
                <Input type='hidden' />
              </Form.Item>
              <p>{fileNames[kind] || t.operations.chooseAttachment}</p>
              <Upload
                accept='.pdf,.zip,.docx,.xlsx'
                showUploadList={false}
                beforeUpload={file => {
                  run(async () => {
                    const body = new FormData();
                    body.append('file', file);
                    body.append('requestId', crypto.randomUUID());
                    body.append(
                      'category',
                      kind === 'product' ? 'PAPER_PRODUCT' : 'PAPER_ENTERPRISE',
                    );
                    const result = await uploadCompetitionPaper(id, body);
                    form.setFieldValue(`${kind}FileKey`, result.fileKey);
                    setFileNames(previous => ({
                      ...previous,
                      [kind]: file.name,
                    }));
                  });
                  return false;
                }}
              >
                <Button disabled={busy}>{t.upload}</Button>
              </Upload>
            </div>
          ))}
        </Form>
      </Modal>
      {rule && (
        <PaperScoringRule
          id={id}
          rule={rule.detail}
          paper={rule.paper}
          onCancel={() => setRule(undefined)}
          onSaved={() => {
            setRule(undefined);
            run(() => load(data?.pageNum, keyword));
          }}
        />
      )}
    </section>
  );
}
