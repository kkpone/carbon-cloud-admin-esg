/**
 * @file 通知公告列表
 */
import { Button, message, Popconfirm, Space, Table } from 'antd';
import { useEffect, useState } from 'react';
import { ColumnType } from 'antd/es/table';
import { Link, useHistory } from 'react-router-dom';
import style from './index.module.less';
import SearchForm from '@/views/components/SearchForm';
import {
  notificatCloumns,
  notificatHearderSerachItem,
  useGetNotification,
} from '../utils/notificationConfig';
import { apiDeleteNotificationList, apiGetNotificationList } from '@/api/saas';
import { IconFont } from '@/components/IconFont';
import { combineClassName } from '@/utils';
import { NotificationRow } from '@/api/saas/type';
import { useIndexColumn } from '@/utils/columns';
import Permission from '@/utils/permission';

const NotificationAnnouncementPage = () => {
  const [notificatdata, setNotificatData] = useState<NotificationRow[]>();
  const { noticeTypeData } = useGetNotification();
  const history = useHistory();
  const [pageInfo, setPageInfo] = useState({
    pageNum: 1,
    pageSize: 10,
    total: 10,
  });
  /**
   * 自定义序号递增
   */
  const indexColumn = useIndexColumn<NotificationRow>(
    (pageInfo.pageNum - 1) * pageInfo.pageSize,
  );
  /**
   * 获取通知公告list
   */
  const getNotificationList = async (type: string) => {
    const res = await apiGetNotificationList({
      ...pageInfo,
      type,
    });
    setNotificatData(res?.data?.data?.rows);
    setPageInfo({ ...pageInfo, total: res?.data?.data?.total });
  };
  /**
   * 通告删除
   */
  const handleDeleteNotificationItem = async (id: number) => {
    await apiDeleteNotificationList({ id });
    getNotificationList('');
    message.info('删除成功！');
  };
  /**
   * 操作
   */
  const notificationActions: ColumnType<NotificationRow>[] = [
    {
      title: '操作',
      width: 230,
      render: (_, record: NotificationRow) => {
        return (
          <Space>
            <Permission flag='system:notice:query_boss'>
              <Button
                type='link'
                onClick={() => {
                  history.push(
                    `/basic-admin/notification/detail?id=${record.id}`,
                  );
                }}
              >
                详情
              </Button>
            </Permission>
            <Permission flag='system:notice:edit'>
              <Button
                type='link'
                onClick={() => {
                  history.push(
                    `/basic-admin/notification/edit?id=${record.id}`,
                  );
                }}
              >
                编辑
              </Button>
            </Permission>
            <Permission flag='system:notice:remove'>
              <Popconfirm
                title={
                  <span className={style.deleteword}>
                    确认删除该通知公告：{record.title}
                  </span>
                }
                onConfirm={() => {
                  handleDeleteNotificationItem(record?.id);
                }}
              >
                <Button type='link'>删除</Button>
              </Popconfirm>
            </Permission>
          </Space>
        );
      },
    },
  ];
  /**
   * 搜索
   */
  const onSearch = (e: { type: string }) => {
    getNotificationList(e.type);
  };

  useEffect(() => {
    getNotificationList('');
  }, [pageInfo.pageNum, pageInfo.pageSize]);

  return (
    <div className={style.NotificationContent}>
      <SearchForm
        formList={notificatHearderSerachItem(noticeTypeData || [])}
        onSearch={onSearch}
        onClick={() => {}}
      />
      <Permission flag='system:notice:add'>
        <div className={style.textRight}>
          <Button
            className={combineClassName(style.marginBottom)}
            type='link'
            icon={
              <IconFont type='icon-icon-tianjia' style={{ marginRight: 10 }} />
            }
          >
            <Link to='/basic-admin/notification/add'>新增</Link>
          </Button>
        </div>
      </Permission>

      <Table
        columns={[
          ...indexColumn,
          ...notificatCloumns(),
          ...notificationActions,
        ]}
        bordered
        dataSource={notificatdata}
        pagination={{
          total: pageInfo.total,
          current: pageInfo.pageNum,
          pageSize: pageInfo.pageSize,
          onChange: (pageNum, pageSize) => {
            setPageInfo({ ...pageInfo, pageNum, pageSize });
          },
        }}
      />
    </div>
  );
};
export default NotificationAnnouncementPage;
