import { FormItem, Input, Select, Radio } from '@formily/antd-v5';
import { createForm } from '@formily/core';
import { FormProvider, createSchemaField } from '@formily/react';
import { Modal } from 'antd';
import { FC, useMemo, useState } from 'react';

import { CERTIFYPROJECTSTATUS, AuditParams as SearchParams } from '../type';

type AuditModalProps = {
  open: boolean;
  onCancel: () => void;
  onConfirm: (val: SearchParams) => Promise<void> | void;
};

const SchemaField = createSchemaField({
  components: {
    FormItem,
    Input,
    Select,
    Radio,
  },
});

const AuditModal: FC<AuditModalProps> = ({ open, onCancel, onConfirm }) => {
  const [submitLoading, setSubmitLoading] = useState(false);

  const form = useMemo(() => createForm({}), [open]);

  const submit = async () => {
    if (submitLoading) return;

    setSubmitLoading(true);

    try {
      const val = await form.submit<SearchParams>();
      await onConfirm(val);
    } finally {
      setSubmitLoading(false);
    }
  };

  const decoratorProps = {
    labelWidth: 100,
    labelAlign: 'right',
  };

  return (
    <Modal
      open={open}
      title='审核'
      destroyOnClose
      okText='确定'
      okButtonProps={{ loading: submitLoading }}
      onCancel={onCancel}
      onOk={submit}
    >
      <FormProvider form={form}>
        <SchemaField
          schema={{
            type: 'object',
            properties: {
              status: {
                title: '审核结果',
                'x-decorator': 'FormItem',
                'x-decorator-props': decoratorProps,
                'x-component': 'Radio.Group',
                'x-component-props': {
                  options: [
                    {
                      label: '通过',
                      value: CERTIFYPROJECTSTATUS.SUCCESS,
                    },
                    {
                      label: '不通过',
                      value: CERTIFYPROJECTSTATUS.FAIL,
                    },
                  ],
                },

                'x-validator': [
                  {
                    required: true,
                    message: '请选择审核结果',
                  },
                ],
              },
              comment: {
                title: '审核备注',
                type: 'string',
                'x-decorator': 'FormItem',
                'x-decorator-props': decoratorProps,
                'x-component': 'Input.TextArea',
                'x-component-props': {
                  count: {
                    show: true,
                    max: 1000,
                  },
                },

                'x-reactions': {
                  dependencies: ['status'],
                  fulfill: {
                    schema: {
                      'x-validator': [
                        {
                          required: `{{$deps[0]!==${CERTIFYPROJECTSTATUS.SUCCESS}}}`,
                          message: '请输入审核备注',
                        },
                        (value: unknown) =>
                          typeof value === 'string' && value.length > 1000
                            ? '不超过1000个字符'
                            : '',
                      ],
                    },
                  },
                  otherwise: {
                    schema: {
                      'x-validator': [
                        (value: unknown) =>
                          typeof value === 'string' && value.length > 1000
                            ? '不超过1000个字符'
                            : '',
                      ],
                    },
                  },
                },
              },
            },
          }}
        />
      </FormProvider>
    </Modal>
  );
};

export default AuditModal;
