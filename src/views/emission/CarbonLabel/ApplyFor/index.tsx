import { FC, useRef, useState } from 'react';
import { Button, Form, FormProps, Modal } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { useWindowHeight } from '@react-hook/window-size';
import { AxiosResponse } from 'axios';
import { ColumnsType, FilterValue } from 'antd/es/table/interface';
import { useHistory } from 'react-router-dom';
import classNames from 'classnames';
import SearchFormUtil from '@/components/SearchForm';
import { carbonLabelApplyForSearchFormItem } from './formItem';
import styles from '../index.module.less';
import { formPropsInit } from '@/components/FormUtil/util';
import {
  CabonLabelApplyForTableData,
  CarbonLabelApplyForTableParams,
  FilteredValuesData,
  FormApplyApiInfo,
} from './type';
import CommonTable from '@/components/TableUtil/page/CommonTable';
import { TableRef } from '@/components/TableUtil/types/common';
import {
  getCarbonLabelApplyForInfo,
  getCarbonLabelApplyForTableData,
  postCarbonLabelApplyForCancel,
  postCarbonLabelApplyForDelete,
} from './servcie';
import { carbonLabelApplyForTableCol } from './colums';
import { RouteMaps } from '@/router';
import { CarbonLabelBackTableData } from '../type';
import { ApplyForAccountStatus } from '../constant';
import Permission from '@/utils/permission';
import { Toast } from '@/utils/verifty';
import { CarbonLabelModal } from '../components/CarbonLabelModal';

const { confirm } = Modal;

const { TO_BE_SUB, TO_BE_REVIEWED, PASS, NOT_PASS } = ApplyForAccountStatus;

/**
 * 碳标签申请
 */
