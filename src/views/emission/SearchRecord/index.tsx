/*
 * @@description: 排放因子搜索记录
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2022-11-18 16:26:33
 * @LastEditors: qifeng qifeng@carbonstop.net
 * @LastEditTime: 2022-12-29 16:15:11
 */
import { ColumnsType } from 'antd/lib/table';
import { FC, useEffect, useState, useCallback, useRef } from 'react';
import { useHistory } from 'react-router-dom';
import TableRender from 'table-render';

import { SysDictDataResult } from '@/api/industry/index-type';
import { Button } from '@/components/Button';
import { RouteMaps } from '@/router';
import { searchRecordExportUsingGETDefaultApi } from '@/sdks/java/v3';
import {
  checkPermissions,
  downloadBlob,
  getSearchParams,
  updateUrl,
} from '@/utils';
import { useIndexColumn } from '@/utils/columns';

import style from './index.module.less';
import { factorSearchHistoryColumns, factorSearchRecordSchema } from './utils';
import { apiSearchRecordList } from '../service';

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
    return apiSearchRecordList({
      ...args,
      pageNum: `${current}`,
    }).then(({ data }) => {
      return data;
    });
  };

  const toolbarRender = useCallback(() => {
    return [
      <Button
        type='link'
        onClick={async () => {
          return searchRecordExportUsingGETDefaultApi(
            undefined,
            searchParams?.companyName
              ? `${searchParams?.companyName}`
              : undefined,
            searchParams?.companyNum
              ? `${searchParams?.companyNum}`
              : undefined,
            undefined,
            undefined,
            undefined,
            undefined,
            undefined,
            undefined,
            searchParams?.productType
              ? `${searchParams?.productType}`
              : undefined,
            undefined,
            undefined,
            undefined,
            undefined,
            undefined,
            undefined,
            undefined,
            undefined,
            { responseType: 'blob' },
          ).then(({ data }) => {
            downloadBlob({
              name: '排放因子搜索记录',
              blob: data as unknown as Blob,
            });
          });
        }}
      >
        导出
      </Button>,
      checkPermissions(
        'system:searchRecord:listCalculate',
        <Button
          className={style.addDict}
          type='link'
          onClick={async () => {
            history.push(RouteMaps.factorSearchStatistics);
          }}
        >
          搜索统计
        </Button>,
      ),
    ];
  }, [searchParams]);
  return (
    <div className={style.wrapper}>
      <TableRender
        ref={tableRef}
        search={{
          schema: factorSearchRecordSchema,
        }}
        request={searchApi}
        toolbarRender={toolbarRender}
        columns={
          [
            ...indexColumn,
            ...factorSearchHistoryColumns(),
          ] as ColumnsType<SysDictDataResult>
        }
        scroll={{ x: 1500 }}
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
