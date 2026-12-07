import {
  FormItem,
  FormGrid,
  Input,
  FormLayout,
  Form,
  Radio,
  Select,
} from '@formily/antd-v5';
import { createForm } from '@formily/core';
import { ISchema, createSchemaField } from '@formily/react';
import { Button, Drawer, DrawerProps, Spin } from 'antd';
import { FC, useEffect, useMemo } from 'react';

import { PAGETAYPE, REDUCTIONCATEGORYTYPE_LABLE } from '../const';
import { GreenSupplierInfo } from '../type';

interface GreenSupplierDrawerProps extends DrawerProps {
  pageType?: PAGETAYPE;
  readonly?: boolean;
  inintValues?: GreenSupplierInfo;
  loading?: boolean;
  onOk?: (values: any) => Promise<void>;
}

const SchemaField = createSchemaField({
  components: {
    FormItem,
    FormGrid,
    Input,
    FormLayout,
    Radio,
    Select,
  },
});

const GreenSupplierDrawer: FC<GreenSupplierDrawerProps> = ({
  readonly = false,
  pageType = PAGETAYPE.ADD,
  inintValues,
  loading = false,
  onOk,
  ...rest
}) => {
  const isDetail = useMemo(() => pageType === PAGETAYPE.SHOW, [pageType]);

  const form = useMemo(
    () =>
      createForm({
        disabled: pageType === PAGETAYPE.SHOW,
      }),
    [rest.open],
  );

  useEffect(() => {
    if (form && inintValues) {
      form.setInitialValues({
        ...inintValues,
      });
    }
  }, [inintValues, readonly, form]);

  const schema: ISchema = {
    type: 'object',
    properties: {
      reductionCategory: {
        type: 'string',
        title: '减排类别',
        'x-decorator': 'FormItem',
        'x-component': 'Select',
        'x-component-props': {
          placeholder: '请选择',
        },
        enum: Object.entries(REDUCTIONCATEGORYTYPE_LABLE)?.map(([k, v]) => ({
          label: v,
          value: Number(k),
        })),
        required: true,
      },
      classify: {
        type: 'string',
        title: '分类',
        required: true,
        'x-decorator': 'FormItem',
        'x-component': 'Input',
        'x-component-props': {
          placeholder: '请输入',
        },
        'x-validator': [
          {
            maxLength: 100,
            message: '分类不能超过100个字符',
          },
        ],
      },
      enterpriseName: {
        type: 'string',
        title: '企业名称',
        required: true,
        'x-decorator': 'FormItem',
        'x-component': 'Input',
        'x-component-props': {
          placeholder: '请输入',
        },
        'x-validator': [
          {
            required: true,
            message: '企业名称为必填项',
          },
          {
            maxLength: 100,
            message: '企业名称不能超过100个字符',
          },
        ],
      },
      goodsClassify: {
        type: 'string',
        title: '减排商品类别',
        'x-decorator': 'FormItem',
        'x-component': 'Input.TextArea',
        'x-component-props': {
          placeholder: '请输入',
        },
        'x-validator': [
          {
            maxLength: 500,
            message: '减排商品类别不能超过500个字符',
          },
        ],
      },
      attributeDesc: {
        type: 'string',
        title: '减排属性描述',
        'x-decorator': 'FormItem',
        'x-component': 'Input.TextArea',
        'x-component-props': {
          placeholder: '请输入',
        },
        'x-validator': [
          {
            maxLength: 500,
            message: '减排属性描述不能超过500个字符',
          },
        ],
      },
      customer: {
        type: 'string',
        title: '服务客户',
        'x-decorator': 'FormItem',
        'x-component': 'Input.TextArea',
        'x-component-props': {
          placeholder: '请输入',
        },
        'x-validator': [
          {
            maxLength: 500,
            message: '服务客户不能超过500个字符',
          },
        ],
      },
      applyScene: {
        type: 'string',
        title: '适用场景',
        'x-decorator': 'FormItem',
        'x-component': 'Input.TextArea',
        'x-component-props': {
          placeholder: '请输入',
        },
        'x-validator': [
          {
            maxLength: 500,
            message: '适用场景不能超过500个字符',
          },
        ],
      },
      onShow: {
        type: 'boolean',
        title: '是否展示在碳云',
        enum: [
          { label: '是', value: true },
          { label: '否', value: false },
        ],
        required: true,
        'x-decorator': 'FormItem',
        'x-component': 'Radio.Group',
      },
    },
  };

  return (
    <Drawer
      width={600}
      destroyOnClose
      {...rest}
      footer={
        <div>
          <Button onClick={rest?.onClose}>取消</Button>
          {!isDetail && (
            <Button
              type='primary'
              onClick={async () => {
                const values = await form.submit();
                onOk?.(values);
              }}
              style={{
                marginLeft: '16px',
              }}
            >
              确定
            </Button>
          )}
        </div>
      }
    >
      <Spin spinning={loading}>
        <Form form={form} previewTextPlaceholder='-'>
          <FormLayout layout='vertical'>
            <SchemaField schema={schema} />
          </FormLayout>
        </Form>
      </Spin>
    </Drawer>
  );
};

export default GreenSupplierDrawer;
