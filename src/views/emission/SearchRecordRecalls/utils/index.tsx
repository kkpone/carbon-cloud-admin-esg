/*
 * @@description:黑盒因子表头
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2022-11-22 19:09:26
 * @LastEditors: qifeng qifeng@carbonstop.net
 * @LastEditTime: 2022-12-23 09:42:35
 */
import { ColumnsType } from 'antd/es/table';
import { RouterProps } from 'react-router-dom';
import { compact } from 'lodash-es';
import { Button } from '@/components/Button';
import { RouteMaps, virtualLinkTransform } from '@/router';
import { SearchRecordRecallsRow } from './types';
import { checkPermissions } from '@/utils';

type AddSort2ColumnsProps<T> = {
  data: ColumnsType<T>;
  sortKeys?: string[];
};
/** 搜索时间格式 */
export const timeFormat = 'YYYY-MM-DD';
const keyword = (): ColumnsType<any> => [
  {
    title: '搜索词',
    dataIndex: 'searchKeywords',
  },
];

const addSort2Columns = <T = any,>({
  data,
  sortKeys,
}: AddSort2ColumnsProps<T>): ColumnsType<T> => {
  return data.map(c => ({
    ...c,
    sorter: !sortKeys?.length
      ? true
      : // @ts-ignore
        sortKeys.includes(c?.dataIndex || c?.key),
  }));
};

/** 黑盒因子表头 */
export const emissionFactorSearchRecordRecallColumns = ({
  history,
}: {
  history: RouterProps['history'];
}): ColumnsType<SearchRecordRecallsRow> =>
  compact([
    ...keyword(),
    ...addSort2Columns({
      data: [
        {
          title: '平均调用关联词数量',
          dataIndex: 'relatedWords',
        },
        {
          title: '平均召回因子数',
          dataIndex: 'searchCounts',
        },
        {
          title: '平均显示结果数',
          dataIndex: 'factorCounts',
        },
        {
          title: '平均召回结果数',
          dataIndex: 'resultCounts',
        },
      ],
    }),
    checkPermissions('system:searchRelatedRecord:listCalculate', {
      title: '操作',
      dataIndex: 'searchKeywords',
      fixed: 'right',
      render(id) {
        return (
          <Button
            onClick={async () => {
              history.push(
                virtualLinkTransform(
                  RouteMaps.emissionFactorSearchRecordRecallsDetail,
                  [':id'],
                  [id],
                ),
              );
            }}
            type='link'
          >
            明细
          </Button>
        );
      },
    }),
  ]);

/** 数据明细表头 */
export const emissionFactorSearchRecordRecallDetailColumns = <
  T = any,
>(): ColumnsType<T> => [
  ...keyword(),
  {
    title: '关联词',
    dataIndex: 'relatedWords',
  },
  ...addSort2Columns<T>({
    data: [
      {
        title: '召回因子数',
        dataIndex: 'searchCounts',
      },
      {
        title: '显示结果数',
        dataIndex: 'factorCounts',
      },
    ],
  }),
];
