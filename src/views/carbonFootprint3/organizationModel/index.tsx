/**
 * 组织模型
 * @returns
 */
import { FC, useRef, useState } from 'react';
import { Button, Form, FormProps } from 'antd';
import { AxiosResponse } from 'axios';
import { ColumnsType } from 'antd/es/table';
import classNames from 'classnames';
import { useHistory } from 'react-router-dom';
import SearchFormUtil from '@/components/SearchForm';
import style from './index.module.less';
import { formPropsInit } from '@/components/FormUtil/util';
import { AccountProduct, OrgModelListParams } from './type';
import { orgModelSearchForm } from './formItem';
import CommonTable from '@/components/TableUtil/page/CommonTable';
import { TableRef } from '@/components/TableUtil/types/common';
import { getOrgModelList } from './service';
import { CarbonFootprintBackTableData } from '../type';
import { orgModelTableCol } from './colums';
import { RouteMaps } from '@/router';
import { getSaaSModelInfoUrl } from '@/utils';

const CarbonFootprintOrganizationModel: FC = () => {
  const history = useHistory();
  const useChildRef = useRef<TableRef>(null);
  const [searchForm] = Form.useForm();

  /** 搜索的form */
  const searchFormProps: FormProps = {
    ...formPropsInit(),
    layout: 'inline',
    form: searchForm,
  };

  const [searchParamsData, setSearchParamsData] = useState<OrgModelListParams>({
    pageNum: 1,
    pageSize: 10,
  });

  /** 搜索 */
  const searchSub = () => setSearchParamsData(searchForm.getFieldsValue());
  const resetBack = () => {
    setSearchParamsData({ pageNum: 1, pageSize: 10 });
  };

  const returnFetchApi = (
    back: AxiosResponse<CarbonFootprintBackTableData<AccountProduct>>,
  ) => {
    return {
      data: back.data.data.rows,
      count: back.data.data.total,
    };
  };

  /**
   * 复制点击
   */
  const copyClick = async (item: AccountProduct) => {
    history.push(`${RouteMaps.carbonFootprintOrganizationCopy}?id=${item.id}`);
  };

  /**
   * 获取表头
   */
  const getColumns = (): ColumnsType<AccountProduct> => {
    const columns: ColumnsType<AccountProduct> = orgModelTableCol();

    const setBtn: ColumnsType<AccountProduct> = [
      {
        title: '操作',
        width: 150,
        fixed: 'right',
        dataIndex: 'set',
        render: (val, item) => {
          return (
            <div className={style.setBtnMain}>
              <a
                href={getSaaSModelInfoUrl(item.id)}
                target='_blank'
                style={{ color: '#0cbf9f', marginRight: 10 }}
                rel='noreferrer'
              >
                详情
              </a>

              <Button
                type='text'
                style={{ padding: 0, height: 'auto' }}
                className={classNames(style.setBtn, style.activeGreen)}
                onClick={async () => {
                  await copyClick(item);
                }}
              >
                复制
              </Button>
            </div>
          );
        },
      },
    ];
    return [...columns, ...setBtn];
  };

  return (
    <div className={style.orgModelMain}>
      <div>
        <SearchFormUtil
          antdFormProps={searchFormProps}
          searchSub={searchSub}
          resetBack={resetBack}
          formItems={orgModelSearchForm()}
        />
      </div>

      <div className={style.tableMain}>
        <CommonTable<AccountProduct, any, OrgModelListParams>
          rowKey='id'
          pagePosition
          bordered={false}
          searchParams={searchParamsData}
          cRef={useChildRef}
          pageSize={10}
          fetchApi={params => {
            const { page, size, ccdbFlag, ...rest } = params;
            return getOrgModelList({
              ...rest,
              pageNum: page,
              pageSize: size,
              ...(ccdbFlag === 0 || ccdbFlag === 1 ? { ccdbFlag } : {}),
            });
          }}
          scroll={{ x: 1330 }}
          returnFetchApi={returnFetchApi}
          columns={getColumns()}
        />
      </div>
    </div>
  );
};

export default CarbonFootprintOrganizationModel;
