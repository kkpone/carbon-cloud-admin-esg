import useUrlState from '@ahooksjs/use-url-state';
import { Button, Form, FormProps, Upload, UploadFile, UploadProps } from 'antd';
import { UploadChangeParam } from 'antd/es/upload/interface';
import classNames from 'classnames';
import moment from 'dayjs';
import { saveAs } from 'file-saver';
import { uniqueId } from 'lodash-es';
import { FC, ReactNode, useEffect, useState } from 'react';
import { useHistory } from 'react-router-dom';

import FormItemUtil from '@/components/FormUtil/FormItemUtil';
import { FromItemProps } from '@/components/FormUtil/type';
import { formPropsInit } from '@/components/FormUtil/util';
import { IconFont } from '@/components/IconFont';
import {
  commonAcceptFileByType,
  commonFileType,
} from '@/components/ImportFileModal/util';
import { RouteMaps } from '@/router';
import { getToken } from '@/utils/cookie';
import { Toast } from '@/utils/verifty';
import { AddFactorProTable } from '@/views/components/FactorProTable';

import { projectFactorAddFormItem } from './formItem';
import style from './index.module.less';
import {
  CreatProjectFactorDataFormSub,
  ProjectFactorDetailUrlParams,
} from './type';
import { CycleYear } from '../../EmissionMineFactorDetail/components/CycleYear';
import {
  getAddProjectFactorItemTemporaryId,
  getDownloadWran,
  getProjectFactorInfo,
  postCreatProjectFactor,
  postEditProjectFactor,
} from '../service';
import { AddFileDataUrlString, CreatProjectFactorData } from '../type';

