import { Form, FormGrid, FormItem, FormLayout, Input } from '@formily/antd-v5';
import { createForm } from '@formily/core';
import { createSchemaField } from '@formily/react';
import { Button, Modal } from 'antd';
import dayjs from 'dayjs';
import { useEffect, useMemo, useState } from 'react';

import { getProcessExport } from '@/views/lifecycleDatabase/lifecycleDatabaseInfo/service';

import { schema } from './schemas';

export const randomString = () => {
  return `${dayjs().get('year')}${dayjs().get('M') + 1}${dayjs().get(
    'D',
  )}${dayjs().get('h')}${dayjs().get('minute')}${dayjs().get('s')}${dayjs().get(
    'millisecond',
  )}`;
};

const SchemaField = createSchemaField({
  components: {
    Input,
    Form,
    FormItem,
    FormGrid,
    FormLayout,
  },
});
interface ExportModalProps {
  /** 选中的过程ids */
  processIds: React.Key[];
  /** 是否选中全部数据 */
  allHasData: number;
  /** 数据库名称 */
  bdName?: string;
  /** 数据库id */
  dbId?: number;
  /** 弹窗显隐 */
  open: boolean;
  /** 点击取消按钮的方法 */
  handleCancel: () => void;
  /** 点击确定按钮的方法 */
  handleOk: () => void;
}

export default function ExportModal({
  processIds,
  allHasData,
  bdName,
  dbId,
  open,
  handleCancel,
  handleOk,
}: ExportModalProps) {
  const form = useMemo(() => createForm(), [open]);
  /** 按钮loading */
  const [loading, setLoading] = useState(false);

  /** 设置默认的文件名 */
  useEffect(() => {
    if (!open) return;
    form.setValues({
      fileName: `${bdName}${randomString()}`,
    });
  }, [bdName, open]);

  return (
    <Modal
      centered
      title='导出数据'
      open={open}
      width={400}
      maskClosable={false}
      destroyOnClose
      onCancel={() => {
        form.reset();
        handleCancel();
      }}
      footer={[
        <Button
          onClick={() => {
            form.reset();
            handleCancel();
          }}
        >
          取消
        </Button>,
        <Button
          type='primary'
          loading={loading}
          onClick={async () => {
            const { fileName } = await form.submit<{
              fileName: string;
            }>();
            if (!dbId) return;
            try {
              setLoading(true);
              await getProcessExport({
                fileName,
                db: dbId,
                processIds,
                allHasData,
              });
              setLoading(false);
              form.reset();
              handleOk();
            } catch (error) {
              setLoading(false);
            }
          }}
        >
          确定
        </Button>,
      ]}
    >
      <Form form={form} previewTextPlaceholder='-'>
        <SchemaField schema={schema()} />
      </Form>
    </Modal>
  );
}