const ApplyFor: FC = () => {
  const windowHeight = useWindowHeight();
  const history = useHistory();
  const childRef = useRef<TableRef>();
  const [searchForm] = Form.useForm<CarbonLabelApplyForTableParams>();

  /** 查询的条件 */
  const [searchParamsData, setSearchParamsData] =
    useState<CarbonLabelApplyForTableParams>({
      pageNum: 1,
      pageSize: 10,
    });

  /** 是否显示碳标签弹框 */
  const [carbonLabelModal, setCarbonLabelModal] = useState(false);
  /** 表单详情 */
  const [info, setInfo] = useState<FormApplyApiInfo>();

  /** 表格自定义筛选 */
  const [filteredValues, setFilteredValue] = useState<FilteredValuesData>({
    labelTypeList: null,
    updateByName: null,
    statusList: null,
    applyNum: null,
  });

  /** 搜索的form */
  const searchFormProps: FormProps = {
    ...formPropsInit(),
    layout: 'inline',
    form: searchForm,
  };

  /** 搜索提交 */
  const searchSub = () => {
    const val = searchForm.getFieldsValue();
    setSearchParamsData({ ...val, pageNum: 1, pageSize: 10 });
  };

  /**
   * 重置搜索内容
   */
  const resetBack = () => {
    setFilteredValue({
      labelTypeList: null,
      updateByName: null,
      statusList: null,
      applyNum: null,
    });
    setSearchParamsData({ pageNum: 1, pageSize: 10 });
  };

  /**  表格数据格式  */
  const returnFetchApi = (
    back: AxiosResponse<CarbonLabelBackTableData<CabonLabelApplyForTableData>>,
  ) => {
    return {
      data: back.data.data.rows,
      count: back.data.data.total,
    };
  };

  /**
   * 点击详情
   * @param item 点击的横数据
   */
  const clickDetail = (item: CabonLabelApplyForTableData) => {
    const { id, status } = item;

    // 待提交
    if ([NOT_PASS, TO_BE_SUB].includes(status)) {
      history.push(
        `${RouteMaps.carbonLabelApplyForEdit}?status=edit&statusCode=${status}&id=${id}`,
      );
      return;
    }

    // 待审核
    if (status === TO_BE_REVIEWED) {
      history.push(
        `${RouteMaps.carbonLabelApplyForEdit}?status=edit&statusCode=${status}&id=${id}`,
      );
    }

    // 仅仅查看
    if (PASS === status) {
      history.push(
        `${RouteMaps.carbonLabelApplyForDetail}?status=detail&statusCode=${status}&id=${id}`,
      );
    }
  };

  /**
   * 碳标签 - 详情
   */
  const getInfo = async (id: number) => {
    const { data } = await getCarbonLabelApplyForInfo({ id });
    setInfo(data.data);
  };

  /**
   * 撤销申请
   * @param id 撤销数据id
   */
  const cancelListData = async (id: number) => {
    await postCarbonLabelApplyForCancel({ id });
    Toast('success', '撤销成功');
    childRef.current?.reload();
  };

  /**
   * @description: 删除列表数据
   * @param {ProductLibraryTableData} deleteItem 被删除的行数据信息
   */
  const deleteTable = async (deleteItem: CabonLabelApplyForTableData) => {
    confirm({
      title: '提示',
      content: `确认删除该产品：${deleteItem.productName || '-'}？`,
      bodyStyle: {
        padding: '20px 24px',
      },
      okButtonProps: {
        danger: true,
      },
      icon: null,
      onOk: async () => {
        try {
          await postCarbonLabelApplyForDelete({
            id: deleteItem.id,
          });
          Toast('success', '删除成功');
          childRef.current?.reload();
        } catch {
          /* empty */
        }
      },
    });
  };

  /**
   * 获取表头
   */
  const getColumns = (): ColumnsType<CabonLabelApplyForTableData> => {
    const columns: ColumnsType<CabonLabelApplyForTableData> =
      carbonLabelApplyForTableCol(filteredValues, setFilteredValue);

    const setBtn: ColumnsType<CabonLabelApplyForTableData> = [
      {
        title: '操作',
        width: 180,
        fixed: 'right',
        dataIndex: 'set',
        render: (val, item) => {
          const { id, status, selfFlag } = item;

          /** 是自己的数据 */
          const isSelfFlag = selfFlag === 1;

          // 待提交
          const isBeSub = TO_BE_SUB === status;

          // 待审核
          const isBeReviewed = TO_BE_REVIEWED === status;

          // 审核通过
          const isPass = PASS === status;

          // 审核未通过
          const isNoPass = NOT_PASS === status;

          return (
            <div className={styles.setBtnMain}>
              <Permission flag='label:product:examine'>
                <span
                  className={classNames(styles.setBtn, {
                    [styles.activeGreen]: status === 2,
                  })}
                  onClick={async () => {
                    if (status === 2) {
                      await getInfo(item.id);
                      setCarbonLabelModal(true);
                    }
                  }}
                >
                  碳标签
                </span>
              </Permission>

              <Permission flag='label:product:info'>
                <span
                  className={classNames(styles.setBtn, styles.activeGreen)}
                  onClick={() => {
                    clickDetail(item);
                  }}
                >
                  详情
                </span>
              </Permission>

              {isBeReviewed && isSelfFlag && (
                <Permission flag='label:product:edit'>
                  <span
                    className={classNames(styles.setBtn, {
                      [styles.activeRed]: status,
                    })}
                    onClick={() => {
                      cancelListData(id);
                    }}
                  >
                    撤回
                  </span>
                </Permission>
              )}

              {(isBeSub || isNoPass) && isSelfFlag && (
                <Permission flag='label:product:delete'>
                  <span
                    className={classNames(styles.setBtn, styles.activeRed)}
                    onClick={() => {
                      deleteTable(item);
                    }}
                  >
                    删除
                  </span>
                </Permission>
              )}

              {isPass && isSelfFlag && <span className={styles.setBtn}>-</span>}
            </div>
          );
        },
      },
    ];
    return [...columns, ...setBtn];
  };

  /**
   * 表头筛选项
   * @param pagination 分页参数信息
   * @param filters 筛选值
   */
  const onFilterChange = (
    pagination: any,
    filters: Record<string, FilterValue | null>,
  ) => {
    const keys = Object.keys(filters);
    const filtersNew: Record<string, string | undefined> = {};
    keys.forEach(objKey => {
      if (filters[objKey] && filters[objKey] !== null) {
        filtersNew[objKey] = filters[objKey]?.join(',');
      } else {
        filtersNew[objKey] = undefined;
      }
    });
    setSearchParamsData({
      ...searchParamsData,
      ...pagination,
      ...filtersNew,
    });
  };

  /**
   * 新增申请碳标签
   */
  const goAdd = () => {
    history.push(`${RouteMaps.carbonLabelApplyForAdd}?status=add`);
  };

  return (
    <div className={styles.carbonLabel}>
      <div className={styles.main}>
        <SearchFormUtil
          antdFormProps={searchFormProps}
          searchSub={searchSub}
          resetBack={resetBack}
          formItems={carbonLabelApplyForSearchFormItem()}
        />
        <Permission flag='label:product:add'>
          <div className={styles.setTableBtnMain}>
            <Button type='primary' icon={<PlusOutlined />} onClick={goAdd}>
              申请碳标签
            </Button>
          </div>
        </Permission>

        <div className={styles.tableMain}>
          <CommonTable<
            CabonLabelApplyForTableData,
            any,
            CarbonLabelApplyForTableParams
          >
            rowKey='id'
            pagePosition
            bordered={false}
            searchParams={searchParamsData}
            cRef={childRef}
            pageSize={10}
            fetchApi={params =>
              getCarbonLabelApplyForTableData({
                ...params,
                pageNum: params.page,
                pageSize: params.size,
              })
            }
            scroll={{ y: windowHeight - 300 }}
            returnFetchApi={returnFetchApi}
            columns={getColumns()}
            onChangeInsert={onFilterChange}
          />
        </div>
      </div>
      <Modal
        title='碳标签'
        width={500}
        getContainer={false}
        wrapClassName={styles.carbonLabelModal}
        open={carbonLabelModal}
        onCancel={() => {
          setCarbonLabelModal(false);
        }}
        footer={false}
      >
        {info && <CarbonLabelModal info={info} source={info?.source} />}
      </Modal>
    </div>
  );
};
export default ApplyFor;
