/* eslint-disable react/no-array-index-key */
import { ProTable, ActionType } from '@ant-design/pro-components';
import { Button } from 'antd';
import { FC, useRef, useState } from 'react';

import { Toast } from '@/utils/verifty';

import styles from './index.module.less';
import MeasuresDrawer from '../MeasuresDrawer';
import UseCountModal from '../UseCountModal';
import {
  COST_EARN_UNIT,
  FEASIBILITY,
  FEASIBILITY_LABEL,
  MEASURES_STATUS,
  MEASURES_STATUS_LABEL,
  MEASURES_TYPE,
  MEASURES_TYPE_LABEL,
  PARAM_TYPE,
  REDUCTION_EFFECT_UNIT,
} from '../constant';
import {
  addMeasures,
  editMeasures,
  editMeasuresStatus,
  getMeasuresList,
} from '../service';
import { MeasuresType } from '../type';
import { findCascadeValue } from '../utils';

const SystemMeasures: FC<{
  scopeDict: {
    value: string;
    name: string;
    classifyList: {
      value: string;
      name: string;
    }[];
  }[];
}> = ({ scopeDict }) => {
  const tableRef = useRef<ActionType>();

  const [pager, setPager] = useState({
    pageNum: 1,
    pageSize: 10,
  });

  const add = async (measures: MeasuresType) => {
    const { data } = await addMeasures(measures);
    const { code, msg } = data || {};
    if (code === 200) {
      Toast('success', '添加成功');
      tableRef.current?.reload(true);
    } else {
      Toast('error', msg);
      throw new Error(msg);
    }
  };

  const edit = async (measures: MeasuresType) => {
    const { data } = await editMeasures(measures);
    const { code, msg } = data || {};
    if (code === 200) {
      Toast('success', '编辑成功');
      tableRef.current?.reload();
    } else {
      Toast('error', msg);
      throw new Error(msg);
    }
  };

  const editStatus = async (measures: MeasuresType) => {
    await editMeasuresStatus({
      id: measures.id,
      status:
        measures.status === MEASURES_STATUS.ENABLED
          ? MEASURES_STATUS.DISABLED
          : MEASURES_STATUS.ENABLED,
    });
    Toast('success', '操作成功');
    tableRef.current?.reload();
  };

  return (
    <ProTable<MeasuresType>
      actionRef={tableRef}
      search={{
        labelWidth: 'auto',
        defaultCollapsed: false,
        optionRender(searchConfig, props, dom) {
          return [
            ...dom,
            <MeasuresDrawer onConfirm={add}>
              <Button type='primary'>新增</Button>
            </MeasuresDrawer>,
          ];
        },
      }}
      pagination={{
        defaultPageSize: 10,
      }}
      tableLayout='fixed'
      scroll={{ x: 1200 }}
      columns={[
        {
          dataIndex: '__No__',
          title: '序号',
          width: 70,
          hideInSearch: true,
          fixed: 'left',
          render: (_, record, index) =>
            (pager.pageNum - 1) * pager.pageSize + index + 1,
        },
        {
          dataIndex: 'type',
          title: '措施类型',
          width: 120,
          valueType: 'select',
          fieldProps: {
            options: Object.values(MEASURES_TYPE).map(type => {
              return { label: MEASURES_TYPE_LABEL[type], value: type };
            }),
          },
          fixed: 'left',
        },
        {
          dataIndex: 'name',
          title: '措施名称',
          width: 200,
          ellipsis: true,
          valueType: 'text',
          fixed: 'left',
        },
        {
          dataIndex: 'measureDesc',
          title: '描述',
          width: 240,
          ellipsis: true,
          hideInSearch: true,
        },
        {
          dataIndex: 'paramItem',
          title: '参数项',
          width: 200,
          hideInSearch: true,
          render: (_, { paramItem }) => {
            return (
              <>
                {paramItem.slice(0, 2).map(({ id, name, unit, type }) => {
                  return (
                    <div className={styles.longTableText} key={id}>
                      <span>{name}</span>
                      <span>{type === PARAM_TYPE.PERCENT ? '%' : unit}</span>
                    </div>
                  );
                })}
                {paramItem.length > 2 && <div>...</div>}
              </>
            );
          },
        },
        {
          dataIndex: 'scopeValues',
          title: '减排效果',
          width: 400,
          valueType: 'cascader',
          fieldProps: {
            options: scopeDict,
            fieldNames: {
              label: 'name',
              children: 'classifyList',
            },
            multiple: true,
          },
          render: (_, { reduceResult }) => {
            return (
              <>
                {reduceResult
                  .slice(0, 2)
                  .map(({ type, scope, formula }, index) => {
                    const [scopeCategory, scopeClassify] = findCascadeValue(
                      scopeDict,
                      scope,
                      {
                        label: 'name',
                        value: 'value',
                        children: 'classifyList',
                      },
                    );
                    const unit = REDUCTION_EFFECT_UNIT[type];
                    const formulaText = formula
                      .map(item => item.label)
                      .join('');
                    return (
                      <div className={styles.longTableText} key={index}>
                        <span>{`${scopeCategory?.name}/${scopeClassify?.name}`}</span>
                        <span>{formulaText}</span>
                        <span>{unit}</span>
                      </div>
                    );
                  })}
                {reduceResult.length > 2 && <div>...</div>}
              </>
            );
          },
        },
        {
          dataIndex: 'feasibility',
          title: '可行性',
          width: 120,
          valueType: 'select',
          fieldProps: {
            options: Object.values(FEASIBILITY).map(feasibility => {
              return {
                label: FEASIBILITY_LABEL[feasibility],
                value: feasibility,
              };
            }),
          },
        },
        {
          dataIndex: 'reward',
          title: '成本/收益',
          width: 300,
          hideInSearch: true,
          render: (_, { earnings, cost }) => {
            const earningsText = earnings.map(item => item.label).join('');
            const costText = cost.map(item => item.label).join('');
            return (
              <>
                <div className={styles.longTableText}>
                  <span>成本</span>
                  <span>{costText}</span>
                  <span>{COST_EARN_UNIT.COST}</span>
                </div>
                <div className={styles.longTableText}>
                  <span>收益</span>
                  <span>{earningsText}</span>
                  <span>{COST_EARN_UNIT.EARN}</span>
                </div>
              </>
            );
          },
        },
        {
          dataIndex: 'status',
          title: '状态',
          width: 80,
          valueType: 'select',
          fieldProps: {
            options: Object.values(MEASURES_STATUS).map(status => {
              return {
                label: MEASURES_STATUS_LABEL[status],
                value: status,
              };
            }),
          },
          render: (_, { status }) => MEASURES_STATUS_LABEL[status],
        },
        {
          dataIndex: 'useCount',
          title: '使用次数',
          width: 80,
          hideInSearch: true,
          render: (_, { id, useCount }) => (
            <UseCountModal id={id}>
              <Button type='link'>{useCount}</Button>
            </UseCountModal>
          ),
        },
        {
          dataIndex: '__OPERATE__',
          title: '操作',
          width: 140,
          align: 'center',
          hideInSearch: true,
          fixed: 'right',
          render: (_, record) => {
            const { id } = record;
            return [
              <MeasuresDrawer id={id} onConfirm={data => edit({ ...data, id })}>
                <Button type='link'>详情</Button>
              </MeasuresDrawer>,
              <Button type='link' onClick={() => editStatus(record)}>
                {
                  MEASURES_STATUS_LABEL[
                    record.status === MEASURES_STATUS.ENABLED
                      ? MEASURES_STATUS.DISABLED
                      : MEASURES_STATUS.ENABLED
                  ]
                }
              </Button>,
            ];
          },
        },
      ]}
      request={async params => {
        const pageNum = params.current || 1;
        const pageSize = params.pageSize || 10;
        setPager({ pageNum, pageSize });

        const { type, name, feasibility, status, scopeValues } = params;

        const { data } = await getMeasuresList({
          pageNum,
          pageSize,
          channelType: 1,
          name,
          type,
          feasibility,
          status,
          scopeValues,
        });

        return {
          data: data.rows,
          total: data.total,
        };
      }}
    />
  );
};

export default SystemMeasures;
