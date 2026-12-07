/*
 * @@description:因子概览
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2022-03-21 15:12:29
 * @LastEditors: 李星辰 xingchen@carbonstop.net
 * @LastEditTime: 2023-02-13 18:44:12
 */

import { Button, Form, FormProps, Modal } from 'antd';
import { AxiosResponse } from 'axios';
import { isNull } from 'lodash-es';
import { FC, useEffect, useState } from 'react';
import { useHistory } from 'react-router-dom';

import { FormActions } from '@/components/FormActions';
import FormItemUtil from '@/components/FormUtil/FormItemUtil';
import { formPropsInit } from '@/components/FormUtil/util';
import CommonTable from '@/components/TableUtil/page/CommonTable';
import { RouteMaps } from '@/router';
import { Toast } from '@/utils/verifty';

import { getFormItemFn, getModalFormItemFn, tableColumns } from './form';
import styles from './index.module.less';
import { factorIsNewObj } from '../library/utils/columns';
import {
  apifAuditInfo,
  apifhAuditInfo,
  apiFirstAudit,
  apisAuditInfo,
  apiSecondAudit,
  apitAuditInfo,
  apiThirdAudit,
  finalAssess,
  getAuditFactorList,
  MarkList,
} from '../service';
import { useIndexColumn } from '../utils/columns';

type pageTypes = null | 'audit' | 'reAudit' | 'assess' | 'finalAssessment';

