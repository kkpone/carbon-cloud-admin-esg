/**
 * @file 创建通知表单
 */
import { Form } from 'antd';
import { FormProps, FormItemProps, FormInstance } from 'antd/es/form';

// 使用antd的表单元件类型，并使用Partial将所有属性转为可选类型，添加自定义属性
export type ConfigItemType = Partial<FormItemProps> & {
  // 表单元件对应字段
  name: string;
  // 表单元件  antd组件
  type: React.ComponentType | any;
  // 单个表单元件占据的栅格数
  colSize?: number;
  // 给表单元件中表单元素的属性
  customProps?: Record<string, any>;
  showValue?: boolean;
  // 其余自定义属性
  [key: string]: any;
};

// ResizeForm表单的props类型
export interface FormPropsType extends FormProps {
  // 表单元件配置
  config: ConfigItemType[];
  value: FormInstance<any>;
}

// 响应式表单  对antd的Form组件二次封装，支持表单元件配置化，
function ResizeForm({ config, value }: FormPropsType) {
  return (
    <>
      {config.map(({ type: Component, customProps, colSize, ...item }) => {
        if (customProps?.disabled && item.name === 'content') {
          return (
            <Form.Item {...item} key={item.name}>
              <div
                dangerouslySetInnerHTML={{
                  __html: value.getFieldValue('content'),
                }}
              />
            </Form.Item>
          );
        }
        return (
          <Form.Item {...item} key={item.name}>
            <Component
              {...customProps}
              defaultValue={item?.showValue && value.getFieldValue('content')}
            />
          </Form.Item>
        );
      })}
    </>
  );
}

export default ResizeForm;
