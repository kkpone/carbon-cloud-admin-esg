import { InputNumber } from 'antd';
import { memo } from 'react';

/**
 * 阶段分布 - 数值输入
 */
type Props = {
  disabled?: boolean;
  everyDataIndex: number;
  emissionTotal?: number | null;
  changeEmissionTotal: (everyDataIndex: number, total: number | null) => void;
};

export const StageListInputNumber = memo(
  ({ disabled, emissionTotal, everyDataIndex, changeEmissionTotal }: Props) => {
    return disabled ? (
      <span>{emissionTotal}</span>
    ) : (
      <InputNumber
        className='emission'
        placeholder='请输入排放量'
        min={0}
        precision={2}
        disabled={disabled}
        value={emissionTotal}
        onBlur={e => {
          changeEmissionTotal(everyDataIndex, Number(e.target.value));
        }}
      />
    );
  },
);
