/*
 * @@description:
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2022-12-12 18:02:51
 * @LastEditors: qifeng qifeng@carbonstop.net
 * @LastEditTime: 2022-12-14 19:43:42
 */
import { ColumnsType } from 'antd/lib/table';

// /FIXME - dataIndex
export const searchRanksColumn = (): ColumnsType<any> => [
  {
    dataIndex: 'index',
    title: '排序',
    render(t, r, i) {
      return <span>{i}</span>;
    },
  },
  {
    dataIndex: 'index',
    title: '搜索词名称',
  },
  {
    dataIndex: 'index',
    title: '搜索次数',
    align: 'right',
  },
];
