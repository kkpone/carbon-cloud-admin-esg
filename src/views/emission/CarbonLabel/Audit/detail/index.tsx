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
import {
  FormConsumer,
  FormProvider,
  ISchema,
  createSchemaField,
} from '@formily/react';
import useUrlState from '@ahooksjs/use-url-state';
import { FC, useMemo, useState } from 'react';
import {
  Button,
  Modal,
  Radio as RadioAnt,
  Input as InputAnt,
  Popover,
} from 'antd';
import { useHistory } from 'react-router-dom';
import classNames from 'classnames';
import IconQY from '@src/assets/icon/carbonLabel/icon_qy.png';
import { useWindowHeight } from '@react-hook/window-size';
import { useMount } from 'ahooks';
import { createForm } from '@formily/core';
import { uniqueId } from 'lodash-es';
import { DoubleLeftOutlined, DoubleRightOutlined } from '@ant-design/icons';
import FormilyImageUpload from '@/components/Formily/ImageUpload';
import FormilyFileUpload from '@/components/Formily/FileUpload';
import styles from '../../index.module.less';
import FormilyProductTabs from '../../components/FormilyProductTab';
import {
  getCarbonLabelAuditForInfo,
  getCarbonLabelAuditList,
  getCarbonLabelAuditVersionDiff,
  postCarbonLabelAuditStatus,
} from '../servcie';
import { getListDictTypeAndDataByType } from '../../service';
import { apiMnumListALLByDictTypeBatch } from '@/views/emission/service';
import {
  carbonLabelAccountSchema,
  carbonLabelOffsetSchema,
  carbonLabelProductSchema,
  carbonLabelReduceSchema,
} from '../../schema';
import FormilyAccountEmission from '../../components/FormilyAccountEmission';
import FormilyStageList from '../../components/FormilyStageList';
import FormilyOffsetScope from '../../components/FormilyOffsetScope';
import {
  ApplyForLabelType,
  AuditForAccountStatus,
  AuditForSource,
} from '../../constant';
import useFieldUnitCodeValue from '../../components/FormilyAccountEmission/useFieldUnitCodeValue';
import useFieldStageListValue from '../../components/FormilyStageList/useFieldStageListValue';
import { AddFileDataExtends } from '@/components/Formily/FileUpload/type';
import { CarbonLabelApiFiles } from '../../type';
import { FormApplyApiInfo, FormApplyForSubFormData } from '../../ApplyFor/type';
import { CarbonLabelAuditInfoList } from '../type';
import Permission from '@/utils/permission';
import { Toast } from '@/utils/verifty';
import { RouteMaps } from '@/router';
import { CarbonLabelModal } from '../../components/CarbonLabelModal';
import { checkPermissions, getSaaSAccountInfoUrl } from '@/utils';
import { CascadeDicts } from '@/views/components/FactorAdd/FactorAddTabs/type';
import { CarbonLabelPreview } from '../../components/CarbonLabelPreview';
import { VersionDiffInfo } from '../../components/CarbonLabelPreview/type';
import style from './index.module.less';
import { Dicts } from '@/views/emission/utils/index-type';

const { TextArea } = InputAnt;

type UrlParams = {
  status: string;
  id: string;
};

const { REDUCE, OFFSET } = ApplyForLabelType;

const { PASS, NOT_PASS } = AuditForAccountStatus;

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

