import { Button, Popconfirm, Space } from 'antd';
import { compact } from 'lodash-es';
import type { ActionType, ProColumns } from '@ant-design/pro-components';
import type { IlcdUprResp } from '../../type';
import { apiDeleteILCDUprData } from '../../service';
import { Toast } from '@/utils/verifty';
import { desensitizedFieldTitle } from '../../utils/desensitizationMath';
import styles from '../index.module.less';

export const tableColumns = ({
  isDetail,
  onEdit,
  desensitizationCoefficient,
}: {
  isDetail?: boolean;
  onEdit: (record: IlcdUprResp) => void;
  /** 因子基本信息中的脱敏系数，用于表头如 脱敏后数量 (5%) */
  desensitizationCoefficient?: number;
}): ProColumns<IlcdUprResp>[] =>
  compact([
    {
      title: '序号',
      dataIndex: 'allIndex',
      width: 60,
    },
    {
      title: '流名称',
      dataIndex: 'flowName',
      width: 180,
      render: (_, record) => {
        const { flowName, referenceFlow } = record || {};
        return (
          <div className={styles.referenceNameWrapper}>
            <span className={styles.flowNameText} title={flowName}>
              {flowName}
            </span>
            {referenceFlow === 1 && (
              <div className={styles.referenceFlag}>参考流特性</div>
            )}
          </div>
        );
      },
    },
    {
      title: '类别',
      dataIndex: 'typeOfFlow',
      width: 180,
      ellipsis: { showTitle: true },
    },
    {
      title: '数量',
      dataIndex: 'rawDataAmount',
      width: 100,
    },
    {
      title: desensitizedFieldTitle('脱敏后数量', desensitizationCoefficient),
      dataIndex: 'meanAmount',
      width: 150,
    },
    {
      title: '单位',
      dataIndex: 'unitName',
      width: 80,
    },
    {
      title: '数据模型变量引用',
      dataIndex: 'referenceToVariable',
      width: 160,
      ellipsis: { showTitle: true },
    },
    {
      title: '计算结果',
      dataIndex: 'rawDataResultingAmount',
      width: 100,
    },
    {
      title: desensitizedFieldTitle(
        '脱敏后计算结果',
        desensitizationCoefficient,
      ),
      dataIndex: 'resultingAmount',
      width: 180,
    },
    {
      title: '最小值',
      dataIndex: 'minimumAmount',
      width: 100,
    },
    {
      title: '最大值',
      dataIndex: 'maximumAmount',
      width: 100,
    },
    {
      title: '地点',
      dataIndex: 'location',
      width: 100,
      ellipsis: { showTitle: true },
    },
    {
      title: '不确定性分布类型',
      dataIndex: 'uncertaintyDistributionType',
      width: 160,
      ellipsis: { showTitle: true },
    },
    {
      title: '标准差',
      dataIndex: 'relativeStddev95',
      width: 100,
    },
    {
      title: '分配信息',
      dataIndex: 'allocationInfo',
      width: 120,
      ellipsis: { showTitle: true },
    },
    {
      title: '数据来源类型',
      dataIndex: 'dataSourceType',
      width: 120,
      ellipsis: { showTitle: true },
    },
    {
      title: '数据获取方式',
      dataIndex: 'dataDerivationTypeStatus',
      width: 120,
      ellipsis: { showTitle: true },
    },
    {
      title: '备注',
      dataIndex: 'generalComment',
      width: 120,
      ellipsis: { showTitle: true },
    },
    !isDetail && {
      title: '操作',
      dataIndex: 'action',
      fixed: 'right' as const,
      width: 150,
      render: (
        _: any,
        record: IlcdUprResp,
        __: number,
        action: ActionType | undefined,
      ) => (
        <Space>
          <Button type='link' onClick={() => onEdit(record)}>
            编辑
          </Button>
          <Popconfirm
            title='确认删除该条数据？'
            onConfirm={async () => {
              if (!record.id) return;
              const res = await apiDeleteILCDUprData({ idStr: record.id });
              if (res?.data?.code !== 200) {
                Toast('error', res?.data?.msg || '删除失败');
                return;
              }
              action?.reload?.();
            }}
          >
            <Button type='link'>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ]);
