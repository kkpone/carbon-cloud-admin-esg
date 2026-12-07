import { ReactElement } from 'react';
import { FromItemProps } from '@/components/FormUtil/type';
import { formItemInitInput } from '@/components/FormUtil/util';

/**
 * 碳足迹核算3.0 - 排放源库
 */
export const projectFactorSearchFormItem = ({
  applyYearCustom,
}: {
  applyYearCustom: ReactElement<any, any>;
}): FromItemProps<any>[] => {
  const data: FromItemProps<any>[] = [
    {
      ...formItemInitInput('项目名称', 'name', false),
    },
    {
      ...formItemInitInput('项目负责人', 'duty', false),
    },
    {
      label: '核算周期',
      name: 'applyYearItem',
      type: 'render',
      rules: true,
      placeholder: '',
      className: 'applyYearFormItem',
      render() {
        return applyYearCustom;
      },
    },
    {
      label: '核算周期-开始年份',
      name: 'periodBegin',
      type: 'input',
      rules: false,
      noShow: true,
      col: 0,
      placeholder: '',
    },
    {
      label: '核算周期-结束年份',
      name: 'periodEnd',
      type: 'input',
      rules: false,
      noShow: true,
      col: 0,
      placeholder: '',
    },
  ];
  return data.map(item => {
    const back = item;
    back.props = {
      ...back.props,
    };
    return back;
  });
};
