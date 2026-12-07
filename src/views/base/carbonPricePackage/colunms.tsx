/*
 * @@description:
 * @Author: 李星辰 xingchen@carbonstop.net
 * @Date: 2022-10-21 16:39:28
 * @LastEditors: 李星辰 xingchen@carbonstop.net
 * @LastEditTime: 2023-02-06 18:22:26
 */
import { Button, Popconfirm } from 'antd';
import { RouterProps } from 'react-router-dom';
import { RouteMaps } from '@/router';
import Permission from '@/utils/permission';
import { Toast } from '@/utils/verifty';
import { apiCarbonPriceDelete } from '../lowerCarbonPackage/service';

export const Colunms = (
  history: RouterProps['history'],
  refresh: { (): void; (): void },
) => {
  return [
    {
      title: '碳市场',
      dataIndex: 'bazaar',
      ellipsis: true,
      width: 170,
      render: (text: number) => {
        return <div>{text || '-'}</div>;
      },
    },
    {
      title: '交易产品',
      dataIndex: 'product',
      ellipsis: true,
      width: 170,
      render: (text: number) => {
        return <div>{text || '-'}</div>;
      },
    },
    {
      title: '交易日期',
      dataIndex: 'dealDate',
      ellipsis: true,
      width: 190,
      render: (text: number) => {
        return <div>{text || '-'}</div>;
      },
    },
    {
      title: '成交量（吨）',
      dataIndex: 'turnover',
      ellipsis: true,
      width: 140,
      render: (text: number) => {
        return <div>{text || '-'}</div>;
      },
    },
    {
      title: '成交金额（元）',
      dataIndex: 'turnoverPrice',
      ellipsis: true,
      width: 140,
      render: (text: number) => {
        return <div>{text || '-'}</div>;
      },
    },
    {
      title: '成交均价（元/吨）',
      dataIndex: 'turnoverPriceAvg',
      ellipsis: true,
      width: 140,
      render: (text: string) => {
        return <div>{text || '-'}</div>;
      },
    },
    {
      title: '开盘价（元/吨）',
      dataIndex: 'openingPrice',
      ellipsis: true,
      width: 140,
      render: (text: number) => {
        return <div>{text || '-'}</div>;
      },
    },
    {
      title: '最高价（元/吨）',
      dataIndex: 'highestPrice',
      ellipsis: true,
      width: 140,
      render: (text: number) => {
        return <div>{text || '-'}</div>;
      },
    },
    {
      title: '最低价（元/吨）',
      dataIndex: 'lowestPrice',
      ellipsis: true,
      width: 140,
      render: (text: number) => {
        return <div>{text || '-'}</div>;
      },
    },
    {
      title: '收盘价（元/吨）',
      dataIndex: 'closingPrice',
      ellipsis: true,
      width: 140,
      render: (text: number) => {
        return <div>{text || '-'}</div>;
      },
    },
    {
      title: '操作',
      dataIndex: 'name',
      ellipsis: true,
      width: 190,
      fixed: 'right',
      render: (text: number, record: any) => {
        return (
          <>
            <Permission flag='carbonPriceEdit'>
              <Button
                type='link'
                onClick={() => {
                  history.push(
                    `${RouteMaps.carbonPricePackageEdit}?carbonPriceId=${record.carbonPriceId}`,
                  );
                }}
              >
                编辑
              </Button>
            </Permission>
            <Permission flag='carbonPriceDel'>
              <Popconfirm
                title='确认删除该条数据吗?'
                onConfirm={() => {
                  apiCarbonPriceDelete(record.carbonPriceId).then(
                    (res: any) => {
                      if (res.data.code === 200) {
                        Toast('success', '删除成功');
                        refresh?.();
                      }
                    },
                  );
                }}
                okText='确认'
                cancelText='取消'
              >
                <Button type='link' danger>
                  删除
                </Button>
              </Popconfirm>
            </Permission>
          </>
        );
      },
    },
  ];
};
