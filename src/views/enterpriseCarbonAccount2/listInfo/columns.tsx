/**
 * @file 列表table表头
 * @author lxc
 * */
import { Button, Dropdown, Menu } from 'antd';
import { ColumnsType } from 'antd/lib/table';
import '../style.less';
import { CaretDownOutlined } from '@ant-design/icons';
// @ts-ignore
import { History } from 'history';
import { RouteMaps } from '@/router';
import { GHGFirstSelect, ISOFirstSelect } from './util';
import Permission from '@/utils/permission';

export const getTableColumns = (
  history: History<unknown>,
  accountModeOpr: (type: string, record: any) => void,
  emiisionDicOpr: (type: string, record: any) => void,
): ColumnsType => {
  const path = history.location.pathname;

  switch (path) {
    case RouteMaps.accountModelist:
      // 控制计划列表
      return [
        {
          title: '模型名称',
          dataIndex: 'name',
          ellipsis: true,
          width: 90,
          render: (text: number) => {
            return <div>{text || '--'}</div>;
          },
        },
        {
          title: '模型类别',
          dataIndex: 'customization',
          ellipsis: true,
          width: 160,
          render: (text: number) => {
            return <div>{text === 1 ? '通用' : '定制'}模型</div>;
          },
        },
        {
          title: '组织名称',
          dataIndex: 'companyName',
          ellipsis: true,
          width: 160,
          render: (text: number) => {
            return <div>{text || '--'}</div>;
          },
        },
        {
          title: '组织编号',
          dataIndex: 'companyNumber',
          ellipsis: true,
          width: 160,
          render: (text: number) => {
            return <div>{text || '--'}</div>;
          },
        },
        {
          title: '适用行业',
          dataIndex: 'business',
          ellipsis: true,
          width: 250,
          render: (text: number) => {
            return <div>{text || '--'}</div>;
          },
        },
        {
          title: '更新人',
          dataIndex: 'updateBy',
          ellipsis: true,
          width: 120,
          render: (text: number) => {
            return <div>{text || '--'}</div>;
          },
        },
        {
          title: '更新时间',
          dataIndex: 'updateTime',
          ellipsis: true,
          width: 190,
          render: (text: number) => {
            return <div>{text || '--'}</div>;
          },
        },
        {
          title: '操作',
          dataIndex: 'supplyQuantity',
          fixed: 'right',
          width: 200,
          render: (text, record: any) => {
            const menu = (
              <Menu className='drop-box'>
                <Menu.Item key='1'>
                  <Permission flag='custom:model:edit'>
                    {/*  eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */}
                    <p
                      onClick={() => {
                        history.push(
                          `${RouteMaps.enterpriseCarbonAccountEditAccountMode}?customModelId=${record.customModelId}`,
                        );
                      }}
                    >
                      编辑
                    </p>
                  </Permission>
                </Menu.Item>
                <Menu.Item key='2'>
                  <Permission flag='custom:model:copy'>
                    {/*  eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */}
                    <p
                      onClick={() => {
                        history.push(
                          `${RouteMaps.enterpriseCarbonAccountCopyAccountMode}?customModelId=${record.customModelId}`,
                        );
                      }}
                    >
                      复制
                    </p>
                  </Permission>
                </Menu.Item>
                <Menu.Item key='3'>
                  <Permission flag='custom:model:deleted'>
                    {/*  eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */}
                    <p
                      onClick={() => {
                        accountModeOpr?.('delete', record);
                      }}
                    >
                      删除
                    </p>
                  </Permission>
                </Menu.Item>
                <Menu.Item key='4'>
                  <Permission flag='custom:model:info'>
                    {/*  eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */}
                    <p
                      onClick={() => {
                        history.push(
                          `${RouteMaps.enterpriseCarbonAccountAccountModeDetail}?customModelId=${record.customModelId}`,
                        );
                      }}
                    >
                      查看
                    </p>
                  </Permission>
                </Menu.Item>
              </Menu>
            );
            return (
              <>
                <Permission flag='custom:category:list'>
                  <Button
                    type='link'
                    onClick={() => {
                      history.push(
                        `${RouteMaps.enterpriseCarbonAccountAccountEmissionManage}?customModelId=${record.customModelId}&classifyType=${record.categoryType}&name=${record.name}`,
                      );
                    }}
                  >
                    排放源管理
                  </Button>
                </Permission>
                <Permission
                  flag={
                    'custom:model:edit' ||
                    'custom:model:copy' ||
                    'custom:model:deleted' ||
                    'custom:model:info'
                  }
                >
                  <Dropdown overlay={menu}>
                    {/*  eslint-disable-next-line jsx-a11y/anchor-is-valid */}
                    <a
                      className='ant-dropdown-link'
                      onClick={e => e.preventDefault()}
                    >
                      更多 <CaretDownOutlined />
                    </a>
                  </Dropdown>
                </Permission>
              </>
            );
          },
        },
      ];
    case RouteMaps.emiisionDicList:
      // 碳排放核算列表
      return [
        {
          title: '排放源名称',
          dataIndex: 'name',
          ellipsis: true,
          width: 200,
          render: (text: number) => {
            return <div>{text || '--'}</div>;
          },
        },
        {
          title: '排放源ID',
          dataIndex: 'sourceId',
          ellipsis: true,
          width: 230,
          render: (text: number) => {
            return <div>{text || '--'}</div>;
          },
        },
        {
          title: '排放设施/活动',
          dataIndex: 'facility',
          ellipsis: true,
          width: 170,
          render: (text: number) => {
            return <div>{text || '--'}</div>;
          },
        },
        {
          title: 'GHG分类',
          dataIndex: 'ghgCategory',
          ellipsis: true,
          width: 170,
          render: (text: number) => {
            return <div>{GHGFirstSelect[text]?.category || '--'}</div>;
          },
        },
        {
          title: 'ISO分类',
          dataIndex: 'isoCategory',
          ellipsis: true,
          width: 170,
          render: (text: number) => {
            return <div>{ISOFirstSelect[text]?.category || '--'}</div>;
          },
        },
        {
          title: '更新人',
          dataIndex: 'updateBy',
          ellipsis: true,
          width: 90,
          render: (text: number) => {
            return <div>{text || '--'}</div>;
          },
        },
        {
          title: '更新时间',
          dataIndex: 'updateTime',
          ellipsis: true,
          width: 190,
          render: (text: number) => {
            return <div>{text || '--'}</div>;
          },
        },
        {
          title: '操作',
          width: 180,
          fixed: 'right',
          dataIndex: 'supplyQuantity',
          render: (text, record: any) => {
            const menu = (
              <Menu className='drop-box'>
                <Menu.Item key='1'>
                  <Permission flag='custom:source:copy'>
                    {/*  eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */}
                    <p
                      onClick={() => {
                        history.push(
                          `${RouteMaps.enterpriseCarbonDicCopyEmiision}?customSourceId=${record.customSourceId}`,
                        );
                      }}
                    >
                      复制
                    </p>
                  </Permission>
                </Menu.Item>
                <Menu.Item key='2'>
                  <Permission flag='custom:source:deleted'>
                    {/*  eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */}
                    <p
                      onClick={() => {
                        emiisionDicOpr?.('delete', record);
                      }}
                    >
                      删除
                    </p>
                  </Permission>
                </Menu.Item>
                <Menu.Item key='3'>
                  <Permission flag='custom:source:info'>
                    {/*  eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */}
                    <p
                      onClick={() => {
                        history.push(
                          `${RouteMaps.enterpriseCarbonDicEmiisionDetail}?customSourceId=${record.customSourceId}`,
                        );
                      }}
                    >
                      查看
                    </p>
                  </Permission>
                </Menu.Item>
              </Menu>
            );
            return (
              <>
                <Permission flag='custom:source:edit'>
                  <Button
                    type='link'
                    onClick={() => {
                      history.push(
                        `${RouteMaps.enterpriseCarbonDicEditEmiision}?customSourceId=${record.customSourceId}`,
                      );
                    }}
                  >
                    编辑
                  </Button>
                </Permission>
                <Permission
                  flag={
                    'custom:source:info' ||
                    'custom:source:deleted' ||
                    'custom:source:copy'
                  }
                >
                  <Dropdown overlay={menu}>
                    {/*  eslint-disable-next-line jsx-a11y/anchor-is-valid */}
                    <a
                      className='ant-dropdown-link'
                      onClick={e => e.preventDefault()}
                    >
                      更多 <CaretDownOutlined />
                    </a>
                  </Dropdown>
                </Permission>
              </>
            );
          },
        },
      ];

    default:
      return [];
  }
};
