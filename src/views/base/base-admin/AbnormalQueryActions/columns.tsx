/**
 * @file 异常查询行为
 * @author qifeng
 */

import { ColumnsType } from 'antd/es/table';
import moment from 'dayjs';

/** //1 异常报警 2 冻结账号 */
export const exceptionType = {
  1: '异常报警',
  2: '冻结账号',
};

export const columns = (): ColumnsType<any> => [
  // todo change dataIndex
  { dataIndex: 'index', title: '序号' },
  { dataIndex: 'companyName', title: '组织名称' },
  { dataIndex: 'companyNum', title: '组织编号' },
  { dataIndex: 'userName', title: '用户账号' },
  {
    dataIndex: 'exceptionType',
    title: '异常类型',
    render(v: keyof typeof exceptionType) {
      return exceptionType[v] || '-';
    },
  },
  { dataIndex: 'exceptionContent', title: '异常行为' },
  {
    dataIndex: 'createTime',
    title: '创建时间',
    render(v) {
      return moment(v).format('YYYY-MM-DD HH:mm:ss');
    },
  },
];