const FactorAuditDetail: FC = () => {
  /** 页面类型：'audit'审核'reAudit'复核'assess'认证 */
  /** finalAssessment 终评 */
  const [pageType, setPageType] = useState<pageTypes>(null);
  /** 是否为详情 */
  const [isDetail, setIsDetail] = useState<boolean>(false);
  /** 审核弹窗 */
  const [visibe, setVisibe] = useState<boolean>(false);

  const [factorTableSearchPrams, setFactorTableSearchPrams] = useState<{
    sortKey?: React.Key;
    sortOrderBy?: 'asc' | 'desc';
    infoType?: number;
  }>();

  /** 因子分页 */
  const [page] = useState({
    current: 1,
    pageSize: 10,
  });
  const [isSumit, changeIsSumit] = useState(false);
  const history = useHistory();
  const id = new URLSearchParams(window.location.search).get('id') || '';
  const [form] = Form.useForm();
  const [modalForm] = Form.useForm();
  /** 审核表单 */
  const formProps: FormProps = {
    ...formPropsInit(),
    form,
    layout: 'vertical',
    labelCol: { span: 24 },
    wrapperCol: { span: 24 },
  };
  /** 审核 复核 评估弹窗 */
  const modalFormProps: FormProps = {
    ...formPropsInit(),
    form: modalForm,
    layout: 'vertical',
    labelCol: { span: 24 },
    wrapperCol: { span: 24 },
  };
  const indexColumn = useIndexColumn((page.current - 1) * page.pageSize);
  /** 按钮文字 */
  const buttonText = (type: pageTypes): string => {
    const buttonName = {
      audit: '审核',
      reAudit: '复核',
      assess: '评估',
      finalAssessment: '评估',
    };
    return buttonName[type || 'assess'];
  };
  /** 弹窗title */
  const modalTitle = (type: pageTypes): string => {
    const buttonName = {
      audit: '审核',
      reAudit: '复核',
      assess: '评估对外公开（初评）',
      finalAssessment: '评估对外公开（终评）',
    };
    return buttonName[type || 'assess'];
  };
  // 初审详情
  const getfAuditDetail = (
    type: 'audit' | 'reAudit' | 'assess' | 'finalAssessment',
  ) => {
    const auditStatus = {
      audit: '审核',
      reAudit: '复核',
      assess: '评估',
      finalAssessment: '评估',
    };
    const auditArr = [
      `待${auditStatus[type]}`,
      `${auditStatus[type]}通过`,
      `${auditStatus[type]}不通过`,
    ];
    if (type === 'audit') {
      apifAuditInfo({ id }).then(({ data }) => {
        const factorIsNew = factorIsNewObj[data.data.factorIsNew];
        const fauditResult = `${auditArr[data.data.fauditResult]}`;

        form.setFieldsValue({ ...data.data, factorIsNew, fauditResult });
      });
    } else if (type === 'reAudit') {
      apisAuditInfo({ id }).then(({ data }) => {
        const factorIsNew = factorIsNewObj[data.data.factorIsNew];
        const sauditResult = `${auditArr[data.data.sauditResult]}`;
        form.setFieldsValue({ ...data.data, factorIsNew, sauditResult });
        modalForm.setFieldsValue({
          sFactorLevel: data.data.sfactorLevel,
        });
      });
    } else if (type === 'assess') {
      apitAuditInfo({ id }).then(({ data }) => {
        auditArr.push('无需评估');
        const factorIsNew = factorIsNewObj[data.data.factorIsNew];
        const sAuditArr = [`待复核`, `复核通过`, `复核不通过`];
        const sauditResult = `${sAuditArr[data.data.sauditResult]}`;

        const tauditResult = `${auditArr[data.data.tauditResult]}`;
        form.setFieldsValue({
          ...data.data,
          factorIsNew,
          tauditResult,
          sauditResult,
        });
        modalForm.setFieldsValue({
          tFactorLevel: data.data.sfactorLevel,
        });
      });
    } else if (type === 'finalAssessment') {
      // todo 获取终评详情
      apifhAuditInfo({ id }).then(({ data }) => {
        auditArr.push('无需评估');
        const factorIsNew = factorIsNewObj[data.data.factorIsNew];
        const sAuditArr = [`待复核`, `复核通过`, `复核不通过`];
        const sauditResult = `${sAuditArr[data.data.sauditResult]}`;

        const tauditResult = `${auditArr[data.data.tauditResult]}`;
        const fhAuditResult = `${auditArr[data.data.fhAuditResult]}`;
        form.setFieldsValue({
          ...data.data,
          factorIsNew,
          tauditResult,
          fhAuditResult,
          sauditResult,
        });
        modalForm.setFieldsValue({
          fhFactorLevel: data.data.tfactorLevel,
        });
      });
    }
  };

  const tipMsg = (data: any) => {
    if (data.code === 200) {
      Toast('success', '操作成功');
      setVisibe(false);
      if (pageType === 'assess') {
        history.replace(`${RouteMaps.assessDetail}?id=${id}`);
      } else {
        setTimeout(() => {
          history.goBack();
        }, 800);
      }
    } else {
      Toast('warn', '操作失败，请稍后再试');
    }
  };
  useEffect(() => {
    const path = history.location.pathname;
    // /** 判断页面类型 */
    if (path.includes('audit')) {
      setPageType('audit');
      getfAuditDetail('audit');
    } else if (path.includes('reAudit')) {
      setPageType('reAudit');
      getfAuditDetail('reAudit');
    } else if (path.includes('assess')) {
      setPageType('assess');
      getfAuditDetail('assess');
    } else if (path.includes('finalAssessment')) {
      setPageType('finalAssessment');
      getfAuditDetail('finalAssessment');
    }
    /** 是否为详情 */
    setIsDetail(path.includes('Detail'));
  }, []);

  useEffect(() => {
    let infoType = 1;
    if (isNull(pageType)) return;
    switch (pageType) {
      case 'audit':
        infoType = 1;
        break;
      case 'reAudit':
        infoType = 2;
        break;
      case 'assess':
        infoType = 3;
        break;
      case 'finalAssessment':
        infoType = 4;
        break;
      default:
        break;
    }
    setFactorTableSearchPrams(searchParams => ({
      ...searchParams,
      infoType,
    }));
  }, [pageType]);

  const formItems = getFormItemFn({ pageType, isDetail });
  const modalFormItems = getModalFormItemFn({
    pageType,
    pageName: buttonText(pageType),
  });

  return (
    <div className={styles.factorAuidtDetail}>
      <FormItemUtil
        antdFormProps={formProps}
        formItems={formItems}
        paddRight={30}
      />
      <div style={{ textAlign: 'right' }}>
        {isDetail || (
          <Button
            type='primary'
            onClick={() => {
              setVisibe(true);
            }}
          >
            {buttonText(pageType)}
          </Button>
        )}
      </div>
      <p>因子列表</p>
      <CommonTable
        columns={[...indexColumn, ...tableColumns(history, pageType, isDetail)]}
        scroll={{ y: '67vh' }}
        fetchApi={params => {
          return getAuditFactorList({
            ...factorTableSearchPrams,
            id,
            pageNum: params.page,
            pageSize: params.size,
          });
        }}
        returnFetchApi={(
          back: AxiosResponse<{
            rows: MarkList[];
            total: number;
          }>,
        ) => {
          return {
            data: back.data.rows,
            count: back.data.total,
          };
        }}
        searchParams={factorTableSearchPrams}
        pagePosition
        onRow={record => {
          return {
            onClick: () => {
              let path = '';
              if (pageType === 'audit') {
                if (isDetail) {
                  path = RouteMaps.auditDetailFactorDetail;
                } else {
                  path = RouteMaps.auditFactorDetail;
                }
              } else if (pageType === 'reAudit') {
                if (isDetail) {
                  path = RouteMaps.reAuditDetailFactorDetail;
                } else {
                  path = RouteMaps.reAuditOpreationFactorDetail;
                }
              } else if (pageType === 'assess') {
                if (isDetail) {
                  path = RouteMaps.assessDetailFactorDetail;
                } else {
                  path = RouteMaps.assessOpreationFactorDetail;
                }
              } else if (pageType === 'finalAssessment') {
                if (isDetail) {
                  path = RouteMaps.finalAssessmentDetailFactorDetail;
                } else {
                  path = RouteMaps.finalAssessmentOpreationFactorDetail;
                }
              }
              if (path) {
                history.push(`${path}?id=${(record as { id: string })?.id}`);
              }
            },
          };
        }}
        onFilterOrSorterChange={(_, sorter, extra) => {
          if (extra?.action === 'sort' && sorter && !('length' in sorter)) {
            setFactorTableSearchPrams(searchParams => ({
              ...searchParams,
              sortKey: sorter.field as React.Key,
              sortOrderBy: sorter.order === 'ascend' ? 'asc' : 'desc',
            }));
          }
        }}
      />

      <FormActions
        className={styles.actions}
        buttons={[
          {
            type: 'default',
            title: '返回',
            onClick: async () => {
              history.goBack();
            },
          },
        ]}
      />
      <Modal
        open={visibe}
        confirmLoading={isSumit}
        title={modalTitle(pageType)}
        onCancel={() => setVisibe(false)}
        onOk={async () => {
          changeIsSumit(true);
          await modalForm.validateFields().then(
            async value => {
              const path = history.location.pathname;
              const data = form.getFieldsValue();
              if (value.auditType === 2 && !value?.auditContent) {
                changeIsSumit(false);
                return Toast('warn', '请填写说明');
              }
              const commData = {
                id,
                auditType: value?.auditType,
                auditContent: value?.auditContent,
              };
              if (path === RouteMaps.auditOpreation) {
                // 排放因子审核操作
                const res = await apiFirstAudit({
                  ...commData,
                  factorLevel: value.fhFactorLevel,
                  id,
                });
                tipMsg(res.data);
              } else if (path === RouteMaps.reAuditOpreation) {
                // 排放因子复核操作
                const res = await apiSecondAudit({
                  ...commData,
                  sFactorLevel: value.sFactorLevel,
                  id,
                });
                tipMsg(res.data);
              } else if (path === RouteMaps.assessOpreation) {
                // 排放因子评估操作
                const res = await apiThirdAudit({
                  ...commData,
                  createBy: data.createBy,
                  tFactorLevel: value.tFactorLevel,
                  id,
                });
                tipMsg(res.data);
              } else if (path === RouteMaps.finalAssessmentOperation) {
                // 排放因子终评操作
                const res = await finalAssess({
                  ...commData,
                  createBy: data.createBy,
                  fhFactorLevel: value.fhFactorLevel,
                  id,
                });
                tipMsg(res.data);
              }
              changeIsSumit(false);

              return '';
            },
            () => changeIsSumit(false),
          );
        }}
      >
        <FormItemUtil
          antdFormProps={modalFormProps}
          formItems={modalFormItems}
          paddRight={1}
        />
      </Modal>
    </div>
  );
};

export default FactorAuditDetail;
