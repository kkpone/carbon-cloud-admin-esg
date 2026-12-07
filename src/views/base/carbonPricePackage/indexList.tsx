/*
 * @@description:
 * @Author: 李星辰 xingchen@carbonstop.net
 * @Date: 2022-10-21 16:39:28
 * @LastEditors: 李星辰 xingchen@carbonstop.net
 * @LastEditTime: 2023-02-06 18:22:57
 */
import { Button, Form, FormProps } from 'antd';
import moment from 'dayjs';
import { FC, useEffect, useRef, useState } from 'react';
import { useHistory } from 'react-router-dom';

import SearchFormUtil from '@/components/SearchForm';
import CommonTable from '@/components/TableUtil/page/CommonTable';
import { TableRef } from '@/components/TableUtil/types/common';
import { RouteMaps } from '@/router';
import { useIndexColumn } from '@/utils/columns';
import Permission from '@/utils/permission';
import { apiMnumListALLByDictTypeBatch } from '@/views/emission/service';
import { Dicts } from '@/views/emission/utils/index-type';

import { Colunms } from './colunms';
import { apiCarbonPriceList } from '../lowerCarbonPackage/service';

const CarbonPricePackageList: FC = () => {
  const [searchParamsData, setSearchParamsData] = useState<any>();
  const [page, setPage] = useState({
    current: 1,
    pageSize: 10,
  });
  const [searchSupplyForm] = Form.useForm();
  const searchFormProps: FormProps = {
    layout: 'inline',
    form: searchSupplyForm,
  };
  const history = useHistory();
  const [bazaarList, setBazaarList] = useState<Dicts[]>([]);

  const childRef = useRef<TableRef>();
  const indexColumn = useIndexColumn<any>((page.current - 1) * page.pageSize);
  const getDictData = () => {
    apiMnumListALLByDictTypeBatch({ dictTypes: 'carbon_price' }).then(
      (res: any) => {
        setBazaarList(res.data.data.carbon_price);
      },
    );
  };
  const formList: any = [
    {
      label: '碳市场',
      name: 'bazaar',
      type: 'select',
      placeholder: '请选择',
      rules: false,
      props: {
        options: bazaarList,
        style: { width: 180 },
        fieldNames: {
          label: 'dictLabel',
          value: 'dictValue',
        },
      },
    },
    {
      label: '交易时间',
      name: 'creatTime',
      type: 'dateRange',
      placeholder: '请输入',
      rules: false,
      props: {},
    },
  ];
  const returnFetchApi = (back: any) => {
    return {
      data: back.data.rows,
      count: back.data.total,
    };
  };
  useEffect(() => {
    getDictData();
  }, []);
  const refresh = () => {
    childRef.current?.reset();
  };
  const columns: any[] = Colunms(history, refresh);

  const searchSupplySub = () => {
    const res = searchSupplyForm.getFieldsValue();
    res.begTime =
      res.creatTime && moment(res.creatTime[0]).format('YYYY-MM-DD');
    res.endTime =
      res.creatTime && moment(res.creatTime[1]).format('YYYY-MM-DD');
    delete res.creatTime;
    res.creatTime && moment(res.creatTime[1]).format('YYYY-MM-DD');
    res.bazaar &&
      (res.bazaar = bazaarList.find(
        (item: any) => item.dictValue === res.bazaar,
      )?.dictLabel);
    delete res.creatTime;
    setSearchParamsData(res);
  };

  return (
    <div>
      <SearchFormUtil
        antdFormProps={searchFormProps}
        formItems={formList}
        searchSub={searchSupplySub}
        resetBack={() => {
          setSearchParamsData(undefined);
        }}
      />
      <div>
        <Permission flag='carbonPriceAdd'>
          <Button
            type='primary'
            style={{ float: 'right', marginBottom: 16 }}
            onClick={() => {
              history.push(`${RouteMaps.carbonPricePackageAdd}`);
            }}
          >
            新增
          </Button>
        </Permission>
      </div>
      <CommonTable
        cRef={childRef}
        scroll={{ y: 'calc(100vh - 246px)' }}
        columns={[...indexColumn, ...columns]}
        fetchApi={async params => {
          setPage({ current: params.page, pageSize: params.size });
          // 咨询来源
          return apiCarbonPriceList({
            pageNum: params.page,
            pageSize: params.size,
            ...searchParamsData,
          });
        }}
        returnFetchApi={returnFetchApi}
        searchParams={searchParamsData}
      />
    </div>
  );
};

export default CarbonPricePackageList;
