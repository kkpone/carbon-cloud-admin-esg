/*
 * @@description:黑盒因子表头
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2022-11-22 19:09:26
 * @LastEditors: qifeng qifeng@carbonstop.net
 * @LastEditTime: 2022-12-22 10:26:04
 */
import { ColumnsType } from 'antd/es/table';
import { compact } from 'lodash-es';
import { Button } from '@/components/Button';
import { CRelatedWord } from '@/sdks/java/v3';
import { checkPermissions } from '@/utils';

const keyword = (): ColumnsType<any> => [
  {
    title: '主搜索词',
    dataIndex: 'word',
  },
];

/** 黑盒因子表头 */
export const emissionFactorSearchKeyworldsColumns = ({
  onEdit,
}: // onDel,
{
  onEdit: (row: CRelatedWord) => void;
  // onDel: (id: CRelatedWord['id']) => void;
}): ColumnsType<CRelatedWord> =>
  compact([
    ...keyword(),

    {
      title: '关联词',
      dataIndex: 'relatedWord',
    },
    {
      title: '操作人',
      dataIndex: 'updateBy',
    },

    {
      title: '最后编辑时间',
      dataIndex: 'updateTime',
    },
    checkPermissions('system:relatedWord:edit', {
      title: '操作',
      dataIndex: 'action',
      fixed: 'right',
      render(text, row) {
        return (
          <>
            <Button onClick={async () => onEdit(row)} type='link'>
              编辑
            </Button>
          </>
        );
      },
    }),
  ]);
