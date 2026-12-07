import { ReactElement } from 'react';
import { FromItemProps } from '@/components/FormUtil/type';

type ProjectFactorAddFormItemProps = {
  applyYearCustom: ReactElement<any, any>;
};

/**
 * 新建项目的表单
 */
export const projectFactorAddFormItem = ({
  applyYearCustom,
}: ProjectFactorAddFormItemProps) => {
  const formItem: FromItemProps<any>[] = [
    {
      label: '项目名称',
      name: 'name',
      type: 'input',
      rules: true,
      rulesCustom: [
        { required: true, message: '项目名称不能为空' },
        {
          type: 'string',
          max: 100,
          message: '不能超过100个字符',
        },
      ],
    },
    {
      label: '核算周期',
      name: 'periodBegin',
      type: 'render',
      rules: true,
      placeholder: '',
      render() {
        return applyYearCustom;
      },
    },
    {
      label: '核算周期-结束',
      name: 'periodEnd',
      type: 'select',
      rules: true,
      noShow: true,
      col: 0,
      placeholder: '',
    },
    {
      label: '项目负责人',
      name: 'duty',
      type: 'input',
      rules: true,
      placeholder: '多个负责人请用中文逗号隔开',
    },
    {
      label: '结项年份',
      name: 'finishYear',
      type: 'date',
      rules: true,
      props: {
        picker: 'year',
        placeholder: '请选择年份',
      },
    },
    {
      label: '项目说明',
      name: 'state',
      type: 'textArea',
      rules: false,
      col: 24,
      props: {
        rows: 4,
        maxLength: 500,
        showCount: true,
        placeholder: '请填写',
      },
    },
  ];

  return formItem;
};
