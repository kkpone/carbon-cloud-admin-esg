/**
 * @file 意见反馈
 */
import { Button } from 'antd';
import { useMemo } from 'react';
import { useHistory } from 'react-router-dom';

import { getSuggests } from '@/api/saas';
import { SearchTable } from '@/components/SearchTable';
import { RouteMaps } from '@/router';
import { addEllipsisToColumn } from '@/utils/columns';
import { Toast } from '@/utils/verifty';

import style from './index.module.less';
import { useCarbonFootprintProductType } from './utils';

const FeedBack = () => {
  const history = useHistory();
  const [productType] = useCarbonFootprintProductType();
  const columns = useMemo(() => {
    return addEllipsisToColumn([
      {
        dataIndex: 'productType',
        title: '反馈产品',
      },
      {
        dataIndex: 'content',
        title: '反馈内容',
      },
      {
        dataIndex: 'createBy',
        title: '提报人',
      },
      {
        dataIndex: 'companyName',
        title: '组织名称',
      },
      {
        dataIndex: 'orgName',
        title: '公司/机构',
      },
      {
        dataIndex: 'clientName',
        title: '联系人',
      },
      {
        dataIndex: 'mobile',
        title: '联系电话',
      },
      {
        dataIndex: 'email',
        title: '邮箱',
      },
      {
        dataIndex: 'createTime',
        title: '提报时间',
      },
      {
        dataIndex: 'actions',
        title: '操作',
        render(t: string, record: any) {
          return (
            <Button
              type='link'
              onClick={() => {
                if (record.id) {
                  history.push(`${RouteMaps.feedBackDetail}?id=${record.id}`);
                } else {
                  console.log('id 不存在', record);
                  Toast('info', '数据异常');
                }
              }}
            >
              详情
            </Button>
          );
        },
      },
    ]);
  }, [productType]);
  return (
    <div className={style.wrapper}>
      <SearchTable
        tableProps={{
          pagination: {},
          getDateSource: async ({ page, setDataSource, setTotal }) => {
            return getSuggests({
              pageNum: page.current,
              pageSize: page.pageSize,
            }).then(({ data }) => {
              if (data?.code === 200) {
                setDataSource(data?.data?.rows);
                setTotal(data?.data?.total || 0);
              }
            });
          },
          isUseIndex: true,
          columns,
        }}
      />
    </div>
  );
};

export default FeedBack;
