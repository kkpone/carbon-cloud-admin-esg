import { createForm } from '@formily/core';
import { FC, useEffect, useMemo, useState } from 'react';
import { Modal } from 'antd';
import { FormProvider, createSchemaField } from '@formily/react';
import { FormItem, Input, Select, DatePicker } from '@formily/antd-v5';
import { SearchParams } from './type';
import {
  LIKE_STATUS,
  LIKE_STATUS_LABEL,
  TIME_TYPE,
  TIME_TYPE_LABEL,
} from './constant';

type ExportModalProps = {
  open: boolean;
  userSourceList: { value: number; label: string }[];
  suggestionTypeList: { value: number; label: string }[];
  exportParams?: SearchParams;
  onCancel: () => void;
  onConfirm: (val: SearchParams) => Promise<void> | void;
};

const SchemaField = createSchemaField({
  components: {
    FormItem,
    Input,
    Select,
    DatePicker,
  },
});

const ExportModal: FC<ExportModalProps> = ({
  open,
  exportParams,
  userSourceList,
  suggestionTypeList,
  onCancel,
  onConfirm,
}) => {
  const [submitLoading, setSubmitLoading] = useState(false);

  const form = useMemo(() => {
    return createForm({});
  }, [open]);

  const submit = async () => {
    setSubmitLoading(true);
    try {
      const val = await form.submit<SearchParams>();
      await onConfirm(val);
    } finally {
      setSubmitLoading(false);
    }
  };

  const decoratorProps = {
    labelWidth: 80,
    labelAlign: 'right',
  };
  useEffect(() => {
    form.setValues(exportParams);
  }, [form, exportParams]);

  return (
    <Modal
      open={open}
      title='导出'
      destroyOnClose
      okText='确认导出'
      okButtonProps={{ loading: submitLoading }}
      onCancel={onCancel}
      onOk={submit}
    >
      <FormProvider form={form}>
        <SchemaField
          schema={{
            type: 'object',
            properties: {
              timeType: {
                title: '时间范围',
                type: 'string',
                'x-decorator': 'FormItem',
                'x-decorator-props': decoratorProps,
                'x-component': 'Select',
                'x-component-props': {
                  options: Object.values(TIME_TYPE).map(timeTypeValue => ({
                    value: timeTypeValue,
                    label: TIME_TYPE_LABEL[timeTypeValue],
                  })),
                },
              },
              timeRange: {
                type: 'string',
                title: ' ',
                'x-decorator': 'FormItem',
                'x-decorator-props': decoratorProps,
                'x-component': 'DatePicker.RangePicker',
                'x-reactions': {
                  dependencies: ['timeType'],
                  fulfill: {
                    schema: {
                      'x-visible': `{{$deps[0] === ${TIME_TYPE.CUSTOM}}}`,
                    },
                  },
                },
                'x-validator': (val: string[]) => {
                  return !val ? '请选择开始时间和结束时间' : '';
                },
              },
              userSourceList: {
                title: '来源',
                'x-decorator': 'FormItem',
                'x-decorator-props': decoratorProps,
                'x-component': 'Select',
                'x-component-props': {
                  mode: 'multiple',
                  options: userSourceList,
                },
              },
              likeStatusList: {
                title: '点赞/点踩',
                type: 'string',
                'x-decorator': 'FormItem',
                'x-decorator-props': decoratorProps,
                'x-component': 'Select',
                'x-component-props': {
                  mode: 'multiple',
                  options: Object.values(LIKE_STATUS).map(status => ({
                    value: status,
                    label: LIKE_STATUS_LABEL[status],
                  })),
                },
              },
              suggestionTypeList: {
                title: '反馈类型',
                'x-decorator': 'FormItem',
                'x-decorator-props': decoratorProps,
                'x-component': 'Select',
                'x-component-props': {
                  mode: 'multiple',
                  options: suggestionTypeList,
                },
              },
            },
          }}
        />
      </FormProvider>
    </Modal>
  );
};

export default ExportModal;
