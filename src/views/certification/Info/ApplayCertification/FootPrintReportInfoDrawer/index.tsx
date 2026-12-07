/* eslint-disable @typescript-eslint/naming-convention */
import { FormItem, FormGrid, Input, FormLayout, Form } from '@formily/antd-v5';
import { createForm } from '@formily/core';
import { ISchema, createSchemaField } from '@formily/react';
import { Drawer, Modal, Radio, Spin, Table } from 'antd';
import { ColumnsType } from 'antd/es/table';
import { DrawerProps } from 'antd/lib';
import { FC, memo, useEffect, useMemo, useState } from 'react';

import { ReportResp } from '@/views/certification/type';

import { activityData, factorColumns, factorDatas } from './columns';
import { FACTORMODALTABTYPE_LABEL, FactorModalTabType } from './const';
import style from './index.module.less';

interface FootPrintReportInfoDrawerProps extends DrawerProps {
  reportData?: ReportResp;
  loading?: boolean;
}

const SchemaField = createSchemaField({
  components: {
    FormItem,
    FormGrid,
    Input,
    FormLayout,
  },
});

const FootPrintReportInfoDrawer: FC<FootPrintReportInfoDrawerProps> = ({
  reportData,
  loading = false,
  ...rest
}) => {
  const form = useMemo(
    () =>
      createForm({
        readPretty: true,
      }),
    [],
  );

  const [dataModalVis, setDataModalVis] = useState<boolean>(false);

  const [factorModalVis, setFactorModalVis] = useState<boolean>(false);

  const [factorModalTabKey, setFactorModalTabKey] =
    useState<FactorModalTabType>(FactorModalTabType.time);

  const schema: ISchema = {
    type: 'object',
    properties: {
      grid: {
        type: 'void',
        'x-component': 'FormGrid',
        'x-component-props': {
          maxColumns: 1,
        },
        properties: {
          companyProfile: {
            type: 'void',
            'x-component': 'FormGrid.GridColumn',
            'x-component-props': {
              gridSpan: 2,
            },
            properties: {
              companyProfile: {
                title: '公司简介',
                type: 'string',
                'x-decorator': 'FormItem',
                'x-component': 'Input.TextArea',
              },
            },
          },

          empty: {
            type: 'void',
            'x-component': 'FormGrid.GridColumn',
            'x-component-props': {
              gridSpan: 2,
            },
          },
          suppose: {
            type: 'void',
            'x-component': 'FormGrid.GridColumn',
            'x-component-props': {
              gridSpan: 2,
            },
            properties: {
              suppose: {
                title: '产品碳足迹评价的假设',
                type: 'string',
                'x-decorator': 'FormItem',
                'x-component': 'Input.TextArea',
              },
            },
          },
        },
      },
    },
  };

  const activityDataColumns: ColumnsType<any> = [
    {
      dataIndex: 'quality',
      title: '质量等级',
      width: 100,
    },
    {
      dataIndex: 'discirbe',
      title: '描述',
    },
    {
      dataIndex: 'num',
      width: 72,
      title: '分值',
    },
  ];

  useEffect(() => {
    if (form && reportData) {
      form.setInitialValues({
        companyProfile: reportData?.companyProfile,
        suppose: reportData?.suppose,
      });
    }
  }, [reportData, form]);

  const {
    reportActivityList = [],
    reportFactoryList = [],
    accountType,
  } = reportData || {};

  return (
    <Drawer
      {...rest}
      rootClassName={style.footPrintReportInfoDrawer}
      width={800}
      mask={false}
    >
      <Spin spinning={loading}>
        <div className={style.section}>
          <Form form={form} previewTextPlaceholder='-'>
            <FormLayout layout='vertical'>
              <SchemaField schema={schema} />
            </FormLayout>
          </Form>
        </div>
        <div className={style.section}>
          <div className={style.sectionHeader}>
            <h4>活动数据</h4>
            <span
              onClick={() => {
                setDataModalVis(true);
              }}
            >
              活动数据质量评级标准
            </span>
          </div>
          <div>
            {reportActivityList?.map(ra => {
              const {
                dataType_name = '-',
                descs = '-',
                activityType_name = '-',
                dataType = 0,
              } = ra;

              if (accountType === 1 && dataType === 0) return null;

              return (
                <div className={style.dataItem}>
                  <div className={style.top}>
                    <div className={style.icon}>
                      {/* <IconAlibaba
                      type={DATATYPE_ICON[dataType]}
                      style={{
                        color: DATATYPE_COLOR[dataType],
                      }}
                      size={16}
                    /> */}
                    </div>
                    <div className={style.title}>{dataType_name} </div>
                  </div>
                  <div className={style.center}>
                    <div className={style.centerLeft}>
                      <div className={style.des}>活动数据类型 </div>
                      <div className={style.value}>{activityType_name}</div>
                    </div>
                    <div className={style.centerRight}>
                      <div className={style.des}>活动数据描述 </div>
                      <div className={style.value}>{descs || '-'}</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <div className={style.section}>
          <div className={style.sectionHeader}>
            <h4>排放因子</h4>
            <span
              onClick={() => {
                setFactorModalVis(true);
              }}
            >
              排放因子数据质量评级标准
            </span>
          </div>

          <div>
            {reportFactoryList?.map(rf => {
              const {
                dataType_name = '-',
                descs = '-',
                times_name = '-',
                region_name = '-',
                technology_name = '-',
                datas_name = '-',
                methodology_name = '-',
                dataType = 0,
              } = rf;

              if (accountType === 1 && dataType === 0) return null;

              return (
                <div className={style.factorItem}>
                  <div className={style.div2}>
                    <div className={style.icon}>
                      {/* <IconAlibaba
                      type={DATATYPE_ICON[dataType]}
                      style={{
                        color: DATATYPE_COLOR[dataType],
                      }}
                      size={16}
                    /> */}
                    </div>
                    <div className={style.div4}>{dataType_name}</div>
                  </div>
                  <div className={style.div5}>
                    <div className={style.div6}>
                      <div className={style.div7}>时间相关性 </div>
                      <div className={style.div9}>{times_name}</div>
                    </div>
                    <div className={style.div8}>
                      <div className={style.div7}>地域相关性 </div>
                      <div className={style.div9}>{region_name}</div>
                    </div>

                    <div className={style.div8}>
                      <div className={style.div7}>技术相关性 </div>
                      <div className={style.div9}>{technology_name}</div>
                    </div>

                    <div className={style.div8}>
                      <div className={style.div7}>数据准确度 </div>
                      <div className={style.div9}> {datas_name}</div>
                    </div>

                    <div className={style.div8}>
                      <div className={style.div7}>方法学的适合性 </div>
                      <div className={style.div9}>{methodology_name}</div>
                    </div>
                  </div>
                  <div className={style.div10}>
                    <div className={style.div11}>
                      排放因子描述： {descs || '-'}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Spin>
      <Modal
        rootClassName={style.modal}
        open={dataModalVis}
        title='活动数据质量评级标准'
        cancelText='关闭'
        width={704}
        okButtonProps={{
          style: {
            display: 'none',
          },
        }}
        onCancel={() => {
          setDataModalVis(false);
        }}
      >
        <Table
          columns={activityDataColumns}
          dataSource={activityData}
          pagination={false}
        />
      </Modal>
      <Modal
        rootClassName={style.modal}
        open={factorModalVis}
        title='排放因子数据质量评级标准'
        cancelText='关闭'
        width={704}
        okButtonProps={{
          style: {
            display: 'none',
          },
        }}
        onCancel={() => {
          setFactorModalVis(false);
        }}
      >
        <Radio.Group
          options={Object.entries(FACTORMODALTABTYPE_LABEL).map(
            ([value, label]) => ({
              label,
              value,
            }),
          )}
          onChange={v => setFactorModalTabKey(v.target.value)}
          value={factorModalTabKey}
          optionType='button'
          buttonStyle='solid'
        />

        <Table
          columns={factorColumns(factorModalTabKey as FactorModalTabType)}
          dataSource={factorDatas(factorModalTabKey as FactorModalTabType)}
          pagination={false}
        />
      </Modal>
    </Drawer>
  );
};

export default memo(FootPrintReportInfoDrawer);
