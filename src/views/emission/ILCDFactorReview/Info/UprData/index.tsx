import { ProTable } from '@ant-design/pro-components';
import type { ActionType } from '@ant-design/pro-components';
import { useEffect, useRef, useState } from 'react';
import { apiGetILCDBasicInfo, apiGetILCDUprList } from '../../service';
import type { IlcdUprResp } from '../../type';
import styles from '../index.module.less';
import { tableColumns } from './columns';
import { EditDrawer } from './EditDrawer';

interface UprDataProps {
  id?: number;
  isDetail?: boolean;
}

export const UprData = ({ id, isDetail }: UprDataProps) => {
  const inputRef = useRef<ActionType>();
  const outputRef = useRef<ActionType>();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editRecord, setEditRecord] = useState<IlcdUprResp | null>(null);
  const [desensitizationCoefficient, setDesensitizationCoefficient] = useState<
    number | undefined
  >();

  useEffect(() => {
    if (!id) {
      setDesensitizationCoefficient(undefined);
      return;
    }
    apiGetILCDBasicInfo({ id }).then(({ data }) => {
      if (data?.code !== 200) return;
      const raw = data?.data?.desensitizationCoefficient;
      if (raw === undefined || raw === null) {
        setDesensitizationCoefficient(undefined);
        return;
      }
      setDesensitizationCoefficient(Number(raw));
    });
  }, [id]);

  const openDrawer = (record: IlcdUprResp) => {
    setEditRecord(record);
    setDrawerOpen(true);
  };

  const closeDrawer = () => {
    setDrawerOpen(false);
    setEditRecord(null);
  };

  const handleOk = () => {
    inputRef.current?.reload();
    outputRef.current?.reload();
    closeDrawer();
  };

  return (
    <div className={styles.mainWrapper}>
      <div className={styles.tableWrapper}>
        <h3>输入</h3>
        <ProTable<IlcdUprResp>
          actionRef={inputRef}
          rowKey='id'
          columns={tableColumns({
            isDetail,
            onEdit: openDrawer,
            desensitizationCoefficient,
          })}
          toolBarRender={false}
          search={false}
          params={{ factorId: id, exchangeDirectionType: 0, uprOrLci: 'upr' }}
          pagination={{
            pageSize: 10,
            showTotal: undefined,
          }}
          scroll={{ x: 2500 }}
          request={async params => {
            if (!params?.factorId) return { data: [], success: true };
            const { current = 1, pageSize = 10, ...rest } = params;
            return apiGetILCDUprList({
              ...rest,
              pageNum: current,
              pageSize,
            } as any).then(({ data }) => ({
              data: (data?.data?.list || data?.data?.records || []).map(
                (row: IlcdUprResp, index: number) => ({
                  ...row,
                  allIndex: index + 1,
                }),
              ),
              total: data?.data?.total || 0,
              success: true,
            }));
          }}
        />
      </div>

      <div className={styles.tableWrapper}>
        <h3>输出</h3>
        <ProTable<IlcdUprResp>
          actionRef={outputRef}
          rowKey='id'
          columns={tableColumns({
            isDetail,
            onEdit: openDrawer,
            desensitizationCoefficient,
          })}
          toolBarRender={false}
          search={false}
          params={{ factorId: id, exchangeDirectionType: 1, uprOrLci: 'upr' }}
          pagination={{
            pageSize: 10,
            showTotal: undefined,
          }}
          scroll={{ x: 2500 }}
          request={async params => {
            if (!params?.factorId) return { data: [], success: true };
            const { current = 1, pageSize = 10, ...rest } = params;
            return apiGetILCDUprList({
              ...rest,
              pageNum: current,
              pageSize,
            } as any).then(({ data }) => ({
              data: (data?.data?.list || data?.data?.records || []).map(
                (row: IlcdUprResp, index: number) => ({
                  ...row,
                  allIndex: index + 1,
                }),
              ),
              total: data?.data?.total || 0,
              success: true,
            }));
          }}
        />
      </div>

      <EditDrawer
        open={drawerOpen}
        record={editRecord}
        factorId={id}
        desensitizationCoefficient={desensitizationCoefficient}
        onClose={closeDrawer}
        onOk={handleOk}
      />
    </div>
  );
};

export default UprData;
