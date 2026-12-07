/*
 * @@description:
 * @Author: 李星辰 xingchen@carbonstop.net
 * @Date: 2022-10-21 16:39:28
 * @LastEditors: 李星辰 xingchen@carbonstop.net
 * @LastEditTime: 2023-02-06 18:23:33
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

import { Columns } from './commData/columns';
import { LowerFormData } from './commData/fromData';
import { apiInformationList, apiSourceList } from './service';

const LowerCarbonPackageList: FC = () => {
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
  const path = history.location.pathname;

  const [classifyList, setClassifyList] = useState<Dicts[]>([]);
  const indexColumn = useIndexColumn<any>((page.current - 1) * page.pageSize);

  const formList: any = LowerFormData({ history, classifyList });
  const childRef = useRef<TableRef>();

  const refresh = () => {
    childRef.current?.reset();
  };
  const columns: any[] = Columns({ history, refresh });
  const searchSupplySub = () => {
    const res = searchSupplyForm.getFieldsValue();
    if (path === RouteMaps.consultSourceList) {
      res.publicBegTime =
        res.pubTime && moment(res.pubTime[0]).format('YYYY-MM-DD');
      res.publicEndTime =
        res.pubTime && moment(res.pubTime[1]).format('YYYY-MM-DD');
      res.begTime =
        res.creatTime && moment(res.creatTime[0]).format('YYYY-MM-DD');
      res.endTime =
        res.creatTime && moment(res.creatTime[1]).format('YYYY-MM-DD');
      delete res.pubTime;
      delete res.creatTime;
    }
    setSearchParamsData(res);
  };
  const returnFetchApi = (back: any) => {
    return {
      data: back.data.rows,
      count: back.data.total,
    };
  };
  const getDictData = () => {
    apiMnumListALLByDictTypeBatch({ dictTypes: 'informationClassify' }).then(
      res => {
        setClassifyList(res.data.data.informationClassify);
      },
    );
  };
  useEffect(() => {
    getDictData();
  }, []);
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
      <div style={{ minHeight: 20 }}>
        {path === RouteMaps.consultSourceList ? (
          ''
        ) : (
          <Permission flag='informationAdd'>
            <Button
              type='primary'
              style={{ float: 'right', marginBottom: 16 }}
              onClick={() => {
                history.push(`${RouteMaps.lowerCarbonPackageAdd}`);
              }}
            >
              新增
            </Button>
          </Permission>
        )}
      </div>

      <CommonTable
        columns={[...indexColumn, ...columns]}
        cRef={childRef}
        scroll={{ y: '67vh' }}
        fetchApi={async params => {
          setPage({ current: params.page, pageSize: params.size });
          if (path === RouteMaps.lowerCarbonPackageList) {
            // 低碳咨询库
            return apiInformationList({
              pageNum: params.page,
              pageSize: params.size,
              ...searchParamsData,
            });
          }
          // 咨询来源
          return apiSourceList({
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
export default LowerCarbonPackageList;
