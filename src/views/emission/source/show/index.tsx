/*
 * @@description:新增 详情 因子来源
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2022-04-24 16:55:41
 * @LastEditors: 李星辰 xingchen@carbonstop.net
 * @LastEditTime: 2023-02-14 11:42:14
 */

import { Form } from 'antd';
import { useForm } from 'antd/es/form/Form';
import classNames from 'classnames';
import moment from 'dayjs';
import { useEffect, useState } from 'react';
import { useHistory, useParams } from 'react-router-dom';

import { FormActions } from '@/components/FormActions';
import { RouteMaps, virtualLinkTransform } from '@/router';
import { Toast } from '@/utils/verifty';

import styles from './index.module.scss';
import style from '../../index.module.less';
import {
  addFactorSource,
  apiMnumListALLByDictTypeBatch,
  checkInstitutionDuplicate,
  editFactorSource,
  getFactorSourceQuery,
} from '../../service';
import { checkSubmitFactorInfo } from '../../utils';
import { useSourceFormJson } from '../../utils/columns';
import { useRenderFormItems } from '../../utils/formItems';
import { EmissionFactorMenu, UploadFiles } from '../../utils/index-type';

const AddFactorSource = () => {
  const history = useHistory();
  const { id } = useParams<{ id: string }>();
  const [form] = useForm();
  const { pathname } = window.location;
  const culDisAbled = () =>
    pathname.includes(
      virtualLinkTransform(RouteMaps.showFactorSource, [':id'], ['']),
    );
  const [fileList, setFileList] = useState<UploadFiles[]>([]);
  // 获取枚举值
  const [menuList, getMenuList] = useState<EmissionFactorMenu>({});
  // 已经填写过的数据
  // const [sourceDatas, setSourceDatas] = useState<Partial<SourceList2Row>>({});
  const isDisabled = window.location.href.includes(
    virtualLinkTransform(RouteMaps.showFactorSource, [':id'], ['']),
  );

  const documentType = Form.useWatch('documentType', form);
  // 来源信息
  const sourceItemFn = useSourceFormJson({
    fileList,
    menuList,
    documentType,
  });

  sourceItemFn.forEach((item, index) => {
    if (item.name === '起止页码') {
      sourceItemFn.splice(index, 1);
    }
  });
  const renderFormItem = useRenderFormItems({
    isDisabled,
    fileList,
    onfileChange: (newArr: any[]) => {
      setFileList([...newArr]);
    },
    yearPickerValue: moment(form.getFieldValue('year')),
    datePickerValue: moment(form.getFieldValue('date')),
    history,
  });
  // 表单字段获取 字典
  const apiMnumListALLByDictTypeBatchFn = async () => {
    await apiMnumListALLByDictTypeBatch({
      dictTypes: `source_project,sourceLanguage,factorDataType,reportArea,sourceLevel,factorUnitM,factorUnitZ,PFCseNUM,HFCsEnum,business,factorLabel,reportCountries,formulaUnitM,formulaUnitZ,methaneUnitZ,nitrousUnitZ,hydrofluorocarbonUnitZ,perfluorocarbonUnitZ,sulfurUnitZ,nitrogenUnitZ,cequivalentUnitZ,firstClassify,secondClassify,placeOfPublication,formulaChance,documentType,carrierTypes,gwpVersion`,
    }).then(({ data }) => {
      getMenuList({ ...data.data });
    });
  };
  // 查询因子数据
  const getFactorSource = () =>
    getFactorSourceQuery({ id }).then(({ data }) => {
      const res = data.data;
      if (res) {
        if (res.sourceFileList) {
          setFileList([...res.sourceFileList]);
        }

        form.setFieldsValue({
          ...res,
          year: isNaN(new Date(res.year).getTime())
            ? null
            : moment(res.year, 'YYYY'),
          publishDate: isNaN(new Date(res.year).getTime())
            ? null
            : res.publishDate && moment(res.publishDate, 'YYYY-MM-DD'),
          sourceProject: res?.sourceProject?.split(','),
        });
      }
    });
  useEffect(() => {
    apiMnumListALLByDictTypeBatchFn();
    if (+id >= 0) {
      getFactorSource();
    }
  }, []);
  return (
    <div
      className={classNames(
        style.emissionFactorWrapper,
        styles.emissionFactorWrapper,
      )}
    >
      <main className={style.main}>
        <div className={style.organization}>
          <div className={style.formContent}>
            <div className={style.content}>
              <Form form={form} layout='vertical' size='middle'>
                {renderFormItem(sourceItemFn, 'source')}
              </Form>
            </div>
          </div>

          {culDisAbled() ? (
            <FormActions
              buttons={[
                {
                  title: '返回',
                  onClick: async () => {
                    window.history.go(-1);
                  },
                },
              ]}
            />
          ) : (
            <FormActions
              buttons={[
                {
                  type: 'primary',
                  title: '提交',
                  onClick: async () => {
                    return form.validateFields().then(async values => {
                      const result = {
                        ...values,
                        year: moment(values.year).format('YYYY'),
                        publishDate: values?.publishDate
                          ? moment(values.publishDate).format('YYYY-MM-DD')
                          : '',
                        multipartFileList: [],
                        sourceFileList: fileList,
                        sourceProject: values?.sourceProject?.length
                          ? values?.sourceProject?.join(',')
                          : '',
                      };
                      if (!checkSubmitFactorInfo(result, 3)) return;
                      if (id === 'new') {
                        // 新增时检查发布机构名称是否重复
                        try {
                          const checkRes = await checkInstitutionDuplicate({
                            institution: result.institution,
                          });
                          if (checkRes.data.data?.isDuplicate) {
                            Toast(
                              'error',
                              '确认失败，当前发布机构或出版者（全称）与系统内已有发布机构重复',
                            );
                            return;
                          }
                        } catch (error) {
                          // 如果后端API还未实现，暂时跳过查重检查
                          console.warn('查重API暂未实现，跳过查重检查');
                        }

                        // 新增
                        return addFactorSource(result).then(res => {
                          if (res.data.code === 200) {
                            Toast('success', '创建成功');
                            window.history.go(-1);
                          }
                        });
                      }
                      // 编辑
                      return editFactorSource({ ...result, id }).then(res => {
                        if (res.data.code === 200) {
                          Toast('success', '创建成功');
                          window.history.go(-1);
                        }
                      });
                    });
                  },
                },
                {
                  title: '取消',
                  onClick: async () => {
                    window.history.go(-1);
                  },
                },
              ]}
            />
          )}
        </div>
      </main>
    </div>
  );
};

export default AddFactorSource;
