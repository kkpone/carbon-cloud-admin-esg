/*
 * @@description:
 * @Author: 李星辰 xingchen@carbonstop.net
 * @Date: 2022-10-31 17:15:28
 * @LastEditors: 李星辰 xingchen@carbonstop.net
 * @LastEditTime: 2023-02-06 18:27:47
 */
/**
 * @file 选择因子
 * @author lixingchen
 * */

import { FormActions } from '@src/components/FormActions';
import SearchFormUtil from '@src/components/SearchForm';
import CommonTable from '@src/components/TableUtil/page/CommonTable';
import { Form, FormProps } from 'antd';
import moment from 'dayjs';
import { useEffect, useState } from 'react';
import { useHistory } from 'react-router-dom';

import '../style.less';
import { useIndexColumn } from '@/utils/columns';
import { apiMnumListALLByDictTypeBatch } from '@/views/emission/service';

import { apiSourceQueryFactor } from '../service';

const SupplierDashboardPage = () => {
  const history = useHistory();
  const [form] = Form.useForm();
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [page, setPage] = useState({
    current: 1,
    pageSize: 10,
  });
  const [reportCountries, setReportCountries] = useState<any>([]);
  const [sourceLevel, setSourceLevel] = useState<any>([]);

  /** 所属行业 */
  const indexColumn = useIndexColumn<any>((page.current - 1) * page.pageSize);

  /** 查询的条件 */
  const [searchParamsData, setSearchParamsData] = useState({});

  /** 货品关联的搜索的form */
  const searchFormProps: FormProps = {
    layout: 'inline',
    form,
  };

  /** 客户管理 供应货品数量*/
  const columns = [
    { title: '因子名称', dataIndex: 'name', width: 120 },
    { title: '因子ID', dataIndex: 'factorSourceId', width: 120 },
    {
      title: '规格/型号',
      dataIndex: 'specification',
      width: 110,
      render: (txt: string) => {
        return <p>{txt}</p>;
      },
    },
    {
      title: '适用场景',
      dataIndex: 'description',
      width: 100,
      render: (txt: string) => {
        return <p>{txt}</p>;
      },
    },
    {
      title: '因子数值',
      width: 100,
      dataIndex: 'cValue',
      render: (txt: string) => {
        return <p>{txt}</p>;
      },
    },
    {
      title: '单位',
      width: 120,
      dataIndex: 'unit',
      render: (txt: string) => {
        return <p>{txt}</p>;
      },
    },
    {
      title: '发布年份',
      width: 100,
      dataIndex: 'year',
      render: (txt: string) => {
        return <p>{txt}</p>;
      },
    },
    {
      title: '发布机构',
      width: 110,
      dataIndex: 'institution',
      render: (txt: string) => {
        return <p>{txt}</p>;
      },
    },
    {
      title: '发布国家/组织',
      width: 140,
      dataIndex: 'countries',
      render: (txt: string) => {
        return <p>{txt}</p>;
      },
    },
    {
      title: '排放因子类别',
      width: 140,
      dataIndex: 'sourceLevel',
      render: (txt: string) => {
        return <p>{txt}</p>;
      },
    },
  ];
  const formItems: any = [
    {
      label: '因子名称',
      name: 'name',
      type: 'input',
      rules: true,
      placeholder: '因子名称',
      props: {
        style: { width: '180px', marginBottom: 10 },
      },
    },
    {
      label: '因子ID',
      name: 'factorSourceId',
      type: 'input',
      rules: true,
      placeholder: '因子ID',
      props: {
        style: { width: '180px' },
      },
    },
    {
      label: '适用场景',
      name: 'description',
      type: 'input',
      rules: true,
      placeholder: '适用场景',
      props: {
        style: { width: '180px' },
      },
    },
    {
      label: '发布年份',
      name: 'year',
      type: 'date',
      rules: true,
      placeholder: '发布年份',
      props: {
        picker: 'year',
        style: { width: '180px' },
      },
    },
    {
      label: '发布国家/组织',
      name: 'countries',
      type: 'select',
      rules: true,
      placeholder: '发布国家/组织',
      props: {
        style: { width: '180px' },
        options: reportCountries,
      },
    },
    {
      label: '排放因子类别',
      name: 'sourceLevel',
      type: 'select',
      rules: true,
      placeholder: '排放因子类别',
      props: {
        options: sourceLevel,
        style: { width: '180px' },
      },
    },
  ];

  // 获取下拉框字典项
  const apiMnumListALLByDictTypeBatchFn = async () => {
    await apiMnumListALLByDictTypeBatch({
      dictTypes: `reportCountries,sourceLevel`,
    }).then(({ data }) => {
      setReportCountries(
        data.data.reportCountries?.map(item => {
          return {
            value: item.dictValue,
            label: item.dictLabel,
          };
        }),
      );
      setSourceLevel(
        data.data.sourceLevel?.map(item => {
          return {
            value: item.dictValue,
            label: item.dictLabel,
          };
        }),
      );
    });
  };
  /**  */
  const searchSupplySub = () => {
    const res = form.getFieldsValue();
    const factorType =
      res.factorType?.length === 1
        ? res.factorType.join(',')
        : res.factorType?.length === 2
        ? 3
        : delete res.factorType;
    const data = {
      ...res,
      year: res.year && moment(res.year).format('YYYY'),
      factorType,
    };
    setSearchParamsData(data);
  };

  useEffect(() => {
    form.setFieldsValue({ ...form.getFieldsValue(true), factorType: [1, 2] });
    apiMnumListALLByDictTypeBatchFn();
  }, []);
  const returnFetchApi = (back: any) => {
    // console.log('back', back);
    return {
      data: back.data.rows,
      count: back.data.total,
    };
  };
  return (
    <div className='product'>
      <div style={{ marginBottom: 16 }}>
        {/* 客户关联搜索 */}
        <SearchFormUtil
          paddRight={4}
          antdFormProps={searchFormProps}
          formItems={formItems}
          searchSub={searchSupplySub}
          resetBack={() => {
            setSearchParamsData({});
          }}
        />
      </div>
      <CommonTable
        scroll={{ y: '60vh' }}
        columns={[...indexColumn, ...columns]}
        fetchApi={async (params: { page: any; size: any }) => {
          setPage({ current: params.page, pageSize: params.size });
          return apiSourceQueryFactor({
            pageSize: page.pageSize,
            pageNum: page.current,
            productId: 'cptzj',
            computationId: sessionStorage.getItem('computationId'),
            ...searchParamsData,
          });
        }}
        searchParams={searchParamsData}
        returnFetchApi={returnFetchApi}
        rowSelection={{
          type: 'radio',
          selectedRowKeys,
          onChange: (selectedRowKeys: React.Key[]) => {
            setSelectedRowKeys(selectedRowKeys);
          },
        }}
      />

      <FormActions
        buttons={[
          {
            type: 'primary',
            title: '确定',
            onClick: async () => {
              sessionStorage.setItem('factorId', selectedRowKeys.toString());
              history.goBack();
            },
          },
          {
            type: 'default',
            title: '取消',
            onClick: async () => {
              history.goBack();
            },
          },
        ]}
      />
    </div>
  );
};
export default SupplierDashboardPage;
