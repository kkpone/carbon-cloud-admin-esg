/**
 * 碳标签新增、编辑和详情
 */
import {
  ArrayTable,
  Cascader,
  DatePicker,
  Editable,
  Form,
  FormGrid,
  FormItem,
  FormLayout,
  Input,
  Radio,
  Select,
} from '@formily/antd-v5';
import useUrlState from '@ahooksjs/use-url-state';
import { FC, useMemo, useState } from 'react';

import {
  FormConsumer,
  FormProvider,
  ISchema,
  createSchemaField,
} from '@formily/react';
import { uniqueId } from 'lodash-es';
import {
  FieldDataSource,
  FormPath,
  createForm,
  onFieldInputValueChange,
  onFieldValueChange,
} from '@formily/core';
import { useMount } from 'ahooks';
import { Button, Modal } from 'antd';
import { useHistory } from 'react-router-dom';
import classNames from 'classnames';
import { useWindowHeight } from '@react-hook/window-size';
import { DoubleLeftOutlined, DoubleRightOutlined } from '@ant-design/icons';
import FormilyImageUpload from '@/components/Formily/ImageUpload';
import FormilyFileUpload from '@/components/Formily/FileUpload';

import { CarbonLabelApplyForEditOrDetailUrlParams } from './type';
import styles from '../../index.module.less';
import {
  carbonLabelAccountSchema,
  carbonLabelOffsetSchema,
  carbonLabelProductSchema,
  carbonLabelReduceSchema,
} from '../../schema';
import FormilyProductTabs from '../../components/FormilyProductTab';
import { getListDictTypeAndDataByType } from '../../service';
import FormilyAccountEmission from '../../components/FormilyAccountEmission';
import { apiMnumListALLByDictTypeBatch } from '@/views/emission/service';
import FormilyStageList from '../../components/FormilyStageList';
import FormilyOffsetScope from '../../components/FormilyOffsetScope';
import {
  FormApplyApiInfo,
  FormApplyForSubApi,
  FormApplyForSubFormData,
} from '../type';
import { ApplyForAccountStatus, ApplyForLabelType } from '../../constant';
import { Dicts } from '@/views/emission/utils/index-type';
import {
  getCarbonLabelApplyForInfo,
  postCarbonLabelApplyForFormEdit,
  postCarbonLabelApplyForFormPreview,
  postCarbonLabelApplyForFormSave,
  postCarbonLabelApplyForFormSaveEdit,
  postCarbonLabelApplyForFormSub,
} from '../servcie';
import { Toast } from '@/utils/verifty';
import Permission from '@/utils/permission';
import { AddFileDataExtends } from '@/components/Formily/FileUpload/type';
import useFieldUnitCodeValue from '../../components/FormilyAccountEmission/useFieldUnitCodeValue';
import useFieldStageListValue from '../../components/FormilyStageList/useFieldStageListValue';
import { CarbonLabelApiFiles } from '../../type';
import { getCarbonLabelAuditList } from '../../Audit/servcie';
import { CarbonLabelAuditInfoList } from '../../Audit/type';
import { VersionDiffInfo } from '../../components/CarbonLabelPreview/type';
import { CarbonLabelPreview } from '../../components/CarbonLabelPreview';

const SchemaField = createSchemaField({
  // 组件列表
  components: {
    FormLayout,
    FormGrid,
    FormItem,
    Input,
    Cascader,
    Select,
    ArrayTable,
    Editable,
    Radio,
    DatePicker,
    FormilyProductTabs,
    FormilyImageUpload,
    FormilyAccountEmission,
    FormilyStageList,
    FormilyFileUpload,
    FormilyOffsetScope,
  },
});

const { ACCOUNT, REDUCE, OFFSET } = ApplyForLabelType;

const { TO_BE_REVIEWED, PASS } = ApplyForAccountStatus;

