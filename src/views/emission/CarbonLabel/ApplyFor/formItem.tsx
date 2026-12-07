import { FromItemProps } from '@/components/FormUtil/type';
import { formItemInitInput } from '@/components/FormUtil/util';

/**
 * 碳标签 - 申请
 */
export const carbonLabelApplyForSearchFormItem = (): FromItemProps<any>[] => {
  const data: FromItemProps<any>[] = [
    {
      ...formItemInitInput('产品名称', 'productName', false),
    },
    {
      ...formItemInitInput('品牌名称', 'brand', false),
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
