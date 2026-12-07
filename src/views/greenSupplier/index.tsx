import { FC, useMemo, useRef, useState } from 'react';
import { Button, Form, Modal, TableColumnsType } from 'antd';
import { compact } from 'lodash-es';
import SearchForm from '@/views/components/SearchForm';

import CommonTable from '@/components/TableUtil/page/CommonTable';

import style from './index.module.less';

import { TableActions } from '@/components/Table/TableActions';
import { Toast } from '@/utils/verifty';

import { TableRef } from '@/components/TableUtil/types/common';
import { checkPermissions } from '@/utils';
import GreenSupplierDrawer from './GreenSupplierDrawer';
import {
  apiAddGreenSupplier,
  apiDeleteGreenSupplier,
  apiEditGreenSupplier,
  apiGetGreenSupplierInfo,
  apiGetGreenSupplierList,
} from './service';
import {
  PAGETAYPE,
  PAGETAYPE_LABLE,
  REDUCTIONCATEGORYTYPE,
  REDUCTIONCATEGORYTYPE_LABLE,
} from './const';
import { GreenSupplierInfo, GreenSupplierListParams } from './type';

const GreenSupplier: FC = () => {
  const [searchParams, setSearchParams] = useState<GreenSupplierListParams>({});

  const [pager, setPager] = useState({ pageNum: 1, pageSize: 10 });

  const [form] = Form.useForm();

  const [vis, setVis] = useState<boolean>(false);

  const tableRef = useRef<TableRef>();

  const [drawerType, setDrawerType] = useState<PAGETAYPE>(PAGETAYPE.ADD);

  const [infoData, setInfoData] = useState<any>({});

  const [loading, setLoading] = useState<boolean>(false);

  const onSearch = (formSearchParams: any) => {
    setSearchParams({
      ...formSearchParams,
      ...pager,
    });
  };

  const formList = useMemo(() => {
    const searchFormList = [
      {
        name: 'category',
        label: '减排类别',
        type: 'Select' as const,
        searchOptionData: Object.entries(REDUCTIONCATEGORYTYPE_LABLE)?.map(
          ([k, v]) => ({
            label: v,
            value: Number(k),
          }),
        ),
      },
      {
        name: 'likeClassify',
        label: '分类',
      },
      {
        name: 'likeEnterpriseName',
        label: '企业名称',
      },
      {
        name: 'onShow',
        label: '是否展示',
        type: 'Select' as const,
        searchOptionData: [
          { label: '是', value: 'true' },
          { label: '否', value: 'false' },
        ],
      },
    ];

    return searchFormList;
  }, []);

  // 删除
  const onDelete = async (id: number, name: string) => {
    Modal.confirm({
      title: '提示',
      content: (
        <div className={style.modalContent}>
          您是否确认删除该绿色供应商信息:
          <span className={style.warn}>{name}</span>？
        </div>
      ),
      okButtonProps: {
        style: { background: '#fba93e', color: '#fff', border: 'none' },
      },
      onOk: async () => {
        await apiDeleteGreenSupplier({
          id,
        });
        tableRef.current?.reload();
        Toast('success', '成功');
      },
    });
  };

  const onOpen = () => {
    setVis(true);
  };

  const getInfo = async (id: number) => {
    try {
      setLoading(true);
      const { data } = await apiGetGreenSupplierInfo({
        id,
      });
      setInfoData(data?.data);
    } finally {
      setLoading(false);
    }
  };

  // 编辑
  const onEdit = (id: number) => {
    onOpen();
    setInfoData({});
    setDrawerType(PAGETAYPE.EDIT);
    getInfo(id);
  };

  // 新增
  const onAdd = () => {
    setInfoData({});
    setDrawerType(PAGETAYPE.ADD);
    onOpen();
  };

  // 查看
  const onView = (id: number) => {
    setInfoData({});
    setDrawerType(PAGETAYPE.SHOW);
    onOpen();
    getInfo(id);
  };

  const columns: TableColumnsType<GreenSupplierInfo> = [
    {
      title: '序号',
      width: 90,
      dataIndex: '__No__',
      fixed: 'left',
      render: (text, record, index) =>
        (pager.pageNum - 1) * pager.pageSize + index + 1,
    },
    {
      title: '减排类别',
      width: 120,
      dataIndex: 'reductionCategory',
      ellipsis: true,
      render(t) {
        return REDUCTIONCATEGORYTYPE_LABLE[Number(t) as REDUCTIONCATEGORYTYPE];
      },
    },
    {
      title: '分类',
      width: 200,
      dataIndex: 'classify',
      ellipsis: true,
    },
    {
      title: '企业名称',
      width: 200,
      dataIndex: 'enterpriseName',
      ellipsis: true,
    },
    {
      title: '减排商品类别',
      width: 200,
      dataIndex: 'goodsClassify',
      ellipsis: true,
    },
    {
      title: '减排属性描述',
      width: 200,
      dataIndex: 'attributeDesc',
      ellipsis: true,
    },
    {
      title: '服务客户',
      dataIndex: 'customer',
      width: 200,
      ellipsis: true,
    },
    {
      dataIndex: 'applyScene',
      title: '适用场景',
      width: 200,
      ellipsis: true,
    },
    {
      dataIndex: 'onShow',
      title: '是否展示',
      width: 100,
      render(t) {
        return t ? '是' : '否';
      },
    },

    {
      title: '操作',
      width: 250,
      fixed: 'right',
      dataIndex: 'set',
      render: (t, r) => {
        const { id = 0, enterpriseName = '' } = r;

        return (
          <TableActions
            menus={compact([
              checkPermissions('GreenSupplier:Edit', {
                label: '编辑',
                key: 'edit',
                onClick: () => onEdit(id),
              }),
              checkPermissions('GreenSupplier:Show', {
                label: '查看',
                key: 'view',
                onClick: () => onView(id),
              }),
              checkPermissions('GreenSupplier:Del', {
                label: '删除',
                key: 'del',
                onClick: () => onDelete(id, enterpriseName),
              }),
            ])}
          />
        );
      },
    },
  ];

  return (
    <div className={style.greenSupplier}>
      <SearchForm form={form} formList={formList} onSearch={onSearch} />
      <div className={style.add}>
        {checkPermissions(
          'GreenSupplier:Add',
          <Button onClick={onAdd}>新增</Button>,
        )}
      </div>
      <CommonTable
        rowKey='id'
        searchParams={searchParams}
        columns={columns}
        scroll={{ x: 1200 }}
        cRef={tableRef}
        fetchApi={params => {
          const { page: pageNum, size: pageSize } = params;
          setPager({
            pageNum,
            pageSize,
          });

          return apiGetGreenSupplierList({
            ...searchParams,
            pageNum,
            pageSize,
          });
        }}
        returnFetchApi={(
          resp: Awaited<ReturnType<typeof apiGetGreenSupplierList>>,
        ) => {
          return {
            data: resp.data.data.list || [],
            count: resp.data.data.total || 0,
          };
        }}
      />

      <GreenSupplierDrawer
        open={vis}
        pageType={drawerType}
        inintValues={infoData}
        loading={loading}
        title={`${PAGETAYPE_LABLE[drawerType]}供应商`}
        onClose={() => {
          setVis(false);
        }}
        onOk={async values => {
          try {
            if (drawerType === PAGETAYPE.EDIT) {
              setLoading(true);
              await apiEditGreenSupplier(values);
              Toast('success', '编辑成功');
              tableRef.current?.reload();
            } else {
              setLoading(true);
              await apiAddGreenSupplier(values);
              Toast('success', '新增成功');
              tableRef.current?.reload();
            }
          } finally {
            setLoading(false);
          }

          setVis(false);
        }}
      />
    </div>
  );
};

export default GreenSupplier;
