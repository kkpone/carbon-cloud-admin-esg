/**
 * @file 补充 ant input 样式
 */
import { Input as InputAnt, InputProps } from 'antd';
import { TextAreaProps } from 'antd/es/input/TextArea';
import classNames from 'classnames';
import styles from './index.module.less';
import { AntdAddedType } from './type';

export type NewInputProps = InputProps & AntdAddedType;

export const Input = ({
  readonly,
  disabled,
  className,
  ...props
}: NewInputProps) => (
  <InputAnt
    {...props}
    disabled={readonly || disabled}
    className={classNames(className, {
      [styles.inputDisabled]: disabled,
      [styles.inputReadonly]: readonly,
    })}
  />
);

export type NewTextAreaProps = AntdAddedType & TextAreaProps;
export const TextArea = ({
  readonly,
  disabled,
  className,
  ...props
}: NewTextAreaProps) => (
  <InputAnt.TextArea
    {...props}
    disabled={readonly || disabled}
    className={classNames(className, {
      [styles.inputDisabled]: disabled,
      [styles.inputReadonly]: readonly,
    })}
  />
);
