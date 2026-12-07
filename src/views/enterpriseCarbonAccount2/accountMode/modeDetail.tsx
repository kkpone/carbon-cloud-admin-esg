/**
 * @file 核算详情
 * @author lixingchen
 * */

import CommonTable from '@src/components/TableUtil/page/CommonTable';
import { Button, Tabs, Tree } from 'antd';
import { useEffect, useState } from 'react';
import { useHistory } from 'react-router-dom';
import CustResizable from '@src/components/Resizable';
import { FormActions } from '@src/components/FormActions';
import FormPage from './formPage';
import '../style.less';
import { RouteMaps } from '@/router';
import { useIndexColumn } from '@/utils/columns';
import { apiCategoryList, apiCategorySourceList } from '../service';
import { GHGFirstSelect } from '../listInfo/util';

const SupplierDashboardPage = () => {
  const [tabName, setTabName] = useState('baseInfo');
  const [currentWidth, setCurrentWidth] = useState(220);
  const history = useHistory();
  const [defaultSelectedKeys, setDefaultSelectedKeys] = useState<number[]>();
  const [categoryId, setCategoryId] = useState<number>(0);
  const tabList = [
    { key: 'baseInfo', tab: '基本信息' },
    { key: 'emissionClassify', tab: '分类排放源' },
  ];
  const [categoryTreeList, setCategoryTreeList] = useState<any>([]);
  const onTabChange = (key: string) => {
    setTabName(key);
  };
  const customModelId =
    new URLSearchParams(location.search).get('customModelId') || '';
  const [page, setPage] = useState({
    current: 1,
    pageSize: 10,
  });
  const indexColumn = useIndexColumn<any>((page.current - 1) * page.pageSize);
  // 列表转树添加操作按钮
  const listToTree = (list: string | any[]) => {
    const map: any = {};
    let node;
    const tree: any = [];
    let i;
    // eslint-disable-next-line no-plusplus
    for (i = 0; i < list.length; i++) {
      // eslint-disable-next-line
      list[i].children = [];
      // eslint-disable-next-line
      list[i].key = i;
      map[list[i].customSourceCategoryId] = list[i];
    }
    for (i = 0; i < list.length; i += 1) {
      // eslint-disable-next-line
      list[i].key = 1000 + i;
      node = list[i];
      if (node.parentId !== 0) {
        map[node.parentId].children?.push({
          ...node,
          key: node.customSourceCategoryId,
          title: (
            <div className='classify-info'>
              <span className='tit'>{node.name}</span>
            </div>
          ),
        });
      } else {
        tree?.push({
          ...node,
          key: node.customSourceCategoryId,
          title: (
            <div className='classify-info'>
              <span className='tit'>{node.name}</span>
            </div>
          ),
        });
      }
    }
    return tree;
  };
  const getClassify = () => {
    apiCategoryList(customModelId).then((res: any) => {
      const findChild = (arr: any[]): { customSourceCategoryId: number } => {
        let fontItem;
        for (let i = 0; i < arr.length; i++) {
          const item = arr[i];
          if (item.children.length) {
            return findChild(item.children);
          }
          // eslint-disable-next-line prefer-destructuring
          fontItem = arr[0];
        }
        return fontItem;
      };
      if (res.data.rows.length) {
        setDefaultSelectedKeys([
          findChild(listToTree(res.data.rows))?.customSourceCategoryId,
        ]);
        setCategoryId(
          findChild(listToTree(res.data.rows))?.customSourceCategoryId,
        );
      }
      // setCategoryList(res.data.data);
      setCategoryTreeList(listToTree(res.data.rows));
    });
  };

  const renderEmissionClassify = () => {
    const returnFetchApi = (back: any) => {
      // console.log('back', back);
      return {
        data: back.data.rows,
        count: back.data.total,
      };
    };
    const getTypeColumns = (type: string) => {
      const ISO = {
        title: 'GHG分类',
        dataIndex: 'ghgCategory',
        ellipsis: true,
        width: 120,
        render: (text: string) => {
          return (
            <div>
              {
                GHGFirstSelect?.find(({ id }) => {
                  return id === text;
                })?.category
              }
            </div>
          );
        },
      };
      const GHG = {
        title: 'GHG分类',
        dataIndex: 'ghgCategory',
        ellipsis: true,
        width: 120,
        render: (text: number) => {
          return <div>{text}</div>;
        },
      };
      if (type === 'ISO') {
        return [ISO];
      }
      if (type === 'GHG') {
        return [GHG];
      }
      return [ISO, GHG];
    };
    const tableColumns: any = [
      ...indexColumn,
      {
        title: '排放源名称',
        dataIndex: 'name',
        ellipsis: 'left',
        fixed: true,
        width: 120,
        render: (text: number) => {
          return <div>{text || '--'}</div>;
        },
      },
      // {
      //   title: '活动数据',
      //   dataIndex: 'activityData',
      //   fixed: 'left',
      //   ellipsis: true,
      //   width: 120,
      //   render: (text: number) => {
      //     return <div>{text || '--'}</div>;
      //   },
      // },
      ...getTypeColumns('ISO'),
      // {
      //   title: '排放总量（tCO₂e）',
      //   dataIndex: 'emissionQuantity',
      //   width: 160,
      //   render: (text: number) => {
      //     return <div>{text || '--'}</div>;
      //   },
      // },
      {
        title: '排放源ID',
        dataIndex: 'sourceId',
        width: 130,
        render: (text: number) => {
          return <div>{text || '--'}</div>;
        },
      },
      {
        title: '排放设施/活动',
        dataIndex: 'facility',
        ellipsis: true,
        width: 140,
        render: (text: number) => {
          return <div>{text || '--'}</div>;
        },
      },

      {
        title: '操作',
        dataIndex: 'supplyQuantity',
        fixed: 'right',
        width: 100,
        render: (text: string, record: any) => {
          return (
            <>
              {/* <Permission flag='meeting:activity:edit'> */}
              <Button
                type='link'
                onClick={() => {
                  history.push(
                    `${
                      RouteMaps.enterpriseCarbonAccountAccountEmissionDetial
                    }?customSourceId=${record.customSourceId}&categoryId=${
                      record.categoryId || 0
                    }`,
                  );
                }}
              >
                查看
              </Button>
              {/* </Permission> */}
            </>
          );
        },
      },
    ];
    return (
      <div className='flex-j-b emissionManage'>
        <div className='left'>
          <CustResizable
            // eslint-disable-next-line react/no-unstable-nested-components
            childRender={() => {
              return (
                <div className='classify-box'>
                  <Tree
                    className='draggable-tree'
                    key={categoryTreeList}
                    defaultSelectedKeys={defaultSelectedKeys}
                    showIcon
                    defaultExpandAll
                    blockNode
                    treeData={categoryTreeList}
                    onSelect={e => {
                      if (!e.length) return;
                      setCategoryId(Number(e[0]));
                    }}
                  />
                </div>
              );
            }}
            resizableCurrentSize={({ width }) => {
              setCurrentWidth(width);
            }}
          />
        </div>
        <div
          className='right-box'
          style={{ width: `calc(100% - ${currentWidth}px)` }}
        >
          <CommonTable
            scroll={{ y: '67vh' }}
            fetchApi={async params => {
              setPage({ current: params.page, pageSize: params.size });

              return apiCategorySourceList(categoryId);
            }}
            key={categoryId}
            returnFetchApi={returnFetchApi}
            columns={tableColumns}
            pagination={false}
          />
        </div>
      </div>
    );
  };

  const showComponent = (tabName: string) => {
    switch (tabName) {
      case 'baseInfo':
        return <FormPage />;
      case 'emissionClassify':
        return renderEmissionClassify();
      default:
        return <>&nbsp;</>;
    }
  };
  useEffect(() => {
    getClassify();
    //   apiModelInfo(modelId).then((res: any) => {
    //     form.setFieldsValue({
    //       ...res.data.data,
    //       quantization: res.data.data.quantization?.split(','),
    //     });
    //   });
  }, []);
  return (
    <div className='accountdetail-box'>
      <Tabs defaultActiveKey={tabName} onChange={onTabChange}>
        {tabList.map(item => {
          return (
            <Tabs.TabPane {...item}>{showComponent(tabName)}</Tabs.TabPane>
          );
        })}
      </Tabs>
      <FormActions
        buttons={[
          {
            type: 'default',
            title: '返回',
            onClick: async () => {
              history.go(-1);
            },
          },
        ]}
      />
    </div>
  );
};
export default SupplierDashboardPage;
