import { ProColumns } from '@ant-design/pro-components';
import { compact } from 'lodash-es';
import { TableActions } from '@/components/Table/TableActions';
import { WebsiteArticleDataType } from '../type';

/** 新闻表头 */
export const websiteNewsColumns = (
  onActionType: (id: number, type: string, title?: string) => void,
): ProColumns<WebsiteArticleDataType, 'text'>[] => [
  {
    title: '标题',
    dataIndex: 'title',
    ellipsis: true,
    search: {
      transform: value => {
        return {
          searchKey: value,
        };
      },
    },
  },
  {
    title: '文章标签',
    ellipsis: true,
    dataIndex: 'articleLabel',
    hideInSearch: true,
    render: (t, r) => {
      return (
        <div>
          {r?.articleLabelList?.map(item => {
            return <span key={item.cname}>{item.cname},</span>;
          })}
        </div>
      );
    },
  },
  {
    title: '模块分类',
    ellipsis: true,
    dataIndex: 'modelType',
    hideInSearch: true,
    // valueEnum: {
    //   1: { text: '普通', status: 'Success' },
    //   2: { text: '创始人说', status: 'Error' },
    // },
    render: (t, r) => {
      return <div>{Number(r?.modelType) === 1 ? '普通' : '创始人说'}</div>;
    },
  },
  {
    title: '发布时间',
    ellipsis: true,
    dataIndex: 'publishTime',
    hideInSearch: true,
  },
  { title: '发布者', ellipsis: true, dataIndex: 'auth', hideInSearch: true },
  {
    title: '操作',
    width: 250,
    hideInSearch: true,
    fixed: 'right',
    dataIndex: 'set',
    render: (t, r) => {
      return (
        <TableActions
          menus={compact([
            {
              label: '编辑',
              key: 'edit',
              onClick: () => onActionType(Number(r.id), 'edit'),
            },
            {
              label: '查看',
              key: 'show',
              onClick: () => onActionType(Number(r.id), 'show'),
            },
            {
              label: '删除',
              key: 'del',
              onClick: () => onActionType(Number(r.id), 'delete', r?.title),
            },
          ])}
        />
      );
    },
  },
];
