/*
 * @@description:异常查询行为
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2022-11-04 15:17:09
 * @LastEditors: qifeng qifeng@carbonstop.net
 * @LastEditTime: 2022-12-19 11:42:17
 */

import { useForm } from 'antd/es/form/Form';
import moment from 'dayjs';
import { useState } from 'react';

import { searchFrozenList } from '@/api/saas';
import {
  PageResponse,
  SearchFrozensPayload,
  SearchFrozensRow,
} from '@/api/saas/type';
import {
  formItemInitType,
  formItemInputSchema,
} from '@/components/FormUtil/util';
import SearchFormUtil from '@/components/SearchForm';
import { Table } from '@/components/Table';

import { columns, exceptionType } from './columns';
import style from './index.module.less';

function AbnormalQueryActions() {
  const [form] = useForm<Partial<SearchFrozensPayload>>();
  const [searchVal, setSearchVal] = useState<Partial<SearchFrozensPayload>>({});
  const timeFormat = 'YYYY-MM-DD';
  return (
    <div className={style.wrapper}>
      <SearchFormUtil
        antdFormProps={{ form, layout: 'inline' }}
        formItems={[
          formItemInputSchema({
            label: '组织编号',
            name: 'companyNum',
          }),
          formItemInputSchema({
            label: '员工账号',
            name: 'userName',
          }),
          formItemInitType('select', '异常类型', 'exceptionType', false, {
            props: {
              options: Object.entries(exceptionType).map(([value, label]) => ({
                value,
                label,
              })),
            },
          }),
          formItemInitType('dateRange', '创建时间', 'time', false, {
            props: {
              format: timeFormat,
            },
          }),
        ].map(t => ({
          ...t,
          props: {
            className: style.searchItem,
            style: {},
            ...t.props,
          },
        }))}
        searchSub={() => {
          setSearchVal(form.getFieldsValue());
        }}
        resetBack={() => {
          setSearchVal({});
        }}
      />
      <Table<
        SearchFrozensRow,
        PageResponse<SearchFrozensRow>,
        Partial<SearchFrozensPayload>
      >
        columns={columns()}
        searchParams={searchVal}
        returnFetchApi={({ data }) => {
          return {
            data: data?.rows || [],
            count: data?.total || 0,
          };
        }}
        fetchApi={params => {
          return searchFrozenList({
            ...params,
            time: undefined,
            startTime:
              params?.time?.[0] && moment(params?.time?.[0]).format(timeFormat),
            endTime:
              params?.time?.[1] && moment(params?.time?.[1]).format(timeFormat),
            pageNum: params.page,
            pageSize: params.size,
          });
        }}
      />
    </div>
  );
}

export default AbnormalQueryActions;
