import { FromItemProps } from '@/components/FormUtil/type';
import {
  formItemInitInput,
  formItemInitType,
} from '@/components/FormUtil/util';
import {
  FootprintAccountListTypeValue,
  FootprintAccountStatusType,
} from '../constant';

/**
 * 组织模型 - 列表搜索
 */
export const orgModelSearchForm = (): FromItemProps<any>[] => {
  const data: FromItemProps<any>[] = [
    {
      ...formItemInitInput('', 'productName', false),
      props: {
        placeholder: '产品名称',
      },
    },
    {
      ...formItemInitType('select', '', 'type', true),
      props: {
        placeholder: '模型类型',
        options: [
          {
            label: '快速模型',
            value: FootprintAccountStatusType.QUICK,
          },
          {
            label: '过程模型',
            value: FootprintAccountStatusType.PROCESS,
          },
        ],
      },
    },
    {
      ...formItemInitType('select', '', 'accountStatus', true),
      props: {
        placeholder: '状态',
        options: [
          {
            label: '创建核算',
            value: FootprintAccountListTypeValue.CREATE,
          },
          {
            label: '建模中',
            value: FootprintAccountListTypeValue.MODELING,
          },
          {
            label: '核算完成',
            value: FootprintAccountListTypeValue.COMPLETE,
          },
        ],
      },
    },
    {
      ...formItemInitType('select', '', 'ccdbFlag', true),
      props: {
        placeholder: '是否进入CCDB',
        allowClear: true,
        options: [
          { label: '全部', value: '' },
          { label: '是', value: 1 },
          { label: '否', value: 0 },
        ],
      },
    },
  ];
  return data.map(item => {
    const back = item;
    back.props = {
      style: { width: '200px' },
      ...back.props,
    };
    return back;
  });
};
