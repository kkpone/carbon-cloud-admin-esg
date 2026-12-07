import {
  Form,
  FormGrid,
  FormItem,
  Input,
  NumberPicker,
  Select,
} from '@formily/antd-v5';
import { createForm } from '@formily/core';
import { createSchemaField } from '@formily/react';
import { Modal, Switch } from 'antd';
import { isNil } from 'lodash-es';
import { FC, useEffect, useMemo, useState } from 'react';

import { FormilyFileUpload } from '@/components/FormilyFileUpload';

import {
  getFrameworkIndustryOptions,
  getFrameworkInfo,
} from '../../FrameworkLib/service';
import { Framework } from '../../FrameworkLib/type';
import {
  FRAMEWORK_CATEGORY_OPTIONS,
  FRAMEWORK_INDUSTRY_ALL_VALUE,
  FRAMEWORK_INDUSTRY_FALLBACK_OPTIONS,
  FrameworkIndustryOption,
} from '../../constant';

const SchemaField = createSchemaField({
  components: {
    FormItem,
    FormGrid,
    Input,
    NumberPicker,
    Select,
    Switch,
    FormilyFileUpload,
  },
});

type FrameworkModalProps = {
  open: boolean;
  id?: number;
  onCancel: () => void;
  onConfirm: (val: Partial<Framework>) => void | Promise<void>;
};

