/*
 * @@description: 组织因子配置 产品列表
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2022-11-18 16:26:33
 * @LastEditors: qifeng qifeng@carbonstop.net
 * @LastEditTime: 2023-01-05 18:43:32
 */
import { ColumnsType } from 'antd/lib/table';
import { FC, useEffect, useState, useCallback, useRef } from 'react';
import { useHistory } from 'react-router-dom';
import TableRender from 'table-render';

import { SysDictDataResult } from '@/api/industry/index-type';
import { Button } from '@/components/Button';
import { IconFont } from '@/components/IconFont';
import { RouteMaps } from '@/router';
import { getSearchParams, updateUrl } from '@/utils';
import { useIndexColumn } from '@/utils/columns';
import VerifyUtils, { PersonKeys } from '@/utils/verifty';

import style from './index.module.less';
import { factorSearchHistoryColumns, factorSearchRecordSchema } from './utils';
import { apiProductList, apiProRemove, apiQueryCompany } from '../../service';

type SearchProps = typeof Search extends (props: infer P) => any ? P : never;

const FactorSearchRecord: FC = () => {
  const history = useHistory();
  const [searchParams, setSearchParams] = useState<
    Record<string, string | number>
  >(getSearchParams()[0]);
  const [orgDetail, getOrgDetail] = useState<{
    companyName: string;
    companyId: string;
    companyPhone: string;
    companyNum: string;
  }>({
    companyName: '',
    companyId: '',
    companyPhone: '',
    companyNum: '',
  });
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
  useEffect(() => {
    // 组织详情
    if (editId)
      apiQueryCompany({
        companyId: editId,
      }).then(({ data }) => {
        getOrgDetail(data.data);
      });
  }, [editId]);
  const searchApi: SearchProps['api'] = ({ current, ...args }) => {
    const pageNum =
      (isFirstLoad.current ? searchParams.current : current) || current;

    setSearchParams({ ...args, current: pageNum });
    isFirstLoad.current = false;
    return apiProductList({
      ...args,
      pageNum: `${current}`,
      companyId: editId,
    }).then(({ data }) => {
      return {
        rows: data?.data,
        total: data?.total,
        pageSize: data?.pageSize,
      };
    });
  };

  const toolbarRender = useCallback(() => {
    return [
      <Button
        type='link'
        icon={<IconFont type='icon-icon-tianjia' />}
        onClick={async () => {
          history.push(`${RouteMaps.factorProductsAdd}?id=${editId}`);
        }}
      >
        新增配置
      </Button>,
    ];
  }, [searchParams]);
  return (
    <div className={style.wrapper}>
      <div className={style.orgMsgWrapper}>
        <div className={style.orgInfos}>
          <p>组织名称：{orgDetail.companyName}</p>
          <p>组织编码：{orgDetail.companyNum}</p>
        </div>
        <div>
          <p>组织负责人账号：{orgDetail.companyPhone}</p>
        </div>
      </div>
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
            ...factorSearchHistoryColumns({
              history,
              delFn: async record => {
                await apiProRemove({ id: record.id }).then(({ data }) => {
                  VerifyUtils.ToastText(data.code as PersonKeys, data.msg);
                  tableRef.current.refresh?.();
                });
              },
            }),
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
