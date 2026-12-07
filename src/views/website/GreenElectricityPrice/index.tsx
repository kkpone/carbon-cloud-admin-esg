import { ActionType, ProTable } from '@ant-design/pro-components';
import { FC, useEffect, useRef, useState } from 'react';
import {
  editGreenElectricityPrice,
  getGreenElectricityPriceList,
  addGreenElectricityPrice,
  deleteGreenElectricityPrice,
} from './service';
import styles from './index.module.less';
import { Button, Modal } from 'antd';
import { getProvince } from '../GreenElectricityPolicyInfo/service';
import ElectricityPriceModal from './ElectricityPriceModal';
import { Toast } from '@/utils/verifty';

const GreenElectricityPrice: FC = () => {
  const tableRef = useRef<ActionType>();

  const [provinceList, setProvinceList] = useState<Record<string, any>[]>([]);

  const [priceModalProps, setPriceModalProps] = useState<{
    open: boolean;
    id?: number;
  }>({ open: false });

  useEffect(() => {
    getProvince({ level: 1 }).then(({ data }) => {
      setProvinceList(data.data);
    });
  }, []);

  return (
    <>
      <ElectricityPriceModal
        {...priceModalProps}
        provinceList={provinceList}
        onCancel={() => setPriceModalProps({ open: false })}
        onConfirm={async data => {
          if (data.id) {
            await editGreenElectricityPrice(data);
          } else {
            await addGreenElectricityPrice(data);
          }
          tableRef.current?.reload();
          setPriceModalProps({ open: false });
        }}
      />
      <ProTable
        actionRef={tableRef}
        search={{
          defaultCollapsed: false,
          optionRender(searchConfig, props, dom) {
            return [
              ...dom,
              <Button
                type='primary'
                onClick={() => {
                  setPriceModalProps({ open: true });
                }}
              >
                新增
              </Button>,
            ];
          },
        }}
        pagination={{
          defaultPageSize: 10,
        }}
        tableLayout='fixed'
        scroll={{ x: 'max-content' }}
        columns={[
          {
            title: 'ID',
            dataIndex: 'id',
            hideInSearch: true,
            fixed: 'left',
          },
          {
            title: '省份',
            dataIndex: 'areaCode',
            ellipsis: true,
            valueType: 'select',
            fieldProps: {
              options: provinceList.map(item => ({
                label: item.name,
                value: item.code,
              })),
            },
            fixed: 'left',
            render: (_, record) => {
              return record.area1 || '-';
            },
          },
          {
            title: '价格（元/mWh）',
            dataIndex: 'price',
            hideInSearch: true,
            ellipsis: true,
          },
          {
            title: '更新时间',
            dataIndex: 'updateTime',
            hideInSearch: true,
            ellipsis: true,
          },
          {
            title: '更新人',
            dataIndex: 'updateBy',
            hideInSearch: true,
            ellipsis: true,
          },
          {
            title: '操作',
            dataIndex: 'operate',
            hideInSearch: true,
            fixed: 'right',
            render: (_, record) => {
              return (
                <div className={styles.operateColumn}>
                  <Button
                    type='link'
                    onClick={() => {
                      setPriceModalProps({ open: true, id: record.id });
                    }}
                  >
                    编辑
                  </Button>
                  <Button
                    type='link'
                    onClick={() => {
                      Modal.confirm({
                        icon: null,
                        title: '提示',
                        content: '确认删除',
                        onOk: async () => {
                          await deleteGreenElectricityPrice(record.id);
                          Toast('success', '删除成功');
                          tableRef.current?.reload();
                        },
                      });
                    }}
                  >
                    删除
                  </Button>
                </div>
              );
            },
          },
        ]}
        request={async params => {
          const { data } = await getGreenElectricityPriceList({
            ...params,
            pageNum: params.current,
            pageSize: params.pageSize,
          });
          return {
            data: data.data.rows,
            total: data.data.total,
          };
        }}
      />
    </>
  );
};

export default GreenElectricityPrice;
