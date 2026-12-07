import { FromItemProps } from '@/components/FormUtil/type';
import {
  formItemInitInput,
  formItemInitType,
} from '@/components/FormUtil/util';
import { ApplyForAccountStatus, ApplyForAccountStatusLabel } from '../constant';

const { TO_BE_REVIEWED, PASS, NOT_PASS } = ApplyForAccountStatus;

/**
 * 碳标签 - 审核
 */
export const carbonLabelAuditForSearchFormItem = (): FromItemProps<any>[] => {
  const data: FromItemProps<any>[] = [
    {
      ...formItemInitInput('产品名称', 'productName', false),
    },
    {
      ...formItemInitInput('品牌名称', 'brand', false),
    },
    {
      ...formItemInitType('select', '审核状态', 'status', false),
      props: {
        style: { width: 150 },
        options: [
          {
            label: ApplyForAccountStatusLabel[TO_BE_REVIEWED],
            value: TO_BE_REVIEWED,
          },
          {
            label: ApplyForAccountStatusLabel[PASS],
            value: PASS,
          },
          {
            label: ApplyForAccountStatusLabel[NOT_PASS],
            value: NOT_PASS,
          },
        ],
      },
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
