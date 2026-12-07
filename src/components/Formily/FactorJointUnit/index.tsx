/**
 * 因子单位拼接 两个下拉框 - 项目因子 新建因子中有示例！！！
 */
import { connect, mapProps, useField, useForm } from '@formily/react';
import { Cascader, Select } from 'antd';
import { FactorAddTabsDicts } from '@/views/components/FactorAdd/FactorAddTabs/type';
import './index.less';
import { DictsKeyByTableIndex } from './constants';
import { Dicts } from '@/views/emission/utils/index-type';

type Props<
  T extends {
    numerator: string;
    denominator: string[] | number[];
  },
> = {
  value: T;
  dicts: FactorAddTabsDicts;
  numeratorOptions?: { label: string; value: string }[];
  readPretty: boolean;
};

const FactorJointUnit = ({
  value,
  dicts,
  numeratorOptions,
  readPretty,
}: Props<{
  numerator: string;
  denominator: string[] | number[];
}>) => {
  const form = useForm();
  const field = useField();
  const fieldPath = field.path;

  const { unitM } = dicts;
  const factorField = useField();
  let selectOptions: any[];
  // 先获取到当前下标对应的字典之中的key，然后赋值
  if (!numeratorOptions) {
    const getSelectOptionsKey = DictsKeyByTableIndex[factorField.index];
    selectOptions = (dicts[getSelectOptionsKey] as Dicts[]).map(opt => ({
      label: opt.dictLabel,
      value: opt.dictValue,
    }));
  } else {
    selectOptions = numeratorOptions;
  }

  /**
   * 切换因子分母单位，需要联动
   */
  const onChangeDenominator = (changeValue: any[]) => {
    form.setValuesIn('activeUnitDenominator', changeValue);
  };

  /**
   * 切换因子分子
   */
  const onChangeNumerator = (changeValue: string) => {
    const fieldValue = form.getValuesIn(fieldPath);
    form.setValuesIn(fieldPath, {
      ...fieldValue,
      numerator: changeValue,
    });
  };

  return (
    <div className='factorJointUnit'>
      <Select
        disabled={readPretty}
        placeholder='请选择'
        value={value?.numerator || null}
        style={{ width: '43%' }}
        options={selectOptions}
        onChange={value => {
          onChangeNumerator(value);
        }}
      />
      <div>/</div>
      <Cascader
        showSearch
        disabled={readPretty}
        style={{ width: '43%' }}
        value={value?.denominator || null}
        fieldNames={{
          label: 'dictLabel',
          value: 'dictValue',
          children: 'enumList',
        }}
        displayRender={label => label[label.length - 1]}
        options={unitM}
        placeholder='请选择'
        onChange={onChangeDenominator}
      />
    </div>
  );
};

export default connect(
  FactorJointUnit,
  mapProps({ value: true, readPretty: true }, props => ({
    ...props,
  })),
);
