/**
 * @file 排放源管理
 */
import { ReactElement, useEffect, useMemo, useState } from 'react';
import { ColumnsType } from 'antd/lib/table';
import { Button, Modal, Popconfirm } from 'antd';

import { PaginationProps } from 'antd/lib/pagination';
import { useHistory } from 'react-router-dom';
import BaseTable from '../../components/BaseTable';
import style from '../index.module.scss';
import useSyncCallback from '@/utils/useSyncCallback';
import { IconFont } from '@/components/IconFont';
import {
  apiTplModelEmissionDelete,
  apiTplModelEmissionFactors,
  apiTplModelEmissionList,
} from '../service';
import { Toast } from '@/utils/verifty';
import { useIndexColumn } from '@/utils/columns';

interface Column {
  emissionId: number;
  guideTwoDesc: string | null;
  emissionName: string;
  unitDesc: string;
}

function MenuManage(): ReactElement {
  const id = new URLSearchParams(window.location.search).get('id');
  const [searchParams, setSearchParams] = useState({
    modelId: id,
    page: 1,
    size: 10,
  });
  const [tableList, setTableList] = useState<any[]>([]);
  const [modalTableList, setModalTableList] = useState<any[]>([]);
  const [modalPage, setModalPage] = useState(1);
  const [modalSize, setModalSize] = useState(10);
  const [modalTotal, setModalTotal] = useState(110);
  const [visible, setVisible] = useState<boolean>(false);
  const [pageTotal, setpageTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [checkObj, setCheckObj] = useState({ name: '', key: '' });
  const [emissionId, setEmissionId] = useState(0);
  const [titObj, setTitObj] = useState<any>();

  const history = useHistory();

  const getList = async () => {
    setLoading(true);
    try {
      const res = await apiTplModelEmissionList(searchParams);
      setLoading(false);
      setTableList(res.data.data.rows);
      setpageTotal(res.data.data.total);
      setTitObj(res.data.data.obj);
    } catch (error) {
      console.log(error);
    }
  };
  const UseSyncCallbackFn = useSyncCallback(getList);
  // 排放因子数据
  const getModalList = async () => {
    const { data } = await apiTplModelEmissionFactors({
      emissionId,
      page: modalPage,
      size: modalSize,
    });
    console.log(data);

    setModalTotal(data.data.total);
    setModalTableList(data.data.rows);
  };
  const syncModalList = useSyncCallback(getModalList);
  useEffect(() => {
    UseSyncCallbackFn();
  }, []);
  const indexColumn = useIndexColumn<Column>(
    (searchParams.page - 1) * searchParams.size,
  );
  const columns: ColumnsType<Column> = [
    ...indexColumn,
    {
      title: '排放源名称',
      dataIndex: 'emissionName',
      // width: '50px',
    },
    {
      title: '核算一级分类',
      dataIndex: 'classOneDesc',
      // width: '200px',
      render: (text: string) => {
        return <div>{text}</div>;
      },
    },

    {
      title: '核算二级分类',
      dataIndex: 'classTwoDesc',
      // width: '200px',
      render: (text: string) => {
        return <div>{text || '--'}</div>;
      },
    },

    {
      title: '大型活动碳中和实施指南分类',
      dataIndex: 'guideOneDesc',
      render: (text: string, record) => {
        return (
          <div>
            {text} {record.guideTwoDesc ? `-${record.guideTwoDesc}` : ''}
          </div>
        );
      },
    },
    {
      title: '范围界定',
      dataIndex: 'scopeDesc',
      render: (text: string) => {
        return <div>{text}</div>;
      },
    },
    {
      title: '排放源单位',
      dataIndex: 'unitDesc',
      // width: '200px',
      render: (text: string) => {
        return <div>{text || '--'}</div>;
      },
    },
    {
      title: '排放因子',
      dataIndex: 'memo',
      key: 'memo',
      // width: '200px',
      render: (text: string, record) => {
        return (
          <Button
            type='link'
            onClick={async () => {
              setEmissionId(record.emissionId);
              setCheckObj({ name: record.emissionName, key: record.unitDesc });
              setModalPage(1);
              setVisible(true);
              syncModalList();
            }}
          >
            查看
          </Button>
        );
      },
    },

    {
      title: '操作',
      dataIndex: 'accessTime',
      key: 'accessTime',
      render: (text: string, record) => {
        return (
          <>
            <Button
              type='link'
              onClick={() => {
                history.push(
                  `/greenMeeting/editOringin?id=${record.emissionId}&mId=${id}`,
                );
              }}
            >
              编辑
            </Button>
            <Popconfirm
              title='此操作将永久删除该数据，是否继续?'
              onConfirm={() => {
                const formData = new FormData();
                formData.append('emissionId', String(record.emissionId) || '');
                apiTplModelEmissionDelete(formData).then(
                  (res: any) => {
                    if (res.data.code === 200) {
                      Toast('success', '删除成功');
                      UseSyncCallbackFn();
                    }
                  },
                  () => {},
                );
              }}
              okText='确定'
              cancelText='取消'
            >
              <Button type='link'>删除</Button>
            </Popconfirm>
          </>
        );
      },
    },
  ];
  // 表格改变
  const onTableChange = ({ current, pageSize }: PaginationProps) => {
    setSearchParams({
      ...searchParams,
      page: current as number,
      size: pageSize as number,
    });
    UseSyncCallbackFn();
  };
  const modalIndexColumn = useIndexColumn<any>((modalPage - 1) * modalSize);
  const renderModal = useMemo(() => {
    const onOk = () => {
      setModalTableList([]);
      setVisible(false);
    };

    const modalColumn = [
      ...modalIndexColumn,
      {
        title: '因子名称',
        dataIndex: 'name',
        render: (text: string) => {
          return <div>{text || '--'}</div>;
        },
      },

      {
        title: '发布年份',
        dataIndex: 'year',
        render: (text: string) => {
          return <div>{text || '--'}</div>;
        },
      },
      {
        title: '排放因子',
        dataIndex: 'cValue',
        render: (text: string) => {
          return <div>{text || '--'}</div>;
        },
      },
      {
        title: '排放因子单位',
        dataIndex: 'unit',
        render: (text: string) => {
          return <div>{text || '--'}</div>;
        },
      },
      {
        title: '单位换算比例（排放源单位/排放因子分母单位）',
        dataIndex: 'rate',
        render: (text: string) => {
          return <div>{text || '--'}</div>;
        },
      },
      {
        title: '发布机构',
        dataIndex: 'institution',
        render: (text: string) => {
          return <div>{text || '--'}</div>;
        },
      },
      {
        title: '适用地域',
        dataIndex: 'areaDesc',
        // width: '200px',
        render: (text: string) => {
          return <div>{text || '--'}</div>;
        },
      },
    ];
    const changePage = (page: PaginationProps) => {
      setModalPage(page.current || 1);
      setModalSize(page.pageSize || 1);
      syncModalList();
    };

    return (
      <Modal
        maskClosable={false}
        open={visible}
        key={emissionId}
        title='排放因子'
        onCancel={() => {
          setModalTableList([]);
          setVisible(false);
        }}
        onOk={onOk}
        width={1200}
      >
        <div className={style.topWord}>
          <p>排放源名称：{checkObj.name}</p>
          <p>排放源单位：{checkObj.key}</p>
        </div>
        <BaseTable<Column>
          scroll={{ x: '100px' }}
          columns={modalColumn}
          loading={loading}
          data={{
            list: modalTableList,
            page: {
              page: modalPage,
              size: modalSize,
              dataTotal: modalTotal,
            },
          }}
          rowKey='operTime'
          onChange={changePage}
        />
      </Modal>
    );
  }, [modalTableList]);
  return (
    <>
      <div style={{ background: '#fff', padding: '20px' }}>
        <div className={style.topWord}>
          <p>模型名称：{titObj?.modelName}</p>
          <p>模型类别：{titObj?.modelType === '0' ? '通用' : '定制'}</p>
          <p>组织名称：{titObj?.companyName || '--'}</p>
          <p>组织编号：{titObj?.companyNum || '--'}</p>
        </div>
        <Button
          type='link'
          style={{ float: 'right' }}
          onClick={() => {
            history.push(`/greenMeeting/addOringin?mId=${id}`);
          }}
          icon={<IconFont type='icon-icon-tianjia' />}
        >
          新增排放源
        </Button>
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
          rowKey='operTime'
          onChange={onTableChange}
        />
        {renderModal}
      </div>
      <div className={style.saveBtn}>
        <Button style={{ marginRight: '10px' }} onClick={() => history.go(-1)}>
          返回
        </Button>
      </div>
    </>
  );
}

export default MenuManage;