const ProjectFactorAdd: FC = () => {
  const history = useHistory();
  const [urlParams, setUrlParams] = useUrlState<ProjectFactorDetailUrlParams>();

  /** 是否是新增项目 */
  const isAdd = urlParams?.status === 'add';
  /** 是否是编辑项目 */
  const isEdit = urlParams?.status === 'edit';
  /** 是否是编辑项目 */
  const isDetail = urlParams?.status === 'detail';

  const [form] = Form.useForm();

  /** 提交按钮加载中 */
  const [subBtnLoading, setSubBtnLoading] = useState(false);

  /** 表单的item */
  const [formItem, setFormItem] = useState<FromItemProps<any>[]>();

  /** 新建项目因子 - 生成临时因子表格id */
  const [itemTemporaryId, setItemTemporaryId] = useState<number>(
    urlParams?.itemTemporaryId,
  );

  /** 提交按钮loading */
  const [btnLoading, setBtnLoading] = useState(false);

  /** 上传的文件列表 */
  const [fileListBack, setFileListBack] = useState<AddFileDataUrlString[]>([]);

  /** 文件change事件 */
  const fileChange = (info: UploadChangeParam<UploadFile<any>>) => {
    if (info.file.status === 'done') {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      const backData = info.file.response.data;
      const nameArr = info.file.name.split('.');
      const data = {
        suffix: nameArr[nameArr.length - 1],
        name: info.file.name,
        url: backData.url,
        uid: info.file.uid,
      };
      // 先清空存放的文件
      const clearFileListBack = fileListBack.filter(
        clearFile => clearFile.uid !== data.uid,
      );
      setFileListBack([...clearFileListBack, data]);
      setBtnLoading(false);
    } else if (info.file.status === 'uploading') {
      // @ts-ignore
      setFileListBack(info.fileList);
    } else if (info.file.status === 'removed') {
      // 去掉删除的文件
      const removeFileListBack = info.fileList.filter(
        removeFile => removeFile.uid !== info.file.uid,
      );
      // @ts-ignore
      setFileListBack(removeFileListBack);
    }
  };

  /** 上传文件的参数 */
  const fileProps: UploadProps = {
    disabled: isDetail,
    fileList: fileListBack,
    showUploadList: true,
    accept: commonAcceptFileByType,
    name: 'file',
    onChange: fileChange,
    action: `${import.meta.env.REACT_APP_API_URL || ''}/system/file/uploadImg`,
    headers: {
      Authorization: getToken(),
    },
    onPreview: async file => {
      if (file.url) {
        const data = await getDownloadWran();
        if (data.data.code !== 200) {
          Toast('error', data.data.msg);
          return;
        }
        Toast('success', '文件下载中');
        saveAs(file.url, file.name);
      }
    },
    beforeUpload: file => {
      const { name } = file;
      const typeFile = name.split('.');
      if (!commonFileType.includes(typeFile[typeFile.length - 1])) {
        Toast('error', `只支持${commonFileType.join(',')}格式文件上传`);
        return false;
      }
      if (file.size > 10 * 1024 * 1024) {
        Toast('error', '文件太大，不能超过10M');
        return Upload.LIST_IGNORE;
      }
      setBtnLoading(true);
      return true;
    },
  };

  const formProps: FormProps = {
    ...formPropsInit(),
    form,
    disabled: isDetail,
    layout: 'vertical',
    labelCol: { span: 24 },
    wrapperCol: { span: 24 },
  };

  /**
   * 校验两个年份
   */
  const verifyYear = () => {
    const startYear = form.getFieldValue('periodBegin');
    const endYear = form.getFieldValue('periodEnd');
    if (endYear === '至今') return true;
    if (startYear > endYear) {
      return false;
    }
    return true;
  };

  /**
   * 保存并更新当前链接和表单的值
   */
  const saveFormValueAndeItemTemId = () => {
    // 如果本地存储有 就清空
    if (sessionStorage.getItem('itemTemporaryId')) {
      sessionStorage.removeItem('itemTemporaryId');
    }
    const formData = form.getFieldsValue();
    const sessionData = {
      ...formData,
      finishYear: formData?.finishYear
        ? moment(formData?.finishYear).year()
        : null,
      fileListBack,
    };

    sessionStorage.setItem('itemTemporaryId', JSON.stringify(sessionData));
    setUrlParams({
      ...urlParams,
      itemTemporaryId,
    });
  };

  const importFactorNode = () => (
    <Button
      icon={<IconFont type='icon-icon-piliangdaoru-1' />}
      type='link'
      className={style.addDict}
      onClick={() => {
        saveFormValueAndeItemTemId();

        if (isAdd) {
          history.push(
            `${RouteMaps.projectFactorAddImport}?itemTemporaryId=${
              itemTemporaryId || ''
            }`,
          );
        }

        if (isEdit) {
          history.push(
            `${RouteMaps.projectFactorEditImport}?itemTemporaryId=${
              itemTemporaryId || ''
            }&itemId=${urlParams?.id || ''}`,
          );
        }
      }}
    >
      导入因子
    </Button>
  );

  const createFactorNode = () => (
    <Button
      className={style.addDict}
      type='link'
      icon={<IconFont type='icon-icon-tianjia' />}
      onClick={() => {
        saveFormValueAndeItemTemId();

        if (isAdd) {
          history.push(
            `${RouteMaps.projectFactorAddFactor}?status=add&itemTemporaryId=${itemTemporaryId}`,
          );
        }

        if (isEdit) {
          history.push(
            `${RouteMaps.projectFactorEditAddFactor}?status=add&itemTemporaryId=${itemTemporaryId}`,
          );
        }
      }}
    >
      新建因子
    </Button>
  );

  /**
   * proTable 详情操作栏
   */
  const toolBarRender = (): ReactNode[] => {
    return [importFactorNode(), createFactorNode()];
  };

  /**
   * proTable 表格详情按钮点击
   * @param id 选中的因子id
   */
  const editFactorCallback = (id: number) => {
    saveFormValueAndeItemTemId();

    if (isAdd) {
      history.push(
        `${RouteMaps.projectFactorEditFactor}?status=edit&itemTemporaryId=${itemTemporaryId}&id=${id}`,
      );
    }

    if (isEdit) {
      history.push(
        `${RouteMaps.projectFactorEditEditFactor}?status=edit&itemTemporaryId=${itemTemporaryId}&id=${id}`,
      );
    }

    if (isDetail) {
      history.push(
        `${RouteMaps.projectFactorDetailFactor}?status=detail&itemTemporaryId=${itemTemporaryId}&id=${id}`,
      );
    }
  };

  /**
   * 提交新建项目
   */
  const subCreatProjectFactor = async () => {
    if (!itemTemporaryId) return;
    form
      .validateFields()
      .then(
        async (
          formData: Omit<
            CreatProjectFactorDataFormSub,
            'fileList' | 'itemTemporaryId'
          >,
        ) => {
          const verStatus = verifyYear();
          if (!verStatus) {
            Toast('warn', '核算周期开始年份必须小于等于结束年份');
            return;
          }

          const subFileList: CreatProjectFactorData['fileList'] =
            fileListBack.map(nowFile => {
              return { name: nowFile.name, url: nowFile.url, uid: nowFile.url };
            });
          const subApiData: CreatProjectFactorData = {
            ...formData,
            finishYear: moment(formData.finishYear).year(),
            fileList: subFileList,
            itemTemporaryId,
          };

          try {
            setSubBtnLoading(true);
            if (isAdd) {
              await postCreatProjectFactor(subApiData);
              Toast('success', '新增项目成功');
            }

            if (isEdit && urlParams?.id) {
              await postEditProjectFactor({ ...subApiData, id: urlParams.id });
              Toast('success', '编辑项目成功');
            }

            history.push(RouteMaps.projectFactor);
          } finally {
            setSubBtnLoading(false);
          }
        },
      )
      .catch((error: { errorFields?: { errors: string[] }[] }) => {
        if (error?.errorFields && error?.errorFields.length > 0) {
          const warnText = error?.errorFields
            .map(errField => errField.errors[0])
            .join(',');
          Toast('warn', warnText);
        }
      });
  };

  /**
   * 初始化form的item
   */
  const initFormItem = () => {
    const applyYearCustom = (
      <CycleYear
        startTime={form.getFieldValue('periodBegin')}
        endTime={form.getFieldValue('periodEnd')}
        onChangeStartValue={value => {
          form.setFieldsValue({
            periodBegin: value,
          });
        }}
        onChangeEndValue={value => {
          form.setFieldsValue({
            periodEnd: value,
          });
        }}
      />
    );
    const item = projectFactorAddFormItem({
      applyYearCustom,
    });
    setFormItem(item);
  };

  /**
   * 新增项目时 - 获取因子列表唯一id
   */
  const initFactor = async () => {
    const getItemTemporaryId = await getAddProjectFactorItemTemporaryId();
    setItemTemporaryId(getItemTemporaryId.data.data);
  };

  /**
   * 初始化
   */
  const init = async () => {
    // 新增情况下 - 先获取临时id
    if (isAdd && !urlParams.itemTemporaryId) {
      initFormItem();
      await initFactor();
    }

    if ((isEdit || isDetail) && urlParams.id) {
      const sessionStorageForm = sessionStorage.getItem('itemTemporaryId');
      if (sessionStorageForm) {
        const formValue = JSON.parse(sessionStorageForm);
        if (formValue.finishYear) {
          formValue.finishYear = moment(String(formValue.finishYear));
        }

        if (formValue.fileListBack) {
          setFileListBack(formValue.fileListBack);
        }

        form.setFieldsValue(formValue);
      } else {
        const { data } = await getProjectFactorInfo({ id: urlParams.id });
        const defaultFormValues = {
          ...data.data,
          finishYear: data.data?.finishYear
            ? moment(String(data.data.finishYear))
            : undefined,
        };

        setUrlParams({
          ...urlParams,
          itemTemporaryId: data.data.itemTemporaryId,
        });
        setItemTemporaryId(data.data.itemTemporaryId);

        if (data.data.fileList) {
          setFileListBack(
            data.data.fileList.map(fileData => {
              return {
                ...fileData,
                uid: uniqueId(),
              };
            }),
          );
        }

        form.setFieldsValue(defaultFormValues);
      }

      initFormItem();
    }

    // 新增情况下 - 前往新建因子
    if (isAdd && urlParams.itemTemporaryId) {
      const sessionStorageForm = sessionStorage.getItem('itemTemporaryId');
      if (sessionStorageForm) {
        const formValue = JSON.parse(sessionStorageForm);
        if (formValue.finishYear) {
          formValue.finishYear = moment(String(formValue.finishYear));
        }

        if (formValue.fileListBack) {
          setFileListBack(formValue.fileListBack);
        }

        form.setFieldsValue(formValue);
      }
      initFormItem();
    }
  };

  useEffect(() => {
    init();
  }, []);

  return (
    <div className={style.projectFactorAdd}>
      {formItem && (
        <FormItemUtil
          antdFormProps={formProps}
          formItems={formItem}
          paddRight={50}
        />
      )}
      <div className={classNames(style.title, style.mb_10)}>相关文件</div>
      <Upload {...fileProps}>
        {fileListBack.length < 10 && (
          <>
            <Button
              loading={btnLoading}
              icon={
                <IconFont
                  type='icon-icon-shangzhuan-3'
                  style={{ fontSize: '16px' }}
                />
              }
            >
              上传文件
            </Button>
            <div className={style.fileDescribe}>
              支持PDF、JPEG、PNG、Word、Excel、zip、rar格式文件上传，最多10个文件，每个不超过10M
            </div>
          </>
        )}
      </Upload>

      <div className={classNames(style.title, style.mt_10)}>因子列表</div>
      {itemTemporaryId && (
        <AddFactorProTable
          itemTemporaryId={itemTemporaryId}
          itemId={urlParams?.id}
          toolBarRender={isDetail ? undefined : toolBarRender()}
          editFactorCallback={editFactorCallback}
        />
      )}

      <div className={style.projectFactorSub}>
        <Button
          onClick={() => {
            history.push(RouteMaps.projectFactor);
          }}
        >
          返回
        </Button>
        {!isDetail && (
          <Button
            loading={subBtnLoading}
            style={{ marginLeft: 10 }}
            type='primary'
            onClick={subCreatProjectFactor}
          >
            提交
          </Button>
        )}
      </div>

      {/* {importVisible && (
        <ImportFileModal<CommonImportTableList, ProjectCreateFileImportParams>
          title='导入因子'
          visible={importVisible}
          onCancelBack={onCancelImport}
          downLoadTemplateUrl={downLoadTemplateUrl}
          importFileRequestBack={importFileRequestBack}
          searchParamsData={searchImportParams}
          getFileListRequest={getProjectCreateFileImportlistApi}
        />
      )} */}
    </div>
  );
};
export default ProjectFactorAdd;
