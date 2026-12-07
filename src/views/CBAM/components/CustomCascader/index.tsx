import { PreviewText } from '@formily/antd-v5';
import { Field } from '@formily/core';
import { observer, useField } from '@formily/react';
import { Cascader } from 'antd';
import { isNil, omit } from 'lodash-es';

const CustomCascader = observer<{
  value?: string;
  disabled: boolean;
  onChange: (val?: string, ...restArgs: any[]) => void;
}>(props => {
  const { value: propsValue, disabled, onChange, ...rest } = props;

  const { dataSource } = useField() as Field;
  const options = dataSource as { value: string; label: string }[];
  const value = isNil(propsValue) ? propsValue : propsValue.split(',');

  const onCascaderChange = (
    val?: string[],
    dictVal?: { value: string; label: string }[],
  ) => {
    onChange(val?.join(','), dictVal);
  };

  return disabled ? (
    <PreviewText.Cascader
      value={value}
      options={options}
      {...omit(rest, 'children')}
    />
  ) : (
    <Cascader
      value={value}
      options={options}
      onChange={onCascaderChange}
      {...omit(rest, 'children')}
    />
  );
});

export default CustomCascader;
