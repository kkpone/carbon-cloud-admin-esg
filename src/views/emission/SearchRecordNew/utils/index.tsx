/*
 * @@description:
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2022-12-28 17:11:38
 * @LastEditors: qifeng qifeng@carbonstop.net
 * @LastEditTime: 2022-12-28 18:23:07
 */
import { Tooltip, Button } from 'antd';

import { RouteMaps } from '@/router';

import { FactorSourceType } from '../../library/utils/columns';

// 详细可见 form-render 的使用 https://xrender.fun/form-render/advanced/form-methods
export const factorSearchRecordSchema = {
  type: 'object',
  properties: {
    companyName: {
      title: '组织名称',
      type: 'string',
      width: '30%',
      placeholder: '请输入',
      labelWidth: 'auto',
    },
    companyNum: {
      title: '组织编码',
      placeholder: '请输入',
      type: 'string',
      width: '30%',
    },
    productType: {
      placeholder: '请选择',
      title: '来源类别',
      type: 'string',
      width: '30%',
      enum: FactorSourceType.map(t => t.value),
      enumNames: FactorSourceType.map(t => t.label),
    },
  },
};

/**
 * 1 主词 2 关联词 3 翻译词 4 分词 5 分词关联词 6 ai关联词 7 ai同义词
 */
const factorTypeMap: Record<string, string> = {
  '1': '主词',
  '2': '关联词',
  '3': '翻译词',
  '4': '分词',
  '5': '分词关联词',
  '6': 'ai关联词',
  '7': 'ai同义词',
};

// matchType   1 用户搜索 2 自动匹配 3 用户搜索-ai排序
const matchTypeMap: Record<string, string> = {
  '1': '用户搜索',
  '2': '自动匹配',
  '3': '用户搜索-ai排序',
};

/** 排放因子搜索记录 */
export const factorSearchHistoryColumns = (history: any) => [
  {
    dataIndex: 'searchKeywords',
    title: '搜索词',
    fixed: 'left',
  },
  {
    dataIndex: 'searchId',
    title: '搜索结果ID',
  },
  {
    dataIndex: 'versionId',
    title: '版本ID',
    render: (
      versionId: string,
      record: {
        searchParam: {
          institutions: string;
          productTypes: string;
          factorUnitM: string;
          countries: string;
        };
      },
    ) => {
      return (
        <Tooltip
          title={
            <div>
              <div>搜索条件：</div>
              {record.searchParam.institutions && (
                <div>发布机构：{record.searchParam?.institutions}</div>
              )}
              {record.searchParam.factorTypeName && (
                <div>因子类型：{record.searchParam?.factorTypeName}</div>
              )}
              {record.searchParam.factorUnitM && (
                <div>单位：{record.searchParam?.factorUnitM}</div>
              )}
              {record.searchParam.countries && (
                <div>发布地区：{record.searchParam?.countries}</div>
              )}
              {record.searchParam.year && (
                <div>发布年份：{record.searchParam?.year}</div>
              )}
              {record.searchParam.description && (
                <div>适用场景：{record.searchParam?.description}</div>
              )}
            </div>
          }
        >
          {versionId}
        </Tooltip>
      );
    },
  },
  {
    dataIndex: 'matchType',
    title: '类型',
    render: (text: 1 | 2 | 3) => {
      return matchTypeMap[String(text)];
    },
  },
  {
    dataIndex: 'relationFactor',
    title: '调用关联词',
    render: (
      item?: {
        count: number;
        keyword: string;
        type: string;
      }[],
    ) => {
      return (
        <Tooltip
          title={
            <div>
              {(item ?? [])?.map((i, index) => (
                <div key={`${i.keyword}-${index}`}>
                  {factorTypeMap[i.type]}
                  {i.keyword}: ({i.count})
                </div>
              ))}
            </div>
          }
        >
          <div
            style={{
              width: '120px',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {item?.length}
          </div>
        </Tooltip>
      );
    },
  },
  {
    dataIndex: 'factorCounts',
    title: '结果条数',
  },
  {
    dataIndex: 'recallCounts',
    title: '召回结果数',
  },
  {
    // 是否点击/使用 0 否 1 点击 2 使用 3 点击并使用
    dataIndex: 'firstUseStatus',
    title: '首条是/否点击使用',
    render: (text: string) => {
      const getStatusText = (status: string) => {
        switch (status) {
          case '0':
            return '-';
          case '1':
            return '点击';
          case '2':
            return '使用';
          default:
            return '点击并使用';
        }
      };
      return <span>{getStatusText(text)}</span>;
    },
  },
  {
    dataIndex: 'homepageUseStatus',
    title: '首页是/否点击使用',
  },
  {
    dataIndex: 'resultUseStatus',
    title: '搜索结果是/否点击使用',
  },
  {
    dataIndex: 'productType',
    title: '来源产品',
    render: (text: number) => {
      return (
        <span>
          {FactorSourceType.find(s => s.value === String(text))?.label || '-'}
        </span>
      );
    },
  },
  {
    dataIndex: 'searchTime',
    title: '搜索时间',
  },
  {
    dataIndex: 'finishTime',
    title: '返回结果时间',
  },
  {
    dataIndex: 'companyName',
    title: '组织名称',
    copyable: true,
  },

  {
    copyable: true,
    dataIndex: 'companyNum',
    title: '组织ID',
  },
  {
    dataIndex: 'createBy',
    title: '搜索人',
  },
  {
    dataIndex: '',
    title: '操作',
    render: (_: any, record: { id: string }) => {
      return (
        <Button
          type='link'
          onClick={() => {
            history.push(
              `${RouteMaps.factorSearchHistoryDetail}?id=${record.id}`,
            );
          }}
        >
          详情
        </Button>
      );
    },
  },
];
