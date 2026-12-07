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
  Radio,
} from '@formily/antd-v5';
import { createForm } from '@formily/core';
import { createSchemaField } from '@formily/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { isArray } from 'lodash-es';
import { schema } from './schemas';
import styles from '../index.module.less';
import { apiGetILCDBasicInfo, apiEditILCDBasicInfo } from '../../service';
import FormilyPictureCardUpload from '@/components/FormilyPictureCardUpload';
import { FormilySelectAndButton } from '../../components/FormilySelectAndButton';
import FlowSelectModal from '../../components/FlowSelectModal';
import { FlowSelectResp } from '../../components/FlowSelectModal/type';
import {
  useILCDDataSetPublishStatusEnums,
  useILCDLicenseTypeEnums,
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
    Radio,
    SectionTitle,
    FormilyPictureCardUpload,
    FormilySelectAndButton,
  },
});

interface BasicInfoProps {
  /** 因子 id */
  id?: number;
  /** 审核记录 id */
  auditId?: number;
  /** 是否是只读详情 */
  isDetail?: boolean;
  /** 保存成功后的回调 */
  handleSaveSuccess?: () => void;
}

export const BasicInfo = ({
  id,
  auditId,
  isDetail = false,
  handleSaveSuccess,
}: BasicInfoProps) => {
  const [loading, setLoading] = useState(false);
  const [btnLoading, setBtnLoading] = useState(false);
  const [readPretty, setReadPretty] = useState(isDetail);
  const formContainerRef = useRef<HTMLDivElement>(null);

  /** 控制选择流弹窗 */
  const [openFlowModal, setOpenFlowModal] = useState(false);

  /** 数据集的发布状态及工作流阶段枚举 */
  const dataSetPublishStatusEnums = useILCDDataSetPublishStatusEnums();

  /** 数据集的许可协议类型枚举 */
  const licenseTypeEnums = useILCDLicenseTypeEnums();

  const form = useMemo(() => createForm({ readPretty }), []);

  useEffect(() => {
    setReadPretty(isDetail);
  }, [isDetail]);

  useEffect(() => {
    form.setPattern(readPretty ? 'readPretty' : 'editable');
  }, [form, readPretty]);

  /** 设置下拉枚举选项 */
  useEffect(() => {
    if (dataSetPublishStatusEnums) {
      form.setFieldState('publicationStatus', {
        dataSource: dataSetPublishStatusEnums.map(item => ({
          label: item.name,
          value: item.value,
        })),
      });
    }
    if (licenseTypeEnums) {
      form.setFieldState('licenseType', {
        dataSource: licenseTypeEnums.map(item => ({
          label: item.name,
          value: item.value,
        })),
      });
    }
  }, [form, dataSetPublishStatusEnums, licenseTypeEnums]);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    apiGetILCDBasicInfo({ id })
      .then(({ data }) => {
        if (data?.code !== 200) {
          Toast('error', data?.msg || '获取详情失败');
          return;
        }
        const detail = data?.data ?? {};
        const {
          referenceToTechnologyPictogramme,
          referenceToTechnologyFlowDiagrammOrPicture,
          referenceFlowUuid,
          referenceFlowUuidName,
        } = detail;

        /** 处理技术图谱 */
        const pictogrammeNameArr = referenceToTechnologyPictogramme?.split('/');
        const referenceToTechnologyPictogrammeArr =
          referenceToTechnologyPictogramme
            ? [
                {
                  url: referenceToTechnologyPictogramme,
                  uid: `${new Date().getTime() + 1}`,
                  name:
                    pictogrammeNameArr?.[pictogrammeNameArr.length - 1] ||
                    referenceToTechnologyPictogramme,
                },
              ]
            : undefined;

        /** 处理工艺流程图 */
        const flowDiagramNameArr =
          referenceToTechnologyFlowDiagrammOrPicture?.split('/');
        const referenceToTechnologyFlowDiagrammOrPictureArr =
          referenceToTechnologyFlowDiagrammOrPicture
            ? [
                {
                  url: referenceToTechnologyFlowDiagrammOrPicture,
                  uid: `${new Date().getTime() + 2}`,
                  name:
                    flowDiagramNameArr?.[flowDiagramNameArr.length - 1] ||
                    referenceToTechnologyFlowDiagrammOrPicture,
                },
              ]
            : undefined;

        form.setValues({
          ...detail,
          referenceToTechnologyPictogramme: referenceToTechnologyPictogrammeArr,
          referenceToTechnologyFlowDiagrammOrPicture:
            referenceToTechnologyFlowDiagrammOrPictureArr,
        });

        /** 为参考流设置 dataSource，以便编辑时通过 uuid 显示 name */
        if (referenceFlowUuid && referenceFlowUuidName) {
          form.setFieldState('referenceFlowUuid', {
            dataSource: [
              {
                label: referenceFlowUuidName,
                value: referenceFlowUuid,
              },
            ],
          });
        }
      })
      .finally(() => setLoading(false));
  }, [id]);

  /** 选择参考流的方法 */
  const onClickFlowSelect = () => {
    setOpenFlowModal(true);
  };

  return (
    <div className={`${styles.mainWrapper} ${styles.basicInfoWrapper}`} ref={formContainerRef}>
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
                      const {
                        referenceToTechnologyPictogramme,
                        referenceToTechnologyFlowDiagrammOrPicture,
                      } = values;

                      const res = await apiEditILCDBasicInfo({
                        id,
                        auditId,
                        ...values,
                        referenceToTechnologyPictogramme: isArray(
                          referenceToTechnologyPictogramme,
                        )
                          ? referenceToTechnologyPictogramme[0]?.url ?? ''
                          : referenceToTechnologyPictogramme || '',
                        referenceToTechnologyFlowDiagrammOrPicture: isArray(
                          referenceToTechnologyFlowDiagrammOrPicture,
                        )
                          ? referenceToTechnologyFlowDiagrammOrPicture[0]
                              ?.url ?? ''
                          : referenceToTechnologyFlowDiagrammOrPicture || '',
                      });
                      if (res?.data?.code !== 200) {
                        Toast('error', res?.data?.msg || '保存失败');
                        return;
                      }
                      setReadPretty(true);
                      handleSaveSuccess?.();
                    } catch (error) {
                      // form 校验失败时，表单已展示内联错误，此处阻止后续流程
                      // 基本信息较长，首个错误可能位于屏幕外；保留内联校验并提示、定位错误。
                      const firstError = isArray(error) ? form.errors[0] : undefined;
                      if (firstError) {
                        const fieldPath = firstError.address || firstError.path;
                        const field = fieldPath ? form.query(fieldPath).take() : undefined;
                        const title = typeof field?.title === 'string' ? field.title : '';
                        const validationMessage = firstError.messages?.find(
                          (item: unknown) => typeof item === 'string',
                        );
                        Toast(
                          'error',
                          [title, validationMessage || '保存失败'].filter(Boolean).join('：'),
                        );
                        requestAnimationFrame(() => {
                          formContainerRef.current
                            ?.querySelector<HTMLElement>('.ant-formily-item-error')
                            ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        });
                      } else {
                        // 请求异常同样需要反馈，不能被当作表单校验失败静默吞掉。
                        Toast('error', error instanceof Error ? error.message || '保存失败' : '保存失败');
                      }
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
          <SchemaField schema={schema({ onClickFlowSelect })} />
        </Form>
      </Spin>

      {/* 选择参考流弹窗 */}
      <FlowSelectModal
        open={openFlowModal}
        factorId={id}
        handleCancel={() => setOpenFlowModal(false)}
        handleOk={(data?: { selectRows?: FlowSelectResp[] }) => {
          const selectedRow = data?.selectRows?.[0] || {};
          const { uuid, flowName } = selectedRow;
          if (uuid) {
            form.setFieldState('referenceFlowUuid', {
              value: uuid,
              dataSource: [{ label: flowName, value: uuid }],
            });
            form.setFieldState('referenceFlowUuidName', {
              value: flowName,
            });
          }
          setOpenFlowModal(false);
        }}
      />
    </div>
  );
};

export default BasicInfo;
