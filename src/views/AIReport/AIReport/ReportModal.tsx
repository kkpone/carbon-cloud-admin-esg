import { Col, DatePicker, Form, Input, Modal, Row, Select } from 'antd';
import moment from 'dayjs';
import { isNil } from 'lodash-es';
import { FC, useEffect, useState } from 'react';

import { REPORT_TYPE, REPORT_TYPE_LABEL } from './constant';
import { AIReport } from './type';

const { Item } = Form;

type ReportModalProps = {
  open: boolean;
  isCopy: boolean;
  report?: AIReport;
  onCancel: () => void;
  onConfirm: (
    report: Omit<AIReport, 'id'> & { id?: number },
  ) => void | Promise<void>;
};

const ReportModal: FC<ReportModalProps> = ({
  open,
  isCopy,
  report,
  onCancel,
  onConfirm,
}) => {
  const [form] = Form.useForm();

  const [submitLoading, setSubmitLoading] = useState(false);

  const submit = async () => {
    setSubmitLoading(true);

    try {
      const values = (await form.validateFields()) as AIReport;
      await onConfirm({
        ...values,
        year: moment(values.year).format('YYYY'),
        id: report?.id,
      });
    } finally {
      setSubmitLoading(false);
    }
  };

  useEffect(() => {
    if (report) {
      form.setFieldsValue({
        type: report.type,
        year: moment(report.year ?? undefined),
        remark: report.remark,
      });
    } else {
      form.setFieldsValue({
        type: REPORT_TYPE.CDP,
        year: moment(),
        remark: '',
      });
    }
  }, [report]);

  const title = isNil(report) ? '新增报告' : '编辑报告';

  return (
    <Modal
      open={open}
      width={672}
      title={isCopy ? '复制报告' : title}
      okButtonProps={{ loading: submitLoading }}
      onCancel={onCancel}
      onOk={submit}
    >
      <Form form={form} layout='vertical'>
        <Row gutter={[24, 0]}>
          <Col span={12}>
            <Item
              name='type'
              label='报告类型'
              rules={[
                {
                  required: true,
                  message: '请选择报告类型',
                },
              ]}
            >
              <Select
                disabled
                style={{ width: '100%' }}
                options={Object.values(REPORT_TYPE).map(type => ({
                  value: type,
                  label: REPORT_TYPE_LABEL[type],
                }))}
              />
            </Item>
          </Col>
          <Col span={12}>
            <Item
              name='year'
              label='报告年份'
              rules={[
                {
                  required: true,
                  message: '请选择报告年份',
                },
              ]}
            >
              <DatePicker style={{ width: '100%' }} picker='year' />
            </Item>
          </Col>
        </Row>
        <Item name='remark' label='备注'>
          <Input.TextArea placeholder='备注' />
        </Item>
      </Form>
    </Modal>
  );
};

export default ReportModal;
