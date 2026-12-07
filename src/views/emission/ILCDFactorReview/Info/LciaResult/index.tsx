import { ProTable } from '@ant-design/pro-components';
import { Empty, Pagination, Spin } from 'antd';
import { useCallback, useEffect, useState } from 'react';
import { Toast } from '@/utils/verifty';
import { apiGetILCDLciaList } from '../../service';
import type { IlcdLciaResultResp, LciaRow } from '../../type';
import styles from '../index.module.less';
import { tableColumns } from './columns';
import { EditDrawer } from './EditDrawer';

interface LciaResultProps {
  id?: number;
  /** 审核/复核记录 id（URL 上的 id），编辑提交时带给接口 */
  auditId?: number;
  isDetail?: boolean;
}

export const LciaResult = ({ id, auditId, isDetail }: LciaResultProps) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editRecord, setEditRecord] = useState<LciaRow | null>(null);

  /** LCIA 方法分组列表 */
  const [methodList, setMethodList] = useState<IlcdLciaResultResp[]>([]);
  const [methodPageNum, setMethodPageNum] = useState(1);
  const [methodPageSize, setMethodPageSize] = useState(10);
  const [methodTotal, setMethodTotal] = useState(0);
  const [listLoading, setListLoading] = useState(false);

  const fetchList = useCallback(async () => {
    if (!id) return;
    setListLoading(true);
    try {
      const { data } = await apiGetILCDLciaList({
        factorId: id,
        pageNum: methodPageNum,
        pageSize: methodPageSize,
      });
      if (data?.code !== 200) {
        Toast('error', data?.msg || '获取列表失败');
        return;
      }
      const pageData = data?.data || {};
      const list = pageData?.list || pageData?.records || [];
      setMethodList(list);
      setMethodTotal(pageData?.total || 0);
    } finally {
      setListLoading(false);
    }
  }, [id, methodPageNum, methodPageSize]);

  useEffect(() => {
    if (!id) return;
    setMethodPageNum(1);
  }, [id]);

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  return (
    <div className={styles.mainWrapper}>
      <Spin spinning={listLoading}>
        {methodList.length > 0 ? (
          <>
            {methodList.map((method, methodIndex) => {
              const rowsWithIndex = (method?.lciaResultList || []).map(
                (row, index): LciaRow => ({
                  ...row,
                  allIndex: index + 1,
                  desensitizationCoefficient:
                    row.desensitizationCoefficient ??
                    method.desensitizationCoefficient,
                }),
              );
              return (
                <div
                  key={method.lciaMethod || methodIndex}
                  className={styles.lciaMethodWrapper}
                >
                  <ProTable<LciaRow>
                    rowKey='id'
                    columns={tableColumns({
                      isDetail,
                      onEdit: r => {
                        setEditRecord(r);
                        setDrawerOpen(true);
                      },
                      onDeleteSuccess: fetchList,
                    })}
                    dataSource={rowsWithIndex}
                    toolBarRender={false}
                    search={false}
                    pagination={false}
                    scroll={{ x: 2000 }}
                  />
                </div>
              );
            })}
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Pagination
                current={methodPageNum}
                pageSize={methodPageSize}
                total={methodTotal}
                showTotal={undefined}
                onChange={(pageNum, pageSize) => {
                  setMethodPageNum(pageNum);
                  setMethodPageSize(pageSize);
                }}
              />
            </div>
          </>
        ) : (
          <Empty description='暂无数据' />
        )}
      </Spin>

      <EditDrawer
        open={drawerOpen}
        record={editRecord}
        auditId={auditId}
        onClose={() => {
          setDrawerOpen(false);
          setEditRecord(null);
        }}
        onOk={() => {
          setDrawerOpen(false);
          setEditRecord(null);
          fetchList();
        }}
      />
    </div>
  );
};

export default LciaResult;
