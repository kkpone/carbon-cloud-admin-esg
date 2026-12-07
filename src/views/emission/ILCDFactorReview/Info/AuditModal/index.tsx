import { Form, Input, Modal, Radio } from 'antd';
import { forwardRef, useImperativeHandle, useState } from 'react';

/** 弹窗类型：audit = 初审，review = 复核 */
export type AuditModalType = 'audit' | 'review';

/** 各类型对应的文案配置 */
const MODAL_TEXT_MAP: Record<
  AuditModalType,
  {
    title: string;
    opinionLabel: string;
    passLabel: string;
    rejectLabel: string;
    remarkLabel: string;
  }
> = {
  audit: {
    title: '审核',
    opinionLabel: '审核意见',
    passLabel: '审核通过',
    rejectLabel: '审核不通过',
    remarkLabel: '审核说明',
  },
  review: {
    title: '复核',
    opinionLabel: '复核意见',
    passLabel: '复核通过',
    rejectLabel: '复核不通过',
    remarkLabel: '复核说明',
  },
};

export interface AuditModalRef {
  /** 打开弹窗 */
  open: () => void;
}

interface AuditModalProps {
  /** 弹窗类型 */
  type: AuditModalType;
  /** 自定义标题（如批量操作时覆盖默认「审核/复核」） */
  title?: string;
  /** 确认提交回调，返回 Promise */
  onOk: (values: { result: string; remark?: string }) => Promise<void>;
}

export const AuditModal = forwardRef<AuditModalRef, AuditModalProps>(
  ({ type, title: titleProp, onOk }, ref) => {
    const [open, setOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [resultValue, setResultValue] = useState<string | undefined>();
    const [form] = Form.useForm();

    const texts = MODAL_TEXT_MAP[type];
    const modalTitle = titleProp ?? texts.title;

    useImperativeHandle(ref, () => ({
      open: () => {
        form.resetFields();
        setResultValue(undefined);
        setOpen(true);
      },
    }));

    const handleOk = async () => {
      try {
        const values = await form.validateFields();
        setSubmitting(true);
        await onOk(values);
        setOpen(false);
        form.resetFields();
        setResultValue(undefined);
      } catch {
        // onOk 内部已通过 Toast 展示错误，此处阻止弹窗关闭
      } finally {
        setSubmitting(false);
      }
    };

    const handleCancel = () => {
      setOpen(false);
      form.resetFields();
      setResultValue(undefined);
    };

    return (
      <Modal
        title={modalTitle}
        open={open}
        onCancel={handleCancel}
        onOk={handleOk}
        confirmLoading={submitting}
        okText='确定'
        cancelText='取消'
        destroyOnClose
      >
        <Form form={form} layout='vertical' style={{ marginTop: 16 }}>
          <Form.Item
            name='result'
            label={texts.opinionLabel}
            rules={[{ required: true, message: `请选择${texts.opinionLabel}` }]}
          >
            <Radio.Group onChange={e => setResultValue(e.target.value)}>
              <Radio value='1'>{texts.passLabel}</Radio>
              <Radio value='2'>{texts.rejectLabel}</Radio>
            </Radio.Group>
          </Form.Item>
          <Form.Item
            name='remark'
            label={texts.remarkLabel}
            rules={[
              {
                required: resultValue === '2',
                message: `请输入${texts.remarkLabel}`,
              },
            ]}
          >
            <Input.TextArea
              rows={4}
              maxLength={200}
              showCount
              placeholder={`请输入${texts.remarkLabel}`}
            />
          </Form.Item>
        </Form>
      </Modal>
    );
  },
);

export default AuditModal;
