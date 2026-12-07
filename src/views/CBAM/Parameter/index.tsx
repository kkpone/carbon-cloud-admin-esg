import { Button, Table } from 'antd';
import { FC, useEffect, useState } from 'react';

import { Toast } from '@/utils/verifty';

import { getCBAMList, updateCBAM } from './service';
import ParameterDrawer from '../components/ParameterDrawer';
import { CBAMParameter } from '../type';

const CBAMParameterList: FC = () => {
  const [loading, setLoading] = useState(false);

  const [pager, setPager] = useState({ pageNum: 1, pageSize: 10 });

  const [list, setList] = useState<CBAMParameter[]>([]);

  const [total, setTotal] = useState(0);

  const getList = async (params: { pageNum: number; pageSize: number }) => {
    try {
      setLoading(true);
      const { data } = await getCBAMList(params);
      setList(data.data.records);
      setTotal(data.data.total);
    } finally {
      setLoading(false);
    }
  };

  const editCBAM = async (data: CBAMParameter) => {
    await updateCBAM(data);
    Toast('success', '编辑成功');
    getList(pager);
  };

  useEffect(() => {
    getList(pager);
  }, [pager]);

  return (
    <Table
      rowKey='id'
      loading={loading}
      dataSource={list}
      columns={[
        {
          title: '序号',
          dataIndex: '__No__',
          width: 80,
          render: (_, record, index) =>
            (pager.pageNum - 1) * pager.pageSize + index + 1,
        },
        { title: '产品分类名称', dataIndex: 'categoryName' },
        {
          title: '操作',
          dataIndex: '__Operate__',
          width: 80,
          render: (_, record) => (
            <ParameterDrawer id={record.id} onConfirm={editCBAM}>
              <Button style={{ padding: 0 }} type='link'>
                编辑
              </Button>
            </ParameterDrawer>
          ),
        },
      ]}
      pagination={{
        pageSize: pager.pageSize,
        current: pager.pageNum,
        total,
      }}
      onChange={({ current, pageSize }) => {
        setPager({
          pageNum: current ?? 1,
          pageSize: pageSize ?? 10,
        });
      }}
    />
  );
};

export default CBAMParameterList;
