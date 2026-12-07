/* eslint-disable react/no-array-index-key */
import { ProTable, ActionType } from '@ant-design/pro-components';
import { Button, Modal } from 'antd';
import { FC, useRef, useState } from 'react';

import { Toast } from '@/utils/verifty';

import styles from './index.module.less';
import MeasuresDrawer from '../MeasuresDrawer';
import {
  COST_EARN_UNIT,
  FEASIBILITY,
  FEASIBILITY_LABEL,
  MEASURES_TYPE,
  MEASURES_TYPE_LABEL,
  PARAM_TYPE,
  REDUCTION_EFFECT_UNIT,
} from '../constant';
import { copyMeasures, getMeasuresList } from '../service';
import { MeasuresType } from '../type';
import { findCascadeValue } from '../utils';

const CustomMeasures: FC<{
  scopeDict: {
    value: string;
    name: string;
    classifyList: {
      value: string;
      name: string;
    }[];
  }[];
  changeTab: (tabKey: string) => void;
}> = ({ scopeDict, changeTab }) => {
  const tableRef = useRef<ActionType>();

  const [pager, setPager] = useState({
    pageNum: 1,
    pageSize: 10,
  });

  const onMeasuresCopy = (data: { id: number }) => {
    Modal.confirm({
      title: '确认',
      content: '确认要复制该减排措施？',
      onOk: async () => {
        await copyMeasures(data);
        Toast('success', '复制成功');
        changeTab('system');
      },
    });
  };

  return (
    <ProTable<MeasuresType>
      actionRef={tableRef}
      search={{
        defaultCollapsed: false,
      }}
      pagination={{
        defaultPageSize: 10,
      }}
      tableLayout='fixed'
      scroll={{ x: 'max-content' }}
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
          render: (_, { paramItem = [] }) => {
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
          render: (_, { earnings = [], cost = [] }) => {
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
          dataIndex: 'companyName',
          title: '组织名称',
          width: 200,
          valueType: 'text',
        },
        {
          dataIndex: 'companyNum',
          title: '组织编码',
          width: 200,
          hideInSearch: true,
        },
        {
          dataIndex: 'updateTime',
          title: '更新时间',
          width: 200,
          hideInSearch: true,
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
            return (
              <>
                <MeasuresDrawer id={id} readPretty>
                  <Button type='link'>详情</Button>
                </MeasuresDrawer>
                <Button type='link' onClick={() => onMeasuresCopy({ id })}>
                  复制
                </Button>
                ,
              </>
            );
          },
        },
      ]}
      request={async params => {
        const pageNum = params.current || 1;
        const pageSize = params.pageSize || 10;

        setPager({ pageNum, pageSize });

        const { type, name, feasibility, companyName, scopeValues } = params;

        const { data } = await getMeasuresList({
          pageNum,
          pageSize,
          channelType: 2,
          name,
          type,
          feasibility,
          companyName,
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

export default CustomMeasures;
