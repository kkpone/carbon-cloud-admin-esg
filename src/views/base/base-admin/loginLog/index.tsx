/*
 * @@description:组织管理 登录日志
 * @Author: LXC qifeng@carbonstop.net
 * @Date: 2022-05-31 22:13:46
 * @LastEditors: qifeng qifeng@carbonstop.net
 * @LastEditTime: 2023-01-13 14:58:42
 */

import Style from '@styles/UserIndex.module.scss';
import BaseTable from '@views/components/BaseTable';
import PageWrap from '@views/components/PageWrap';
import SearchForm, { SearchFormItem } from '@views/components/SearchForm';
import { Button, Modal } from 'antd';
import { PaginationProps } from 'antd/lib/pagination';
import { ColumnsType } from 'antd/lib/table';
import { useMemo, useCallback, useEffect, useState } from 'react';
import TableRender from 'table-render';

import './index.less';
import useSyncCallback from '@/utils/useSyncCallback';

import {
  ParamsType,
  Column,
  selectLastLogin,
  apiAnalysisLogin,
} from './service';

const defaultPageParams = {
  userName: '',
  size: 10,
  page: 1,
};

function Organization() {
  // 分页信息
  const [searchParams, setSearchParams] = useState<ParamsType>({
    ...defaultPageParams,
  });
  const [tableList, setTableList] = useState<Column[]>([]);
  const [pageTotal, setPageTotal] = useState<number>(0);

  const [modalParams, setModalhParams] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const onTableChange = useCallback(
    ({ current, pageSize }: PaginationProps) => {
      setSearchParams(searchParam => ({
        ...searchParam,
        page: current as number,
        size: pageSize as number,
      }));
      UseSyncCallbackFn();
    },
    [searchParams],
  );
  const modalColumns = [
    {
      title: '登录时间',
      dataIndex: 'dat',
      key: 'dat',
    },
    {
      title: '登录次数',
      dataIndex: 'coun',
      key: 'coun',
    },
  ];

  const columns: ColumnsType<Column> = [
    {
      title: '登录账号',
      fixed: 'left',
      dataIndex: 'userName',
      key: 'userName',
    },
    {
      title: '登录组织',
      fixed: 'left',
      dataIndex: 'companyName',
      key: 'companyName',
      render: (text: string) => {
        return (
          <p title={text}>
            {/* eslint-disable-next-line no-nested-ternary */}
            {text
              ? text.length > 30
                ? `${text.substring(0, 30)}. . .`
                : text
              : '--'}
          </p>
        );
      },
    },
    {
      title: '昵称',
      fixed: 'left',
      dataIndex: 'nickName',
      key: 'nickName',
    },
    {
      title: '最后登录时间',
      dataIndex: 'accessTime',
      key: 'accessTime',
      render: (text: string) => {
        return (
          <div>
            {`${new Date(text).toLocaleDateString()} ${new Date(text)
              .toTimeString()
              .substring(0, 8)}`}
          </div>
        );
      },
    },
    {
      title: '累计登录次数',
      dataIndex: 'count',
      key: 'count',
    },
    {
      title: '操作',
      dataIndex: 'opt',
      key: 'opt',
      render: (text: string, { userName }: any) => {
        return (
          <Button
            type='link'
            onClick={() => {
              setModalhParams(userName);
            }}
          >
            登录日志
          </Button>
        );
      },
    },
  ];

  const formList = useMemo<SearchFormItem[]>(
    () => [
      {
        name: 'userName',
        placeholder: '请输入登录账号',
        label: '登录账号',
      },
      {
        name: 'companyName',
        placeholder: '请输入组织名称',
        label: '组织名称',
      },
    ],
    [],
  );
  // 搜索点击
  const onSearch = (params: any) => {
    setSearchParams({
      ...params,
      page: 1,
      size: 10,
    });
    UseSyncCallbackFn();
  };
  const initPageList = async () => {
    setLoading(true);
    await selectLastLogin(searchParams)
      .then(({ data }) => {
        setTableList(data.data.rows); // 每条列表的数据
        setPageTotal(data.data.total); // 设置总页数
      })
      .finally(() => {
        setLoading(false);
      });
  };
  const UseSyncCallbackFn = useSyncCallback(initPageList);

  useEffect(() => {
    initPageList();
  }, []);

  return (
    <div className='organization-container'>
      <PageWrap>
        <div>
          <div className={Style.account_search}>
            <SearchForm
              formList={formList}
              onSearch={onSearch}
              onClick={() => {}}
            />
          </div>
          <div className={Style.account_bg}>
            <BaseTable<Column>
              scroll={{ x: '100px' }}
              columns={columns}
              loading={loading}
              data={{
                list: tableList,
                page: {
                  page: searchParams.page ? searchParams.page : 1,
                  size: searchParams.size ? searchParams.size : 10,
                  dataTotal: pageTotal,
                },
              }}
              rowKey='operTime'
              onChange={onTableChange}
            />
          </div>
        </div>
      </PageWrap>
      {/* 登录日志弹窗 */}
      {!!modalParams && (
        <Modal
          maskClosable={false}
          open={!!modalParams}
          title={`${modalParams}的登录日志`}
          onCancel={() => setModalhParams('')}
          onOk={() => setModalhParams('')}
        >
          <TableRender
            request={({ current, ...args }) => {
              return apiAnalysisLogin({
                userName: modalParams,
                size: args.pageSize,
                page: current,
              }).then(({ data }) => {
                const result = data?.data;
                return {
                  total: result?.total,
                  data: result?.rows || [],
                };
              });
            }}
            columns={modalColumns}
            scroll={{ x: '100px' }}
          />
        </Modal>
      )}
    </div>
  );
}
export default Organization;
