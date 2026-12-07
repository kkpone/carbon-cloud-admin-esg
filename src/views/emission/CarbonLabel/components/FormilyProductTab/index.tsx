/**
 * 碳标签 - 产品信息头部类型切换
 */
import activeIcon from '@src/assets/icon/carbonLabel/icon_correct.png';
import { FormPath } from '@formily/core';
import { connect, mapProps, useForm } from '@formily/react';
import './index.less';
import { IconFont } from '@/components/IconFont';

type Props = {
  /** 1 碳足迹核算 2 主动减排 3 碳信用抵消*/
  value: number;
  onChange: (value: number) => void;
  disabled?: boolean;
};

const TabsData = [
  { title: '碳足迹标签', value: 0 },
  { title: '减碳标签', value: 1 },
  { title: '碳中和标签', value: 2 },
];

const FormilyProductTabs = ({ value, disabled, onChange }: Props) => {
  const form = useForm();
  let getTabs;
  if (disabled) {
    getTabs = TabsData.filter(tab => tab.value === value);
  } else {
    getTabs = TabsData;
  }

  if (value !== 0) {
    form.setFieldState('accountObj.perEmissionObj', {
      title: '原单位产品排放量',
    });
  } else {
    form.setFieldState('accountObj.perEmissionObj', {
      title: '单位产品排放量',
    });
  }

  const perEmissionVal = form.getValuesIn('reduceObj.perEmissionObj');

  if (value === 2 && !perEmissionVal?.perEmission) {
    form.setFieldState(
      FormPath.parse(
        '*(reduceObj.perEmissionObj,reduceObj.stageList, reduceObj.reduceFiles, reduceObj.reduceDesc)',
      ),
      {
        required: false,
      },
    );
  }

  return (
    <div className='formilyProductTabs'>
      {getTabs.map(tab => {
        return (
          <div
            key={tab.value}
            className={`everyTab ${value === tab.value ? 'activeTab' : ''}`}
            onClick={() => {
              if (value !== tab.value) {
                onChange(tab.value);
              }
            }}
          >
            <IconFont type='icon-icon-tanshujuguanli' className='tabIcon' />
            <div>{tab.title}</div>
            {value === tab.value && (
              <img className='activeImg' src={activeIcon} alt='选择' />
            )}
          </div>
        );
      })}
    </div>
  );
};

export default connect(
  FormilyProductTabs,
  mapProps({ value: true, disabled: true, readPretty: true }, props => ({
    ...props,
  })),
);
