import { FC, useRef, useState } from 'react';
import { Button, Form, FormProps } from 'antd';
import classNames from 'classnames';
import { AxiosResponse } from 'axios';
import { useHistory } from 'react-router-dom';
import { useWindowHeight } from '@react-hook/window-size';
import { ColumnsType } from 'antd/es/table';
import {
  BackTableData,
  CycleYearData,
  ProjectFactorListData,
  ProjectFactorListParams,
  ProjectFactorProps,
} from './type';
import SearchFormUtil from '@/components/SearchForm';
import { formPropsInit } from '@/components/FormUtil/util';

import { projectFactorSearchFormItem } from './formItem';
import { CycleYear } from '../EmissionMineFactorDetail/components/CycleYear';
import style from './index.module.less';
import './index.less';
import { IconFont } from '@/components/IconFont';
import CommonTable from '@/components/TableUtil/page/CommonTable';
import { TableRef } from '@/components/TableUtil/types/common';
import { getProjectFactorListData } from './service';
import { projectFactorTableCol } from './columns';
import { RouteMaps } from '@/router';
import { checkPermissions } from '@/utils';

const ProjectFactor: FC<ProjectFactorProps> = () => {
  const history = useHistory();
  const childRef = useRef<TableRef>();
  const windowHeight = useWindowHeight();
  /** 是否有详情权限 */
  const haveInfo = checkPermissions('item::info', true);
  /** 是否有编辑权限 */
  const haveEdit = checkPermissions('item::edit', true);
  /** 是否有导入权限 */
  const haveImport = checkPermissions('item::import', true);
  /** 是否有新增权限 */
  const haveAdd = checkPermissions('item::add', true);

  const [searchForm] = Form.useForm<ProjectFactorListParams>();

  /** 适用年份的查询 */
  const [cycleYearData, setCycleYearData] = useState<CycleYearData>();

  /** 查询的条件 */
  const [searchParamsData, setSearchParamsData] =
    useState<ProjectFactorListParams>();

  /** 搜索的form */
  const searchFormProps: FormProps = {
    ...formPropsInit(),
    layout: 'inline',
    form: searchForm,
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
    setCycleYearData(undefined);
    setSearchParamsData(undefined);
  };

  const getColumns = (): ColumnsType<ProjectFactorListData> => {
    if (haveInfo) {
      return [
        ...projectFactorTableCol(),
        {
          title: '操作',
          width: 100,
          dataIndex: 'set',
          fixed: 'right',
          render: (val: string, item: ProjectFactorListData) => (
            <div>
              <span
                onClick={() => {
                  const sessionStorageForm =
                    sessionStorage.getItem('itemTemporaryId');
                  if (sessionStorageForm) {
                    sessionStorage.removeItem('itemTemporaryId');
                  }
                  // 有编辑权限 前往编辑
                  if (haveEdit) {
                    history.push(
                      `${RouteMaps.projectFactorEdit}?status=edit&id=${item.id}`,
                    );
                    return;
                  }
                  // 只有查看权限
                  if (haveInfo) {
                    history.push(
                      `${RouteMaps.projectFactorDetail}?status=detail&id=${item.id}`,
                    );
                  }
                }}
                className={style.setBtn}
              >
                详情
              </span>
            </div>
          ),
        },
      ];
    }
    return projectFactorTableCol();
  };

  /**  表格数据格式  */
  const returnFetchApi = (
    back: AxiosResponse<BackTableData<ProjectFactorListData>>,
  ) => {
    return {
      data: back.data.rows,
      count: back.data.total,
    };
  };

  return (
    <div className={classNames(style.projectFactorMain, 'projectFactorMain')}>
      <SearchFormUtil
        antdFormProps={searchFormProps}
        searchSub={searchSub}
        resetBack={resetBack}
        formItems={projectFactorSearchFormItem({
          applyYearCustom: (
            <CycleYear
              startTime={cycleYearData?.periodBegin}
              endTime={cycleYearData?.periodEnd}
              onChangeStartValue={value => {
                setCycleYearData({
                  ...cycleYearData,
                  periodBegin: value,
                });
                searchForm.setFieldsValue({
                  periodBegin: value,
                });
              }}
              onChangeEndValue={value => {
                setCycleYearData({
                  ...cycleYearData,
                  periodEnd: value,
                });
                searchForm.setFieldsValue({
                  periodEnd: value,
                });
              }}
            />
          ),
        })}
      />
      <div className={style.setFactorBtnMain}>
        {haveImport && (
          <Button
            icon={<IconFont type='icon-icon-piliangdaoru-1' />}
            type='link'
            className={style.addDict}
            onClick={() => {
              history.push(RouteMaps.projectFactorImport);
            }}
          >
            导入项目
          </Button>
        )}
        {haveAdd && (
          <Button
            className={style.addDict}
            type='link'
            icon={<IconFont type='icon-icon-tianjia' />}
            onClick={() => {
              history.push(`${RouteMaps.projectFactorAdd}?status=add`);
              const sessionStorageForm =
                sessionStorage.getItem('itemTemporaryId');
              if (sessionStorageForm) {
                sessionStorage.removeItem('itemTemporaryId');
              }
            }}
          >
            新建项目
          </Button>
        )}
      </div>

      <div className={style.tableMain}>
        <CommonTable<ProjectFactorListData, any, ProjectFactorListParams>
          bordered={false}
          searchParams={searchParamsData}
          cRef={childRef}
          pageSize={10}
          fetchApi={params =>
            getProjectFactorListData({
              ...params,
              pageNum: params.page,
              pageSize: params.size,
            })
          }
          scroll={{ y: windowHeight - 300 }}
          returnFetchApi={returnFetchApi}
          columns={getColumns()}
          rowKey='id'
          pagePosition
        />
      </div>
    </div>
  );
};

export default ProjectFactor;
