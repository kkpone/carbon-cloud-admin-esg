/**
 * 过程库
 * @returns
 */
import { PlusOutlined } from '@ant-design/icons';
import { Button, Form, FormProps, Modal, TableColumnsType } from 'antd';
import { useRef, useState } from 'react';
import { omit } from 'lodash-es';
import { useHistory } from 'react-router-dom';
import styles from './index.module.less';
import SearchFormUtil from '@/components/SearchForm';
import CommonTable from '@/components/TableUtil/page/CommonTable';
import { formItemInitInput, formPropsInit } from '@/components/FormUtil/util';
import { utilGetUrlParams } from '@/components/SearchForm/util';
import TextWidthOverflow from '@/views/components/byWidth';
import { TableRef } from '@/components/TableUtil/types/common';
import {
  getProcessLibList,
  postProcessAdd,
  postProcessLibDelete,
} from './service';
import ProcessDrawer from '@/views/subModules/CarbonFootprintModel/components/ProcessDrawer';
import { Toast } from '@/utils/verifty';
import { RouteMaps } from '@/router';
import { getUnitProcessInfo } from '@/views/subModulesCommon/carbonFootprintModel/service';

/** 过程库基本信息 */
export type ProcessLibData = {
  id: number | string;
  name: string;
  type: number;
  boundary: string;
  accountYear: string;
  productErea: string;
  processEquipment: string;
  productScale: string;
  mainMaterial: string;
  mainEnergy: string;
  status: number;
  updateTime: string;
  updateByName: string;
};

const { confirm } = Modal;

const CarbonFootprintProcessLib = () => {
  const history = useHistory();
  const tableRef = useRef<TableRef>();

  const [searchForm] =
    Form.useForm<Partial<Pick<ProcessLibData, 'name' | 'type' | 'status'>>>();

  /** 搜索的form */
  const searchFormProps: FormProps = {
    ...formPropsInit(),
    layout: 'inline',
    form: searchForm,
  };

  const [searchParams, setSearchParams] = useState<
    Partial<Pick<ProcessLibData, 'name' | 'type' | 'status'>>
  >(() => {
    const searchParamsString = utilGetUrlParams('search') || '{}';
    try {
      return JSON.parse(searchParamsString);
    } catch {
      return {};
    }
  });

  const [addDrawerVisible, setAddDrawerVisible] = useState(false);

  // 复制
  const [copyStatus, setCopyStatus] = useState(false);
  const [processInitialValues, setProcessInitialValues] =
    useState<Record<string, any>>();

  /** 取消过程 */
  const cancelProcess = () => {
    setProcessInitialValues(undefined);
    setCopyStatus(false);
    setAddDrawerVisible(false);
  };

  /** 复制 */
  const copyClick = async (item: ProcessLibData) => {
    const { data } = await getUnitProcessInfo({
      dataId: item.id as number,
      parentId: 0,
    });
    setProcessInitialValues(data.data);
    setCopyStatus(true);
    setAddDrawerVisible(true);
  };

  /**
   * @description: 启用禁用
   */
  const deleteProcessLib = async (item: ProcessLibData) => {
    confirm({
      title: '提示',
      content: `确认删除该过程：${item.name}？`,
      bodyStyle: {
        padding: '20px 24px',
      },
      okButtonProps: {
        danger: true,
      },
      icon: null,
      onOk: async () => {
        try {
          await postProcessLibDelete({
            id: item.id,
          });
          tableRef.current?.reload();
          Toast('success', '删除成功');
        } catch {
          /* empty */
        }
      },
    });
  };

  const processLibTableColumns: TableColumnsType<ProcessLibData> = [
    {
      title: '序号',
      dataIndex: '__index__',
      fixed: 'left',
      width: 70,
      render: (_, processLib, index) => index + 1,
    },
    {
      title: '过程名称',
      fixed: 'left',
      width: 200,
      dataIndex: 'name',
      render: text => <TextWidthOverflow value={text} width={180} />,
    },
    {
      title: '更新人',
      width: 112,
      dataIndex: 'updateByName',
    },
    {
      title: '更新时间',
      dataIndex: 'updateTime',
      width: 160,
    },
    {
      title: '操作',
      dataIndex: '__operate__',
      fixed: 'right',
      width: 120,
      render: (_, processLib) => (
        <div className={styles.operateCeil}>
          <span
            onClick={() => {
              history.push(
                `${RouteMaps.carbonFootprintProcessLibDetail}?id=${processLib.id}&status=1`,
              );
            }}
            className={styles.operateBtn}
            style={{
              marginRight: 20,
            }}
          >
            详情
          </span>
          <div
            className={styles.operateBtn}
            onClick={async () => {
              await copyClick(processLib);
            }}
          >
            复制
          </div>
          <div
            className={styles.operateBtn}
            onClick={async () => {
              await deleteProcessLib(processLib);
            }}
          >
            删除
          </div>
        </div>
      ),
    },
  ];

  /** 搜索 */
  const searchSub = () => setSearchParams(searchForm.getFieldsValue());
  const resetBack = () => {
    setSearchParams({});
  };

  return (
    <div className={styles.processLibDiv}>
      <div className={styles.main}>
        <div className={styles.mainHeader}>
          <div className={styles.productTitle}>过程库</div>
          <div className={styles.setBtn}>
            <Button
              icon={<PlusOutlined />}
              onClick={() => setAddDrawerVisible(true)}
              className={`${styles.btn}`}
              type='primary'
            >
              新增
            </Button>
          </div>
        </div>
        <div style={{ marginTop: 16 }}>
          <SearchFormUtil
            antdFormProps={searchFormProps}
            searchSub={searchSub}
            resetBack={resetBack}
            formItems={[
              {
                ...formItemInitInput('', 'name', false),
                props: {
                  placeholder: '过程名称',
                  style: { width: '200px' },
                },
              },
            ]}
          />
          <CommonTable<
            ProcessLibData,
            { data: { total: number; rows: ProcessLibData[] } }
          >
            columns={processLibTableColumns}
            searchParams={searchParams}
            cRef={tableRef}
            pageSize={10}
            rowKey='id'
            scroll={{ x: 1200 }}
            pagePosition={false}
            fetchApi={params =>
              getProcessLibList({
                ...params,
                pageSize: params.size,
                pageNum: params.page,
              })
            }
            returnFetchApi={back => ({
              data: back?.data?.data?.rows || [],
              count: back?.data?.data?.total || 0,
            })}
          />
        </div>

        {addDrawerVisible && (
          <ProcessDrawer
            isProcess
            copyStatus={copyStatus}
            visible={addDrawerVisible}
            initialValues={processInitialValues}
            onOk={async values => {
              const changeValue = values;
              if (copyStatus) {
                if (changeValue?.processProducts) {
                  changeValue.processProducts = changeValue.processProducts.map(
                    (product: Record<string, any>) => omit(product, 'id'),
                  );
                }
                changeValue.reSelect = 1;
              }

              const resp = await postProcessAdd(changeValue);

              if (resp.data.code === 200) {
                Toast('success', copyStatus ? '复制成功' : '添加成功');
                cancelProcess();
                tableRef.current?.reload();
              }
            }}
            onCancel={cancelProcess}
          />
        )}
      </div>
    </div>
  );
};

export default CarbonFootprintProcessLib;
