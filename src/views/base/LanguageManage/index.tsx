/**
 * @file 多语言
 */
import { Table } from '@components/Table';
import { useEffect, useRef, useState } from 'react';
import {
  getLanguageListUsingGETSaasControllerApi,
  languageRemoveUsingDELETESaasControllerApi,
} from '@src/sdks/java/v3/api';
import { Button, Modal } from 'antd';
import { useForm } from 'antd/es/form/Form';
import { useHistory } from 'react-router-dom';
import { AxiosResponse } from 'axios';
import { addEllipsisToColumn } from '@/utils/columns';
import {
  languageColumns,
  languageFieldType,
  useProductSources,
} from '../utils';
import style from './index.module.less';
import { TableRef } from '@/components/TableUtil/types/common';
import SearchForm from '@/components/SearchForm';
import { RouteMaps } from '@/router';
import { LanguageSearch } from '@/api/saas/type';
import { JavaPageResponseRowInData } from '@/api/index-types';
import { SysMultiLanguage } from '@/sdks/java/v3';
import { Toast } from '@/utils/verifty';
import Permission from '@/utils/permission';

const ActionsLog = () => {
  const table = useRef<TableRef>();
  const history = useHistory();
  const columns = addEllipsisToColumn<any>(
    languageColumns({
      onDel: async record => {
        Modal.confirm({
          title: `确认删除该字段${record.fieldName}？`,
          onOk: () =>
            languageRemoveUsingDELETESaasControllerApi(record.id).then(
              ({ data }) => {
                // @ts-ignore
                if (data?.code === 200) {
                  Toast('success', '删除成功');
                  table.current?.reset();
                }
              },
            ),
        });
      },
      history,
    }),
  );
  const [searchVal, setSearchVal] = useState<Partial<LanguageSearch>>({});
  const [form] = useForm<LanguageSearch>();
  const productSources = useProductSources();

  useEffect(() => {}, []);
  return (
    <div className={style.wrapper}>
      <SearchForm
        wrapperClassName={style.searchForm}
        antdFormProps={{ layout: 'inline', form }}
        resetBack={() => setSearchVal({})}
        searchSub={() => {
          const formVal = form.getFieldsValue();
          setSearchVal({ ...formVal });
        }}
        formItems={[
          {
            type: 'input',
            label: '字段名称',
            name: 'fieldName',
            rules: false,
            className: style.formItem,
          },
          {
            type: 'input',
            label: '字段标识',
            name: 'fieldLabel',
            rules: false,
            className: style.formItem,
          },
          {
            type: 'select',
            label: '字段类别',
            name: 'fieldType',
            rules: false,
            className: style.formItem,
            props: {
              options: Object.entries(languageFieldType).map(
                ([value, label]) => ({ value, label }),
              ),
            },
          },
          {
            type: 'select',
            label: '所属产品',
            name: 'productSource',
            rules: false,
            className: style.formItem,
            props: {
              options: productSources?.map(d => ({
                label: d.dictLabel,
                value: d.dictValue,
              })),
            },
          },
        ]}
      />
      <div className={style.tableTop}>
        <Permission flag='system:language:add'>
          <Button
            type='primary'
            onClick={() => {
              history.push(RouteMaps.saasLanguageAdd);
            }}
          >
            新增
          </Button>
        </Permission>
      </div>
      <Table<
        SysMultiLanguage,
        JavaPageResponseRowInData<SysMultiLanguage>,
        Partial<LanguageSearch>
      >
        cRef={table}
        columns={columns}
        bordered={false}
        pagePosition
        searchParams={searchVal}
        // pagePosition
        returnFetchApi={({ data }) => {
          const r = data?.data;
          return {
            data: r?.rows,
            count: r.total || 0,
          };
        }}
        fetchApi={params => {
          return getLanguageListUsingGETSaasControllerApi(
            undefined,
            undefined,
            undefined,
            params.fieldLabel,
            params.fieldName,
            params.fieldType,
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
            params.productSource,
            undefined,
            undefined,
            undefined,
            undefined,
            undefined,
            params.size,
            params.page,
          ) as unknown as Promise<
            AxiosResponse<JavaPageResponseRowInData<SysMultiLanguage>>
          >;
        }}
      />
    </div>
  );
};

export default ActionsLog;
