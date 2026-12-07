import { Button } from 'antd';

export const factorSearchRecordSchema = {
  type: 'object',
  properties: {
    word: {
      title: '词语',
      type: 'string',
      width: '30%',
      placeholder: '请输入',
      labelWidth: 'auto',
    },
    relatedWord: {
      title: '关联词',
      placeholder: '请输入',
      type: 'string',
      width: '30%',
    },
  },
};

// 核心关联词 2 扩展关联词 3 缩写
const typeMap = {
  1: '核心关联词',
  2: '扩展关联词',
  3: '缩写',
};

/** 排放因子搜索记录 */
export const factorSearchHistoryColumns = (edit: () => void) => [
  {
    dataIndex: 'type',
    title: '类型',
    render: (text: string) => {
      return <span>{typeMap[text]}</span>;
    },
  },
  {
    dataIndex: 'word',
    title: '词语',
  },
  {
    dataIndex: 'relatedWord',
    title: '关联词',
  },

  {
    dataIndex: 'updateTime',
    title: '更新时间',
  },
  {
    copyable: true,
    dataIndex: 'createBy',
    title: '创建人',
  },
  {
    dataIndex: 'updateBy',
    title: '更新人',
    copyable: true,
  },
  {
    dataIndex: '',
    title: '操作',
    render: (_: any, record: any) => {
      return (
        <Button
          type='link'
          onClick={() => {
            edit(record);
          }}
        >
          详情
        </Button>
      );
    },
  },
];
