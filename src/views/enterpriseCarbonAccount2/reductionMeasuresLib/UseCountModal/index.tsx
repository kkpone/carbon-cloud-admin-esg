import { Modal, Table } from 'antd';
import { cloneElement, FC, ReactElement, useEffect, useState } from 'react';

import { getUseCountRecord } from '../service';

const UseCountTable = ({ id }: { id: number }) => {
  const [recordList, setRecordList] = useState<
    {
      id: number;
      reduceMeasureId: number;
      companyId: number;
      companyName: string;
      companyNum: string;
      accountNumber: string;
    }[]
  >([]);
  useEffect(() => {
    getUseCountRecord({ id, pageNum: 1, pageSize: 100000 }).then(({ data }) => {
      setRecordList(data.data);
    });
  }, [id]);

  return (
    <Table
      pagination={false}
      rowKey='id'
      dataSource={recordList}
      scroll={{ y: 480 }}
      columns={[
        {
          title: '序号',
          dataIndex: '__No__',
          width: 64,
          render: (text, _, index) => index + 1,
        },
        {
          title: '组织名称',
          dataIndex: 'companyName',
          width: 196,
          ellipsis: true,
        },
        {
          title: '组织编号',
          dataIndex: 'companyNum',
          width: 196,
          ellipsis: true,
        },
        {
          title: '负责人账号',
          dataIndex: 'accountNumber',
          width: 196,
          ellipsis: true,
        },
      ]}
    />
  );
};

const UseCountModal: FC<{ id: number; children: ReactElement }> = ({
  id,
  children,
}) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Modal
        open={open}
        width={704}
        title='查看使用次数'
        destroyOnClose
        cancelText='关闭'
        okButtonProps={{ style: { display: 'none' } }}
        onCancel={() => setOpen(false)}
        onClose={() => setOpen(false)}
      >
        <UseCountTable id={id} />
      </Modal>
      {cloneElement(children, {
        onClick: () => {
          setOpen(true);
        },
      })}
    </>
  );
};

export default UseCountModal;
