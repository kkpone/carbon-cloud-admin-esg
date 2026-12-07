import {
  DatePicker,
  Radio,
  Cascader,
  InputNumber,
  TreeSelect,
  Checkbox,
  Switch,
} from 'antd';
import { Input, TextArea } from '@components/Input';
import { Select } from '@components/Select';
import classNames from 'classnames';
import { FromItemProps, FromItemTypeBack } from './type';

/**
 * Form中的每一项内置的
 * @param item
 * @returns
 */
export const getFormItem = <P extends keyof FromItemTypeBack>({
  item,
  readOnly,
}: {
  item: FromItemProps<P>;
  readOnly?: boolean;
}) => {
  // 描述信息
  const placeholder = item.placeholder || `${item.label || ''}`;
  switch (item.type) {
    case 'inputNumber':
      return (
        <InputNumber
          style={{ width: '100%' }}
          {...(item.props as FromItemTypeBack['inputNumber'])}
          placeholder={placeholder}
          {...(item.props as FromItemTypeBack['inputNumber'])}
        />
      );
    case 'date':
      return (
        <DatePicker
          placeholder={placeholder}
          style={{ width: '100%' }}
          {...(item.props as FromItemTypeBack['date'])}
        />
      );
    case 'dateRange':
      return (
        <DatePicker.RangePicker
          placeholder={
            placeholder
              ? [`起始${placeholder}`, `结束${placeholder}`]
              : undefined
          }
          style={{ width: '100%' }}
          {...(item.props as FromItemTypeBack['dateRange'])}
        />
      );
    case 'textArea':
      return (
        <TextArea
          readonly={readOnly}
          aria-label={`form-utils-textarea-${item.name}`}
          placeholder={placeholder}
          {...(item.props as FromItemTypeBack['textArea'])}
        />
      );
    case 'select':
      return (
        <Select
          allowClear
          {...(item.props as FromItemTypeBack['select'])}
          placeholder={placeholder}
          readonly={readOnly}
          aria-label={`form-utils-select-${item.name}`}
          {...(item.props as FromItemTypeBack['select'])}
          popupClassName={classNames(
            (item?.props as FromItemTypeBack['select'])?.popupClassName,
            `form-utils-select-dropdown-${item.name}`,
          )}
        />
      );
    case 'radio':
      return <Radio.Group {...(item.props as FromItemTypeBack['radio'])} />;
    case 'checkbox':
      return (
        <Checkbox.Group {...(item.props as FromItemTypeBack['checkbox'])} />
      );
    case 'switch':
      return <Switch {...(item.props as FromItemTypeBack['switch'])} />;
    case 'cascader':
      return (
        <Cascader
          allowClear
          placeholder={placeholder}
          {...(item.props as FromItemTypeBack['cascader'])}
        />
      );

    case 'treeSelect':
      return (
        <TreeSelect
          allowClear
          placeholder={placeholder}
          {...(item.props as FromItemTypeBack['treeSelect'])}
        />
      );

    case 'render':
      return item.render?.();

    default:
      return (
        <Input
          readonly={readOnly}
          aria-label={`form-utils-input-${item.name}`}
          placeholder={placeholder}
          {...(item.props as FromItemTypeBack['input'])}
        />
      );
  }
};
