import { Button, Space, Spin } from 'antd';
import { Toast } from '@/utils/verifty';
import {
  Input,
  Select,
  Form,
  FormItem,
  FormGrid,
  FormLayout,
  DatePicker,
} from '@formily/antd-v5';
import { createForm } from '@formily/core';
import { createSchemaField } from '@formily/react';
import { useEffect, useMemo, useState } from 'react';
import { schema } from './schemas';
import styles from '../index.module.less';
import { apiGetILCDBasicInfo, apiEditILCDBasicInfo } from '../../service';
import {
  useILCDLciMethodPrincipleEnums,
  useILCDProductModelFlowItemIntegrityEnums,
} from '../../hooks';

/** 分节标题组件 */
const SectionTitle = ({ title }: { title: string }) => (
  <div
    style={{
      fontSize: 14,
      fontWeight: 600,
      color: '#343a40',
      padding: '8px 0 4px',
      borderBottom: '1px solid #f0f0f0',
      marginBottom: 4,
    }}
  >
    {title}
  </div>
);

const SchemaField = createSchemaField({
  components: {
    Form,
    FormItem,
    FormGrid,
    FormLayout,
    Input,
    Select,
    DatePicker,
    SectionTitle,
  },
});

interface ModelingAndVerificationProps {
  /** 数据id */
  id?: number;
  /** 审核记录 id */
  auditId?: number;
  /** 是否是只读详情 */
  isDetail?: boolean;
  /** 保存成功后的回调 */
  handleSaveSuccess?: () => void;
}

export const ModelingAndVerification = ({
  id,
  auditId,
  isDetail = false,
  handleSaveSuccess,
}: ModelingAndVerificationProps) => {
  const [loading, setLoading] = useState(false);
  const [btnLoading, setBtnLoading] = useState(false);
  const [readPretty, setReadPretty] = useState(isDetail);

  /** 生命周期清单（LCI）方法原则枚举 */
  const lciMethodPrincipleEnums = useILCDLciMethodPrincipleEnums();

  /** 产品模型的流项完整性枚举 */
  const productModelFlowItemIntegrityEnums =
    useILCDProductModelFlowItemIntegrityEnums();

  const form = useMemo(() => createForm({ readPretty }), []);

  useEffect(() => {
    setReadPretty(isDetail);
  }, [isDetail]);

  useEffect(() => {
    form.setPattern(readPretty ? 'readPretty' : 'editable');
  }, [form, readPretty]);

  /** 设置下拉枚举选项 */
  useEffect(() => {
    if (lciMethodPrincipleEnums) {
      form.setFieldState('lciMethodPrinciple', {
        dataSource: lciMethodPrincipleEnums.map(item => ({
          label: item.name,
          value: item.value,
        })),
      });
    }
    if (productModelFlowItemIntegrityEnums) {
      form.setFieldState('completenessProductModel', {
        dataSource: productModelFlowItemIntegrityEnums.map(item => ({
          label: item.name,
          value: item.value,
        })),
      });
    }
  }, [form, lciMethodPrincipleEnums, productModelFlowItemIntegrityEnums]);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    apiGetILCDBasicInfo({ id })
      .then(({ data }) => {
        if (data?.code !== 200) {
          Toast('error', data?.msg || '获取详情失败');
          return;
        }
        form.setValues(data?.data ?? {});
      })
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <div className={styles.mainWrapper}>
      <div className={styles.actionButtonsWrapper}>
        {!isDetail && (
          <Space>
            {readPretty ? (
              <Button type='primary' onClick={() => setReadPretty(false)}>
                编辑
              </Button>
            ) : (
              <>
                <Button onClick={() => setReadPretty(true)}>取消</Button>
                <Button
                  type='primary'
                  loading={btnLoading}
                  onClick={async () => {
                    setBtnLoading(true);
                    try {
                      const values = await form.submit<Record<string, any>>();
                      const res = await apiEditILCDBasicInfo({
                        id,
                        auditId,
                        ...values,
                      });
                      if (res?.data?.code !== 200) {
                        Toast('error', res?.data?.msg || '保存失败');
                        return;
                      }
                      setReadPretty(true);
                      handleSaveSuccess?.();
                    } catch {
                      // form 校验失败时，表单已展示内联错误，此处阻止后续流程
                    } finally {
                      setBtnLoading(false);
                    }
                  }}
                >
                  保存
                </Button>
              </>
            )}
          </Space>
        )}
      </div>

      <Spin spinning={loading}>
        <Form form={form} previewTextPlaceholder='-'>
          <SchemaField schema={schema()} />
        </Form>
      </Spin>
    </div>
  );
};

export default ModelingAndVerification;
