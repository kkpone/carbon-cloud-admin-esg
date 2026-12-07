import { createForm } from '@formily/core';
import { createSchemaField, FormConsumer } from '@formily/react';
import { FormActions } from '@src/components/FormActions';
import { compact } from 'lodash-es';
import { FC, memo, useEffect, useMemo, useState } from 'react';
import { useHistory } from 'react-router-dom';

import {
  Input,
  FormItem,
  FormLayout,
  FormGrid,
  Radio,
  Form,
} from '@formily/antd-v5';
import { Button, Table } from 'antd';
import { OrgCard } from './component/orgCard';
import style from './index.module.less';
import { baseSchema, uploadSchema } from './schema';
import FormlilyUpload from './component/formlilyUpload';
import Division from './component/Division';
import { columns } from './columns';
import { ApplyInfoReturn, ReportAccountSnap, ReportResp } from '../../type';
import FootPrintReportInfoDrawer from './FootPrintReportInfoDrawer';
import { apiGetReportSnapInfo, getAuthInfo } from '../../service';
import {
  CERTIFYPROJECTTYPE,
  COMPARISON_REPORT_TYPE,
  COMPARISON_REPORT_TYPE_LABEL,
} from '../../const';
import Tags from './component/Tags';
import { changeTableColumsNoText } from '@/components/TableUtil/util';
import useUrlState from '@ahooksjs/use-url-state';

interface ApplayCertificationProps {
  readonly: boolean;
  initValues?: ApplyInfoReturn;
}

const SchemaField = createSchemaField({
  components: {
    Input,
    FormItem,
    FormLayout,
    FormGrid,
    Radio,
    FormlilyUpload,
  },
});

const ApplayCertification: FC<ApplayCertificationProps> = props => {
  const { readonly, initValues } = props;

  const [reportInfoVis, setReportInfoVis] = useState<boolean>(false);

  // const initData = useMemo(() => initValues, [initValues]);

  const [initData, setInitData] = useState<ApplyInfoReturn>();

  const [{ authType, period, orgId, id, applyNo }] = useUrlState<{
    // pageType: PAGETAYPE;
    id?: string;
    applyNo?: string;
    authType?: CERTIFYPROJECTTYPE;
    period?: string;
    orgId?: string;
    source?: string;
  }>();

  const getInfo = async () => {
    const { data } = await getAuthInfo({
      id,
    });
    setInitData(data?.data);
  };

  useEffect(() => {
    debugger;
    getInfo();
  }, [id]);

  const [drawerLoading, setDrawerLoading] = useState<boolean>(false);

  const [reportInfoData, setReportInfoData] = useState<ReportResp>();

  const history = useHistory();

  const form = useMemo(
    () =>
      createForm({
        readPretty: readonly,
      }),
    [],
  );

  useEffect(() => {
    if (initData && form) {
      form.setValues({
        authType: initData?.authType,
        projectName: initData?.projectName,
        projectNo: initData?.projectNo,
        fileList:
          initData?.fileList?.map(fl => ({
            name: fl.name,
            url: fl.url,
            id: fl.id,
          })) || [],
      });
    }
  }, [initData, form, readonly]);

  const expandedRowRender = (record: ReportResp) => (
    <Table
      columns={changeTableColumsNoText<ReportAccountSnap>(
        [
          {
            title: '产品名称',
            width: 200,
            dataIndex: 'productName',

            render: (t, r) => {
              const { type } = record;
              const { baseType = 0 } = r;
              const tags = (
                <div className={style.dac}>
                  <Tags
                    text={COMPARISON_REPORT_TYPE_LABEL[baseType]}
                    styleCss={
                      baseType === COMPARISON_REPORT_TYPE.TARGET
                        ? {
                            background: '#3491FA',
                            color: '#fff',
                          }
                        : {
                            background: '#0CBF9F',
                            color: '#fff',
                          }
                    }
                  />

                  <span
                    style={{
                      marginLeft: 8,
                    }}
                  >
                    {t}
                  </span>
                </div>
              );

              return type === CERTIFYPROJECTTYPE.COMPARE_REPORT
                ? tags
                : t || '-';
            },
          },
          {
            title: '规格型号',

            width: 150,
            dataIndex: 'specification',
            ellipsis: true,
          },
          {
            title: '功能单位',

            width: 200,
            dataIndex: 'accountName',
            ellipsis: true,
          },
          {
            title: '核算周期',

            width: 200,
            dataIndex: 'startTime',
            render: (t, r) => (
              <span>{`${r?.startTime?.split(' ')?.[0] || '-'}至${
                r?.endTime?.split(' ')?.[0] || '-'
              }`}</span>
            ),
          },
          {
            title: '单位排放量',
            width: 200,
            dataIndex: 'factor',
            render: (t, r) => <span>{`${r?.factor}${r?.factorUnit}`}</span>,
          },
        ],
        '-',
      )}
      dataSource={record?.accountSnapList || []}
      rowKey='id'
      size='small'
      pagination={false}
    />
  );

  const onOpenReportInfoDrawer = async () => {
    try {
      if (drawerLoading) return;
      setReportInfoVis(true);
      setDrawerLoading(true);
      const { data } = await apiGetReportSnapInfo({ id: Number(initData?.id) });

      setReportInfoData(data?.data || {});
    } finally {
      setDrawerLoading(false);
    }
  };

  return (
    <div className={style.applayCertification}>
      <Form form={form} previewTextPlaceholder='-'>
        <FormLayout layout='vertical'>
          <div>
            <h4>项目基本信息</h4>
            <SchemaField schema={baseSchema()} />
            <FormConsumer>
              {form => {
                if (
                  form.values.authType === CERTIFYPROJECTTYPE.CARBON_HANDLING
                ) {
                  return <OrgCard id={initData?.id.toString()} />;
                }
                return <></>;
              }}
            </FormConsumer>
            <Division />
            <FormConsumer>
              {form => {
                if (
                  form.values.authType !== CERTIFYPROJECTTYPE.CARBON_HANDLING
                ) {
                  return (
                    <>
                      <h4>申请内容</h4>
                      <div className={style.pb16}>
                        <Table
                          scroll={{
                            x: 900,
                          }}
                          columns={[
                            ...columns,
                            {
                              dataIndex: 'action',
                              width: 196,
                              title: '操作',
                              render() {
                                return (
                                  <Button
                                    type='link'
                                    onClick={onOpenReportInfoDrawer}
                                  >
                                    详情
                                  </Button>
                                );
                              },
                            },
                          ]}
                          dataSource={
                            initData?.reportInfo ? [initData?.reportInfo] : []
                          }
                          expandable={{
                            expandedRowRender,
                          }}
                          pagination={false}
                        />
                      </div>
                      <Division />
                    </>
                  );
                }
                return <></>;
              }}
            </FormConsumer>
            <h4>证明材料</h4>
            <div>
              <div className={style.tip}>
                请上传与排放源活动数据相关的证明材料，例如电费发票、能源统计表、物料清单（BOM）等，以辅助我们进行碳足迹的核验工作。
              </div>
              <SchemaField schema={uploadSchema()} />
            </div>
          </div>
        </FormLayout>
      </Form>

      <FootPrintReportInfoDrawer
        title='报告详情'
        reportData={reportInfoData}
        open={reportInfoVis}
        onClose={() => {
          setReportInfoVis(false);
        }}
        loading={drawerLoading}
      />

      <FormActions
        buttons={compact([
          {
            title: '返回',
            onClick: async () => {
              history.push('/authentication/carbonPrintfootCertification');
            },
          },
        ])}
      />
    </div>
  );
};

export default memo(ApplayCertification);
