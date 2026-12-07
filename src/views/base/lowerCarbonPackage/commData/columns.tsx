/*
 * @@description:
 * @Author: 李星辰 xingchen@carbonstop.net
 * @Date: 2022-10-21 16:39:28
 * @LastEditors: 李星辰 xingchen@carbonstop.net
 * @LastEditTime: 2023-02-06 18:23:42
 */
import { Button, Popconfirm } from 'antd';
import { RouteMaps } from '@/router';
import Permission from '@/utils/permission';
import { apiInformationDelete } from '../service';
import { Toast } from '@/utils/verifty';

export const Columns = ({
  history,
  refresh,
}: {
  history: any;
  refresh?: () => void;
}) => {
  const path = history.location.pathname;

  const comm = [
    {
      title: '资讯标题',
      dataIndex: 'title',
      ellipsis: true,
      width: 90,
      render: (text: number) => {
        return <div>{text || '--'}</div>;
      },
    },
    {
      title: '来源',
      dataIndex: 'source',
      ellipsis: true,
      width: 90,
      render: (text: number) => {
        return <div>{text || '--'}</div>;
      },
    },
    {
      title: '分类',
      dataIndex: 'categorys',
      ellipsis: true,
      width: 90,
      render: (text: string) => {
        return text?.split(',')?.map(item => <div>{item || '--'}</div>);
      },
    },
  ];
  const creatTime = {
    title: '创建时间',
    dataIndex: 'createTime',
    ellipsis: true,
    width: 200,
    render: (text: number) => {
      return <div>{text || '--'}</div>;
    },
  };
  switch (path) {
    case RouteMaps.lowerCarbonPackageList:
      return [
        ...comm,
        {
          title: '浏览量',
          dataIndex: 'click',
          ellipsis: true,
          width: 90,
          render: (text: number) => {
            return <div>{text ?? '--'}</div>;
          },
        },
        {
          title: '阅读量',
          dataIndex: 'browse',
          ellipsis: true,
          width: 90,
          render: (text: number) => {
            return <div>{text ?? '--'}</div>;
          },
        },
        {
          title: '下载量',
          dataIndex: 'downloadNum',
          ellipsis: true,
          width: 90,
          render: (text: number) => {
            return <div>{text ?? '--'}</div>;
          },
        },
        {
          title: '创建者',
          dataIndex: 'createBy',
          ellipsis: true,
          width: 90,
          render: (text: number) => {
            return <div>{text || '--'}</div>;
          },
        },
        creatTime,
        {
          title: '操作栏',
          dataIndex: 'name',
          ellipsis: true,
          fixed: 'right',
          width: 200,
          render: (text: number, record: any) => {
            return (
              <>
                <Permission flag='informationInfo'>
                  <Button
                    type='link'
                    style={{ paddingLeft: 0 }}
                    onClick={() => {
                      history.push(
                        `${RouteMaps.lowerCarbonPackageDetail}?informationMessageId=${record.informationMessageId}`,
                      );
                    }}
                  >
                    详情
                  </Button>
                </Permission>
                <Permission flag='informationEdit'>
                  <Button
                    type='link'
                    onClick={() => {
                      history.push(
                        `${RouteMaps.lowerCarbonPackageEdit}?informationMessageId=${record.informationMessageId}`,
                      );
                    }}
                  >
                    编辑
                  </Button>
                </Permission>
                <Permission flag='informationDel'>
                  <Popconfirm
                    title='确认删除该条数据吗?'
                    onConfirm={() => {
                      apiInformationDelete(record.informationMessageId).then(
                        (res: any) => {
                          if (res.data.code === 200) {
                            Toast('success', '删除成功');
                            refresh?.();
                          }
                        },
                      );
                    }}
                    okText='确认'
                    cancelText='取消'
                  >
                    <Button type='link' danger>
                      删除
                    </Button>
                  </Popconfirm>
                </Permission>
              </>
            );
          },
        },
      ];
      break;
    case RouteMaps.consultSourceList:
      // 咨询来源
      return [
        ...comm,
        {
          title: '发布时间',
          dataIndex: 'publicTime',
          ellipsis: true,
          width: 200,
          render: (text: number) => {
            return <div>{text || '--'}</div>;
          },
        },
        creatTime,
        {
          title: '操作栏',
          dataIndex: 'name',
          ellipsis: true,
          width: 160,
          fixed: 'right',
          render: (text: number, record: any) => {
            return (
              <>
                <Permission flag='outInformationInfo'>
                  <Button
                    type='link'
                    onClick={() => {
                      history.push(
                        `${RouteMaps.consultSourceDetail}?informationMessageCrawlingId=${record.informationMessageCrawlingId}`,
                      );
                    }}
                  >
                    详情
                  </Button>
                </Permission>
                {/* <Permission flag='custom:category:list'> */}
                <Button
                  type='link'
                  onClick={() => {
                    history.push(
                      `${RouteMaps.consultSourceReprint}?informationMessageCrawlingId=${record.informationMessageCrawlingId}`,
                    );
                  }}
                >
                  转载
                </Button>
                {/* </Permission> */}
              </>
            );
          },
        },
      ];
      break;

    default:
      break;
  }
  return [];
};
