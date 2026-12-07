/**
 * 系统模型
 * @returns
 */
import { FC, useRef, useState } from 'react';
import { AxiosResponse } from 'axios';
import { ColumnsType } from 'antd/es/table';
import classNames from 'classnames';
import { useHistory } from 'react-router-dom';
import {
  Button,
  Form,
  FormProps,
  Modal,
  Table,
  Transfer,
  TransferProps,
} from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { useMount } from 'ahooks';
import { uniqBy } from 'lodash-es';
import { TableRowSelection } from 'antd/es/table/interface';
import CommonTable from '@/components/TableUtil/page/CommonTable';
import styles from '../index.module.less';
import style from './index.module.less';
import { CarbonFootprintBackTableData } from '../type';
import { TableRef } from '@/components/TableUtil/types/common';
import { systemModelSearchForm, systemModelTableCol } from './colums';
import { RouteMaps } from '@/router';
import {
  getAllCompanys,
  getEmissionSoureLibraryTableData,
  getOpenedCompanys,
  postOpenByCompanyOne,
  postOpenByCompanys,
  postUpdateStateList,
} from './service';
import {
  OrgSelectTableData,
  OrgSelectTableParams,
  SystemModelListData,
  SystemModelListParams,
} from './type';
import SearchFormUtil from '@/components/SearchForm';
import { formPropsInit } from '@/components/FormUtil/util';
import { listALLByDictTypeBatch } from '../service';
import { changeDicts2Options } from '@/utils';
import { FromItemProps } from '@/components/FormUtil/type';
import { Dicts } from '@/hooks/useFieldUnitDictSource';
import { Toast } from '@/utils/verifty';
import TextWidthOverflow from '@/views/components/byWidth';

interface TableTransferProps extends TransferProps<OrgSelectTableData> {
  dataSource: OrgSelectTableData[];
  leftColumns: ColumnsType<OrgSelectTableData>;
  rightColumns: ColumnsType<OrgSelectTableData>;
}

const { confirm } = Modal;

