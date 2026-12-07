import { FC, useEffect, useState } from 'react';
import { Button, Popconfirm, Space, Table, TableColumnsType } from 'antd';
import { useHistory, useParams } from 'react-router-dom';
import { SearchParams } from './type';
import SearchForm from '@/views/components/SearchForm';
import { IconFont } from '@/components/IconFont';

import styles from './index.module.less';
import { RouteMaps } from '@/router';
import { getChildProductList, updateProductStatus } from './service';
import { Toast } from '@/utils/verifty';
import { ChildProduct } from '../ChildProduct/type';

const PRODUCT_STATUS = {
  ENABLED: '0',
  DISABLED: '1',
};

const PRODUCT_STATUS_LABEL = {
  [PRODUCT_STATUS.ENABLED]: '启用',
  [PRODUCT_STATUS.DISABLED]: '禁用',
};

const ChildProductManage: FC = () => {
  const [searchParams, setSearchParams] = useState<SearchParams>({
    page: 1,
    size: 10,
  });

  const [childProductList, setChildProductList] = useState<ChildProduct[]>([]);

  const [total, setTotal] = useState<number>();

  const [loading, setLoading] = useState(false);

  const history = useHistory();

  const { parentProductId } = useParams<{ parentProductId: string }>();

  const { page, size } = searchParams;

  const columns: TableColumnsType<ChildProduct> = [
    {
      dataIndex: 'index',
      title: '序号',
      width: 80,
      fixed: 'left',
      render: (_, record, index) => index + 1,
    },
    {
      dataIndex: 'productName',
      title: '子产品名称',
      width: 160,
      fixed: 'left',
      ellipsis: true,
    },
    {
      dataIndex: 'productId',
      title: '子产品ID',
      width: 160,
      ellipsis: true,
    },
    {
      dataIndex: 'productInfo',
      title: '子产品简介',
      width: 200,
      ellipsis: true,
    },
    {
      dataIndex: 'productSkuList',
      title: '包含数量',
      width: 240,
      ellipsis: true,
      render: (_, { productSkuList }) => {
        return productSkuList
          .map(
            ({ skuCount, skuLimit, skuLabel }) =>
              `${skuLabel}：${skuLimit ? '不限' : Number(skuCount)}`,
          )
          .join('；');
      },
    },
    {
      dataIndex: 'priority',
      title: '排序',
      width: 80,
      ellipsis: true,
    },
    {
      dataIndex: 'status',
      title: '状态',
      width: 120,
      ellipsis: true,
      render: (status: number) => {
        return PRODUCT_STATUS_LABEL[status];
      },
    },
    {
      dataIndex: 'updateBy',
      title: '更新人',
      width: 120,
      ellipsis: true,
    },
    {
      dataIndex: 'updateTime',
      title: '更新时间',
      width: 180,
      ellipsis: true,
    },
    {
      dataIndex: 'actions',
      title: '操作',
      fixed: 'right',
      width: 220,
      render: (_, record) => {
        return (
          <Space>
            <Button
              type='link'
              onClick={() =>
                history.push({
                  pathname: RouteMaps.childProductInfo
                    .replace(':parentProductId', parentProductId)
                    .replace(':childProductId', `${record.id}`),
                })
              }
            >
              详情
            </Button>
            <Button
              type='link'
              onClick={() =>
                history.push({
                  pathname: RouteMaps.childProductEdit
                    .replace(':parentProductId', parentProductId)
                    .replace(':childProductId', `${record.id}`),
                })
              }
            >
              编辑
            </Button>
            <Popconfirm
              title={`是否${
                record.status === PRODUCT_STATUS.ENABLED ? '禁用' : '启用'
              }`}
              onConfirm={async () => {
                await updateProductStatus({
                  id: record.id,
                  status:
                    record.status === PRODUCT_STATUS.ENABLED
                      ? PRODUCT_STATUS.DISABLED
                      : PRODUCT_STATUS.ENABLED,
                });
                Toast('success', '操作成功');
                setSearchParams({ ...searchParams });
              }}
              okText='确定'
              cancelText='取消'
            >
              <Button type='link'>
                {record.status === PRODUCT_STATUS.ENABLED ? '禁用' : '启用'}
              </Button>
            </Popconfirm>
          </Space>
        );
      },
    },
  ];

  const onSearch = (params: Omit<SearchParams, 'page' | 'size'>) => {
    setSearchParams({ ...searchParams, ...params, page: 1 });
  };

  useEffect(() => {
    setLoading(true);

    getChildProductList({ parentId: parentProductId, ...searchParams })
      .then(({ data }) => {
        const { total: totalCount, rows } = data.data;
        setChildProductList(rows);
        setTotal(totalCount);
      })
      .finally(() => setLoading(false));
  }, [searchParams, parentProductId]);

  return (
    <div>
      <SearchForm
        formList={[
          {
            name: 'productName',
            label: '产品名称',
            type: 'Input',
            placeholder: '请填写',
            rules: [],
          },
          {
            name: 'productId',
            label: '产品ID',
            type: 'Input',
            placeholder: '请填写',
            rules: [],
          },
          {
            name: 'status',
            label: '状态',
            type: 'Select',
            placeholder: '请选择',
            searchOptionData: [
              { value: '0', label: '启用' },
              { value: '1', label: '禁用' },
            ],
          },
        ]}
        onSearch={onSearch}
      />
      <div className={styles.operateContent}>
        <Button
          icon={<IconFont type='icon-icon-tianjia' />}
          type='link'
          onClick={() => {
            history.push(
              RouteMaps.childProductAdd.replace(
                ':parentProductId',
                parentProductId,
              ),
            );
          }}
        >
          新增子产品
        </Button>
      </div>
      <Table
        rowKey='id'
        scroll={{ x: 1000 }}
        loading={loading}
        columns={columns}
        dataSource={childProductList}
        bordered
        pagination={{
          pageSize: size,
          current: page,
          total,
          showSizeChanger: false,
          onChange: (pageNum, sizeNum) => {
            setSearchParams({ ...searchParams, page: pageNum, size: sizeNum });
          },
        }}
      />
    </div>
  );
};

export default ChildProductManage;