const FrameworkModal: FC<FrameworkModalProps> = ({
  open,
  id,
  onCancel,
  onConfirm,
}) => {
  const [loading, setLoading] = useState(false);
  const [industryOptions, setIndustryOptions] = useState<
    FrameworkIndustryOption[]
  >(FRAMEWORK_INDUSTRY_FALLBACK_OPTIONS);

  useEffect(() => {
    if (open) {
      getFrameworkIndustryOptions().then(setIndustryOptions);
    }
  }, [open]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const form = useMemo(() => createForm(), [open]);

  const submit = async () => {
    try {
      setLoading(true);
      const val = await form.submit<Partial<Framework>>();
      await onConfirm(val);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!open) {
      return;
    }
    if (!isNil(id)) {
      getFrameworkInfo({ id }).then(({ data }) => {
        form.setValues({ ...data.data });
      });
    } else {
      form.setValues({
        category: 'DISCLOSURE',
        industry: FRAMEWORK_INDUSTRY_ALL_VALUE,
        region: '全球通用',
        frameOrder: 10,
        initVersion: true,
        initVersionCode: '2026版',
      });
    }
  }, [form, id, open]);

  return (
    <Modal
      open={open}
      width={680}
      title={isNil(id) ? '新增框架标准库' : '编辑框架标准库'}
      okButtonProps={{ loading }}
      onCancel={onCancel}
      onOk={submit}
    >
      <Form form={form} layout='vertical'>
        <SchemaField
          schema={{
            type: 'object',
            properties: {
              grid: {
                type: 'void',
                'x-component': 'FormGrid',
                'x-component-props': {
                  columnGap: 16,
                  maxColumns: 2,
                },
                properties: {
                  name: {
                    type: 'string',
                    title: '框架中文名称',
                    required: true,
                    'x-decorator': 'FormItem',
                    'x-decorator-props': {
                      gridSpan: 2,
                    },
                    'x-component': 'Input',
                    'x-component-props': {
                      maxLength: 100,
                      placeholder: '请输入框架中文名称',
                    },
                  },
                  nameEn: {
                    type: 'string',
                    title: '框架英文名称',
                    'x-decorator': 'FormItem',
                    'x-decorator-props': {
                      gridSpan: 2,
                    },
                    'x-component': 'Input',
                    'x-component-props': {
                      maxLength: 160,
                      placeholder: '请输入框架英文名称',
                    },
                  },
                  code: {
                    type: 'string',
                    title: '框架编码',
                    required: true,
                    'x-decorator': 'FormItem',
                    'x-decorator-props': {
                      gridSpan: 1,
                    },
                    'x-component': 'Input',
                    'x-component-props': {
                      maxLength: 40,
                      placeholder: '请输入框架编码',
                    },
                  },
                  category: {
                    type: 'string',
                    title: '标准类型',
                    required: true,
                    'x-decorator': 'FormItem',
                    'x-decorator-props': {
                      gridSpan: 1,
                    },
                    'x-component': 'Select',
                    'x-component-props': {
                      placeholder: '请选择标准类型',
                      options: FRAMEWORK_CATEGORY_OPTIONS,
                    },
                  },
                  industry: {
                    type: 'string',
                    title: '适用行业',
                    required: true,
                    'x-decorator': 'FormItem',
                    'x-decorator-props': {
                      gridSpan: 1,
                    },
                    'x-component': 'Select',
                    'x-component-props': {
                      placeholder: '请选择适用行业',
                      showSearch: true,
                      optionFilterProp: 'label',
                      options: industryOptions,
                    },
                  },
                  publisher: {
                    type: 'string',
                    title: '发布机构',
                    'x-decorator': 'FormItem',
                    'x-decorator-props': {
                      gridSpan: 1,
                    },
                    'x-component': 'Input',
                    'x-component-props': {
                      maxLength: 80,
                      placeholder: '请输入发布机构',
                    },
                  },
                  region: {
                    type: 'string',
                    title: '适用地区',
                    'x-decorator': 'FormItem',
                    'x-decorator-props': {
                      gridSpan: 1,
                    },
                    'x-component': 'Input',
                    'x-component-props': {
                      maxLength: 60,
                      placeholder: '请输入适用地区',
                    },
                  },
                  frameOrder: {
                    type: 'number',
                    title: '展示排序',
                    required: true,
                    'x-decorator': 'FormItem',
                    'x-decorator-props': {
                      gridSpan: 1,
                    },
                    'x-component': 'NumberPicker',
                    'x-component-props': {
                      min: 0,
                      max: 999,
                      placeholder: '请输入排序',
                      controls: false,
                    },
                  },
                  description: {
                    type: 'string',
                    title: '框架简介',
                    'x-decorator': 'FormItem',
                    'x-decorator-props': {
                      gridSpan: 2,
                    },
                    'x-component': 'Input.TextArea',
                    'x-component-props': {
                      rows: 3,
                      maxLength: 400,
                      showCount: true,
                      placeholder: '请输入框架简介',
                    },
                  },
                  ...(isNil(id)
                    ? {
                        initVersion: {
                          type: 'boolean',
                          title: '同步创建初始版本',
                          'x-decorator': 'FormItem',
                          'x-decorator-props': {
                            gridSpan: 1,
                          },
                          'x-component': 'Switch',
                        },
                        initVersionCode: {
                          type: 'string',
                          title: '初始版本号',
                          'x-decorator': 'FormItem',
                          'x-decorator-props': {
                            gridSpan: 1,
                          },
                          'x-component': 'Input',
                          'x-component-props': {
                            maxLength: 40,
                            placeholder: '请输入版本号',
                          },
                          'x-reactions': {
                            dependencies: ['initVersion'],
                            fulfill: {
                              state: {
                                visible: '{{Boolean($deps[0])}}',
                                required: '{{Boolean($deps[0])}}',
                              },
                            },
                          },
                        },
                      }
                    : {}),
                  lgList: {
                    type: 'array',
                    title: '框架 Logo',
                    required: true,
                    'x-validator': [{ required: true, message: '请上传框架 Logo' }],
                    'x-decorator': 'FormItem',
                    'x-decorator-props': {
                      gridSpan: 2,
                    },
                    'x-component': 'FormilyFileUpload',
                    'x-component-props': {
                      maxCount: 2,
                      showUploadTips: false,
                      fileType: '.png,.PNG,.jpg,.JPG,.JPEG,.jpeg',
                    },
                  },
                },
              },
            },
          }}
        />
      </Form>
    </Modal>
  );
};

export default FrameworkModal;
