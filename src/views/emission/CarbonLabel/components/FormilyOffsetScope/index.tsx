/**
 * 碳标签 - 中和范围
 */
import { connect, mapProps, useField, useForm } from '@formily/react';
import { DatePicker, Input, Radio, Space } from 'antd';
import moment from 'dayjs';

import { FormilyOffsetScopeValue } from '../../type';
import './index.less';

type Props = {
  value: FormilyOffsetScopeValue;
  disabled?: boolean;
};

const { RangePicker } = DatePicker;

const FormilyOffsetScope = ({ value, disabled }: Props) => {
  const field = useField();
  const form = useForm();
  const fieldPath = field.path;

  /** 回显moment格式的时间 */
  const momentDate: any = value?.startEndDate
    ? [moment(value.startEndDate[0]), moment(value.startEndDate[1])]
    : undefined;

  /**
   * 修改单选类型
   * @param val 单选选中
   */
  const changeRadio = (val: number) => {
    form.setValuesIn(fieldPath, {
      ...value,
      scopeType: val,
    });
  };

  return (
    <div className='formilyOffsetScope'>
      <Radio.Group
        disabled={disabled}
        value={value?.scopeType}
        onChange={e => {
          if (e.target.value) {
            changeRadio(e.target.value);
          }
        }}
      >
        <Space direction='vertical'>
          <Radio value={1}>
            <div className='radioMain'>
              <div className='radioName'>时间范围</div>
              <div className='radioRight'>
                <RangePicker
                  disabled={disabled}
                  value={momentDate}
                  onChange={val => {
                    form.setValuesIn(fieldPath, {
                      ...value,
                      scopeType: 1,
                      startEndDate: val,
                      offsetBatch: undefined,
                      offsetCodes: undefined,
                    });
                  }}
                />
              </div>
            </div>
          </Radio>
          <Radio value={2}>
            <div className='radioMain'>
              <div className='radioName'>批次范围</div>
              <div className='radioRight'>
                <Input
                  disabled={disabled}
                  value={value?.offsetBatch}
                  placeholder='请输入批次范围'
                  onChange={val => {
                    form.setValuesIn(fieldPath, {
                      ...value,
                      scopeType: 2,
                      offsetBatch: val.target.value,
                      startEndDate: undefined,
                      offsetCodes: undefined,
                    });
                  }}
                />
              </div>
            </div>
          </Radio>
          <Radio value={3}>
            <div className='radioMain'>
              <div className='radioName'>产品编号范围</div>
              <div className='radioRight'>
                <Input
                  disabled={disabled}
                  value={value?.offsetCodes}
                  placeholder='请输入产品编号范围'
                  onChange={val => {
                    form.setValuesIn(fieldPath, {
                      ...value,
                      scopeType: 3,
                      offsetCodes: val.target.value,
                      startEndDate: undefined,
                      offsetBatch: undefined,
                    });
                  }}
                />
              </div>
            </div>
          </Radio>
        </Space>
      </Radio.Group>
    </div>
  );
};

export default connect(
  FormilyOffsetScope,
  mapProps({ value: true, disabled: true, readPretty: true }, props => ({
    ...props,
  })),
);
