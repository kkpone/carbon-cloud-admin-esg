import { FC, useEffect, useRef, useState } from 'react';
import { ActionType, ProTable } from '@ant-design/pro-components';
import { Button, FormInstance, Modal } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { useHistory } from 'react-router-dom';
import useUrlState from '@ahooksjs/use-url-state';
import { deleteWebsiteArticleApi, getPageWebsiteArticleApi } from '../service';
import { WebsiteArticleRequest } from '../type';
import { websiteNewsColumns } from './columns';
import { WebsiteRouteRouteMaps } from '@/router/routes/website/websiteEnum';
import { Toast } from '@/utils/verifty';

const NewsIndex: FC = () => {
  const actionRef = useRef<ActionType>();
  const history = useHistory();
  const formRef = useRef<FormInstance>();
  const [urlState, setUrlState] = useUrlState<{
    searchKey: string;
    current: number;
    pageSize: number;
  }>();
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
  });

  const [searchKey, setSearchKey] = useState(urlState.searchKey);

  const fetchApi = async (params: WebsiteArticleRequest) => {
    const { current, pageSize } = params;
    const { data } = await getPageWebsiteArticleApi({
      ...params,
      pageNo: current,
      pageSize,
      current: undefined,
      searchKey: params.searchKey || searchKey,
    });
    setSearchKey(params.searchKey);
    setUrlState({
      ...urlState,
      searchKey: params.searchKey || searchKey,
    });
    return {
      data: (data?.data as unknown as { list: [] })?.list || [],
      success: true,
      total: (data?.data as unknown as { total: number })?.total || 0,
    };
  };

  /**
   * 操作类型
   * @param id
   * @param type
   */
  const onActionType = (id: number, type: string, title?: string) => {
    switch (type) {
      case 'show':
        history.push({
          pathname: WebsiteRouteRouteMaps.newsInfo.replace(':pageType', 'show'),
          search: `?id=${id}&current=${pagination.current}&pageSize=${
            pagination.pageSize
          }${urlState.searchKey ? `&searchKey=${urlState.searchKey}` : ''}`,
        });
        break;
      case 'edit':
        history.push({
          pathname: WebsiteRouteRouteMaps.newsInfo.replace(':pageType', 'edit'),
          search: `?id=${id}&current=${pagination.current}&pageSize=${
            pagination.pageSize
          }${urlState.searchKey ? `&searchKey=${urlState.searchKey}` : ''}`,
        });
        break;
      case 'delete':
        Modal.confirm({
          title: '提示',
          content: (
            <div>
              您是否确认删除该文章：
              <span>{title}</span>？
            </div>
          ),
          okButtonProps: {
            style: { background: '#fba93e', color: '#fff', border: 'none' },
          },
          onOk: async () => {
            await deleteWebsiteArticleApi({
              id,
            });
            actionRef.current?.reload();
            Toast('success', '成功');
          },
        });
        break;
      default:
        break;
    }
  };

  useEffect(() => {
    if (urlState.current && urlState.pageSize) {
      setPagination({
        current: urlState.current,
        pageSize: urlState.pageSize,
      });
    }
    if (urlState.searchKey) {
      formRef.current?.setFieldsValue({
        title: urlState.searchKey,
      });
    }
  }, [urlState]);

  return (
    <div className=''>
      <ProTable
        onReset={() => {
          setSearchKey(undefined);
          setUrlState({
            pageSize: 10,
            current: 1,
            searchKey: undefined,
          });
          formRef.current?.resetFields();
          actionRef.current?.reload();
        }}
        actionRef={actionRef}
        formRef={formRef}
        search={{
          labelWidth: 'auto',
        }}
        rowKey='id'
        toolBarRender={() => [
          <Button
            key='button'
            icon={<PlusOutlined />}
            onClick={() => {
              history.push({
                pathname: WebsiteRouteRouteMaps.newsInfo.replace(
                  ':pageType',
                  'add',
                ),
              });
            }}
            type='primary'
          >
            新建
          </Button>,
        ]}
        columns={[
          {
            title: '序号',
            width: 90,
            dataIndex: '__No__',
            fixed: 'left',
            hideInSearch: true,
            render: (text, record, index) =>
              (pagination.current - 1) * pagination.pageSize + index + 1,
          },
          ...websiteNewsColumns(onActionType),
        ]}
        pagination={{
          showTotal: undefined,
          showSizeChanger: true,
          current: Number(pagination.current),
          pageSize: Number(pagination.pageSize),
          onChange: (page, pageSize) => {
            setPagination({ current: page, pageSize });
            setUrlState({
              ...urlState,
              current: page,
              pageSize,
            });
            setSearchKey(urlState.searchKey);
          },
        }}
        columnEmptyText='-'
        // @ts-ignore
        request={fetchApi}
      />
    </div>
  );
};

export default NewsIndex;
