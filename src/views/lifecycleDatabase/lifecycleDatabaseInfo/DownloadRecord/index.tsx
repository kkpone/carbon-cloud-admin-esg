import { ActionType, ProTable } from '@ant-design/pro-components';
import { Button } from 'antd';
import { keyBy } from 'lodash-es';
import { useMemo, useRef } from 'react';

import { columns } from './columns';
import { getProcessDownloadRecordList } from '../service';
import style from './index.module.less';
import { DownloadRecordResq } from '../type';

export default function DownloadRecord() {
  const tableRef = useRef<ActionType>();

  const columnsStateDefault = useMemo(() => {
    return keyBy(columns, 'dataIndex');
  }, []);
  return (
    <div className={style.downloadRecordWrapper}>
      <div className={style.header}>
        <h3>下载管理</h3>
        <Button type='primary' onClick={() => tableRef.current?.reload()}>
          刷新
        </Button>
      </div>
      <div className={style.tableBox}>
        <ProTable<DownloadRecordResq>
          actionRef={tableRef}
          columns={columns()}
          pagination={{
            defaultPageSize: 10,
            size: 'default',
            showTotal: undefined,
            showSizeChanger: true,
          }}
          columnsState={{
            persistenceKey: 'DownloadRecord',
            persistenceType: 'localStorage',
            defaultValue: columnsStateDefault,
          }}
          rowKey='id'
          toolBarRender={false}
          request={async params => {
            const { current = 1, pageSize = 10, fileName } = params || {};
            return getProcessDownloadRecordList({
              fileName,
              pageNum: current,
              pageSize,
            }).then(({ data }) => {
              const prePageNumbers = (current - 1) * pageSize;
              return {
                data: data?.data?.list?.map((item: any, index: number) => {
                  return {
                    ...item,
                    allIndex: prePageNumbers + index + 1,
                  };
                }),
                total: data?.data?.total,
                success: true,
              };
            });
          }}
        />
      </div>
    </div>
  );
}
