/*
 * @@description:
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2022-07-07 11:48:00
 * @LastEditors: 李星辰 xingchen@carbonstop.net
 * @LastEditTime: 2023-02-15 16:13:45
 */

import { Button } from 'antd';
import { ColumnType } from 'antd/lib/table';
import { downloadFile } from '@/components/DownLoadFile';

// const state = [
//   { name: '中', className: 'woring btn-base' },
//   { name: '成功', className: 'succsse btn-base' },
//   { name: '失败', className: 'error btn-base' },
// ];
export const hisotryColumns: ColumnType<any>[] = [
  {
    title: '文件名称',
    fixed: 'left',
    dataIndex: 'name',
    width: 240,
  },
  {
    title: '总条数',
    dataIndex: 'total',
    width: 100,
    render: (txt: number) => <div>{txt}</div>,
  },
  {
    title: '导入条数',
    dataIndex: 'success',
    width: 100,
    render: (txt: number) => <div>{txt}</div>,
  },
  {
    title: '异常条数',
    width: 100,
    dataIndex: 'fail',
    render: (txt: number) => <div style={{ color: '#EC5B56' }}>{txt}</div>,
  },
  {
    title: '状态',
    width: 120,
    dataIndex: 'statusDesc',
    // render: (status: number) => (
    //   <span className={state[status]?.className}>
    //     导入{state[status]?.name}
    //   </span>
    // ),
  },
  {
    title: '操作人',
    width: 90,
    dataIndex: 'createUser',
    render: (txt: string) => <div>{txt || '-'}</div>,
  },
  {
    title: '导入时间',
    width: 190,
    dataIndex: 'createTime',
    render: (txt: string) => <div>{txt || '-'}</div>,
  },

  {
    title: '操作',
    width: 180,
    fixed: 'right',
    dataIndex: 'supplyQuantity',
    render: (txt: string, record: any) => (
      <>
        <Button
          style={{ paddingLeft: 0 }}
          type='link'
          onClick={() => {
            record.url && downloadFile(record.name, record.url);
          }}
        >
          源文件
        </Button>
        {!(record.statusDesc === '全部导入成功') ? (
          <Button
            type='link'
            onClick={() => {
              downloadFile(record.name, record.failUrl);
            }}
          >
            异常数据
          </Button>
        ) : (
          ''
        )}
      </>
    ),
  },
];
export const pendingImportColumnsFn = ({
  getSouceList,
  setUploadVisible,
  setSourceListId,
}: {
  getSouceList: (id: number) => void;
  setUploadVisible: (visible: boolean) => void;
  setSourceListId: (id: number) => void;
}): ColumnType<any>[] => [
  {
    title: '发布机构或出版社（全称）',
    dataIndex: 'institution',
    width: 120,
    render: (txt: number) => <div>{txt}</div>,
  },
  {
    title: '发布年份',
    dataIndex: 'year',
    width: 100,
    render: (txt: number) => <div>{txt}</div>,
  },
  {
    title: '发布国家组织',
    dataIndex: 'countries',
    width: 100,
    render: (txt: number) => <div>{txt}</div>,
  },
  {
    title: '来源文件名称',
    dataIndex: 'source',
    width: 100,
    render: (txt: number) => <div>{txt}</div>,
  },
  {
    title: '操作',
    dataIndex: 'total',
    fixed: 'right',
    width: 130,
    render: (txt: string, record: any) => (
      <>
        {record?.sourceFileList?.length ? (
          <Button
            type='link'
            onClick={() => {
              getSouceList(record.id);
              setUploadVisible(true);
              setSourceListId(record.id);
            }}
          >
            查看源文件
          </Button>
        ) : (
          <Button
            type='link'
            onClick={() => {
              getSouceList(record.id);
              setUploadVisible(true);
              setSourceListId(record.id);
            }}
          >
            上传源文件
          </Button>
        )}
      </>
    ),
  },
];
