/**
 * 碳标签审核页面 2023年11月09日17:10:08
 */
import { FC, useRef, useState } from 'react';
import { Form, FormProps, Modal } from 'antd';
import { useWindowHeight } from '@react-hook/window-size';
import { AxiosResponse } from 'axios';
import { ColumnsType } from 'antd/es/table';
import classNames from 'classnames';
import { FilterValue } from 'antd/es/table/interface';
import { useHistory } from 'react-router-dom';
import styles from '../index.module.less';
import SearchFormUtil from '@/components/SearchForm';
import Permission from '@/utils/permission';
import { formPropsInit } from '@/components/FormUtil/util';
import { TableRef } from '@/components/TableUtil/types/common';
import {
  CabonLabelApplyForTableData,
  FilteredValuesData,
  FormApplyApiInfo,
} from '../ApplyFor/type';
import CommonTable from '@/components/TableUtil/page/CommonTable';
import {
  getCarbonLabelAuditForInfo,
  getCarbonLabelAuditForTableData,
} from './servcie';
import { CarbonLabelAuditTableParams } from './type';
import { ApplyForAccountStatus } from '../constant';
import { CarbonLabelBackTableData } from '../type';
import { carbonLabelAuditTableCol } from './colums';
import { carbonLabelAuditForSearchFormItem } from './formItem';
import { RouteMaps } from '@/router';
import { CarbonLabelModal } from '../components/CarbonLabelModal';
import { checkPermissions } from '@/utils';

const { TO_BE_REVIEWED, PASS } = ApplyForAccountStatus;

const CarbonLabelAudit: FC = () => {
  const history = useHistory();
  const windowHeight = useWindowHeight();
  const childRef = useRef<TableRef>();
  const [searchForm] = Form.useForm<CarbonLabelAuditTableParams>();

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

  /** 查询的条件 */
  const [searchParamsData, setSearchParamsData] =
    useState<CarbonLabelAuditTableParams>({
      pageNum: 1,
      pageSize: 10,
      status: TO_BE_REVIEWED,
    });

  /** 搜索的form */
  const searchFormProps: FormProps = {
    ...formPropsInit(),
    layout: 'inline',
    form: searchForm,
    initialValues: {
      status: TO_BE_REVIEWED,
    },
  };

  /** 搜索提交 */
  const searchSub = () => {
    const val = searchForm.getFieldsValue();
    setSearchParamsData({
      ...searchParamsData,
      ...val,
    });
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
    setSearchParamsData({ pageNum: 1, pageSize: 10, status: TO_BE_REVIEWED });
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
   * 碳标签 - 详情
   */
  const getInfo = async (id: number) => {
    const { data } = await getCarbonLabelAuditForInfo({ id });
    setInfo(data.data);
  };

  /**
   * 获取表头
   */
  const getColumns = (): ColumnsType<CabonLabelApplyForTableData> => {
    const columns: ColumnsType<CabonLabelApplyForTableData> =
      carbonLabelAuditTableCol(filteredValues, setFilteredValue);

    const setBtn: ColumnsType<CabonLabelApplyForTableData> = [
      {
        title: '操作',
        width: 180,
        fixed: 'right',
        dataIndex: 'set',
        render: (val, item) => {
          const { id, status } = item;

          // 待审核
          const isBeReviewed = TO_BE_REVIEWED === status;

          // 审核通过
          const isPass = PASS === status;

          // 是否待审核并且有审核权限
          const showInfoBtn =
            TO_BE_REVIEWED === status &&
            checkPermissions('label:apply:audit', true);
          return (
            <div className={styles.setBtnMain}>
              {isPass && (
                <Permission flag='label:apply:examine'>
                  <span
                    className={classNames(styles.setBtn, styles.activeGreen)}
                    onClick={async () => {
                      await getInfo(item.id);
                      setCarbonLabelModal(true);
                    }}
                  >
                    碳标签
                  </span>
                </Permission>
              )}
              {!showInfoBtn && (
                <Permission flag='label:apply:info'>
                  <span
                    className={classNames(styles.setBtn, styles.activeGreen)}
                    onClick={() => {
                      history.push(
                        `${RouteMaps.carbonLabelAuditDetail}?status=detail&id=${id}`,
                      );
                    }}
                  >
                    详情
                  </span>
                </Permission>
              )}

              {isBeReviewed && (
                <Permission flag='label:apply:audit'>
                  <span
                    className={classNames(styles.setBtn, styles.activeGreen)}
                    onClick={() => {
                      history.push(
                        `${RouteMaps.carbonLabelAuditDetail}?status=audit&id=${id}`,
                      );
                    }}
                  >
                    审核
                  </span>
                </Permission>
              )}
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

  return (
    <div className={styles.carbonLabel}>
      <div className={styles.main}>
        <SearchFormUtil
          antdFormProps={searchFormProps}
          searchSub={searchSub}
          resetBack={resetBack}
          formItems={carbonLabelAuditForSearchFormItem()}
        />
        <div className={styles.tableMain}>
          <CommonTable<
            CabonLabelApplyForTableData,
            any,
            CarbonLabelAuditTableParams
          >
            rowKey='id'
            pagePosition
            bordered={false}
            searchParams={searchParamsData}
            cRef={childRef}
            pageSize={10}
            fetchApi={params =>
              getCarbonLabelAuditForTableData({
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
        wrapClassName={styles.carbonLabelMoadl}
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

export default CarbonLabelAudit;
