/*
 * @@description: 排放因子使用统计
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2022-11-18 16:26:33
 * @LastEditors: qifeng qifeng@carbonstop.net
 * @LastEditTime: 2022-12-29 16:35:38
 */
import { ColumnsType } from 'antd/lib/table';
import { FC, useEffect, useState, useCallback, useRef } from 'react';
import TableRender from 'table-render';

import { SysDictDataResult } from '@/api/industry/index-type';
import { Button } from '@/components/Button';
import { listCalculateExportUsingGETDefaultApi } from '@/sdks/java/v3';
import { downloadBlob, getSearchParams, updateUrl } from '@/utils';
import { useIndexColumn } from '@/utils/columns';

import style from './index.module.less';
import { factorSearchHistoryColumns, factorSearchRecordSchema } from './utils';
import { apiUseRecordListCalculate } from '../service';

type SearchProps = typeof Search extends (props: infer P) => any ? P : never;

const FactorSearchRecord: FC = () => {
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
    return apiUseRecordListCalculate({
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
          return listCalculateExportUsingGETDefaultApi(
            undefined,
            undefined,
            undefined,
            undefined,
            undefined,
            undefined,
            undefined,
            undefined,
            undefined,
            undefined,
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
              name: '排放因子使用统计',
              blob: data as unknown as Blob,
            });
          });
        }}
      >
        导出
      </Button>,
    ];
  }, []);
  return (
    <div className={style.wrapper}>
      <TableRender
        ref={tableRef}
        search={{
          schema: factorSearchRecordSchema,
        }}
        // schema={factorSearchRecordSchema}
        // api={searchApi}
        request={searchApi}
        toolbarRender={toolbarRender}
        columns={
          [
            ...indexColumn,
            ...factorSearchHistoryColumns(),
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
