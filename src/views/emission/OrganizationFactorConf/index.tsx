/*
 * @@description: 组织因子配置
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2022-11-18 16:26:33
 * @LastEditors: qifeng qifeng@carbonstop.net
 * @LastEditTime: 2023-01-16 11:01:59
 */
import { ColumnsType } from 'antd/lib/table';
import { FC, useEffect, useState, useRef } from 'react';
import { useHistory } from 'react-router-dom';
import TableRender from 'table-render';

import { SysDictDataResult } from '@/api/industry/index-type';
import { getSearchParams, updateUrl } from '@/utils';
import { useIndexColumn } from '@/utils/columns';

import style from './index.module.less';
import { factorSearchHistoryColumns, factorSearchRecordSchema } from './utils';
import { apiCompanyList } from '../service';

type SearchProps = typeof Search extends (props: infer P) => any ? P : never;

const FactorSearchRecord: FC = () => {
  const history = useHistory();
  const [searchParams, setSearchParams] = useState<
    Record<string, string | number>
  >(getSearchParams()[0]);
  const tableRef = useRef();
  // 评价因子等级 弹窗显示
  const editId = new URLSearchParams(window.location.search).get('id') || '';

  const indexColumn = useIndexColumn<SysDictDataResult>(
    (Number(searchParams?.current) - 1) * Number(searchParams?.pageSize),
  );
  useEffect(() => {
    tableRef.current.form.setValues(getSearchParams()[0]);
  }, []);
  useEffect(() => {
    updateUrl({ id: editId, ...searchParams });
  }, [searchParams]);
  // 用于修正第一次页码无法正常设置问题
  const isFirstLoad = useRef(true);
  const searchApi: SearchProps['api'] = ({ current, ...args }) => {
    const pageNum =
      (isFirstLoad.current ? searchParams.current : current) || current;

    setSearchParams({ ...args, current: pageNum });
    isFirstLoad.current = false;
    return apiCompanyList({
      ...args,
      pageNum,
    }).then(({ data }) => {
      return data;
    });
  };

  return (
    <div className={style.wrapper}>
      <TableRender
        ref={tableRef}
        search={{
          schema: factorSearchRecordSchema,
        }}
        request={searchApi}
        columns={
          [
            ...indexColumn,
            ...factorSearchHistoryColumns(history),
          ] as ColumnsType<SysDictDataResult>
        }
        pagination={{
          pageSize: searchParams?.pageSize ? +searchParams.pageSize : undefined,
          current: searchParams?.current ? +searchParams.current : undefined,
          size: 'default',
        }}
        rowKey='id'
      />
    </div>
  );
};

export default FactorSearchRecord;
