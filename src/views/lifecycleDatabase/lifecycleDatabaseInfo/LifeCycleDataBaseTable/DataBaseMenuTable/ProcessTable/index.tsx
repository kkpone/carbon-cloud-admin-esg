/**
 * @description:过程列表
 */
import { Button, Modal } from 'antd';
import { FC, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useHistory } from 'react-router-dom';

import { LifecycleDatabaseRouteMaps } from '@/router/routes/lifecycleDatabase/lifecycleDatabaseEnum';
import { addTab } from '@/store/module/lifeCycleDatabase';

import ExportModal from './ExportModal';
import style from './index.module.less';
import LifeCyclePageTable from '../../components/LifeCyclePageTable/LifeCyclePageTable';

const ProcessTable: FC<{
  category: number;
  dbId: number;
  total: number;
  bdName?: string;
}> = ({ category, dbId, total, bdName }) => {
  const history = useHistory();
  const dispatch = useDispatch();
  /** 导出按钮loading */
  const [exportModalOpen, setExportModalOpen] = useState(false);

  /** 选中的数据Key */
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);

  /** 是否为全部导出 */
  const [isSelectAll, setIsSelectAll] = useState<number>(0);

  /** 选中表格 */
  const onSelectChange = (newSelectedRowKeys: React.Key[]) => {
    setSelectedRowKeys(newSelectedRowKeys);
  };

  /** 全选方法 */
  const onSelectAll = () => {
    setIsSelectAll(1);
    setExportModalOpen(true);
  };

  return (
    <div className={style.processTableWrapper}>
      <LifeCyclePageTable
        dbId={dbId}
        category={category}
        showSeleted
        selectedRowKeys={selectedRowKeys}
        onSelectChange={onSelectChange}
      />
      <div className={style.exportBtnWrapper}>
        <Button
          disabled={!total || !selectedRowKeys.length}
          type='primary'
          onClick={() => setExportModalOpen(true)}
        >
          导出
        </Button>
        <div>已选择 {selectedRowKeys.length} 条</div>
        <div className={style.selectBtnWrapper}>
          <Button type='primary' disabled={!total} onClick={onSelectAll}>
            全部导出
          </Button>
          <Button onClick={() => setSelectedRowKeys([])}>取消选择</Button>
        </div>
      </div>
      {/* 导出弹窗 */}
      <ExportModal
        processIds={selectedRowKeys}
        allHasData={isSelectAll}
        bdName={bdName}
        dbId={dbId}
        open={exportModalOpen}
        handleCancel={() => {
          setExportModalOpen(false);
          setIsSelectAll(0);
        }}
        handleOk={() => {
          setExportModalOpen(false);
          setIsSelectAll(0);
          Modal.confirm({
            icon: null,
            title: '导出数据',
            content: '导出数据任务已创建，请在“下载管理”中查看',
            okType: 'primary',
            centered: true,
            closable: true,
            okButtonProps: {
              style: {
                background: '#0CBF9F',
                color: '#fff',
              },
            },
            okText: '确定',
            cancelText: '取消',
            onOk: () => {
              const path =
                LifecycleDatabaseRouteMaps.lifecycleDatabaseDownloadRecord;
              dispatch(addTab({ title: '下载管理', path }));
              history.push(path);
            },
          });
        }}
      />
    </div>
  );
};

export default ProcessTable;
