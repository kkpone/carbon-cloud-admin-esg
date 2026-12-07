/**
 * @file 核算模型
 */
import { ReactElement, useCallback, useEffect, useMemo, useState } from 'react';
import { Button } from 'antd';
import { PaginationProps } from 'antd/lib/pagination';
import { useHistory } from 'react-router-dom';
import { IconFont } from '@/components/IconFont/index';
import BaseTable from '../../components/BaseTable';
import useSyncCallback from '@/utils/useSyncCallback';
import Permission from '@/utils/permission';
import { apiTplModelList, ListType } from '../service';
import { useIndexColumn } from '@/views/emission/utils/columns';
import SearchForm, { SearchFormItem } from '../../components/SearchForm';

interface Column {
  modelId?: number;
  modelName?: string;
  companyName?: string;
  orderNum?: string;
  modelType?: string;
  updateBy?: string;
  updateTime?: string;
}
function MenuManage(): ReactElement {
  const [searchParams, setSearchParams] = useState<ListType>({
    page: 1,
    size: 10,
  });
  const [tableList, setTableList] = useState<Column[]>([{ modelId: 1 }]);
  const [pageTotal, setpageTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const getList = async () => {
    setLoading(true);
    try {
      const res = await apiTplModelList(searchParams);
      console.log(res.data.data.rows);
      // setTableList([{ modelName: 'kk' }]);
      setTableList(res.data.data.rows);
      setpageTotal(res.data.data.total);
      setLoading(false);
    } catch (error) {
      console.log(error);
    }
  };
  const history = useHistory();
  useEffect(() => {
    getList();
  }, []);
  const syncCallbackFn = useSyncCallback(getList);
  const formList = useMemo<SearchFormItem[]>(
    () => [
      {
        name: 'modelName',
        placeholder: '请输入模型名称',
        label: '模型名称',
        type: 'input',
      },
      {
        name: 'modelType',
        placeholder: '请选择模型类别',
        label: '模型类别',
        searchOptionData: [
          { label: '全部', value: 4 },
          { label: '通用', value: 2 },
          { label: '定制', value: 1 },
        ],
        type: 'Select',
      },
      {
        name: 'companyNum',
        placeholder: '请输入组织编号',
        label: '组织编号',
        type: 'input',
      },
    ],
    [],
  );
  const onSearch = (parmas: any) => {
    if (parmas.modelType === 4) {
      // eslint-disable-next-line
      delete parmas.modelType;
    } else if (+parmas.modelType === 2) {
      // eslint-disable-next-line
      parmas.modelType = 0;
    }
    if (parmas.companyNum === '') {
      // eslint-disable-next-line
      delete parmas.companyNum;
    }
    setSearchParams({ ...parmas, page: 1, size: 10 });
    syncCallbackFn();
  };
  const indexColumn = useIndexColumn<any>(
    (searchParams.page - 1) * (searchParams.size || 10),
  );
  const columns = [
    ...indexColumn,
    {
      title: '模型名称',
      dataIndex: 'modelName',
      // width: '50px',
    },
    {
      title: '模型类别',
      dataIndex: 'modelType',
      // width: '200px',
      render: (text: string) => {
        return <div>{text === '0' ? '通用' : '定制'}</div>;
      },
    },
    {
      title: '组织名称',
      dataIndex: 'companyName',
      // width: '200px',
      render: (text: string, record: any) => {
        return <div>{record.modelType === '0' ? '--' : text || '--'}</div>;
      },
    },
    {
      title: '组织编号',
      dataIndex: 'companyNum',
      render: (text: string, record: any) => {
        return <div>{record.modelType === '0' ? '--' : text || '--'}</div>;
      },
    },
    {
      title: '排放源分类',
      dataIndex: 'memo',
      // width: '200px',
      render: (text: string, record: any) => {
        return (
          <Permission flag='classify:model'>
            <Button
              type='link'
              onClick={() => {
                history.push(`/greenMeeting/classify?id=${record?.modelId}`);
              }}
            >
              分类管理
            </Button>
          </Permission>
        );
      },
    },
    {
      title: '排放源',
      dataIndex: 'modelType',
      // width: '200px',
      render: (text: string, record: any) => {
        return (
          <Permission flag='emission:manage'>
            <Button
              type='link'
              onClick={() => {
                history.push(
                  `/greenMeeting/letOutOringin?id=${record.modelId}`,
                );
              }}
            >
              排放源管理
            </Button>
          </Permission>
        );
      },
    },
    {
      title: '更新人',
      dataIndex: 'updateBy',
      // width: '200px',
      render: (text: string) => {
        return <div>{text || '--'}</div>;
      },
    },
    {
      title: '更新时间',
      dataIndex: 'updateTime',
      // width: '200px',
      render: (text: string) => {
        return <div>{text || '--'}</div>;
      },
    },
    {
      title: '操作',
      dataIndex: 'accessTime',
      // width: '200px',
      render: (text: string, record: any) => {
        return (
          <>
            <Permission flag='detail:model'>
              <Button
                type='link'
                onClick={() => {
                  history.push(
                    `/greenMeeting/detailModel?id=${record.modelId}`,
                  );
                }}
              >
                查看
              </Button>
            </Permission>
            <Permission flag='edit:model'>
              <Button
                type='link'
                onClick={() => {
                  history.push(`/greenMeeting/editModel?id=${record.modelId}`);
                }}
              >
                编辑
              </Button>
            </Permission>
            <Permission flag='copy:model'>
              <Button
                type='link'
                onClick={() => {
                  history.push(`/greenMeeting/copyModel?id=${record.modelId}`);
                }}
              >
                复制
              </Button>
            </Permission>
          </>
        );
      },
    },
  ];
  // 表格改变
  const onTableChange = useCallback(
    ({ current, pageSize }: PaginationProps) => {
      setSearchParams(searchParam => ({
        ...searchParam,
        page: current as number,
        size: pageSize as number,
      }));
      syncCallbackFn();
    },
    [searchParams],
  );
  return (
    <div>
      <Permission flag='model:list'>
        <SearchForm
          formList={formList}
          onSearch={onSearch}
          onClick={() => {}}
          actions={[]}
        />
        <div>
          <Permission flag='add:model'>
            <Button
              style={{ float: 'right' }}
              type='link'
              onClick={() => {
                history.push(`/greenMeeting/addModel`);
              }}
              icon={<IconFont type='icon-icon-tianjia' />}
            >
              新增模型
            </Button>
          </Permission>

          <BaseTable<Column>
            scroll={{ x: '100px' }}
            columns={columns}
            loading={loading}
            data={{
              list: tableList,
              page: {
                page: searchParams.page ? searchParams.page : 1,
                size: searchParams.size ? searchParams.size : 10,
                dataTotal: pageTotal,
              },
            }}
            onChange={onTableChange}
          />
        </div>
      </Permission>
    </div>
  );
}

export default MenuManage;
