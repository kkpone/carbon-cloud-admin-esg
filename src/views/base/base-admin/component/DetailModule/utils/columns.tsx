/**
 * @file 组织、员工 表头字段
 */

import { CompanyUsers } from '@/api/saas/type';
import { addEllipsisToColumn } from '@/utils/columns';

export const organizationColumn = <T,>() => {
  return addEllipsisToColumn<T>([
    {
      dataIndex: 'companyName',
      title: '组织名称',
    },
    {
      dataIndex: 'companyNum',
      title: '组织编号',
    },
    {
      dataIndex: 'masterName',
      title: '负责人账号',
    },
  ]);
};

export const userColumns = <T extends CompanyUsers>() => {
  return addEllipsisToColumn<T>([
    {
      dataIndex: 'userName',
      title: '碳账号',
    },
    {
      dataIndex: 'employName',
      title: '员工姓名',
    },
    {
      dataIndex: 'roleName',
      title: '角色',
      render(t, record) {
        return record?.roles?.map(r => r.roleName)?.join('，');
      },
    },
  ]);
};
