import { ArrayTable } from '@formily/antd-v5';
import { ISchema } from '@formily/react';

/** 保持全局相同的Grid 配置
 * 默认 布局 3列
 */
type FromGridSchemaProps = ISchema & {
  columns?: number;
};

type FormItemSchemaProps = {
  /** 当不需要展示title 时，替代title内容 */
  validateTitle?: string;
} & ISchema;

export const renderFromGridSchema = (props?: FromGridSchemaProps): ISchema => {
  const { columns, ...schemaProps } = props || {};
  return {
    type: 'void',
    'x-component': 'FormGrid',
    'x-component-props': {
      maxColumns: columns || 3,
      minColumns: columns || 3,
      columnGap: 25,
      rowGap: 2,
      colWrap: true,
    },
    ...schemaProps,
  };
};

/** 保持全局相同的Grid 配置
 * 默认 布局 3列
 */
export const renderFormItemSchema = ({
  validateTitle,
  required,
  ...props
}: FormItemSchemaProps): ISchema => {
  const isInput = [
    'Input',
    'NumberPicker',
    'Input.TextArea',
    'TextArea',
  ].includes(props['x-component']);
  const placeholder = isInput ? '请输入' : '请选择';
  const oldValidator = props['x-validator'];
  const validator = Object.is(required, false)
    ? undefined
    : [
        {
          required,
          message: `${placeholder}${props.title || validateTitle || ''}`,
        },
      ].concat(oldValidator || []);
  return {
    type: 'string',
    required: !!validator,
    'x-decorator': 'FormItem',
    ...props,
    'x-validator': [...(validator || [])],
    'x-component-props': {
      placeholder,
      ...props?.['x-component-props'],
    },
  };
};

type EmptyComponentProps<T = any> = {
  showVal?: (row: T, index?: number) => string;
};
const EmptyComponent = <T = any,>(props?: EmptyComponentProps<T>) => {
  const row = ArrayTable?.useRecord?.();
  const index = ArrayTable?.useIndex?.();
  return <div>{props?.showVal?.(row, index) ?? ''}</div>;
};

/** 渲染空节点 */
export const renderEmptySchema = <T = any,>(
  props?: ISchema,
  additionProps?: EmptyComponentProps<T>,
): ISchema => {
  return {
    type: 'void',
    'x-decorator': 'FormItem',
    'x-component': EmptyComponent,
    'x-component-props': additionProps,
    ...props,
  };
};
