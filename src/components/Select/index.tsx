/**
 * @file 补充 ant select 样式
 */
import { Select as SelectAnt, SelectProps } from 'antd';
import { BaseOptionType, DefaultOptionType } from 'antd/lib/select';
import classNames from 'classnames';
import { AntdAddedType } from '../Input/type';
import styles from './index.module.less';

export type NewSelectProps<
  ValueType,
  OptionType extends BaseOptionType | DefaultOptionType,
> = Omit<SelectProps<ValueType, OptionType>, 'aria-label'> & AntdAddedType;

export const { Option } = SelectAnt;

export const Select = <ValueType, OptionType extends BaseOptionType>({
  readonly,
  disabled,
  className,
  ...props
}: NewSelectProps<ValueType, OptionType>) => (
  <SelectAnt<ValueType, OptionType>
    {...props}
    aria-label={`${props['aria-label']}`}
    popupClassName={classNames(
      props.popupClassName,
      `select-dropdown-${props['aria-label']}`,
    )}
    disabled={readonly || disabled}
    className={classNames(className, {
      [styles.selectDisabled]: disabled,
      [styles.selectReadonly]: readonly,
    })}
  />
);
