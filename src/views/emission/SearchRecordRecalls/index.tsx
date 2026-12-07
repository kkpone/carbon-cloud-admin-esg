/*
 * @@description:黑盒监控召回统计
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2022-11-22 19:01:08
 * @LastEditors: qifeng qifeng@carbonstop.net
 * @LastEditTime: 2022-12-29 16:25:32
 */
import { useForm } from 'antd/es/form/Form';
import moment from 'dayjs';
import { useState } from 'react';
import { useHistory } from 'react-router-dom';

import { Button } from '@/components/Button';
import {
  formItemInitType,
  formItemInputSchema,
} from '@/components/FormUtil/util';
import SearchForm from '@/components/SearchForm';
import { Table } from '@/components/Table';
import {
  calculateExportUsingGETCCarbonFactorSearchRelatedRecordControllerApi,
  listRecordRelatedListCalculateUsingGETCCarbonFactorSearchRelatedRecordControllerApi,
  TableDataInfo,
} from '@/sdks/java/v3';
import { downloadBlob } from '@/utils';

import style from './index.module.less';
import { emissionFactorSearchRecordRecallColumns, timeFormat } from './utils';
import { SearchRecordRecallsRow } from './utils/types';

const SearchRecordRecalls = () => {
  const history = useHistory();
  const [form] = useForm();
  const [searchParams, setSearchParams] = useState<
    Partial<SearchRecordRecallsRow> & Record<string, any>
  >({});

  return (
    <div className={style.wrapper}>
      <SearchForm
        antdFormProps={{ className: style.searchForm, layout: 'inline', form }}
        formItems={[
          formItemInputSchema({ label: '搜索词', name: 'searchKeywords' }),
          formItemInitType('dateRange', '统计时间范围', 'times', false, {
            props: {
              format: timeFormat,
            },
          }),
        ]}
        resetBack={() => {
          setSearchParams({});
        }}
        searchSub={() => {
          setSearchParams(s => ({
            ...s,
            ...form.getFieldsValue(),
          }));
        }}
      />
      <div className={style.exportWrapper}>
        <Button
          type='link'
          onClick={() => {
            return calculateExportUsingGETCCarbonFactorSearchRelatedRecordControllerApi(
              undefined,
              undefined,
              undefined,
              undefined,
              searchParams?.times?.[1]
                ? moment(searchParams?.times?.[1]).format(timeFormat)
                : undefined,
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
              searchParams.searchKeywords,
              undefined,
              undefined,
              searchParams.sortKey,
              searchParams.sortKey && searchParams.order,
              searchParams?.times?.[0]
                ? moment(searchParams?.times?.[0]).format(timeFormat)
                : undefined,
              undefined,
              undefined,
              undefined,
              { responseType: 'blob' },
            ).then(({ data }) => {
              downloadBlob({
                blob: data as unknown as Blob,
                name: '黑盒统计表',
              });
            });
          }}
        >
          导出
        </Button>
      </div>
      <Table<SearchRecordRecallsRow, any>
        returnFetchApi={({ data }) => {
          const newData = data as TableDataInfo;
          return {
            count: newData.total || 0,
            data: (newData.rows || []) as SearchRecordRecallsRow[],
          };
        }}
        fetchApi={params => {
          return listRecordRelatedListCalculateUsingGETCCarbonFactorSearchRelatedRecordControllerApi(
            undefined,
            undefined,
            undefined,
            undefined,
            params?.times?.[1]
              ? moment(params?.times?.[1]).format(timeFormat)
              : undefined,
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
            params.searchKeywords,
            undefined,
            undefined,
            params.sortKey,
            params.sortKey && params.order,
            params?.times?.[0]
              ? moment(params?.times?.[0]).format(timeFormat)
              : undefined,
            undefined,
            undefined,
            undefined,
            params.size,
            params.page,
          );
        }}
        onFilterOrSorterChange={(filters, sorter, extra) => {
          if (extra.action === 'sort' && sorter && !('length' in sorter)) {
            setSearchParams(s => ({
              ...s,
              sortKey: sorter.field,
              order: sorter.order === 'ascend' ? 'asc' : 'desc',
            }));
          }
        }}
        searchParams={searchParams}
        columns={[...emissionFactorSearchRecordRecallColumns({ history })]}
        className={style.table}
      />
    </div>
  );
};
export default SearchRecordRecalls;
