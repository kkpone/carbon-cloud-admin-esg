/*
 * @@description:
 * @Author: 李星辰 xingchen@carbonstop.net
 * @Date: 2022-08-24 14:40:02
 * @LastEditors: 李星辰 xingchen@carbonstop.net
 * @LastEditTime: 2023-02-06 18:27:41
 */
/**
 * @file 选择排放源
 * @author lixingchen
 * */

import SearchFormUtil from '@src/components/SearchForm';
import { Button, Form, FormProps, PaginationProps, Table } from 'antd';
import { useEffect, useState } from 'react';
import { useHistory } from 'react-router-dom';
import useSyncCallback from '@src/utils/useSyncCallback';
import { FormActions } from '@src/components/FormActions';
import { cloneDeep, difference } from 'lodash-es';
import '../style.less';

import { useIndexColumn } from '@/utils/columns';
import {
  GHGFirstSelect,
  GHGTree,
  ISOFirstSelect,
  ISOTree,
} from '../listInfo/util';
import { Toast } from '@/utils/verifty';
import { RouteMaps } from '@/router';
import {
  apiModelSourceChose,
  apiSourceList,
  apiSourceListDicGas,
} from '../service';

const SupplierDashboardPage = () => {
  const history = useHistory();
  const [form] = Form.useForm();
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [dataSource, setDataSource] = useState([]);
  const [tmpFactortMap, setTmpFactortMap] = useState(new Map());
  const [localGHGTree, setLocalGHGTree] = useState<any[]>([]);
  const [localISOTree, setLocalISOTree] = useState<any[]>([]);
  const [sourceCategoryId, setSourceCategoryId] = useState('0');
  const [page, setPage] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });
  const classifyType =
    new URLSearchParams(location.search).get('classifyType') || '';

  const customSourceCategoryId =
    new URLSearchParams(location.search).get('categoryId') || '';

  /** 所属行业 */
  const indexColumn = useIndexColumn<any>((page.current - 1) * page.pageSize);

  /** 查询的条件 */
  const [searchParamsData, setSearchParamsData] = useState({});

  /** 货品关联的搜索的form */
  const searchFormProps: FormProps = {
    layout: 'inline',
    form,
  };

  const columns = [
    { title: '排放源名称', dataIndex: 'name', width: 120 },
    {
      title: '排放源ID',
      dataIndex: 'sourceId',
      width: 130,
      render: (txt: string) => {
        return <div>{txt}</div>;
      },
    },
    {
      title: '排放设施/活动',
      dataIndex: 'facility',
      width: 140,
      render: (txt: string) => {
        return <div>{txt}</div>;
      },
    },
    {
      title: 'GHG分类',
      width: 160,
      dataIndex: 'ghgCategory',
      render: (txt: string) => {
        return (
          <div>
            {txt
              ? GHGFirstSelect.find(item => item.id === txt)?.category || '--'
              : '--'}
          </div>
        );
      },
    },
    {
      title: 'ISO分类',
      width: 220,
      dataIndex: 'isoCategory',
      render: (txt: string) => {
        return (
          <div>
            {txt
              ? ISOFirstSelect.find(item => item.id === txt)?.category || '--'
              : '--'}
          </div>
        );
      },
    },
    {
      title: '操作',
      width: 150,
      dataIndex: 'opreation',
      render: (txt: string, record: any) => {
        return (
          <Button
            type='link'
            onClick={() => {
              history.push(
                `${RouteMaps.enterpriseCarbonAccountAccountEmissionDetial}?customSourceId=${record.customSourceId}`,
              );
            }}
          >
            详情
          </Button>
        );
      },
    },
  ];
  const formItems: any = [
    {
      label: '',
      name: 'name',
      type: 'input',
      rules: true,
      placeholder: '排放源名称',
      props: {
        style: { width: '220px', marginBottom: 10 },
      },
    },
    {
      label: '',
      name: 'sourceId',
      type: 'input',
      rules: true,
      placeholder: '排放源ID',
      props: {
        style: { width: '220px' },
      },
    },
    {
      label: '',
      name: 'facility',
      type: 'input',
      rules: true,
      placeholder: '排放设施/活动',
      props: {
        style: { width: '220px' },
      },
    },
    {
      label: '',
      name: 'ghgCategorys',
      type: 'cascader',
      rules: true,
      placeholder: 'GHG分类',
      props: {
        style: { width: '220px' },
        options: localGHGTree,
        disabled: classifyType === '0',
        fieldNames: {
          label: 'category',
          value: 'id',
        },
      },
    },
    {
      label: '',
      name: 'isoCategorys',
      type: 'cascader',
      rules: true,
      placeholder: 'ISO分类',
      props: {
        style: { width: '220px' },
        options: localISOTree,
        disabled: classifyType === '1',
        fieldNames: {
          label: 'category',
          value: 'id',
        },
      },
    },
  ];
  const getData = async () => {
    await apiSourceList({
      pageNum: page.current,
      pageSize: page.pageSize,
      ...searchParamsData,
    }).then((res: any) => {
      setDataSource(res.data.rows);
      setPage({ ...page, total: res.data.total });
      const keys = tmpFactortMap.get(`key${page.current}`);
      keys && setSelectedRowKeys([...keys]);
    });
  };
  const getsyncData = useSyncCallback(getData);
  /**  */
  const searchSupplySub = () => {
    const res = form.getFieldsValue(true);
    const { ghgCategorys, isoCategorys, name, sourceId, facility } = res;
    let ghgClassify = '';
    let ghgCategory = '';
    let isoClassify = '';
    let isoCategory = '';
    if (ghgCategorys?.length === 2) {
      ghgCategory = String(ghgCategorys[0]);
      ghgClassify = String(ghgCategorys[1]);
    }
    if (isoCategorys?.length === 2) {
      isoCategory = String(isoCategorys[0]);
      isoClassify = String(isoCategorys[1]);
    }

    const data = {
      name,
      sourceId,
      facility,
      ghgCategory,
      ghgClassify,
      isoCategory,
      isoClassify,
    };
    setSearchParamsData(data);
    getsyncData();
  };

  const onChange = (pageParams: PaginationProps) => {
    setPage({
      current: pageParams.current || 0,
      pageSize: pageParams.pageSize || 0,
      total: pageParams.total || 0,
    });
    getsyncData();
  };
  const initCategory = (data: any) => {
    const tmpGHGTree = cloneDeep(GHGTree);
    const tmpISOTree = cloneDeep(ISOTree);

    if (classifyType !== '2') {
      tmpGHGTree.forEach((item: any) => {
        if (item.id === data.ghgCategory) {
          item.disabled = false;
          item.children.forEach((ite: any) => {
            if (data.ghgClassifyList.includes(ite.id)) {
              ite.disabled = false;
            } else {
              ite.disabled = true;
            }
          });
        } else {
          item.disabled = true;
        }
      });
      tmpISOTree.forEach((item: any) => {
        if (item.id === data.isoCategory) {
          item.disabled = false;
          item.children.forEach((ite: any) => {
            if (data.isoClassifyList.includes(ite.id)) {
              ite.disabled = false;
            } else {
              ite.disabled = true;
            }
          });
        } else {
          item.disabled = true;
        }
      });
    }
    setLocalGHGTree(tmpGHGTree);
    setLocalISOTree(tmpISOTree);
    if (classifyType === '0') {
      form.setFieldsValue({
        ...form.getFieldsValue(true),
        ghgCategorys: [data?.ghgCategory, data?.ghgClassifyList[0]],
      });
      setSearchParamsData({
        ghgCategory: data?.ghgCategory,
        ghgClassify: data?.ghgClassifyList[0],
      });
    } else if (classifyType === '1') {
      form.setFieldsValue({
        ...form.getFieldsValue(true),
        isoCategorys: [data?.isoCategory, data?.isoClassifyList[0]],
      });
      setSearchParamsData({
        isoCategory: data?.isoCategory,
        isoClassify: data?.isoClassifyList[0],
      });
    }
    getsyncData();
  };
  useEffect(() => {
    apiSourceListDicGas({ customSourceCategoryId }).then((res: any) => {
      const { data } = res.data;

      initCategory(data);
    });
    setSourceCategoryId(customSourceCategoryId);
  }, []);
  return (
    <div className='product'>
      <div style={{ marginBottom: 16 }}>
        {/* 客户关联搜索 */}
        <SearchFormUtil
          paddRight={4}
          antdFormProps={searchFormProps}
          formItems={formItems}
          useSearch={false}
          searchSub={searchSupplySub}
          resetBack={() => {
            setSearchParamsData({});
            getsyncData();
          }}
        />
      </div>

      <Table
        scroll={{ y: '60vh' }}
        columns={[...indexColumn, ...columns]}
        dataSource={dataSource}
        rowKey={(item: any) => `${item.customSourceId}`}
        rowSelection={{
          type: 'checkbox',
          selectedRowKeys,
          onSelect: (row, isSelect) => {
            if (!isSelect) {
              const keys = tmpFactortMap.get(`key${page.current}`);
              const difKeys = difference(keys, [row.customSourceId]);
              tmpFactortMap.set(`key${page.current}`, difKeys);
              setTmpFactortMap(tmpFactortMap);
            }
          },
          onChange: (selectedRowKeys: React.Key[]) => {
            tmpFactortMap.set(`key${page.current}`, selectedRowKeys);
            setTmpFactortMap(tmpFactortMap);
            setSelectedRowKeys(selectedRowKeys);
          },
        }}
        onChange={onChange}
        pagination={page}
      />
      <FormActions
        buttons={[
          {
            type: 'primary',
            title: '保存',
            onClick: async () => {
              let arr: any[] = [];
              tmpFactortMap.forEach(item => {
                arr = arr.concat(item);
              });

              const customSourceId = arr.join(',');
              if (!customSourceId) {
                Toast('warn', '请选择排放源');
              }

              apiModelSourceChose({
                customSourceId,
                customSourceCategoryId: sourceCategoryId,
              }).then((res: any) => {
                if (res.data.code === 200) {
                  Toast('success', '操作成功');
                  setTimeout(() => {
                    history.goBack();
                  }, 500);
                }
              });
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
