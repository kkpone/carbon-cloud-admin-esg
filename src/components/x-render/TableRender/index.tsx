/*
 * @@description:
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2023-01-12 19:02:23
 * @LastEditors: qifeng qifeng@carbonstop.net
 * @LastEditTime: 2023-01-13 14:36:35
 */
import classNames from 'classnames';
import OrgTableRender from 'table-render';

import { SearchProps, TableRenderProps } from './utils/types';
import style from './xrender.module.less';

export const TableRender = ({
  searchProps,
  tableProps,
}: {
  searchProps: SearchProps;
  tableProps: TableRenderProps;
}) => {
  return (
    <OrgTableRender
      search={{
        ...searchProps,
      }}
      {...tableProps}
    />
  );
};
