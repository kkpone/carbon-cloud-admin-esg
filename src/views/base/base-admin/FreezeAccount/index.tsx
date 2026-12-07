/**
 * @file 冻结账户
 * @author qifeng
 */

import { useForm } from 'antd/es/form/Form';
import { useRef, useState } from 'react';
import { Tabs } from 'antd';
import {
  formItemInitType,
  formItemInputSchema,
} from '@/components/FormUtil/util';
import SearchFormUtil from '@/components/SearchForm';
import { Table } from '@/components/Table';
import { bossColumn, columns, FrozenType } from './columns';
import style from './index.module.less';
import { searchBossFrozenFrozenList, searchFrozenFrozenList } from '@/api/saas';
import {
  PageResponse,
  SearchFrozensPayload,
  SearchFrozensRow,
} from '@/api/saas/type';
import { TableRef } from '@/components/TableUtil/types/common';

type AccountType = 'saas' | 'boss';

function FreezeAccount() {
  const [accountType, setAccountType] = useState<AccountType>('saas');

  const [form] = useForm<Partial<SearchFrozensPayload>>();
  const [searchVal, setSearchVal] = useState<Partial<SearchFrozensPayload>>({});
  const tableRef = useRef<TableRef>();

  return (
    <div className={style.wrapper}>
      <Tabs
        activeKey={accountType}
        items={[
          { key: 'saas', label: '组织账号冻结' },
          { key: 'boss', label: '运营后台账号冻结' },
        ]}
        onChange={key => {
          setAccountType(key as AccountType);
          setSearchVal({});
          tableRef.current?.reload({ page: 1 });
        }}
      />
      <SearchFormUtil
        wrapperClassName={style.searchWrapper}
        antdFormProps={{ form, layout: 'inline' }}
        formItems={
          accountType === 'saas'
            ? [
                formItemInputSchema({
                  label: '组织编号',
                  name: 'companyNum',
                }),
                formItemInputSchema({
                  label: '员工账号',
                  name: 'userName',
                }),
                formItemInitType('select', '冻结类型', 'frozenType', false),
              ].map(t => ({
                ...t,
                props: {
                  className: style.searchItem,
                  style: {},
                  options: Object.entries(FrozenType).map(([value, label]) => ({
                    value,
                    label,
                  })),
                },
              }))
            : [
                formItemInputSchema({
                  label: '员工姓名',
                  name: 'nickName',
                }),
                formItemInputSchema({
                  label: '员工账号',
                  name: 'userName',
                }),
              ]
        }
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
        cRef={tableRef}
        columns={
          accountType === 'saas' ? columns(tableRef) : bossColumn(tableRef)
        }
        searchParams={searchVal}
        returnFetchApi={({ data }) => {
          return {
            data: data?.rows || [],
            count: data?.total || 0,
          };
        }}
        fetchApi={params =>
          (accountType === 'saas'
            ? searchFrozenFrozenList
            : searchBossFrozenFrozenList)({
            ...params,
            pageNum: params.page,
            pageSize: params.size,
          })
        }
      />
    </div>
  );
}

export default FreezeAccount;