const CarbonFootprintSystemModel: FC = () => {
  const history = useHistory();
  const useChildRef = useRef<TableRef>(null);

  const [searchForm] = Form.useForm();

  /** 搜索的form */
  const searchFormProps: FormProps = {
    ...formPropsInit(),
    layout: 'inline',
    form: searchForm,
  };

  const leftTableColumns: ColumnsType<OrgSelectTableData> = [
    {
      dataIndex: 'companyName',
      title: '组织名称',
      width: 200,
      render: text => {
        return <TextWidthOverflow value={text} width={180} />;
      },
    },
    {
      dataIndex: 'companyNum',
      title: '组织编码',
    },
    {
      dataIndex: 'industryName',
      title: '所属行业',
      width: 150,
      render: text => {
        return <TextWidthOverflow value={text} width={120} />;
      },
    },
  ];

  const rightTableColumns: ColumnsType<OrgSelectTableData> = [
    {
      dataIndex: 'companyName',
      title: '组织名称',
      width: 200,
      render: text => {
        return <TextWidthOverflow value={text} width={180} />;
      },
    },
    {
      dataIndex: 'companyNum',
      title: '组织编码',
    },
    {
      dataIndex: 'industryName',
      title: '所属行业',
      width: 150,
      render: text => {
        return <TextWidthOverflow value={text} width={120} />;
      },
    },
  ];

  const [searchParamsData, setSearchParamsData] =
    useState<SystemModelListParams>({
      pageNum: 1,
      pageSize: 10,
    });

  const [searchFormItem, setSearchFormItem] = useState<FromItemProps<any>[]>(
    [],
  );

  const [, setBusinessDicts] = useState<Dicts[]>([]);

  const [showOrgModal, setShowOrgModal] = useState(false);

  const [targetKeys, setTargetKeys] = useState<string[]>([]);

  const [transferSelectedKeys, setTransferSelectedKeys] = useState<string[]>(
    [],
  );

  /** 表格选中的数据 */
  const [selectListIds, setSelectListIds] = useState<number[]>([]);

  /** 是否是批量开通 */
  const [batchOrgStatus, setBatchOrgStatus] = useState(false);

  /** 单个开通的组织数据 */
  const [openOneMoedel, setOpenOneModel] = useState<SystemModelListData>();

  const [transferPage, setTransferPage] = useState({
    leftCurrent: 1,
    rightCurrent: 1,
  });

  const [allCompanys, setAllCompanys] = useState<OrgSelectTableData[]>([]);

  const [orgSelectTableParams, setOrgSelectTableParams] =
    useState<OrgSelectTableParams>({
      page: 1,
      size: 9999,
      status: 0,
    });

  /**  表格数据格式  */
  const returnFetchApi = (
    back: AxiosResponse<CarbonFootprintBackTableData<SystemModelListData>>,
  ) => {
    return {
      data: back.data.data.rows,
      count: back.data.data.total,
    };
  };

  /**
   * @description: 启用禁用
   */
  const openOrCloseTable = async (item: SystemModelListData) => {
    confirm({
      title: '提示',
      content: `确认${item.state === 0 ? '启用' : '禁用'}该模型：${
        item.modelName
      }？`,
      bodyStyle: {
        padding: '20px 24px',
      },
      okButtonProps: {
        danger: true,
      },
      icon: null,
      onOk: async () => {
        try {
          const back = await postUpdateStateList({
            id: item.id,
            state: item.state === 0 ? 1 : 0,
          });
          if (back.data.code === 200) {
            useChildRef.current?.reload();
            Toast('success', '更新成功');
          }
        } catch {
          /* empty */
        }
      },
    });
  };

  /**
   * 获取表头
   */
  const getColumns = (): ColumnsType<SystemModelListData> => {
    const columns: ColumnsType<SystemModelListData> = systemModelTableCol();

    const setBtn: ColumnsType<SystemModelListData> = [
      {
        title: '操作',
        width: 200,
        fixed: 'right',
        dataIndex: 'set',
        render: (val, item) => {
          return (
            <div
              className={styles.setBtnMain}
              style={{
                padding: '10px 5px',
              }}
            >
              <span
                className={classNames(styles.setBtn, styles.activeGreen)}
                onClick={() => {
                  history.push(
                    `${RouteMaps.carbonFootprintSystemDetail}?id=${
                      item.id
                    }&status=${1}&stepValue=${item.accountStatus}`,
                  );
                }}
              >
                详情
              </span>

              <span
                className={classNames(
                  styles.setBtn,
                  item.state === 0 ? styles.activeGreen : styles.activeRed,
                )}
                onClick={() => {
                  openOrCloseTable(item);
                }}
              >
                {item.state === 0 ? '启用' : '禁用'}
              </span>

              <span
                className={classNames(styles.setBtn, styles.activeGreen)}
                onClick={async () => {
                  const { data } = await getOpenedCompanys({ id: item.id });
                  // setTargetKeys(
                  //   data.data.map(item => {
                  //     const info = allCompanys?.find(
                  //       item2 => item2?.companyNum === item,
                  //     );
                  //     return info ? info.companyId : item;
                  //   }),
                  // );
                  setTargetKeys(data.data);
                  setOpenOneModel(item);
                  setShowOrgModal(true);
                }}
              >
                开通组织
              </span>
            </div>
          );
        },
      },
    ];
    return [...columns, ...setBtn];
  };

  /** 搜索 */
  const searchSub = () => setSearchParamsData(searchForm.getFieldsValue());
  const resetBack = () => {
    setSearchParamsData({ pageNum: 1, pageSize: 10 });
  };

  const selectTransferData = (
    sourceSelectedKeys: string[],
    targetSelectedKeys: string[],
  ) => {
    setTransferSelectedKeys([...targetSelectedKeys, ...sourceSelectedKeys]);
  };

  const changeTransferData = (nextTargetKeys: string[]) => {
    setTargetKeys(nextTargetKeys);
  };

  const TableTransfer = ({
    leftColumns,
    rightColumns,
    ...restProps
  }: TableTransferProps) => (
    <Transfer {...restProps}>
      {({
        direction,
        filteredItems,
        onItemSelectAll,
        onItemSelect,
        disabled: listDisabled,
        selectedKeys,
      }) => {
        const columns = direction === 'left' ? leftColumns : rightColumns;

        const rowSelection: TableRowSelection<OrgSelectTableData> = {
          getCheckboxProps: item => ({
            disabled: listDisabled || item.disabled,
          }),
          onSelectAll(selected) {
            // 选中多选
            if (selected) {
              const allIds = allCompanys
                .filter(company => !targetKeys.includes(company.companyId))
                .map(ids => ids.companyId);

              onItemSelectAll(allIds as string[], selected);
            } else {
              setTransferSelectedKeys([]);
              // 取消多选
              onItemSelectAll([], selected);
            }
          },
          onSelect(item, selected) {
            onItemSelect(item.companyId, selected);
            if (selected) {
              setTransferSelectedKeys([
                ...transferSelectedKeys,
                item.companyId,
              ]);
            } else {
              setTransferSelectedKeys(
                transferSelectedKeys.filter(k => k !== item.companyId),
              );
            }
          },
          selectedRowKeys: selectedKeys,
        };

        return (
          <Table
            rowKey={record => record.companyId}
            rowSelection={rowSelection}
            columns={columns}
            dataSource={filteredItems}
            size='small'
            style={{ pointerEvents: listDisabled ? 'none' : undefined }}
            onRow={({ disabled: itemDisabled, companyId }) => ({
              onClick: () => {
                if (itemDisabled || listDisabled) return;
                onItemSelect(companyId, !targetKeys.includes(companyId));
              },
            })}
            pagination={{
              current:
                direction === 'left'
                  ? transferPage.leftCurrent
                  : transferPage.rightCurrent,
              showSizeChanger: false,
            }}
            onChange={pagination => {
              if (!pagination.current) return;
              if (direction === 'left') {
                setTransferPage({
                  ...transferPage,
                  leftCurrent: pagination.current as number,
                });
              } else {
                setTransferPage({
                  ...transferPage,
                  rightCurrent: pagination.current as number,
                });
              }
            }}
          />
        );
      }}
    </Transfer>
  );

  const closeSelectOrg = () => {
    setShowOrgModal(false);
    setTargetKeys([]);
    setTransferSelectedKeys([]);
    setBatchOrgStatus(false);
    setOpenOneModel(undefined);
    setSelectListIds([]);
  };

  /**
   * 提交选中的开通组织
   */
  const subSelectOrg = async () => {
    // if (targetKeys.length === 0) {
    //   Toast('warn', '请选择要开通的组织');
    //   return;
    // }

    const companyIds = allCompanys
      .filter(comp => targetKeys.includes(comp.companyId))
      .map(ids => ids.companyId);

    const { data } = await (batchOrgStatus
      ? postOpenByCompanys
      : postOpenByCompanyOne)({
      companyIds,
      modelId: openOneMoedel?.id,
      modelIds: selectListIds,
    });

    if (data.code !== 200) {
      Toast('error', data.msg);
      return;
    }
    Toast('success', '提交成功');
    closeSelectOrg();
  };

  useMount(async () => {
    const { data } = await listALLByDictTypeBatch<{ business: Dicts[] }>({
      dictTypes: 'business',
    });
    const back = await getAllCompanys(orgSelectTableParams);

    setAllCompanys(
      back.data.data.rows.map(company => {
        const companyCopy = { ...company };
        companyCopy.industryName = company.industry
          ? data.data.business.find(
              business =>
                Number(business.dictValue) ===
                Number(company.industry.split(',')[1]),
            )?.dictLabel
          : '-';
        return companyCopy;
      }),
    );
    setBusinessDicts(data.data.business);
    setOrgSelectTableParams({
      ...orgSelectTableParams,
      total: back.data.data.total,
    });

    const unitDicts = data.data.business;

    const unitOptions: Dicts[] = uniqBy(
      unitDicts.map(u => ({
        ...u,
        label: u.sourceName,
        value: u.sourceType,
        sourceType: u.sourceType,
        children: changeDicts2Options(
          unitDicts.filter(d => d.sourceType === u.sourceType),
        ) as Dicts[] | undefined,
      })),
      'value',
    );
    setSearchFormItem(systemModelSearchForm(unitOptions));
  });

  return (
    <div className={classNames(styles.carbonFootprint3, style.systemModel)}>
      <div className={style.systemModelAddBtnMain}>
        <Button
          icon={<PlusOutlined />}
          type='primary'
          onClick={() => {
            history.push(RouteMaps.carbonFootprintSystemAdd);
          }}
        >
          新增系统模型
        </Button>
      </div>
      <div>
        <SearchFormUtil
          antdFormProps={searchFormProps}
          searchSub={searchSub}
          resetBack={resetBack}
          formItems={searchFormItem}
        />
      </div>
      <div>
        <Button
          icon={<PlusOutlined />}
          type='text'
          style={{
            color: '#0cbf9f',
          }}
          onClick={() => {
            if (selectListIds.length === 0) {
              Toast('warn', '请选择要操作的模型');
              return;
            }
            setBatchOrgStatus(true);
            setShowOrgModal(true);
            setOpenOneModel(undefined);
          }}
        >
          批量开通
        </Button>
      </div>
      <div className={styles.tableMain}>
        <CommonTable<SystemModelListData, any, SystemModelListParams>
          rowKey='id'
          pagePosition
          bordered={false}
          searchParams={searchParamsData}
          cRef={useChildRef}
          pageSize={10}
          fetchApi={params =>
            getEmissionSoureLibraryTableData({
              ...params,
              industry:
                params.industry && Array.isArray(params.industry)
                  ? JSON.stringify(params.industry)
                  : '',
              pageNum: params.page,
              pageSize: params.size,
            })
          }
          scroll={{ x: 1200 }}
          returnFetchApi={returnFetchApi}
          columns={getColumns()}
          rowSelection={{
            checkStrictly: true,
            onSelect(item, selected) {
              if (selected) {
                setSelectListIds([...selectListIds, item.id]);
              } else {
                setSelectListIds(selectListIds.filter(k => k !== item.id));
              }
            },
            selectedRowKeys: selectListIds,
          }}
        />
      </div>
      <Modal
        destroyOnClose
        title='开通组织'
        width={1200}
        className={style.tableTransfer}
        maskClosable={false}
        open={showOrgModal}
        cancelText='关闭'
        bodyStyle={{
          padding: '16px',
        }}
        onOk={subSelectOrg}
        onCancel={closeSelectOrg}
      >
        <TableTransfer
          showSearch
          dataSource={allCompanys}
          targetKeys={targetKeys}
          selectedKeys={transferSelectedKeys}
          onSelectChange={selectTransferData}
          onChange={changeTransferData}
          filterOption={(inputValue, item) =>
            item?.companyName.indexOf(inputValue) !== -1 ||
            item?.companyNum.indexOf(inputValue) !== -1
          }
          leftColumns={leftTableColumns}
          rightColumns={rightTableColumns}
          rowKey={record => record.companyId}
        />
      </Modal>
    </div>
  );
};

export default CarbonFootprintSystemModel;
