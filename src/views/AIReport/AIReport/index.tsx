/* eslint-disable @typescript-eslint/no-unused-vars */
import { ProTable, ActionType } from '@ant-design/pro-components';

import { Button, Modal } from 'antd';
import { FC, useRef, useState } from 'react';
import { useHistory } from 'react-router-dom';
import {
  addEditReport,
  copyReport,
  getAIReportList,
  toggleReportStatus,
} from './service';
import {
  REPORT_STATUS,
  REPORT_STATUS_LABEL,
  REPORT_TYPE,
  REPORT_TYPE_LABEL,
} from './constant';
import styles from './index.module.less';
import ReportModal from './ReportModal';
import { AIReport as AIReportType } from './type';
import { Toast } from '@/utils/verifty';
import { RouteMaps } from '@/router';

const AIReport: FC = () => {
  const [reportModalOpen, setReportModalOpen] = useState(false);

  const [currReport, setCurrReport] = useState<AIReportType>();

  const [isCopy, setIsCopy] = useState(false);

  const tableRef = useRef<ActionType>();

  const history = useHistory();

  const closeReportModal = () => {
    setReportModalOpen(false);
    setCurrReport(undefined);
    setIsCopy(false);
  };

  const onReportAddEdit = async (
    report: Omit<AIReportType, 'id'> & { id?: number },
  ) => {
    if (isCopy) {
      await copyReport(report as AIReportType);
    } else {
      await addEditReport(report);
    }
    tableRef.current?.reload(!report.id && !isCopy);
    closeReportModal();
    Toast('success', '操作成功');
  };

  const onReportStatusChange = (report: AIReportType) => {
    const { status, id } = report;

    Modal.confirm({
      title: '确认',
      content: `是否${status === REPORT_STATUS.ENABLED ? '停用' : '启用'}`,
      onOk: async () => {
        await toggleReportStatus({
          id,
          status:
            status === REPORT_STATUS.ENABLED
              ? REPORT_STATUS.DISABLED
              : REPORT_STATUS.ENABLED,
        });
        tableRef.current?.reload();
        Toast('success', '操作成功');
      },
    });
  };
  return (
    <div>
      <ReportModal
        open={reportModalOpen}
        isCopy={isCopy}
        report={currReport}
        onCancel={closeReportModal}
        onConfirm={onReportAddEdit}
      />
      <div className={styles.title}>
        <span>报告设置</span>
        <Button type='primary' onClick={() => setReportModalOpen(true)}>
          新增报告
        </Button>
      </div>
      <ProTable<AIReportType>
        actionRef={tableRef}
        rowKey='id'
        columns={[
          {
            dataIndex: 'type',
            title: '报告类型',
            width: 136,
            valueType: 'select',
            fieldProps: {
              options: Object.values(REPORT_TYPE).map(type => ({
                value: type,
                label: REPORT_TYPE_LABEL[type],
              })),
            },
          },
          {
            dataIndex: 'year',
            title: '年份',
            width: 136,
            valueType: 'dateYear',
          },
          {
            dataIndex: 'updateBy',
            title: '更新人',
            width: 136,
            hideInSearch: true,
          },
          {
            dataIndex: 'status',
            title: '状态',
            width: 136,
            hideInSearch: true,
            render: (_, { status }) => {
              return (
                <div>
                  <span>{REPORT_STATUS_LABEL[status]}</span>
                </div>
              );
            },
          },
          {
            dataIndex: 'updateTime',
            title: '更新时间',
            width: 192,
            hideInSearch: true,
          },
          {
            dataIndex: 'remark',
            title: '备注',
            width: 204,
            hideInSearch: true,
          },
          {
            dataIndex: 'operation',
            title: '操作',
            width: 212,
            hideInSearch: true,
            render: (_, record) => {
              const { status } = record;
              return (
                <div className={styles.tableOperation}>
                  <div
                    className={styles.tableBtn}
                    onClick={() => onReportStatusChange(record)}
                  >
                    {status === REPORT_STATUS.ENABLED ? '停用' : '启用'}
                  </div>
                  {status === REPORT_STATUS.DISABLED && (
                    <div
                      className={styles.tableBtn}
                      onClick={() => {
                        setCurrReport(record);
                        setReportModalOpen(true);
                      }}
                    >
                      编辑
                    </div>
                  )}
                  {status === REPORT_STATUS.DISABLED && (
                    <div
                      className={styles.tableBtn}
                      onClick={() => {
                        history.push(
                          RouteMaps.AIReportTemplate.replace(
                            ':id',
                            `${record.id}`,
                          ),
                        );
                      }}
                    >
                      问卷设置
                    </div>
                  )}
                  <div
                    className={styles.tableBtn}
                    onClick={() => {
                      setCurrReport(record);
                      setReportModalOpen(true);
                      setIsCopy(true);
                    }}
                  >
                    复制
                  </div>
                </div>
              );
            },
          },
        ]}
        pagination={{
          defaultPageSize: 10,
        }}
        tableLayout='fixed'
        scroll={{ x: 'max-content' }}
        request={async params => {
          const { current, pageSize, type, year } = params;
          const { data } = await getAIReportList({
            pageNum: current ?? 1,
            pageSize: pageSize ?? 10,
            type,
            year,
          });

          return {
            data: data.rows,
            total: data.total,
          };
        }}
      />
    </div>
  );
};

export default AIReport;
