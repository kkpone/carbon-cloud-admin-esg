import { SwapRightOutlined } from '@ant-design/icons';
import { Select } from 'antd';
import { FC } from 'react';

import { factorPublishYear } from '@/views/emission/utils';

import style from './index.module.less';

type CycleYearProps = {
  disabled?: boolean;
  startTime?: number | string;
  endTime?: number | string;
  onChangeStartValue?: (value: number | string) => void;
  onChangeEndValue?: (value: number | string) => void;
};

export const CycleYear: FC<CycleYearProps> = ({
  startTime,
  endTime,
  onChangeStartValue,
  onChangeEndValue,
  disabled,
}) => {
  return (
    <div className={style.cycleYearMain}>
      <Select
        disabled={disabled}
        showSearch
        allowClear
        defaultValue={startTime}
        placeholder='开始年份'
        style={{ width: '45%' }}
        options={factorPublishYear().map(ye => ({
          label: ye,
          value: ye,
        }))}
        onChange={value => {
          if (onChangeStartValue) {
            onChangeStartValue(value);
          }
        }}
      />
      <SwapRightOutlined />
      <Select
        showSearch
        allowClear
        disabled={disabled}
        defaultValue={endTime}
        placeholder='结束年份'
        style={{ width: '45%' }}
        options={[...factorPublishYear()].map(ye => ({
          label: ye,
          value: ye,
        }))}
        onChange={value => {
          if (onChangeEndValue) {
            onChangeEndValue(value);
          }
        }}
      />
    </div>
  );
};
