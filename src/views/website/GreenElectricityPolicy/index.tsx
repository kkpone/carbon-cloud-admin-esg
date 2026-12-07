import { ActionType, ProTable } from '@ant-design/pro-components';
import { Button, Modal } from 'antd';
import { FC, useRef } from 'react';
import {
  deleteElectricityPolicy,
  getGreenElectricityPolicyList,
  toggleElectricityPolicy,
} from './service';
import styles from './index.module.less';
import { useHistory } from 'react-router-dom';
import { WebsiteRouteRouteMaps } from '@/router/routes/website/websiteEnum';
import { Toast } from '@/utils/verifty';

const GreenElectricityPolicy: FC = () => {
  const tableRef = useRef<ActionType>();

  const history = useHistory();
  return (
    <ProTable
      actionRef={tableRef}
      search={{
        defaultCollapsed: false,
        optionRender(searchConfig, props, dom) {
          return [
            ...dom,
            <Button
              type='primary'
              onClick={() => {
                history.push({
                  pathname: WebsiteRouteRouteMaps.greenElectricityPolicyAdd,
                });
              }}
            >
              新增
            </Button>,
          ];
        },
      }}
      pagination={{
        defaultPageSize: 10,
      }}
      tableLayout='fixed'
      scroll={{ x: 1200 }}
      columns={[
        {
          dataIndex: 'id',
          title: 'ID',
          hideInSearch: true,
          fixed: 'left',
        },
        {
          dataIndex: 'content',
          title: '政策内容',
          width: 300,
          fixed: 'left',
          ellipsis: true,
        },
        {
          dataIndex: 'areaCode',
          title: '文章标签',
          hideInSearch: true,
          ellipsis: true,
          render: (_, record) =>
            `${record.area1}${record.area2 ? ',' + record.area2 : ''}`,
        },
        {
          dataIndex: 'publishTime',
          title: '发布时间',
          hideInSearch: true,
          ellipsis: true,
        },
        {
          dataIndex: 'publishBy',
          title: '发布者',
          hideInSearch: true,
          ellipsis: true,
        },
        {
          dataIndex: 'htmlContent',
          title: '原文',
          hideInSearch: true,
          ellipsis: true,
          render: (_, record) => {
            return record.htmlContent ? (
              <div className={styles.operateColumn}>
                <Button
                  type='link'
                  onClick={() => {
                    Modal.info({
                      title: '原文',
                      icon: null,
                      okButtonProps: {
                        style: {
                          display: 'none',
                        },
                      },
                      closable: true,
                      maskClosable: true,
                      content: (
                        <div
                          dangerouslySetInnerHTML={{
                            __html: record.htmlContent,
                          }}
                        />
                      ),
                    });
                  }}
                >
                  查看
                </Button>
              </div>
            ) : (
              '-'
            );
          },
        },
        {
          dataIndex: 'operate',
          title: '操作',
          fixed: 'right',
          hideInSearch: true,
          render: (_, record) => {
            return (
              <div className={styles.operateColumn}>
                <Button
                  type='link'
                  onClick={() =>
                    history.push({
                      pathname:
                        WebsiteRouteRouteMaps.greenElectricityPolicyInfo.replace(
                          ':id',
                          record.id,
                        ),
                    })
                  }
                >
                  编辑
                </Button>
                <Button
                  type='link'
                  onClick={() => {
                    Modal.confirm({
                      icon: null,
                      title: '提示',
                      content: '确认删除',
                      onOk: async () => {
                        await deleteElectricityPolicy(record.id);
                        Toast('success', '删除成功');
                        tableRef.current?.reload();
                      },
                    });
                  }}
                >
                  删除
                </Button>
                <Button
                  type='link'
                  onClick={async () => {
                    await toggleElectricityPolicy(record.id);
                    Toast('success', '操作成功');
                    tableRef.current?.reload();
                  }}
                >
                  {record.status === 1 ? '下架' : '上架'}
                </Button>
              </div>
            );
          },
        },
      ]}
      form={{}}
      request={async params => {
        const { data } = await getGreenElectricityPolicyList({
          ...params,
          pageNum: params.current,
          pageSize: params.pageSize,
        });
        return {
          data: data.data.rows,
          total: data.data.total,
        };
      }}
    />
  );
};

export default GreenElectricityPolicy;
