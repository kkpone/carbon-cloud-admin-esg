import { connect, mapProps, mapReadPretty } from '@formily/react';
import { Dropdown, Input, InputProps, InputRef } from 'antd';
import { debounce } from 'lodash-es';
import { FC, useEffect, useMemo, useRef, useState } from 'react';
import styles from './index.module.less';

const DROPDOWN_INPUT_MENU_ITEM_CLASS_NAME = '__DROPDOWN_INPUT_MENU_ITEM__';

export const DropdownInput: FC<
  Omit<InputProps, 'onChange'> & {
    onChange?: (val: string | undefined | null) => void;
    getDropdownOptions?: (val: string) => Promise<string[]> | string[];
  }
> = ({ onChange, getDropdownOptions, ...props }) => {
  const [open, setOpen] = useState(false);

  const [dropdownOptions, setDropdownOptions] = useState<string[]>([]);

  const inputRef = useRef<InputRef>(null);

  const onDropdownItemClick = ({ key }: { key: string }) => {
    onChange?.(key);
    setOpen(false);
    inputRef.current?.focus();
  };

  const getOptions = useMemo(
    () =>
      debounce(async (val: string) => {
        if (typeof getDropdownOptions === 'function') {
          const resOptions = await getDropdownOptions(val);
          setOpen(resOptions.length > 0);
          setDropdownOptions(resOptions.filter(option => !!option));
        }
      }, 300),
    [getDropdownOptions],
  );

  const onInputChange = (val: string) => {
    onChange?.(val);
    getOptions(val);
  };

  useEffect(() => {
    if (!open) {
      setDropdownOptions([]);
    }
  }, [open]);
  return (
    <Dropdown
      open={open}
      overlayClassName={styles.dropdownInputMenu}
      menu={{
        items: dropdownOptions.map(key => ({
          label: key,
          key,
          className: DROPDOWN_INPUT_MENU_ITEM_CLASS_NAME,
        })),
        onClick: onDropdownItemClick,
      }}
    >
      <Input
        {...props}
        ref={inputRef}
        placeholder={props.placeholder || '请输入'}
        onChange={e => onInputChange(e.target.value)}
        onBlur={e => {
          if (typeof props.onBlur === 'function') {
            props.onBlur(e);
          }

          if (
            !e.relatedTarget ||
            !e.relatedTarget.className.includes(
              DROPDOWN_INPUT_MENU_ITEM_CLASS_NAME,
            )
          ) {
            setOpen(false);
          }
        }}
      />
    </Dropdown>
  );
};

export const DropdownInputReadPretty = (props: {
  value: string | undefined;
}) => {
  return (
    <span className={styles.dropdownInputText}>{props.value || '--'}</span>
  );
};

const FormilyDropdownInput = connect(
  DropdownInput,
  mapProps({ value: true }),
  mapReadPretty(DropdownInputReadPretty),
);

export default FormilyDropdownInput;
