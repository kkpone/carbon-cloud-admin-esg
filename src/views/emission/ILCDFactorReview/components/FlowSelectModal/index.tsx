/**
 * @description 选择参考流弹窗
 */
import { SearchOutlined } from '@ant-design/icons';
import { useRequest } from 'ahooks';
import { Button, Input, Modal, Select, Table } from 'antd';
import { useState } from 'react';

import { getILCDFlowSelectList } from './service';
import { columns } from './columns';
import style from './index.module.less';
import { FlowSelectResp } from './type';
import { useILCDFlowTypeEnums } from '../../hooks';

interface FlowSelectModalProps {
  /** 弹窗显隐 */
  open: boolean;
  /** 因子id */
  factorId?: number;
  /** 点击取消按钮的方法 */
  handleCancel: () => void;
  /** 点击确定按钮的方法 */
  handleOk: (data?: {
    selectRows?: FlowSelectResp[];
    selectedRowKeys?: React.Key[];
  }) => void;
}

const FlowSelectModal = ({
  open,
  factorId,
  handleCancel,
  handleOk,
}: FlowSelectModalProps) => {
  /** 流类型枚举 */
  const flowTypeOptions = useILCDFlowTypeEnums();

  /** 搜索表单实时值 */
  const [searchForm, setSearchForm] = useState({
    likeFlowName: '',
    typeOfFlow: '',
    classification: '',
  });

  /** 已提交的搜索条件 */
  const [submittedSearch, setSubmittedSearch] = useState<
    typeof searchForm | null
  >(null);

  /** 分页参数 */
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10 });

  /** 表格选中项 */
  const [selectRows, setSelectRows] = useState<FlowSelectResp[]>();

  /** 选中的数据Key */
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);

  /** 是否禁用确定按钮 */
  const disabled = selectedRowKeys.length === 0;

  const { data, loading } = useRequest(
    () =>
      getILCDFlowSelectList({
        ...submittedSearch,
        factorId: factorId!,
        pageNum: pagination.current,
        pageSize: pagination.pageSize,
      }).then(({ data: res }) => res?.data),
    {
      refreshDeps: [submittedSearch, pagination.current, pagination.pageSize],
      ready: open && factorId !== undefined,
    },
  );

  /** 选中表格行 */
  const onSelectChange = (
    newSelectedRowKeys: React.Key[],
    selectedRows: FlowSelectResp[],
  ) => {
    setSelectedRowKeys(newSelectedRowKeys);
    setSelectRows(selectedRows);
  };

  /** 点击查询 */
  const handleSearch = () => {
    setPagination(prev => ({ ...prev, current: 1 }));
    setSubmittedSearch({ ...searchForm });
  };

  /** 点击重置 */
  const handleReset = () => {
    const empty = { likeFlowName: '', typeOfFlow: '', classification: '' };
    setSearchForm(empty);
    setPagination({ current: 1, pageSize: 10 });
    setSubmittedSearch(null);
  };

  /** 关闭弹窗时清空状态 */
  const onClose = () => {
    setSelectedRowKeys([]);
    setSelectRows(undefined);
    handleReset();
    handleCancel();
  };

  return (
    <Modal
      centered
      title='选择流'
      open={open}
      width='70%'
      maskClosable={false}
      destroyOnClose
      onCancel={onClose}
      footer={[
        <Button key='cancel' onClick={onClose}>
          取消
        </Button>,
        <Button
          key='ok'
          disabled={disabled}
          type='primary'
          onClick={() => {
            handleOk({ selectRows, selectedRowKeys });
            setSelectedRowKeys([]);
          }}
        >
          确定
        </Button>,
      ]}
    >
      <div className={style.searchBar}>
        <div className={style.searchItem}>
          <label>流名称</label>
          <Input
            placeholder='请输入'
            className={style.searchInput}
            value={searchForm.likeFlowName}
            onChange={e =>
              setSearchForm(prev => ({ ...prev, likeFlowName: e.target.value }))
            }
            allowClear
          />
        </div>
        <div className={style.searchItem}>
          <label>流类型</label>
          <Select
            placeholder='请选择'
            className={style.searchInput}
            value={searchForm.typeOfFlow || undefined}
            options={flowTypeOptions.map(item => ({
              label: item.name,
              value: item.value,
            }))}
            onChange={value =>
              setSearchForm(prev => ({ ...prev, typeOfFlow: value ?? '' }))
            }
            allowClear
          />
        </div>
        <div className={style.searchItem}>
          <label>分类</label>
          <Input
            placeholder='请输入'
            className={style.searchInput}
            value={searchForm.classification}
            onChange={e =>
              setSearchForm(prev => ({
                ...prev,
                classification: e.target.value,
              }))
            }
            allowClear
          />
        </div>
        <div className={style.searchBtns}>
          <Button icon={<SearchOutlined />} onClick={handleSearch}>
            查询
          </Button>
          <Button onClick={handleReset}>重置</Button>
        </div>
      </div>
      <div className={style.tableWrapper}>
        <Table
          rowKey='id'
          loading={loading}
          columns={columns()}
          dataSource={data?.list ?? []}
          rowSelection={{
            type: 'radio',
            columnWidth: 48,
            selectedRowKeys,
            onChange: onSelectChange,
          }}
          pagination={{
            ...pagination,
            total: data?.total ?? 0,
            showSizeChanger: true,
            showQuickJumper: true,
            onChange: (page, pageSize) =>
              setPagination({ current: page, pageSize }),
          }}
          scroll={{ y: 360 }}
        />
      </div>
    </Modal>
  );
};

export default FlowSelectModal;
