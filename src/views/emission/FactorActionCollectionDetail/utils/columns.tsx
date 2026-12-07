/*
 * @@description:
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2022-12-15 16:47:13
 * @LastEditors: qifeng qifeng@carbonstop.net
 * @LastEditTime: 2022-12-15 17:11:16
 */
import { ColumnsType } from 'antd/lib/table';
import { addEllipsisToColumn } from '@/utils/columns';

export const factorCollectDetailColumns = (): ColumnsType<any> =>
  addEllipsisToColumn([
    {
      title: '组织名称',
      dataIndex: 'orgName',
    },
    {
      title: '产品',
      dataIndex: 'orgName',
    },
    {
      title: '搜索时间',
      dataIndex: 'orgName',
    },
    {
      title: '初始化搜索词',
      dataIndex: 'orgName',
    },
    {
      title: '搜索结果数',
      dataIndex: 'orgName',
    },
    {
      title: '浏览条数',
      dataIndex: 'orgName',
    },
    {
      title: '修改搜索词次数',
      dataIndex: 'orgName',
    },
    {
      title: '最后一次搜索词',
      dataIndex: 'orgName',
    },
    {
      title: '最后搜索词结果数',
      dataIndex: 'orgName',
    },
    {
      title: '是否命中因子',
      dataIndex: 'orgName',
    },
    {
      title: '命中行数',
      dataIndex: 'orgName',
    },
    {
      title: '命中因子名称',
      dataIndex: 'orgName',
    },
    {
      title: '命中因子id',
      dataIndex: 'orgName',
    },
    {
      title: '命中因子发布国家/组织',
      dataIndex: 'orgName',
    },
    {
      title: '命中因子发布国家/组织',
      dataIndex: 'orgName',
    },
    {
      title: '命中因子发布年份',
      dataIndex: 'orgName',
    },
    {
      title: '命中因子场景描述',
      dataIndex: 'orgName',
    },
    {
      title: '命中因子适用行业',
      dataIndex: 'orgName',
    },
  ]);

export const factorSearchWordColumn = (): ColumnsType<any> => [
  {
    title: '搜索词',
    dataIndex: 'orgName',
  },
  {
    title: '搜索次数',
    dataIndex: 'orgName',
  },
  {
    title: '平均结果数',
    dataIndex: 'orgName',
  },
  {
    title: '搜索成功率',
    dataIndex: 'orgName',
  },
  {
    title: '命中结果次数',
    dataIndex: 'orgName',
  },
  {
    title: '命中率',
    dataIndex: 'orgName',
  },
  {
    title: '推荐成功次数',
    dataIndex: 'orgName',
  },
  {
    title: '推荐成功率',
    dataIndex: 'orgName',
  },
  {
    title: '推荐准确次数',
    dataIndex: 'orgName',
  },
  {
    title: '推荐准确率',
    dataIndex: 'orgName',
  },
];

export const factorStatics = (): ColumnsType<any> => [
  {
    title: '因子名称',
    dataIndex: 'orgName',
  },
  {
    title: '因子id',
    dataIndex: 'orgName',
  },
  {
    title: '召回次数',
    dataIndex: 'orgName',
  },
  {
    title: '命中次数',
    dataIndex: 'orgName',
  },
  {
    title: '命中率',
    dataIndex: 'orgName',
  },
  {
    title: '最多次命中行数',
    dataIndex: 'orgName',
  },
  {
    title: '使用次数',
    dataIndex: 'orgName',
  },
];
