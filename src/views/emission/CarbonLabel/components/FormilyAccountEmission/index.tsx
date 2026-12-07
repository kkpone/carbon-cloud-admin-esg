import { connect, mapProps, useForm } from '@formily/react';
import { InputNumber, Select } from 'antd';

import './index.less';
import { DefaultOptionType } from 'antd/es/select';
import { Dicts } from '@/views/emission/utils/index-type';
import { FormilyAccountEmissionValue } from '../../type';
import { ApplyForLabelType } from '../../constant';

type Props = {
  value: FormilyAccountEmissionValue;
  onChange: (val: FormilyAccountEmissionValue) => void;
  options?: DefaultOptionType[];
  disabledSelect?: boolean;
  disabled: boolean;
  placeholder?: string;
};
const { REDUCE, OFFSET } = ApplyForLabelType;

const FormilyAccountEmission = ({
  value,
  onChange,
  options,
  disabledSelect,
  disabled,
  placeholder,
}: Props) => {
  const form = useForm();
  // 主动减排的联动路径
  const reducePath = 'reduceObj.perEmissionObj';
  // 碳抵消的联动路径
  const offsetPath = 'offsetObj.perEmissionObj';

  return (
    <div className='formilyAccountEmission'>
      <InputNumber
        value={value?.perEmission}
        disabled={disabled}
        placeholder={placeholder || '单位产品排放量'}
        className='accountInputNumber'
        min={0}
        precision={2}
        onChange={val => {
          onChange({ ...value, perEmission: val });
        }}
      />
      <Select<string, any>
        value={value?.unitCode}
        className='accountSelect'
        placeholder='请选择单位'
        fieldNames={{
          label: 'dictLabel',
          value: 'dictValue',
        }}
        disabled={disabledSelect || disabled}
        options={options}
        onChange={(val, option: Dicts) => {
          onChange({
            ...value,
            unitCode: option.dictValue,
            unitName: option.dictLabel,
          });
          const labelType = form.getValuesIn('labelType');
          // 减碳和中和才需要联动
          if ([REDUCE, OFFSET].includes(labelType)) {
            const reduceVaue = form.getValuesIn(reducePath);
            form.setValuesIn(reducePath, {
              ...reduceVaue,
              unitCode: option.dictValue,
              unitName: option.dictLabel,
            });
          }

          // 碳抵消
          if (OFFSET === labelType) {
            const reduceVaue = form.getValuesIn(offsetPath);
            form.setValuesIn(offsetPath, {
              ...reduceVaue,
              unitCode: option.dictValue,
              unitName: option.dictLabel,
            });
          }
        }}
      />
    </div>
  );
};

export default connect(
  FormilyAccountEmission,
  mapProps({ value: true, disabled: true, readPretty: true }, props => ({
    ...props,
  })),
);
