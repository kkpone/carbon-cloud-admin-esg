import {
  FormItem,
  Input,
  FormGrid,
  Select,
  Radio,
  ArrayTable,
  Form,
  NumberPicker,
  PreviewText,
} from '@formily/antd-v5';
import { createForm, Form as FormType } from '@formily/core';
import { createSchemaField } from '@formily/react';
import { Button, Drawer } from 'antd';
import { isNil } from 'lodash-es';
import React, {
  cloneElement,
  forwardRef,
  ReactElement,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';

import useFieldUnitDictSource from '@/hooks/useFieldUnitDictSource';

import styles from './index.module.less';
import { getCBAMParameterDetails } from './service';
import { CBAMParameter } from '../../type';
import ArrayTableRemove from '../ArrayTableRemove';
import CustomCascader from '../CustomCascader';
import CustomCheckbox from '../CustomCheckbox';

const SchemaField = createSchemaField({
  components: {
    FormItem,
    FormGrid,
    Input,
    Select,
    ArrayTable,
    ArrayTableRemove,
    Radio,
    NumberPicker,
    PreviewText,
    CustomCheckbox,
    CustomCascader,
  },
});

const ParameterForm = forwardRef<FormType, { id?: number }>(({ id }, ref) => {
  const form = useMemo(() => createForm({}), []);

  useImperativeHandle(ref, () => form, [form]);

  useEffect(() => {
    if (!isNil(id)) {
      getCBAMParameterDetails(id).then(({ data }) => {
        form.setValues({
          ...data.data,
        });
      });
    }
  }, [id, form]);

  return (
    <Form form={form} layout='vertical' previewTextPlaceholder='-'>
      <SchemaField
        scope={{ useFieldUnitDictSource }}
        schema={{
          type: 'object',
          properties: {
            grid: {
              type: 'void',
              'x-component': 'FormGrid',
              'x-component-props': {
                columnGap: 20,
                maxColumns: 2,
              },
              properties: {
                defaultNameEn: {
                  type: 'string',
                  title: '产品分类名称（中文）',
                  required: true,
                  'x-decorator': 'FormItem',
                  'x-decorator-props': {
                    gridSpan: 1,
                  },
                  'x-component': 'Input',
                  'x-component-props': {
                    maxLength: 100,
                    placeholder: '产品分类名称（中文）',
                  },
                },
                categoryName: {
                  title: '产品分类名称（英文）',
                  required: true,
                  'x-decorator': 'FormItem',
                  'x-decorator-props': {
                    gridSpan: 1,
                  },
                  'x-component': 'Input',
                  'x-component-props': {
                    maxLength: 100,
                    placeholder: '产品分类名称（英文）',
                  },
                },
                unit: {
                  title: '单位',
                  required: true,
                  'x-decorator': 'FormItem',
                  'x-decorator-props': {
                    gridSpan: 1,
                  },
                  'x-component': 'CustomCascader',
                  'x-component-props': {
                    displayRender: (label: string[]) => {
                      if (!label) return '';
                      return label.slice(-1);
                    },
                    showSearch: true,
                    placeholder: '单位',
                    onChange: (
                      value: string[],
                      dictValue?: { value: string; label: string }[],
                    ) => {
                      form.setValuesIn('unitName', dictValue?.[1].label);
                    },
                  },
                  'x-reactions': ['{{useFieldUnitDictSource("factorUnitM")}}'],
                },
                place: {
                  type: 'void',
                  'x-decorator': 'FormItem',
                },
                isExists: {
                  title: '是否包含间接排放',
                  required: true,
                  default: 1,
                  'x-decorator': 'FormItem',
                  'x-decorator-props': {
                    gridSpan: 2,
                  },
                  'x-component': 'Radio.Group',
                  'x-component-props': {
                    options: [
                      { value: 1, label: '是' },
                      { value: 2, label: '否' },
                    ],
                  },
                },
                defaultProcessList: {
                  type: 'array',
                  title: '配置生产工序',
                  default: [{}],
                  required: false,
                  'x-component': 'ArrayTable',
                  'x-decorator': 'FormItem',
                  'x-decorator-props': {
                    gridSpan: 2,
                  },
                  'x-component-props': {
                    pagination: { pageSize: 100000 },
                  },
                  properties: {
                    add: {
                      type: 'void',
                      title: '新增',
                      'x-component': 'ArrayTable.Addition',
                    },
                  },
                  items: {
                    type: 'object',
                    properties: {
                      defaultNameEnColumn: {
                        type: 'void',
                        'x-component': 'ArrayTable.Column',
                        'x-component-props': {
                          title: '生产工序（中文）',
                        },
                        properties: {
                          defaultNameEn: {
                            'x-component': 'Input',
                            'x-component-props': {
                              placeholder: '请输入',
                              maxLength: 100,
                            },
                          },
                        },
                      },
                      defaultNameColumn: {
                        type: 'void',
                        'x-component': 'ArrayTable.Column',
                        'x-component-props': {
                          title: '生产工序（英文）',
                        },
                        properties: {
                          defaultName: {
                            'x-component': 'Input',
                            'x-component-props': {
                              placeholder: '请输入',
                              maxLength: 100,
                            },
                          },
                        },
                      },
                      operateColumn: {
                        type: 'void',
                        'x-component': 'ArrayTable.Column',
                        'x-component-props': {
                          title: '操作',
                        },
                        properties: {
                          remove: {
                            'x-component': 'ArrayTableRemove',
                          },
                        },
                      },
                    },
                  },
                },
                defaultPrecursorList: {
                  type: 'array',
                  title: '配置相关前体',
                  default: [{}],
                  required: false,
                  'x-component': 'ArrayTable',
                  'x-decorator': 'FormItem',
                  'x-decorator-props': {
                    gridSpan: 2,
                  },
                  'x-component-props': {
                    pagination: { pageSize: 100000 },
                  },
                  properties: {
                    add: {
                      type: 'void',
                      title: '新增',
                      'x-component': 'ArrayTable.Addition',
                    },
                  },
                  items: {
                    type: 'object',
                    properties: {
                      defaultNameEnColumn: {
                        type: 'void',
                        'x-component': 'ArrayTable.Column',
                        'x-component-props': {
                          title: '相关前体（中文）',
                        },
                        properties: {
                          defaultNameEn: {
                            'x-component': 'Input',
                            'x-component-props': {
                              placeholder: '请输入',
                              maxLength: 100,
                            },
                          },
                        },
                      },
                      defaultNameColumn: {
                        type: 'void',
                        'x-component': 'ArrayTable.Column',
                        'x-component-props': {
                          title: '相关前体（英文）',
                        },
                        properties: {
                          defaultName: {
                            'x-component': 'Input',
                            'x-component-props': {
                              placeholder: '请输入',
                              maxLength: 100,
                            },
                          },
                        },
                      },
                      operateColumn: {
                        type: 'void',
                        'x-component': 'ArrayTable.Column',
                        'x-component-props': {
                          title: '操作',
                        },
                        properties: {
                          remove: {
                            'x-component': 'ArrayTableRemove',
                          },
                        },
                      },
                    },
                  },
                },
                defaultProductList: {
                  type: 'array',
                  title: '配置包含产品',
                  default: [{}],
                  required: false,
                  'x-component': 'ArrayTable',
                  'x-decorator': 'FormItem',
                  'x-decorator-props': {
                    gridSpan: 2,
                  },
                  'x-component-props': {
                    pagination: { pageSize: 100000 },
                  },
                  properties: {
                    add: {
                      type: 'void',
                      title: '新增',
                      'x-component': 'ArrayTable.Addition',
                    },
                  },
                  items: {
                    type: 'object',
                    properties: {
                      defaultNameEnColumn: {
                        type: 'void',
                        'x-component': 'ArrayTable.Column',
                        'x-component-props': {
                          title: '包含产品（中文）',
                        },
                        properties: {
                          defaultNameEn: {
                            'x-component': 'Input',
                            'x-component-props': {
                              placeholder: '请输入',
                              maxLength: 100,
                            },
                          },
                        },
                      },
                      defaultNameColumn: {
                        type: 'void',
                        'x-component': 'ArrayTable.Column',
                        'x-component-props': {
                          title: '包含产品（英文）',
                        },
                        properties: {
                          defaultName: {
                            'x-component': 'Input',
                            'x-component-props': {
                              placeholder: '请输入',
                              maxLength: 100,
                            },
                          },
                        },
                      },
                      operateColumn: {
                        type: 'void',
                        'x-component': 'ArrayTable.Column',
                        'x-component-props': {
                          title: '操作',
                        },
                        properties: {
                          remove: {
                            'x-component': 'ArrayTableRemove',
                          },
                        },
                      },
                    },
                  },
                },
                defaultCnList: {
                  type: 'array',
                  title: '配置CN编码及名称',
                  default: [{}],
                  required: false,
                  'x-component': 'ArrayTable',
                  'x-decorator': 'FormItem',
                  'x-decorator-props': {
                    gridSpan: 2,
                  },
                  'x-component-props': {
                    pagination: { pageSize: 100000 },
                  },
                  properties: {
                    add: {
                      type: 'void',
                      title: '新增',
                      'x-component': 'ArrayTable.Addition',
                    },
                  },
                  items: {
                    type: 'object',
                    properties: {
                      defaultCodeColumn: {
                        type: 'void',
                        'x-component': 'ArrayTable.Column',
                        'x-component-props': {
                          title: 'CN编码',
                        },
                        properties: {
                          defaultCode: {
                            'x-component': 'Input',
                            'x-component-props': {
                              placeholder: '请输入',
                            },
                          },
                        },
                      },
                      defaultNameEnColumn: {
                        type: 'void',
                        'x-component': 'ArrayTable.Column',
                        'x-component-props': {
                          title: 'CN名称（中文）',
                        },
                        properties: {
                          defaultNameEn: {
                            'x-component': 'Input',
                            'x-component-props': {
                              placeholder: '请输入',
                            },
                          },
                        },
                      },
                      defaultNameColumn: {
                        type: 'void',
                        'x-component': 'ArrayTable.Column',
                        'x-component-props': {
                          title: 'CN名称（英文）',
                        },
                        properties: {
                          defaultName: {
                            'x-component': 'Input',
                            'x-component-props': {
                              placeholder: '请输入',
                            },
                          },
                        },
                      },
                      defaultPerColumn: {
                        type: 'void',
                        'x-component': 'ArrayTable.Column',
                        'x-component-props': {
                          title: '默认直接排放系数；吨CO2e/吨产品',
                        },
                        properties: {
                          defaultPer: {
                            'x-component': 'NumberPicker',
                            'x-component-props': {
                              placeholder: '请输入',
                            },
                          },
                        },
                      },
                      operateColumn: {
                        type: 'void',
                        'x-component': 'ArrayTable.Column',
                        'x-component-props': {
                          title: '操作',
                        },
                        properties: {
                          remove: {
                            'x-component': 'ArrayTableRemove',
                          },
                        },
                      },
                    },
                  },
                },
                defaultSaleList: {
                  type: 'array',
                  title: '外售产品填报信息',
                  'x-component': 'ArrayTable',
                  'x-decorator': 'FormItem',
                  'x-decorator-props': {
                    gridSpan: 2,
                  },
                  'x-component-props': {
                    pagination: { pageSize: 100000 },
                  },
                  default: [{}],
                  required: false,
                  items: {
                    type: 'object',
                    properties: {
                      defaultNameColumn: {
                        type: 'void',
                        'x-component': 'ArrayTable.Column',
                        'x-component-props': {
                          title: '填报内容',
                        },
                        properties: {
                          defaultName: {
                            type: 'string',
                            'x-component': 'PreviewText',
                          },
                        },
                      },
                      isShowColumn: {
                        type: 'void',
                        'x-component': 'ArrayTable.Column',
                        'x-component-props': {
                          title: '是否展示',
                        },
                        properties: {
                          isShow: {
                            type: 'string',
                            'x-component': 'CustomCheckbox',
                          },
                        },
                      },
                      isRequiredColumn: {
                        type: 'void',
                        'x-component': 'ArrayTable.Column',
                        'x-component-props': {
                          title: '是否必填',
                        },
                        properties: {
                          isRequired: {
                            type: 'string',
                            'x-component': 'CustomCheckbox',
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        }}
      />
    </Form>
  );
});

const ParameterDrawer: React.FC<{
  children: ReactElement;
  id?: number;
  onConfirm: (val: CBAMParameter) => Promise<void> | void;
}> = ({ children, id, onConfirm }) => {
  const formRef = useRef<FormType | null>(null);

  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const submit = async () => {
    const form = formRef.current;

    if (!form) {
      return;
    }

    try {
      setLoading(true);
      const val = await form.submit<CBAMParameter>();
      await onConfirm(val);
      setOpen(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {cloneElement(children, { onClick: () => setOpen(true) })}
      <Drawer
        title='参数配置'
        width={736}
        open={open}
        destroyOnClose
        footer={
          <div className={styles.footer}>
            <Button onClick={() => setOpen(false)}>取消</Button>
            <Button loading={loading} type='primary' onClick={submit}>
              保存
            </Button>
          </div>
        }
        onClose={() => setOpen(false)}
      >
        <ParameterForm ref={formRef} id={id} />
      </Drawer>
    </>
  );
};

export default ParameterDrawer;
