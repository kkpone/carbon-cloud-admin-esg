/*
 * @Author: zhangmingyao 791813037@qq.com
 * @LastEditors: zhangmingyao 791813037@qq.com
 * @LastEditTime: 2023-05-09 19:11:13
 * @Date: 2023-05-09 17:14:15
 * @@description:
 */
import { ColumnsType } from 'antd/lib/table';
import TextWidthOverflow from '@/views/components/byWidth';

/**
 * 导入弹框展示的表头
 */
export const importFileModalTableCol = <
  TableList,
>(): ColumnsType<TableList> => [
  {
    title: '序号',
    width: 70,
    dataIndex: 'index',
    fixed: 'left',
  },
  {
    title: '文件名称',
    width: 200,
    dataIndex: 'name',
    fixed: 'left',
    render: (val: string) => {
      if (val) {
        return <TextWidthOverflow value={val} width={180} />;
      }
      return '-';
    },
  },
  {
    title: '总条数',
    width: 100,
    dataIndex: 'totalRows',
  },
  {
    title: '导入条数',
    width: 100,
    dataIndex: 'normalRows',
  },
  {
    title: '异常条数',
    width: 100,
    dataIndex: 'errorRows',
  },
  {
    title: '状态',
    width: 130,
    dataIndex: 'status',
    render: (val: number) => {
      const styleOb: React.CSSProperties = {
        width: '120px',
        height: '28px',
        lineHeight: '30px',
        textAlign: 'center',
        borderRadius: '15px',
      };
      const ValNode: {
        text: string;
        styleNode: React.CSSProperties;
      }[] = [
        {
          text: '导入中',
          styleNode: {
            background: 'rgba(248,162,49,0.06)',
            color: '#F8A231',
          },
        },
        {
          text: '全部导入成功',
          styleNode: {
            background: 'rgba(9,193,153,0.06)',
            color: '#09C199',
          },
        },
        {
          text: '部分导入成功',
          styleNode: {
            background: 'rgba(248,162,49,0.06)',
            color: '#F8A231',
          },
        },
        {
          text: '全部导入失败',
          styleNode: {
            background: 'rgba(253, 246, 246)',
            color: '#ED5555',
          },
        },
      ];
      return (
        <div
          style={{
            ...styleOb,
            ...ValNode[val].styleNode,
          }}
        >
          {ValNode[val].text}
        </div>
      );
    },
  },
  {
    title: '操作人',
    width: 100,
    dataIndex: 'updateByName',
  },
  {
    title: '导入时间',
    width: 200,
    dataIndex: 'createTime',
  },
];
