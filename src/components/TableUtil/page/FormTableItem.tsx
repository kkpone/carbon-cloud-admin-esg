import { FromItemTypeBack } from '@src/components/FormUtil/type';
import { Select, Input, DatePicker, Radio, Cascader, InputNumber } from 'antd';
import { FormTableItemProps } from '../types/common';

const { TextArea } = Input;
/**

 * @returns
 */
/**
 * 表格中内嵌输入框之类的需要render自定义的页面快速显示,减少不必要的重复代码
 * T --- 是表格中每行数据的类型  P --- 当前调用FromItemTypeBack中定义的哪个组件
 * @param title 当前的标题
 * @param item 当前组件内置的参数
 * @returns 返回表格需要的组件参数
 */
export const getFormTableItem = <T, P extends keyof FromItemTypeBack>(
  title: string,
  item: FormTableItemProps<T, P>,
) => {
  // 描述信息
  const placeholder = item.placeholder || `${title || ''}`;
  const allItem: { [key in string]: any } = {
    input: () => (
      <Input
        {...(item.props as FromItemTypeBack['input'])}
        placeholder={placeholder}
      />
    ),
    inputNumber: () => (
      <InputNumber
        {...(item.props as FromItemTypeBack['inputNumber'])}
        style={{ width: '100%' }}
        placeholder={placeholder}
      />
    ),
    textArea: () => (
      <TextArea
        {...(item.props as FromItemTypeBack['textArea'])}
        placeholder={placeholder}
      />
    ),
    date: () => (
      <DatePicker
        {...(item.props as FromItemTypeBack['date'])}
        placeholder={placeholder}
        style={{ width: '100%' }}
      />
    ),
    select: () => (
      <Select
        {...(item.props as FromItemTypeBack['select'])}
        style={{ width: '100%' }}
        allowClear
        placeholder={placeholder}
      />
    ),
    radio: () => <Radio.Group {...(item.props as FromItemTypeBack['radio'])} />,
    cascader: () => (
      <Cascader
        {...(item.props as FromItemTypeBack['cascader'])}
        allowClear
        placeholder={placeholder}
      />
    ),
    render: () => {
      // 自定义返回值 --- 如果是函数直接执行，是组建直接返回
      if (Object.prototype.toString.call(item.render) === '[object Function]') {
        return item.render();
      }
      return item.render;
    },
  };
  return allItem[item.type];
};

/**
 * 减少重复代码默认返回的显示
 * @param title 当前的表格名称
 * @param dataIndex 当前的标识
 * @param item 当前的内置表格数据
 * @returns
 */
export const defaultTableItem = <T, P extends keyof FromItemTypeBack>(
  title: string,
  dataIndex: string,
  item: FormTableItemProps<T, P>,
) => ({
  title,
  dataIndex,
  width: 200,
  render: getFormTableItem(title, item),
});
