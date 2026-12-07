/**
 * @description formily 下拉框+可点击按钮
 */
import { connect, mapProps, mapReadPretty } from '@formily/react';
import { Button, Select, SelectProps } from 'antd';
import { Select as FormilySelect } from '@formily/antd-v5';
import { FC } from 'react';
import styles from './index.module.less';

type SelectAndButtonProps = SelectProps & {
  onClick?: () => void;
  buttonText?: string;
  placeholder?: string;
};

const SelectAndButton: FC<SelectAndButtonProps> = props => {
  const {
    value,
    onChange,
    onClick,
    options,
    buttonText = '选择',
    placeholder = '请选择',
    ...restProps
  } = props;

  return (
    <div className={styles.formilySelectAndButtonWrapper}>
      <Select
        value={value}
        onChange={onChange}
        options={options}
        placeholder={placeholder}
        {...restProps}
      />
      <Button onClick={onClick} type='primary'>
        {buttonText}
      </Button>
    </div>
  );
};

export const FormilySelectAndButton = connect(
  SelectAndButton,
  mapProps({ dataSource: 'options' }, props => {
    return {
      ...props,
    };
  }),
  mapReadPretty(FormilySelect),
);
