import { PlusOutlined } from '@ant-design/icons';
import { ActionType, ProTable } from '@ant-design/pro-components';
import { Button, Image, Modal, Tag, Tooltip } from 'antd';
import { isNil } from 'lodash-es';
import { FC, useEffect, useRef, useState } from 'react';
import { useHistory } from 'react-router-dom';

import { RouteMaps } from '@/router';
import { Toast } from '@/utils/verifty';

import styles from './index.module.less';
import {
  buildDefaultLogoDataUrl,
  resolveFrameworkLogoUrl,
} from './logoHelper';
import {
  addFramework,
  deleteFramework,
  editFramework,
  getFrameworkIndustryOptions,
  getFrameworkList,
  toggleFrameworkStatus,
} from './service';
import { Framework } from './type';
import FrameworkModal from '../components/FrameworkModal';
import {
  FRAMEWORK_CATEGORY_LABEL,
  FRAMEWORK_CATEGORY_OPTIONS,
  FRAMEWORK_INDUSTRY_FALLBACK_OPTIONS,
  FrameworkIndustryOption,
  FRAMEWORK_STATUS,
  FRAMEWORK_STATUS_LABEL,
  resolveFrameworkIndustryLabel,
} from '../constant';

const ESGFrameworkLib: FC = () => {
  const tableRef = useRef<ActionType>();
  const pageRef = useRef<HTMLDivElement>(null);
  const [editId, setEditId] = useState<number>();
  const [frameModalOpen, setFrameModalOpen] = useState(false);
  const [tableScrollY, setTableScrollY] = useState<number>(420);
  const [industryOptions, setIndustryOptions] = useState<
    FrameworkIndustryOption[]
  >(FRAMEWORK_INDUSTRY_FALLBACK_OPTIONS);

  const history = useHistory();

  useEffect(() => {
    getFrameworkIndustryOptions().then(setIndustryOptions);
  }, []);

  useEffect(() => {
    const calcTableHeight = () => {
      const wrapper = pageRef.current;
      if (!wrapper) {
        return;
      }
      const thead = wrapper.querySelector('.ant-table-thead') as HTMLElement | null;
      if (!thead) {
        return;
      }
      const wrapperBottom = wrapper.getBoundingClientRect().bottom;
      const theadBottom = thead.getBoundingClientRect().bottom;
      const pagination = wrapper.querySelector(
        '.ant-table-pagination',
      ) as HTMLElement | null;
      const paginationHeight = pagination
        ? pagination.getBoundingClientRect().height + 16
        : 40;
      const bottomGap = 24;
      const nextHeight = Math.max(
        180,
        Math.floor(wrapperBottom - theadBottom - paginationHeight - bottomGap),
      );
      setTableScrollY(nextHeight);
    };

    const timer = window.setTimeout(calcTableHeight, 50);
    window.addEventListener('resize', calcTableHeight);
    const observer =
      typeof ResizeObserver !== 'undefined' && pageRef.current
        ? new ResizeObserver(() => calcTableHeight())
        : null;
    if (observer && pageRef.current) {
      observer.observe(pageRef.current);
    }
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('resize', calcTableHeight);
      observer?.disconnect();
    };
  }, []);

  const onFrameworkModalClose = () => {
    setFrameModalOpen(false);
    setEditId(undefined);
  };

  const onFrameworkAddEdit = async (data: Partial<Framework>) => {
    try {
      if (isNil(data.id)) {
        await addFramework(data);
      } else {
        await editFramework(data as Partial<Framework> & { id: number });
      }
      Toast('success', '操作成功');
      onFrameworkModalClose();
      tableRef.current?.reload();
    } catch (err) {
      Toast('error', (err as Error)?.message || '保存失败');
    }
  };

  const goToVersions = (record: Framework) => {
    history.push(RouteMaps.ESGFrameworkVersion.replace(':id', String(record.id)));
  };

  const goToDefaultIndicators = (record: Framework) => {
    if (record.defaultVersionId) {
      history.push(
        RouteMaps.ESGFrameworkVersionIndicator.replace(
          ':id',
          String(record.id),
        ).replace(':versionId', String(record.defaultVersionId)),
      );
      return;
    }
    goToVersions(record);
  };

  return (
    <div ref={pageRef} className={styles.pageWrapper}>
      <FrameworkModal
        open={frameModalOpen}
        id={editId}
        onCancel={onFrameworkModalClose}
        onConfirm={onFrameworkAddEdit}
      />
      <ProTable<Framework>
        actionRef={tableRef}
        rowKey='id'
        headerTitle='框架标准库'
        options={false}
        search={{
          labelWidth: 'auto',
          defaultCollapsed: false,
          collapseRender: false,
        }}
        pagination={{
          defaultPageSize: 10,
        }}
        toolBarRender={() => [
          <Button
            key='add'
            type='primary'
            icon={<PlusOutlined />}
            onClick={() => setFrameModalOpen(true)}
          >
            新建框架标准库
          </Button>,
        ]}
        tableLayout='fixed'
        scroll={{ x: 1510, y: tableScrollY }}
        columns={[
          {
            dataIndex: 'keyword',
            title: '关键词',
            hideInTable: true,
            fieldProps: {
              placeholder: '请输入框架名称或编码',
            },
          },
          {
            dataIndex: 'lgList',
            title: 'Logo',
            width: 72,
            fixed: 'left',
            align: 'center',
            hideInSearch: true,
            render: (_, record) => {
              const logoUrl =
                resolveFrameworkLogoUrl(record) ||
                buildDefaultLogoDataUrl(record.code, record.name);
              return (
                <div className={styles.logoCell}>
                  <Image
                    src={logoUrl}
                    alt={record.name}
                    width={32}
                    height={32}
                    className={styles.logoImg}
                    preview={{ mask: false }}
                  />
                </div>
              );
            },
          },
          {
            dataIndex: 'name',
            title: '框架标准名称',
            width: 280,
            fixed: 'left',
            ellipsis: true,
            hideInSearch: true,
            render: (_, record) => (
              <Tooltip title={record.name} placement='topLeft'>
                <span className={styles.frameworkName}>{record.name}</span>
              </Tooltip>
            ),
          },
          {
            dataIndex: 'code',
            title: '框架编码',
            width: 120,
            ellipsis: true,
            hideInSearch: true,
            render: (_, record) => record.code || '-',
          },
          {
            dataIndex: 'category',
            title: '标准类型',
            width: 120,
            valueType: 'select',
            fieldProps: {
              options: FRAMEWORK_CATEGORY_OPTIONS,
              placeholder: '全部',
            },
            render: (_, record) =>
              record.category ? (
                <Tag color='cyan'>
                  {FRAMEWORK_CATEGORY_LABEL[record.category] || record.category}
                </Tag>
              ) : (
                '-'
              ),
          },
          {
            dataIndex: 'industry',
            title: '适用行业',
            width: 160,
            ellipsis: true,
            valueType: 'select',
            fieldProps: {
              options: industryOptions,
              placeholder: '全部',
              showSearch: true,
              optionFilterProp: 'label',
            },
            render: (_, record) => {
              const label = resolveFrameworkIndustryLabel(
                record.industry,
                industryOptions,
              );
              return (
                <Tooltip title={label} placement='topLeft'>
                  <span>{label}</span>
                </Tooltip>
              );
            },
          },
          {
            dataIndex: 'defaultVersionCode',
            title: '默认版本',
            width: 110,
            hideInSearch: true,
            render: (_, record) => (
              <Tag color='green'>
                {record.defaultVersionCode || record.frameVersion || '-'}
              </Tag>
            ),
          },
          {
            dataIndex: 'versionCount',
            title: '版本数',
            width: 76,
            hideInSearch: true,
            render: (_, record) => record.versionCount ?? 1,
          },
          {
            dataIndex: 'totalIndicatorCount',
            title: '指标数',
            width: 76,
            hideInSearch: true,
            render: (_, record) => record.totalIndicatorCount ?? 0,
          },
          {
            dataIndex: 'frameOrder',
            title: '排序',
            width: 68,
            hideInSearch: true,
          },
          {
            dataIndex: 'status',
            title: '状态',
            width: 80,
            valueType: 'select',
            valueEnum: {
              [FRAMEWORK_STATUS.ENABLED]: { text: '启用', status: 'Success' },
              [FRAMEWORK_STATUS.DISABLED]: { text: '停用', status: 'Default' },
            },
            render: (_, record) => (
              <Tag
                color={
                  record.status === FRAMEWORK_STATUS.ENABLED ? 'green' : 'default'
                }
              >
                {FRAMEWORK_STATUS_LABEL[record.status]}
              </Tag>
            ),
          },
          {
            dataIndex: 'updateTime',
            title: '更新时间',
            width: 165,
            hideInSearch: true,
          },
          {
            dataIndex: 'updateBy',
            title: '更新人',
            width: 115,
            ellipsis: true,
            hideInSearch: true,
          },
          {
            dataIndex: 'operate',
            width: 270,
            title: '操作',
            fixed: 'right',
            hideInSearch: true,
            render: (_, record) => (
              <div className={styles.operateColumn}>
                <Button type='link' onClick={() => goToVersions(record)}>
                  版本管理
                </Button>
                <Button type='link' onClick={() => goToDefaultIndicators(record)}>
                  指标维护
                </Button>
                <Button
                  type='link'
                  onClick={() => {
                    setEditId(record.id);
                    setFrameModalOpen(true);
                  }}
                >
                  编辑
                </Button>
                <Button
                  type='link'
                  onClick={() => {
                    const nextStatus = Number(!record.status);
                    Modal.confirm({
                      title: '提示',
                      content: `确认${FRAMEWORK_STATUS_LABEL[nextStatus]}该框架：${record.name}？`,
                      onOk: async () => {
                        await toggleFrameworkStatus({
                          id: record.id,
                          status: nextStatus,
                        });
                        Toast('success', '操作成功');
                        tableRef.current?.reload();
                      },
                    });
                  }}
                >
                  {FRAMEWORK_STATUS_LABEL[Number(!record.status)]}
                </Button>
                <Button
                  type='link'
                  danger
                  onClick={() => {
                    if (record.status === FRAMEWORK_STATUS.ENABLED) {
                      Toast('warning', '请先停用该框架后再删除');
                      return;
                    }
                    Modal.confirm({
                      title: '删除框架标准库',
                      content: `确认删除「${record.name}」及其全部版本和指标数据？删除后不可恢复。`,
                      okButtonProps: { danger: true },
                      onOk: async () => {
                        try {
                          await deleteFramework({ id: record.id });
                          Toast('success', '删除成功');
                          tableRef.current?.reload();
                        } catch (err) {
                          Toast('error', (err as Error)?.message || '删除失败');
                        }
                      },
                    });
                  }}
                >
                  删除
                </Button>
              </div>
            ),
          },
        ]}
        request={async params => {
          const { current, pageSize, keyword, category, industry, status } =
            params;
          const { data } = await getFrameworkList({
            pageSize: pageSize ?? 10,
            pageNum: current ?? 1,
            keyword: keyword as string | undefined,
            category: category as string | undefined,
            industry: industry as string | undefined,
            status:
              status !== undefined && status !== ''
                ? Number(status)
                : undefined,
          });
          return {
            data: data.rows,
            total: data.total,
            success: true,
          };
        }}
      />
    </div>
  );
};

export default ESGFrameworkLib;