const CarbonLabelAuditDetail: FC = () => {
  const windowHeight = useWindowHeight();
  const history = useHistory();
  const [urlParams, setUrlParams] = useUrlState<UrlParams>();
  const isAudit = urlParams?.status === 'audit';

  /** 是否有审核权限*/
  const haveAudit = checkPermissions('label:apply:audit', true);

  /** 碳足迹核算Schema */
  const [accountSchema, setAccountSchema] = useState<ISchema>();
  /** 主动减碳Schema */
  const [reduceSchema, setReduceSchema] = useState<ISchema>();
  /** 碳信用抵消Schema */
  const [offsetSchema, setOffsetSchema] = useState<ISchema>();

  /** 版本对比信息 */
  const [auditVersionInfo, setAuditVersionInfo] = useState<VersionDiffInfo>();

  /** 隐藏右侧审核列表 */
  const [hiddenRight, setHiddenRight] = useState(false);

  /** 审核弹框 */
  const [auditInfoModal, setAuditInfoModal] = useState(false);
  /** 审核通过 2 审核不通过 3 */
  const [auditStatus, setAuditStatus] = useState(PASS);
  /** 审核不通过文案 */
  const [auditContent, setAuditContent] = useState<string>();

  /** 审核表单详情 */
  const [info, setInfo] = useState<FormApplyApiInfo>();
  /** 审核信息列表 */
  const [auditList, setAuditList] = useState<CarbonLabelAuditInfoList[]>();

  const applyForForm = useMemo(
    () =>
      createForm<Record<string, any>>({
        disabled: true,
      }),
    [],
  );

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
   * SaaS来源的数据没有单位的级联参数，只有一个单位名称
   * @param dataSoure 单位的所有信息
   * @param unitName 单位的中文信息
   */
  const saasUnitarrValue = (dataSoure: CascadeDicts[], unitName?: string) => {
    if (!unitName) return [];
    let unitArr: string[] = [];
    try {
      dataSoure.forEach(parentDic => {
        parentDic?.enumList.forEach(childDic => {
          if (childDic.dictLabel === unitName) {
            unitArr = [
              parentDic.dictValue as string,
              childDic.dictValue as string,
            ];
            throw new Error('forEachBreak');
          }
        });
      });
    } catch (error: any) {
      if (error.message === 'forEachBreak') {
        return unitArr;
      }
    }

    return [];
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
      unitName,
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
      accountFiles: accountFiles ? setFormFilesByApiFiles(accountFiles) : [],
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
      unitCodeArr: unitCodeArr
        ? unitCodeArr.split(',')
        : saasUnitarrValue(
            applyForForm.getFieldState('unitCodeArr')
              .dataSource as CascadeDicts[],
            unitName,
          ),
      startEndTime: [startTime, endTime],
      brand,
      productPicFile: [{ url: productPic, uid: uniqueId(), name: productName }],
      accountObj,
      reduceObj,
      offsetObj,
    });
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
  const initInfo = async (id: number, dicts: Dicts[]) => {
    const { data } = await getCarbonLabelAuditForInfo({ id });

    // 插入逻辑 - 如果来源是SaaS，需要删除 字段： 核算证书和碳核算相关文件
    setAccountSchema(
      carbonLabelAccountSchema({
        options: dicts,
        haveAudit: haveAudit || false,
        sourceCode: data.data.source,
      }),
    );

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

    if (!urlParams?.id) {
      setAccountSchema(
        carbonLabelAccountSchema({
          options: allDicts.data.data.cequivalentUnitZ,
          haveAudit: haveAudit || false,
        }),
      );
    }

    setReduceSchema(
      carbonLabelReduceSchema({
        options: allDicts.data.data.cequivalentUnitZ,
        haveAudit: haveAudit || false,
      }),
    );
    setOffsetSchema(
      carbonLabelOffsetSchema({
        options: allDicts.data.data.cequivalentUnitZ,
        haveAudit: haveAudit || false,
      }),
    );

    return allDicts.data.data.cequivalentUnitZ;
  };

  /**
   * 选择版本信息
   * @param params 版本参数
   */
  const clickVersion = async (params: { labelId: number; version: number }) => {
    const { data } = await getCarbonLabelAuditVersionDiff(params);
    setAuditVersionInfo(data.data);
  };

  const init = async () => {
    const dictDatas = await initDicts();

    if (urlParams?.id) {
      await initInfo(urlParams.id, dictDatas);
    }

    // applyForForm.setState({
    //   disabled: true,
    // });
  };

  /**
   * 提交审核
   */
  const subAudit = async () => {
    if (urlParams?.id) {
      await postCarbonLabelAuditStatus({
        id: urlParams.id,
        status: auditStatus,
        comment: auditContent,
      });
      Toast('success', '审核完成');
      setUrlParams({
        status: 'detail',
      });
      if (info?.applyNum) {
        initAuditInfoList(info?.applyNum);
      }
      setAuditInfoModal(false);
    }
  };

  useMount(() => {
    init();
  });

  return (
    <div
      className={classNames(styles.carbonLabel, styles.carbonLabelAuditForm)}
    >
      <div className={styles.auditHeader}>
        <img className={styles.auditHeaderIcon} src={IconQY} alt='审核标签' />
        <span className={styles.auditLabel}>申请编号：</span>
        <span className={styles.auditValue}>{info?.applyNum || '-'}</span>
        <span className={styles.auditLabel}>申请人：</span>
        <span className={styles.auditValue}>{info?.applyName || '-'}</span>
        <span className={styles.auditLabel}>申请组织：</span>
        <span className={styles.auditValue}>{info?.companyName || '-'}</span>
        <span className={styles.auditLabel}>申请时间：</span>
        <span className={styles.auditValue}>{info?.applyTime || '-'}</span>
      </div>
      <div
        className={styles.formMain}
        style={{
          height: windowHeight - 240,
          padding: 0,
        }}
      >
        <div
          className={styles.formMainLeft}
          style={{
            width: hiddenRight ? '100%' : 'calc(100% - 300px)',
          }}
        >
          {hiddenRight && (
            <div
              className={classNames(
                styles.showHidenAuditList,
                styles.showHidenAuditForm,
              )}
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
                    return (
                      <div>
                        {[REDUCE, OFFSET].includes(labelType) && (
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
                        )}
                        {[OFFSET].includes(labelType) && (
                          <>
                            <div className={styles.formTitle}>碳信用抵消量</div>
                            <SchemaField
                              schema={offsetSchema}
                              scope={{ useFieldUnitCodeValue }}
                            />
                          </>
                        )}
                      </div>
                    );
                  }}
                </FormConsumer>
              </FormProvider>
            </FormLayout>
          </Form>
          {info?.source === AuditForSource.SAAS && (
            <div>
              <span style={{ color: '#6c757d' }}>核算详情：</span>
              <a
                href={getSaaSAccountInfoUrl(info?.accountId)}
                target='_blank'
                style={{ color: '#0cbf9f' }}
                rel='noreferrer'
              >
                点击查看详情
              </a>
            </div>
          )}
        </div>
        {!hiddenRight && (
          <div
            className={styles.formMainRight}
            style={{
              height: windowHeight - 240,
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
                      <span className={styles.createTime}>
                        {list.createTime}
                      </span>
                      <span className={styles.userName}>
                        {list.updateByName}
                      </span>
                      {!!list?.version && (
                        <Popover
                          arrowPointAtCenter
                          overlayClassName='auditPopoverClass'
                          placement='left'
                          title={
                            <div className={style.popoverTitle}>
                              <span className={style.title}>历史版本对比</span>
                              <span className={style.describe}>
                                不同处用红色标记
                              </span>
                              <span className={style.blockColor} />
                            </div>
                          }
                          content={
                            <div className={style.popoverMain}>
                              {auditVersionInfo && (
                                <CarbonLabelPreview
                                  info={auditVersionInfo}
                                  source={info?.source || 0}
                                />
                              )}
                            </div>
                          }
                          trigger='click'
                        >
                          <Button
                            type='text'
                            className={style.version}
                            onClick={async () => {
                              if (list.version) {
                                await clickVersion({
                                  labelId: list.labelId,
                                  version: list.version,
                                });
                              }
                            }}
                          >
                            #版本{list.version}
                          </Button>
                        </Popover>
                      )}
                    </div>
                    {list.comment && (
                      <div className={styles.comment}>{list.comment}</div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
      {isAudit ? (
        <div className={styles.footerMain}>
          <Button
            className={styles.btn}
            onClick={() => {
              history.push(`${RouteMaps.carbonLabelAudit}`);
            }}
          >
            返回
          </Button>
          <Permission flag='label:apply:audit'>
            <Button
              type='primary'
              className={styles.btn}
              onClick={() => setAuditInfoModal(true)}
            >
              审核
            </Button>
          </Permission>
        </div>
      ) : (
        <div className={styles.footerMain}>
          <Button
            className={styles.btn}
            onClick={() => {
              history.push(`${RouteMaps.carbonLabelAudit}`);
            }}
          >
            返回
          </Button>
        </div>
      )}
      <Modal
        title='审核碳标签'
        width={500}
        getContainer={false}
        wrapClassName={styles.auditModal}
        open={auditInfoModal}
        onCancel={() => {
          setAuditInfoModal(false);
        }}
        onOk={subAudit}
      >
        {info && (
          <CarbonLabelModal info={info} source={info.source} hiddenBtn />
        )}
        <div className={styles.mainTitle}>审核结果</div>

        <div>
          <RadioAnt.Group
            value={auditStatus}
            onChange={val => {
              setAuditStatus(val.target.value);
            }}
          >
            <RadioAnt value={PASS}>审核通过</RadioAnt>
            <RadioAnt value={NOT_PASS}>审核不通过</RadioAnt>
          </RadioAnt.Group>
        </div>
        {auditStatus === NOT_PASS && (
          <div className={styles.noPassMain}>
            <div className={styles.noPassTitle}>附言:</div>
            <TextArea
              value={auditContent}
              showCount
              rows={4}
              maxLength={200}
              placeholder='最多输入200字'
              onChange={val => {
                setAuditContent(val.target.value);
              }}
            />
          </div>
        )}
      </Modal>
      <div className={styles.footerBackground} />
    </div>
  );
};

export default CarbonLabelAuditDetail;
