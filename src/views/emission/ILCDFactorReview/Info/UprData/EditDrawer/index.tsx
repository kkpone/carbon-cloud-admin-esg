import { Form } from '@formily/antd-v5';
import { createForm, onFieldValueChange } from '@formily/core';
import { Button, Drawer, Space, Spin } from 'antd';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Toast } from '@/utils/verifty';
import { apiGetILCDUprDetail, apiEditILCDUprData } from '../../../service';
import type { IlcdUprResp } from '../../../type';
import type { FlowSelectResp } from '../../../components/FlowSelectModal/type';
import FlowSelectModal from '../../../components/FlowSelectModal';
import { SchemaField, editSchema } from './schema';
import {
  useILCDUncertaintyDistributionTypeEnums,
  useILCDDataSourceTypeEnums,
  useILCDDataDerivationTypeStatusEnums,
} from '../../../hooks';
import {
  calcDesensitizedAmount,
  formatDesensitizedAmountString,
  parseNumericFormValue,
} from '../../../utils/desensitizationMath';

interface EditDrawerProps {
  /** 抽屉显隐 */
  open: boolean;
  /** 当前编辑行数据 */
  record: IlcdUprResp | null;
  /** 因子id，供选择流弹窗筛选使用 */
  factorId?: number;
  /** 因子基本信息中的脱敏系数，用于表单项标题展示 */
  desensitizationCoefficient?: number;
  /** 关闭抽屉 */
  onClose: () => void;
  /** 保存成功后回调 */
  onOk: () => void;
}