const CarbonLabelApplyForEditOrDetail: FC = () => {
  const windowHeight = useWindowHeight();
  const history = useHistory();
  const [urlParams] = useUrlState<CarbonLabelApplyForEditOrDetailUrlParams>();

  /** 待审核 */
  const isBeReviewed = urlParams?.statusCode === String(TO_BE_REVIEWED);

  const isEdit = urlParams?.status === 'edit';
  const isAdd = urlParams?.status === 'add';
  const isDetail = urlParams?.status === 'detail';

  const applyForForm = useMemo(
    () =>
      createForm<Record<string, any>>({
        disabled: isDetail,
        effects(form) {
          onFieldInputValueChange('reduceObj.perEmissionObj', field => {
            const val = field.value;
            if (val.perEmission) {
              form.setFieldState(
                FormPath.parse(
                  '*(reduceObj.perEmissionObj,reduceObj.stageList, reduceObj.reduceFiles)',
                ),
                {
                  required: true,
                },
              );
            }
          });
          // 单位产品排放量报错信息修正
          onFieldInputValueChange(
            'accountObj.perEmissionObj',
            (field, newForm) => {
              const { value } = field;
              if (value.perEmission) {
                newForm.setFieldState('accountObj.perEmissionObj', {
                  validateStatus: 'success',
                  selfErrors: [],
                });
              }
            },
          );
          // 排放量分布报错信息修正
          onFieldValueChange('accountObj.stageList', (field, newForm) => {
            const { value } = field;
            if (
              value.find(
                (stage: { emissionTotal: number }) => stage.emissionTotal,
              )
            ) {
              newForm.setFieldState('accountObj.stageList', {
                validateStatus: 'success',
                selfErrors: [],
              });
            }
          });

          // 减碳 - 单位产品减碳量报错信息修正
          onFieldInputValueChange(
            'reduceObj.perEmissionObj',
            (field, newForm) => {
              const { value } = field;
              if (value.perEmission) {
                newForm.setFieldState('reduceObj.perEmissionObj', {
                  validateStatus: 'success',
                  selfErrors: [],
                });
              }
            },
          );

          // 减碳 - 减碳分布
          onFieldValueChange('reduceObj.stageList', (field, newForm) => {
            const { value } = field;
            if (
              value.find(
                (stage: { emissionTotal: number }) => stage.emissionTotal,
              )
            ) {
              newForm.setFieldState('reduceObj.stageList', {
                validateStatus: 'success',
                selfErrors: [],
              });
            }
          });

          // 碳抵消 - 碳信用抵消量
          onFieldInputValueChange(
            'offsetObj.perEmissionObj',
            (field, newForm) => {
              const { value } = field;
              if (value.perEmission) {
                newForm.setFieldState('offsetObj.perEmissionObj', {
                  validateStatus: 'success',
                  selfErrors: [],
                });
              }
            },
          );

          // 碳抵消 - 中和范围
          onFieldValueChange('offsetObj.offsetScope', (field, newForm) => {
            const { value } = field;
            if (
              value.scopeType &&
              (value.startEndDate || value.offsetBatch || value.offsetCodes)
            ) {
              newForm.setFieldState('offsetObj.offsetScope', {
                validateStatus: 'success',
                selfErrors: [],
              });
            }
          });
        },
      }),

    [],
  );

  /** 碳足迹核算Schema */
  const [accountSchema, setAccountSchema] = useState<ISchema>();
  /** 主动减碳Schema */
  const [reduceSchema, setReduceSchema] = useState<ISchema>();
  /** 碳信用抵消Schema */
  const [offsetSchema, setOffsetSchema] = useState<ISchema>();

  /** 预览碳标签详情弹框 */
  const [carbonLabelPreview, setCarbonLabelPreview] = useState(false);

  /** 预览接口返回值 */
  const [previewInfo, setPreviewInfo] = useState<VersionDiffInfo>();

  /** 审核表单详情 */
  const [info, setInfo] = useState<FormApplyApiInfo>();
  /** 审核信息列表 */
  const [auditList, setAuditList] = useState<CarbonLabelAuditInfoList[]>();

  /** 隐藏右侧审核列表 */
  const [hiddenRight, setHiddenRight] = useState(false);

  /**
   * 根据单位code获取Name
   * @param unitArr code数组
   * @param dicts 完成级联数据
   */
  const getUnitName = (
    unitArr: string[],
    dicts: FieldDataSource,
  ): string[] | undefined => {
    const getParent = dicts.find(dic => dic.dictValue === unitArr[0]);
    if (getParent) {
      const getChild = getParent.enumList.find(
        (dic: Dicts) => dic.dictValue === unitArr[1],
      );

      if (getChild) {
        return [getParent.dictLabel, getChild.dictLabel];
      }
    }
    return undefined;
  };

  /**
   * 根据表单提交的formData数据  转换为 接口Api需要的数据
   * @param formData
   * @returns 接口API接口
   */
  const getApiDataByFormData = (
    formData: FormApplyForSubFormData,
  ): FormApplyForSubApi | undefined => {
    const {
      labelType,
      productName,
      specs,
      unitCodeArr,
      startEndTime,
      brand,
      productPicFile,
      accountObj,
      reduceObj: formDataReduce,
      offsetObj: formDataOffset,
    } = formData;

    // 整理单位信息
    const unitDicts = applyForForm.getFieldState('unitCodeArr')
      .dataSource as FieldDataSource;
    const unitNameArr = unitCodeArr
      ? getUnitName(unitCodeArr, unitDicts)
      : undefined;

    const unitCode = unitCodeArr?.[1] || '';
    const unitName = unitNameArr?.[1] || '';

    // 整理时间信息
    const startTime = startEndTime ? startEndTime[0] : '';
    const endTime = startEndTime ? startEndTime[1] : '';

    // 图片地址信息
    const productPic = productPicFile ? productPicFile[0].url : '';

    const { accountFiles, perEmissionObj, stageList, accountPic } = accountObj;

    /** 减碳相关 */
    const reduceObj: FormApplyForSubApi['reduceObj'] = formDataReduce
      ? {
          ...formDataReduce.perEmissionObj,
          reduceDesc: formDataReduce.reduceDesc,
          stageList: formDataReduce.stageList,
          reducePic: formDataReduce?.reducePic?.[0]?.url,
        }
      : undefined;

    /** 碳抵消相关 */
    const offsetObj: FormApplyForSubApi['offsetObj'] = formDataOffset
      ? {
          ...formDataOffset.perEmissionObj,
          scopeType: formDataOffset.offsetScope?.scopeType,
          startTime: formDataOffset.offsetScope?.startEndDate?.[0],
          endTime: formDataOffset.offsetScope?.startEndDate?.[1],
          offsetBatch: formDataOffset.offsetScope?.offsetBatch,
          offsetCodes: formDataOffset.offsetScope?.offsetCodes,
          offsetPic: formDataOffset?.offsetPic?.[0]?.url,
        }
      : undefined;

    return {
      id: urlParams?.id,
      contrastValues: '0,1,2',
      productName,
      labelType,
      specs,
      brand,
      unitCode,
      unitName,
      unitCodeArr: unitCodeArr ? unitCodeArr.join(',') : '',
      startTime,
      endTime,
      productPic,
      accountFiles,
      accountObj: {
        ...perEmissionObj,
        stageList,
        accountPic: accountPic ? accountPic?.[0]?.url : undefined,
      },
      reduceObj,
      reduceFiles: formDataReduce?.reduceFiles || [],
      offsetObj,
      offsetFiles: formDataOffset?.offsetFiles || [],
    };
  };

  /**
   * 设置错误文案提示信息
   * @param fieldPath 文案路径
   * @param errorText 错误信息
   */
  const setFieldError = (fieldPath: string, errorText: string) => {
    applyForForm.setFieldState(fieldPath, {
      validateStatus: 'error',
      selfErrors: [errorText],
    });
  };

  // /**
  //  * 手动设置文案正确
  //  * @param fieldPath 字段路径
  //  */
  // const setFieldSuccess = (fieldPath: string) => {
  //   applyForForm.setFieldState(fieldPath, {
  //     validateStatus: 'success',
  //     selfErrors: [],
  //   });
  // };

  const verifyFields = async (formValues: FormApplyForSubFormData) => {
    const { accountObj, reduceObj, offsetObj, labelType } = formValues;
    let status = true;

    // 碳足迹核算的单位产品排放量
    if (!accountObj.perEmissionObj.perEmission) {
      setFieldError('accountObj.perEmissionObj', '请输入单位产品排放量');
      status = false;
    }

    // 判断排放量分布
    if (accountObj.stageList.every(stage => !stage.emissionTotal)) {
      setFieldError('accountObj.stageList', '请至少填写一个阶段的碳排放');
      status = false;
    }

    // 判断主动减碳
    if (
      reduceObj &&
      !reduceObj?.perEmissionObj?.perEmission &&
      labelType !== OFFSET
    ) {
      setFieldError('reduceObj.perEmissionObj', '请输入单位主动减碳量');
      status = false;
    }

    // 判断排放量分布
    if (
      reduceObj &&
      reduceObj?.stageList?.every(stage => !stage.emissionTotal) &&
      labelType !== OFFSET
    ) {
      setFieldError('reduceObj.stageList', '请至少填写一个阶段的减碳量');
      status = false;
    }

    // 抵消量 - 单位产品抵消量
    if (offsetObj && !offsetObj.perEmissionObj.perEmission) {
      setFieldError('offsetObj.perEmissionObj', '请输入碳信用抵消量');
      status = false;
    }

    // 抵消量 - 中和范围
    if (offsetObj && offsetObj.offsetScope) {
      if (
        offsetObj.offsetScope.scopeType === 1 &&
        !offsetObj.offsetScope.startEndDate
      ) {
        setFieldError('offsetObj.offsetScope', '请输入完整的时间范围');
        status = false;
      }

      if (
        offsetObj.offsetScope.scopeType === 2 &&
        !offsetObj.offsetScope.offsetBatch
      ) {
        setFieldError('offsetObj.offsetScope', '请输入批次范围');
        status = false;
      }

      if (
        offsetObj.offsetScope.scopeType === 3 &&
        !offsetObj.offsetScope.offsetCodes
      ) {
        setFieldError('offsetObj.offsetScope', '请输入产品编号范围');
        status = false;
      }
    }

    return status;
  };

  /**
   * 获取接口所需的格式
   * @returns FormApplyForSubApi
   */
  const backApiData = async (verify?: boolean) => {
    const formValues = (await applyForForm.values) as FormApplyForSubFormData;
    const verifyStatus = verify ? true : await verifyFields(formValues);

    try {
      // applyForForm
      // 表单提交的数据
      const formData = verify
        ? formValues
        : await applyForForm.submit<FormApplyForSubFormData>();

      // 字段校验未通过直接返回
      if (!verifyStatus) {
        return false;
      }

      // 接口所需数据
      const subApiData = await getApiDataByFormData(formData);
      return subApiData;
    } catch (error) {
      Toast('error', '请将必填信息填写完整');
    }
  };

  /**
   * 存为草稿
   */
  const saveAddDraft = async () => {
    const apiData = await backApiData(true);
    if (!apiData) return;
    await postCarbonLabelApplyForFormSave(apiData);
    Toast('success', '保存成功');
    history.goBack();
  };

  /**
   * 存为草稿 - 编辑
   */
  const saveEditDraft = async () => {
    const apiData = await backApiData(true);
    if (!apiData) return;
    await postCarbonLabelApplyForFormSaveEdit(apiData);
    Toast('success', '保存成功');
    history.goBack();
  };

  /**
   * 保存提交 - 触发预览弹框
   */
  const previewData = async () => {
    const apiData = await backApiData();
    if (!apiData) return;
    const { data } = await postCarbonLabelApplyForFormPreview(apiData);
    setPreviewInfo(data.data);

    setCarbonLabelPreview(true);
  };

  /**
   * 保存并提交表单 - 显示预览展示
   */
  const sub = async () => {
    const apiData = await backApiData(true);
    if (!apiData) return;
    await postCarbonLabelApplyForFormSub(apiData);
    Toast('success', '新增成功');
    setCarbonLabelPreview(false);
    history.goBack();
  };

  /**
   * 提交编辑
   */
  const subEdit = async () => {
    const apiData = await backApiData(true);
    if (!apiData) return;
    await postCarbonLabelApplyForFormEdit({
      ...apiData,
      id: Number(urlParams.id),
    });
    Toast('success', '编辑成功');
    history.goBack();
  };

  /**
   * 根据接口地址返回 antd图片展示
   * @param pic 图片地址
   * @returns
   */
  const setFormPicByPic = (
    pic?: string,
    picName?: string,
  ): AddFileDataExtends | undefined => {
    if (!pic) return undefined;
    return {
      uid: uniqueId(),
      url: pic,
      name: picName || '',
      suffix: '',
    };
  };

  /**
   * 根据接口的files地址信息转化为form需要的file
   * @param files
   */
  const setFormFilesByApiFiles = (
    files: CarbonLabelApiFiles[],
  ): AddFileDataExtends[] => {
    return files.map(fileData => {
      return {
        uid: String(fileData.id),
        url: fileData.url,
        name: fileData.name,
        suffix: '',
      };
    });
  };

  /**
   * 设置回显  根据接口返回的id
   * @param data 接口数据
   */
  const setFormDataByApiData = (data: FormApplyApiInfo) => {
    const {
      productName,
      labelType,
      specs,
      unitCodeArr,
      startTime,
      endTime,
      brand,
      productPic,
      accountObj: apiAccountObj,
      accountFiles,
      reduceObj: apiReduceObj,
      reduceFiles,
      offsetObj: apiOffsetObj,
      offsetFiles,
    } = data;
    const accountPic = setFormPicByPic(apiAccountObj.accountPic, '核算证书');
    const reducePic = setFormPicByPic(apiReduceObj?.reducePic, '减碳证书');
    const offsetPic = setFormPicByPic(apiOffsetObj?.offsetPic, '碳中和证书');

    // 碳足迹核算
    const accountObj: FormApplyForSubFormData['accountObj'] = {
      perEmissionObj: {
        perEmission: apiAccountObj.perEmission,
        unitCode: apiAccountObj.unitCode,
        unitName: apiAccountObj.unitName,
      },
      stageList: apiAccountObj.stageList,
      accountPic: accountPic ? [accountPic] : [],
      accountFiles: setFormFilesByApiFiles(accountFiles),
    };

    // 主动减碳
    const reduceObj: FormApplyForSubFormData['reduceObj'] | undefined =
      apiReduceObj
        ? {
            perEmissionObj: {
              perEmission: apiReduceObj.perEmission,
              unitCode: apiReduceObj.unitCode,
              unitName: apiReduceObj.unitName,
            },
            reduceDesc: apiReduceObj.reduceDesc,
            stageList: apiReduceObj.stageList,
            reduceFiles: setFormFilesByApiFiles(reduceFiles),
            reducePic: reducePic ? [reducePic] : [],
          }
        : undefined;

    // 碳中和
    const offsetObj: FormApplyForSubFormData['offsetObj'] | undefined =
      apiOffsetObj
        ? {
            perEmissionObj: {
              perEmission: apiOffsetObj.perEmission,
              unitCode: apiOffsetObj.unitCode,
              unitName: apiOffsetObj.unitName,
            },
            offsetScope: {
              scopeType: Number(apiOffsetObj.scopeType),
              startEndDate:
                Number(apiOffsetObj.scopeType) === 1
                  ? [
                      apiOffsetObj?.startTime as string,
                      apiOffsetObj?.endTime as string,
                    ]
                  : undefined,
              offsetBatch:
                Number(apiOffsetObj.scopeType) === 2
                  ? apiOffsetObj.offsetBatch
                  : undefined,
              offsetCodes:
                Number(apiOffsetObj.scopeType) === 3
                  ? apiOffsetObj.offsetCodes
                  : undefined,
            },
            offsetFiles: setFormFilesByApiFiles(offsetFiles),
            offsetPic: offsetPic ? [offsetPic] : [],
          }
        : undefined;

    applyForForm.setValues({
      labelType,
      productName,
      specs,
      unitCodeArr: unitCodeArr ? unitCodeArr.split(',') : [],
      startEndTime: startTime ? [startTime, endTime] : [],
      brand,
      productPicFile: productPic
        ? [{ url: productPic, uid: uniqueId(), name: productName }]
        : [],
      accountObj,
      reduceObj,
      offsetObj,
    });
  };

  // startEndDate?: string[];
  // /** 批次范围 */
  // offsetBatch?: string;
  // /** 编号范围 */
  // offsetCodes?: string;

  /**
   * 根据状态是否设置表单只读
   */
  const initStatus = async () => {
    // 待审核
    if (isBeReviewed) {
      applyForForm.setState({
        disabled: true,
      });
    }
  };

  /**
   * 初始化 - 获取审核列表信息
   * @param applyNum
   */
  const initAuditInfoList = async (applyNum: string) => {
    const { data } = await getCarbonLabelAuditList({ applyNum });
    setAuditList(data.data);
  };

  /**
   * 初始化 - 回显详情
   */
  const initInfo = async (id: number) => {
    const { data } = await getCarbonLabelApplyForInfo({ id });

    setFormDataByApiData(data.data);
    setInfo(data.data);
    if (data.data.applyNum) {
      await initAuditInfoList(data.data.applyNum);
    }
  };

  /**
   * 初始化 - 字典
   */
  const initDicts = async () => {
    const { data: unitMData } = await getListDictTypeAndDataByType({
      dictType: 'factorUnitM',
    });
    const allDicts = await apiMnumListALLByDictTypeBatch({
      dictTypes: 'cequivalentUnitZ',
    });

    applyForForm.setFieldState('unitCodeArr', {
      dataSource: unitMData.data,
    });

    if (isAdd) {
      applyForForm.setValuesIn('accountObj.perEmissionObj', {
        unitCode: allDicts.data.data.cequivalentUnitZ[0].dictValue,
        unitName: allDicts.data.data.cequivalentUnitZ[0].dictLabel,
      });
    }

    setAccountSchema(
      carbonLabelAccountSchema({
        options: allDicts.data.data.cequivalentUnitZ,
      }),
    );
    setReduceSchema(
      carbonLabelReduceSchema({ options: allDicts.data.data.cequivalentUnitZ }),
    );
    setOffsetSchema(
      carbonLabelOffsetSchema({ options: allDicts.data.data.cequivalentUnitZ }),
    );
  };

  const init = async () => {
    await initDicts();

    if ((isEdit || isDetail) && urlParams?.id) {
      await initInfo(urlParams.id);
    }

    await initStatus();
  };

  useMount(() => {
    init();
  });
  return (
    <div
      className={styles.carbonLabel}
      style={{
        display: 'flex',
        padding: 0,
      }}
    >
      <div
        className={styles.formMain}
        style={{
          width: auditList?.length ? '100%' : 'calc(100% - 300px)',
          height: windowHeight - 160,
        }}
      >
        {hiddenRight && (
          <div
            className={classNames(
              styles.showHidenAuditList,
              styles.showHidenAuditForm,
            )}
            style={{
              right: 0,
              borderRadius: '24px 0 0 24px',
            }}
            onClick={() => {
              setHiddenRight(false);
            }}
          >
            <DoubleLeftOutlined className={styles.iconAudit} />
          </div>
        )}

        <Form form={applyForForm} previewTextPlaceholder='-'>
          <FormLayout layout='vertical'>
            <div className={styles.formTitle}>产品详情</div>
            <SchemaField schema={carbonLabelProductSchema()} />
            <div className={styles.formTitle}>碳足迹核算</div>
            <SchemaField schema={accountSchema} />
            <FormProvider form={applyForForm}>
              <FormConsumer>
                {_form => {
                  const labelType = _form.getValuesIn('labelType');
                  if (labelType === ACCOUNT) {
                    _form.clearFormGraph('reduceObj.*');
                    _form.clearFormGraph('reduceObj');
                    _form.clearFormGraph('offsetObj');
                    _form.clearFormGraph('offsetObj.*');
                  }

                  if (labelType === REDUCE) {
                    _form.clearFormGraph('offsetObj');
                    _form.clearFormGraph('offsetObj.*');
                  }
                  return (
                    <div>
                      {[REDUCE, OFFSET].includes(labelType) ? (
                        <>
                          <div className={styles.formTitle}>主动减碳</div>
                          <SchemaField
                            schema={reduceSchema}
                            scope={{
                              useFieldUnitCodeValue,
                              useFieldStageListValue,
                            }}
                          />
                        </>
                      ) : undefined}
                      {[OFFSET].includes(labelType) ? (
                        <>
                          <div className={styles.formTitle}>碳信用抵消量</div>
                          <SchemaField
                            schema={offsetSchema}
                            scope={{ useFieldUnitCodeValue }}
                          />
                        </>
                      ) : undefined}
                    </div>
                  );
                }}
              </FormConsumer>
            </FormProvider>
          </FormLayout>
        </Form>
      </div>
      {auditList?.length && !hiddenRight ? (
        <div
          className={styles.formMainRight}
          style={{
            height: windowHeight - 160,
          }}
        >
          <div className={styles.listHeader}>
            <div
              className={styles.showHidenAuditList}
              onClick={() => {
                setHiddenRight(true);
              }}
            >
              <DoubleRightOutlined className={styles.iconAudit} />
            </div>
            <span className={styles.listHeaderLabel}>申请记录</span>
            <span className={styles.listHeaderVale}>
              {info?.applyNum || '-'}
            </span>
          </div>

          {/* <div
            className={styles.listHeader}
            style={{
              paddingLeft: 0,
            }}
          >
            <span className={styles.listHeaderLabel}>申请记录</span>
            <span className={styles.listHeaderVale}>
              {info?.applyNum || '-'}
            </span>
          </div> */}
          <div className={styles.listMain}>
            {auditList?.map(list => {
              return (
                <div key={list.id} className={styles.everyMain}>
                  <div
                    className={classNames(styles.everyTag, {
                      [styles.everyTagSuccess]: list.actType === PASS,
                    })}
                  />
                  <div
                    className={classNames(styles.everyMainHeader, {
                      [styles.everyMainHeaderSuccess]: list.actType === PASS,
                    })}
                  >
                    {list.actDesc}
                  </div>
                  <div className={styles.timeMain}>
                    <span className={styles.createTime}>{list.createTime}</span>
                    <span className={styles.userName}>{list.updateByName}</span>
                  </div>
                  {list.comment && (
                    <div className={styles.comment}>{list.comment}</div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : undefined}
      {isBeReviewed || isDetail ? (
        <div className={styles.footerMain}>
          <Button
            className={styles.btn}
            onClick={() => {
              history.goBack();
            }}
          >
            返回
          </Button>
        </div>
      ) : (
        <div className={styles.footerMain}>
          <Button
            className={styles.btn}
            onClick={() => {
              history.goBack();
            }}
          >
            取消
          </Button>
          {isAdd && (
            <Permission flag='label:product:add'>
              <Button className={styles.btn} onClick={saveAddDraft}>
                存为草稿
              </Button>
            </Permission>
          )}
          {isEdit && (
            <Permission flag='label:product:edit'>
              <Button className={styles.btn} onClick={saveEditDraft}>
                存为草稿
              </Button>
            </Permission>
          )}

          {isAdd && (
            <Permission flag='label:product:add'>
              <Button
                className={styles.btn}
                type='primary'
                onClick={previewData}
              >
                保存并预览
              </Button>
            </Permission>
          )}
          {isEdit && (
            <Permission flag='label:product:edit'>
              <Button
                className={styles.btn}
                type='primary'
                onClick={previewData}
              >
                提交并预览
              </Button>
            </Permission>
          )}
        </div>
      )}

      <Modal
        title='碳标签详情'
        width={400}
        getContainer={false}
        wrapClassName={styles.carbonLabelPreview}
        open={carbonLabelPreview}
        onCancel={() => {
          setCarbonLabelPreview(false);
        }}
        onOk={isEdit ? subEdit : sub}
        okText='确认提交'
      >
        {previewInfo && <CarbonLabelPreview info={previewInfo} source={0} />}
      </Modal>
    </div>
  );
};

export default CarbonLabelApplyForEditOrDetail;
