import {
  Alert,
  Button,
  DatePicker,
  Form,
  Input,
  Modal,
  Popconfirm,
  Space,
  Table,
  Tag,
  message,
} from 'antd';
import type { TableColumnsType } from 'antd';
import dayjs, { Dayjs } from 'dayjs';
import { useCallback, useEffect, useRef, useState } from 'react';
import Permission from '@/utils/permission';
import {
  changeNotice,
  getNoticePage,
  saveNotice,
  UpdateNotice,
} from './service';
import styles from './index.module.less';

type NoticeForm = Omit<UpdateNotice, 'publishTime'> & { publishTime: Dayjs };
const statusLabels = ['草稿', '已发布', '已撤下'];

/** 兼容接口返回的 ISO 时间和普通时间字符串，列表统一按本地时间展示。 */
const renderTime = (value?: string) => {
  const time = value ? dayjs(value) : undefined;
  return time?.isValid() ? time.format('YYYY-MM-DD HH:mm:ss') : '—';
};

/** 简单公告维护，状态操作由后端管理权限和条件更新共同校验。 */
export default function CcdbUpdateNotice() {
  const [form] = Form.useForm<NoticeForm>();
  const [rows, setRows] = useState<UpdateNotice[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<UpdateNotice>();
  const loadVersion = useRef(0);
  const load = useCallback(async () => {
    const version = ++loadVersion.current;
    setLoading(true);
    setFailed(false);
    try {
      const res = await getNoticePage(page, 10);
      if (version !== loadVersion.current) return;
      setRows(res.data.data.list);
      setTotal(res.data.data.total);
    } catch {
      if (version === loadVersion.current) setFailed(true);
    } finally {
      if (version === loadVersion.current) setLoading(false);
    }
  }, [page]);
  useEffect(() => {
    load();
  }, [load]);
  const edit = (row?: UpdateNotice) => {
    setEditing(row);
    form.resetFields();
    form.setFieldsValue(
      row
        ? { ...row, publishTime: dayjs(row.publishTime) }
        : { publishTime: dayjs() },
    );
    setOpen(true);
  };
  const save = async () => {
    try {
      const values = await form.validateFields();
      setSaving(true);
      await saveNotice({
        id: editing?.id,
        title: values.title.trim(),
        content: values.content.trim(),
        publishTime: values.publishTime.format('YYYY-MM-DD HH:mm:ss'),
      });
      message.success('已保存');
      setOpen(false);
      await load();
    } catch {
      // 字段错误由 Form 展示，接口错误沿用统一请求提示；保留输入供重试。
    } finally {
      setSaving(false);
    }
  };
  const change = async (
    row: UpdateNotice,
    action: 'publish' | 'withdraw' | 'delete',
  ) => {
    if (row.id === undefined) return;
    await changeNotice(row.id, action);
    message.success('操作成功');
    await load();
  };
  const columns: TableColumnsType<UpdateNotice> = [
    { title: '标题', dataIndex: 'title', ellipsis: true },
    {
      title: '公告日期',
      dataIndex: 'publishTime',
      width: 190,
      render: renderTime,
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 100,
      render: (value: number) => (
        <Tag color={value === 1 ? 'green' : undefined}>
          {statusLabels[value]}
        </Tag>
      ),
    },
    {
      title: '更新时间',
      dataIndex: 'updateTime',
      width: 190,
      render: renderTime,
    },
    {
      title: '操作',
      width: 260,
      render: (_, row) => (
        <Space size={4} className={styles.actions}>
          <Button
            type='link'
            onClick={() =>
              Modal.info({
                title: row.title,
                width: 640,
                content: <div className={styles.content}>{row.content}</div>,
              })
            }
          >
            查看
          </Button>
          <Permission flag='ccdb:notice:edit'>
            {row.status === 1 ? (
              <Popconfirm
                title='撤下后前台将不再展示，确认撤下？'
                onConfirm={() => change(row, 'withdraw')}
              >
                <Button type='link'>撤下</Button>
              </Popconfirm>
            ) : (
              <Space size={4}>
                <Button type='link' onClick={() => edit(row)}>
                  编辑
                </Button>
                <Popconfirm
                  title='确认发布此公告？'
                  onConfirm={() => change(row, 'publish')}
                >
                  <Button type='link'>发布</Button>
                </Popconfirm>
                <Popconfirm
                  title='确认删除此公告？'
                  onConfirm={() => change(row, 'delete')}
                >
                  <Button danger type='link'>
                    删除
                  </Button>
                </Popconfirm>
              </Space>
            )}
          </Permission>
        </Space>
      ),
    },
  ];
  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h2>因子更新通知</h2>
          <p>发布后展示在碳云因子库，已发布内容需先撤下再编辑。</p>
        </div>
        <Permission flag='ccdb:notice:edit'>
          <Button type='primary' onClick={() => edit()}>
            新增通知
          </Button>
        </Permission>
      </div>
      {failed && (
        <Alert
          type='error'
          message='通知加载失败'
          action={<Button onClick={load}>重试</Button>}
        />
      )}
      <Table
        rowKey='id'
        loading={loading}
        columns={columns}
        dataSource={rows}
        scroll={{ x: 900 }}
        pagination={{
          current: page,
          pageSize: 10,
          total,
          showSizeChanger: false,
          onChange: setPage,
        }}
      />
      <Modal
        title={editing ? '编辑通知' : '新增通知'}
        open={open}
        confirmLoading={saving}
        onOk={save}
        onCancel={() => setOpen(false)}
        width={720}
        forceRender
      >
        <Form form={form} layout='vertical' preserve={false}>
          <Form.Item
            label='标题'
            name='title'
            rules={[
              { required: true, whitespace: true, message: '请输入标题' },
            ]}
          >
            <Input maxLength={200} showCount />
          </Form.Item>
          <Form.Item
            label='公告日期'
            name='publishTime'
            rules={[{ required: true, message: '请选择日期' }]}
          >
            <DatePicker showTime />
          </Form.Item>
          <Form.Item
            label='正文'
            name='content'
            rules={[
              { required: true, whitespace: true, message: '请输入正文' },
            ]}
          >
            <Input.TextArea rows={10} maxLength={20000} showCount />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
