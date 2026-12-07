import { Form } from '@formily/antd-v5';
import { createForm, onFieldValueChange, type Field } from '@formily/core';
import { Button, Drawer, Space, Spin } from 'antd';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Toast } from '@/utils/verifty';
import { apiGetILCDLciaDetail, apiEditILCDLciaResult } from '../../../service';
import type { LciaRow } from '../../../type';
import { SchemaField, editSchema } from './schema';
import {
  calcDesensitizedAmount,
  formatDesensitizedAmountString,
  parseNumericFormValue,
} from '../../../utils/desensitizationMath';
import {
  useILCDImpactCategoryEnums,
  useILCDImpactIndicatorEnums,
  useILCDLciaMethodEnums,
  useILCDUncertaintyDistributionTypeEnums,
} from '../../../hooks';

interface EditDrawerProps {
  /** 抽屉显隐 */
  open: boolean;
  /** 当前编辑行数据 */
  record: LciaRow | null;
  /** 审核/复核记录 id，编辑接口必填上下文 */
  auditId?: number;
  /** 关闭抽屉 */
  onClose: () => void;
  /** 保存成功后的回调，用于刷新外部列表 */
  onOk: () => void;
}

export const EditDrawer = ({
  open,
  record,
  auditId,
  onClose,
  onOk,
}: EditDrawerProps) => {
  const [drawerLoading, setDrawerLoading] = useState(false);
  const [btnLoading, setBtnLoading] = useState(false);

  /** LCIA 方法枚举 */
  const lciaMethodEnums = useILCDLciaMethodEnums();

  /** LCIA方法-影响类别枚举 */
  const impactCategoryEnums = useILCDImpactCategoryEnums();

  /** LCIA方法-影响指标枚举 */
  const impactIndicatorEnums = useILCDImpactIndicatorEnums();

  /** 不确定性分布类型枚举 */
  const uncertaintyDistributionTypeEnums =
    useILCDUncertaintyDistributionTypeEnums();

  /**
   * 详情 setValues 期间为 true，避免 onFieldValueChange 覆盖接口返回的脱敏后 LCIA
   */
  const skipLciaDesensitizeSyncRef = useRef(false);

  const form = useMemo(
    () =>
      createForm({
        effects() {
          const syncLciaResultAmount = (field: Field) => {
            if (skipLciaDesensitizeSyncRef.current) return;
            const f = field.form;
            const raw = parseNumericFormValue(
              f.values?.rawDataLciaResultAmount,
            );
            const coef = parseNumericFormValue(
              f.values?.desensitizationCoefficient,
            );
            if (raw === null || coef === null) {
              f.setFieldState('lciaResultAmount', { value: undefined });
              return;
            }
            const v = calcDesensitizedAmount(raw, coef);
            f.setFieldState('lciaResultAmount', {
              value: formatDesensitizedAmountString(v),
            });
          };
          onFieldValueChange('rawDataLciaResultAmount', syncLciaResultAmount);
          onFieldValueChange(
            'desensitizationCoefficient',
            syncLciaResultAmount,
          );
        },
      }),
    [open],
  );

  /** 抽屉打开时加载详情数据 */
  useEffect(() => {
    if (!open || !record) return;
    if (record.id) {
      setDrawerLoading(true);
      apiGetILCDLciaDetail({ id: record.id })
        .then(({ data }) => {
          if (data?.code !== 200) {
            Toast('error', data?.msg || '获取详情失败');
            return;
          }
          skipLciaDesensitizeSyncRef.current = true;
          form.setValues(data?.data ?? record);
          setTimeout(() => {
            skipLciaDesensitizeSyncRef.current = false;
          }, 0);
        })
        .finally(() => setDrawerLoading(false));
    } else {
      skipLciaDesensitizeSyncRef.current = true;
      form.setValues(record);
      setTimeout(() => {
        skipLciaDesensitizeSyncRef.current = false;
      }, 0);
    }
  }, [open, record]);

  /** 抽屉打开时设置下拉枚举选项 */
  useEffect(() => {
    if (!open) return;
    if (lciaMethodEnums) {
      form.setFieldState('lciaMethod', {
        dataSource: lciaMethodEnums.map(item => ({
          label: item.lciaMethodName,
          value: item.uuid,
        })),
      });
    }
    if (impactCategoryEnums) {
      form.setFieldState('lciaCategory', {
        dataSource: impactCategoryEnums.map(item => ({
          label: item.name,
          value: item.value,
        })),
      });
    }
    if (impactIndicatorEnums) {
      form.setFieldState('lciaIndicator', {
        dataSource: impactIndicatorEnums.map(item => ({
          label: item.name,
          value: item.value,
        })),
      });
    }
    if (uncertaintyDistributionTypeEnums) {
      form.setFieldState('uncertaintyType', {
        dataSource: uncertaintyDistributionTypeEnums.map(item => ({
          label: item.name,
          value: item.value,
        })),
      });
    }
  }, [
    open,
    form,
    lciaMethodEnums,
    impactCategoryEnums,
    impactIndicatorEnums,
    uncertaintyDistributionTypeEnums,
  ]);

  return (
    <Drawer
      title='编辑LCIA结果'
      open={open}
      onClose={onClose}
      destroyOnClose
      size='large'
      footer={
        <Space style={{ float: 'right' }}>
          <Button onClick={onClose}>取消</Button>
          <Button
            type='primary'
            loading={btnLoading}
            onClick={async () => {
              setBtnLoading(true);
              try {
                const values = await form.submit<LciaRow>();
                const res = await apiEditILCDLciaResult({
                  ...values,
                  id: record?.id,
                  auditId,
                });
                if (res?.data?.code !== 200) {
                  Toast('error', res?.data?.msg || '保存失败');
                  return;
                }
                onOk();
              } catch {
                // form 校验失败时，表单已展示内联错误
              } finally {
                setBtnLoading(false);
              }
            }}
          >
            保存
          </Button>
        </Space>
      }
    >
      <Spin spinning={drawerLoading}>
        <Form form={form} previewTextPlaceholder='-'>
          <SchemaField schema={editSchema()} />
        </Form>
      </Spin>
    </Drawer>
  );
};

export default EditDrawer;
