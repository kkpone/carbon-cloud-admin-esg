import { Field } from '@formily/core';
import { observer, useField } from '@formily/react';
import { Cascader } from 'antd';

import styles from './index.module.less';

const MultiUnitSelect = observer(
  ({
    value,
    placeholder,
    onChange,
  }: {
    value: (string[] | undefined)[];
    placeholder: string;
    onChange: (value: (string[] | undefined)[]) => void;
  }) => {
    const field = useField() as Field;
    const options = field.dataSource;
    const [firstUnit, secondUnit] = value || [];

    return (
      <div className={styles.multiUnitContent}>
        <Cascader
          value={firstUnit}
          options={options}
          placeholder={placeholder}
          onChange={val => onChange([val, secondUnit])}
        />
        <div>/</div>
        <Cascader
          value={secondUnit}
          options={options}
          placeholder={placeholder}
          onChange={val => onChange([firstUnit, val])}
        />
      </div>
    );
  },
);

export default MultiUnitSelect;