export const EditDrawer = ({
  open,
  record,
  factorId,
  desensitizationCoefficient,
  onClose,
  onOk,
}: EditDrawerProps) => {
  const [drawerLoading, setDrawerLoading] = useState(false);
  const [btnLoading, setBtnLoading] = useState(false);

  /** 选择流弹窗显隐 */
  const [flowSelectModalOpen, setFlowSelectModalOpen] = useState(false);

  /** 当前触发选择流的字段名 */
  const [selectedFieldName, setSelectedFieldName] = useState<string>();

  /** 不确定性分布类型枚举 */
  const uncertaintyDistributionTypeEnums =
    useILCDUncertaintyDistributionTypeEnums();

  /** 数据来源类型枚举 */
  const dataSourceTypeEnums = useILCDDataSourceTypeEnums();

  /** 数据获取方式枚举 */
  const dataDerivationTypeStatusEnums = useILCDDataDerivationTypeStatusEnums();

  /** 详情接口返回的脱敏系数（%）；为 null 时不自动计算脱敏数量 */
  const desensitizationCoefficientRef = useRef<number | null>(null);

  /**
   * 详情 setValues 期间为 true，避免 onFieldValueChange 用公式覆盖接口返回的脱敏字段；
   * 仅用户后续修改数量/计算结果时再联动更新。
   */
  const skipUprDesensitizeSyncRef = useRef(false);

  const form = useMemo(
    () =>
      createForm({
        effects() {
          onFieldValueChange('rawDataAmount', field => {
            if (skipUprDesensitizeSyncRef.current) return;
            const f = field.form;
            const coef = desensitizationCoefficientRef.current;
            /** 无系数时无法自动换算，保留接口回填的脱敏后数量 */
            if (coef === null) {
              return;
            }
            const raw = parseNumericFormValue(field.value);
            if (raw === null) {
              f.setFieldState('meanAmount', { value: undefined });
              return;
            }
            const v = calcDesensitizedAmount(raw, coef);
            f.setFieldState('meanAmount', {
              value: formatDesensitizedAmountString(v),
            });
          });
          onFieldValueChange('rawDataResultingAmount', field => {
            if (skipUprDesensitizeSyncRef.current) return;
            const f = field.form;
            const coef = desensitizationCoefficientRef.current;
            if (coef === null) {
              return;
            }
            const raw = parseNumericFormValue(field.value);
            if (raw === null) {
              f.setFieldState('resultingAmount', { value: undefined });
              return;
            }
            const v = calcDesensitizedAmount(raw, coef);
            f.setFieldState('resultingAmount', {
              value: formatDesensitizedAmountString(v),
            });
          });
        },
      }),
    [open],
  );

  /** 抽屉打开时加载详情数据 */
  useEffect(() => {
    if (!open || !record?.id) return;
    setDrawerLoading(true);
    apiGetILCDUprDetail({ id: record.id })
      .then(({ data }) => {
        if (data?.code !== 200) {
          Toast('error', data?.msg || '获取详情失败');
          return;
        }
        const detail = data?.data;
        const coef = parseNumericFormValue(detail?.desensitizationCoefficient);
        desensitizationCoefficientRef.current = coef;

        const { flowMaster } = detail || {};
        skipUprDesensitizeSyncRef.current = true;
        form.setValues({
          ...detail,
          typeOfFlow: flowMaster?.typeOfFlow,
          classification: flowMaster?.classification,
        });
        setTimeout(() => {
          skipUprDesensitizeSyncRef.current = false;
        }, 0);

        /**
         * 为下拉字段设置 dataSource，使编辑时能通过 uuid 显示名称
         * @param fieldName 字段名，对应的 Name 字段自动拼接 `${fieldName}Name`
         */
        const setFieldDataSource = (fieldName: string) => {
          const nameField = `${fieldName}Name`;
          const uuid = data.data?.[fieldName as keyof IlcdUprResp];
          const name = data.data?.[nameField as keyof IlcdUprResp];
          if (uuid && name) {
            form.setFieldState(fieldName, {
              dataSource: [{ label: name as string, value: uuid as string }],
            });
          }
        };

        setFieldDataSource('referenceToFlow');
      })
      .finally(() => setDrawerLoading(false));
  }, [open, record]);

  /** 抽屉打开时设置下拉枚举选项 */
  useEffect(() => {
    if (!open) return;
    if (uncertaintyDistributionTypeEnums) {
      form.setFieldState('uncertaintyDistributionType', {
        dataSource: uncertaintyDistributionTypeEnums.map(item => ({
          label: item.name,
          value: item.value,
        })),
      });
    }
    if (dataSourceTypeEnums) {
      form.setFieldState('dataSourceType', {
        dataSource: dataSourceTypeEnums.map(item => ({
          label: item.name,
          value: item.value,
        })),
      });
    }
    if (dataDerivationTypeStatusEnums) {
      form.setFieldState('dataDerivationTypeStatus', {
        dataSource: dataDerivationTypeStatusEnums.map(item => ({
          label: item.name,
          value: item.value,
        })),
      });
    }
  }, [
    open,
    form,
    uncertaintyDistributionTypeEnums,
    dataSourceTypeEnums,
    dataDerivationTypeStatusEnums,
  ]);

  /** 点击"选择流"按钮，记录当前字段名并打开弹窗 */
  const onSelectFlowClick = (fieldName: string) => {
    setSelectedFieldName(fieldName);
    setFlowSelectModalOpen(true);
  };

  /** 选择流弹窗确认后回填表单 */
  const handleFlowSelectOk = (data?: { selectRows?: FlowSelectResp[] }) => {
    const { selectRows } = data ?? {};
    const selectedRow = selectRows?.[0];
    if (!selectedRow) return;

    const { flowName, uuid, unitName, typeOfFlow, classification } =
      selectedRow;

    form.setValues({ unitName, typeOfFlow, classification });

    const fieldName = selectedFieldName || 'referenceToFlow';
    const nameField = `${fieldName}Name`;
    const option = [{ label: flowName, value: uuid }];

    form.setFieldState(fieldName, { value: uuid, dataSource: option });
    form.setFieldState(nameField, { value: flowName });

    setFlowSelectModalOpen(false);
  };

  return (
    <Drawer
      title='编辑输入/输出'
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
                const values = await form.submit<IlcdUprResp>();
                const { idStr } = values || {};
                const res = await apiEditILCDUprData({
                  ...values,
                  id: idStr,
                  processId: factorId,
                  uprOrLci: '0',
                });
                if (res?.data?.code !== 200) {
                  Toast('error', res?.data?.msg || '保存失败');
                  return;
                }
                Toast('success', '保存成功');
                setBtnLoading(false);
                form.reset();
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
          <SchemaField
            schema={editSchema({
              onSelectFlowClick,
              desensitizationCoefficient,
            })}
          />
        </Form>
      </Spin>

      {/* 选择流弹窗 */}
      <FlowSelectModal
        open={flowSelectModalOpen}
        factorId={factorId}
        handleCancel={() => setFlowSelectModalOpen(false)}
        handleOk={handleFlowSelectOk}
      />
    </Drawer>
  );
};

export default EditDrawer;
