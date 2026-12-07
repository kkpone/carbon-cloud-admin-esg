/**
 * @file 新增、编辑、查看多语言字段
 */

import { Button, Form, Input, Modal, Select, Table } from 'antd';
import { useForm } from 'antd/es/form/Form';
import { useHistory, useParams } from 'react-router-dom';
import { useEffect, useMemo, useState } from 'react';
import { compact } from 'lodash-es';
import classNames from 'classnames';
import { getFormItem } from '@/components/FormUtil/FormItemUtilItem';
import style from './index.module.less';
import { languageFormItem, PageType, useLanguageType } from '../../utils';
import { FormActions } from '@/components/FormActions';
import { RouteMaps, virtualLinkTransform } from '@/router';
import {
  languageAddUsingPOSTSaasControllerApi,
  languageEditUsingPOSTSaasControllerApi,
  languageQueryUsingGETSaasControllerApi,
  SysMultiLanguage,
} from '@/sdks/java/v3';
import { LanguageList } from '../../utils/type';
import { changeDicts2Options } from '@/utils';
import { Toast } from '@/utils/verifty';

const defaultDataSrouce: Partial<LanguageList> = {
  key: `${Date.now()}`,
  /** 英语字段写死，字典值 */
  languageId: '1',
};

const LanguageDetail = () => {
  const params = useParams<{ id?: string }>();
  const [initialValues, setInitialValues] =
    useState<Partial<SysMultiLanguage>>();
  const [form] = useForm();
  const history = useHistory();
  const pageType: PageType =
    // eslint-disable-next-line no-nested-ternary
    history.location.pathname === RouteMaps.saasLanguageAdd
      ? PageType.add
      : history.location.pathname.includes(
          virtualLinkTransform(RouteMaps.saasLanguageEdit, [':id'], ['']),
        )
      ? PageType.edit
      : PageType.show;
  // 所属产品 / 语言
  const [languageType, productSource] = useLanguageType();
  const formItems = languageFormItem({
    style,
    productSource: productSource || [],
  });
  const languageId = pageType === PageType.add ? null : Number(params?.id);
  const [dataSource, setDataSource] = useState<Partial<LanguageList>[]>([
    {
      ...defaultDataSrouce,
    },
  ]);
  const isEnglish = (t: string) => {
    if (+t === 1)
      return languageType?.find(d => +d.dictValue === +t)?.dictLabel;
    return null;
  };
  const isDisabled = pageType === PageType.show;

  useEffect(() => {
    if (languageId) {
      languageQueryUsingGETSaasControllerApi(languageId).then(({ data }) => {
        const r = data?.data as unknown as SysMultiLanguage;
        r.languageList?.forEach(lang => {
          // 添加额外字段到 initialValue
          /* eslint-disable */
          // @ts-ignore
          lang.key = lang.id;
          // @ts-ignore
          r[`languageId-${lang.key}`] = lang.languageId;
          // @ts-ignore
          r[`languageContent-${lang.key}`] = lang.languageContent;
          /* eslint-enable */
        });
        if (r?.languageList?.length) {
          setDataSource(
            r?.languageList?.map(l => ({
              ...l,
              key: l.id,
            })) as unknown as LanguageList[],
          );
        }
        setInitialValues(r);
      });
    }
  }, [languageId]);

  /** 可供选择的语言 */
  const languageOptions = useMemo(() => {
    return changeDicts2Options(languageType)?.map(o => ({
      ...o,
      disabled: dataSource?.some(d => d.languageId === `${o.value}`),
    }));
  }, [dataSource, languageType]);
  if (!productSource?.length || !languageType?.length) return null;
  if (pageType !== PageType.add && !initialValues) {
    return null;
  }

  return (
    <div className={style.wrapper}>
      <Form
        form={form}
        requiredMark={false}
        disabled={isDisabled}
        initialValues={initialValues}
        className={classNames(style.form, {
          [style.disableForm]: isDisabled,
        })}
        layout='vertical'
        onValuesChange={(changedValue: Record<string, string>) => {
          const valueKey = Object.keys(changedValue)[0].split('-');
          if (valueKey.length >= 2) {
            setDataSource(s =>
              s.map((v, index) => {
                if (
                  `${v.key}` === String(valueKey[1]) ||
                  index === +valueKey[1]
                ) {
                  return {
                    ...v,
                    [valueKey[0]]: Object.values(changedValue)[0],
                  };
                }
                return v;
              }),
            );
          }
        }}
      >
        {formItems.map(item => {
          return (
            <Form.Item
              aria-label={item.name}
              className={item?.className}
              style={{ paddingRight: 10 }}
              label={item.label}
              key={item.name}
              name={item.name}
              rules={[
                {
                  required: true,
                  message:
                    item.type === 'select'
                      ? `请选择${item.label}`
                      : `请填写${item.label}`,
                },
              ]}
            >
              {getFormItem({ item })}
            </Form.Item>
          );
        })}
        <div className={style.tableWrapper}>
          <Table
            className={style.table}
            dataSource={dataSource}
            columns={[
              {
                title: '语言',
                dataIndex: 'languageId',
                width: 200,
                render(txt, record, index) {
                  const v = isEnglish(txt);
                  if (v) return v;
                  return (
                    <Form.Item
                      name={`languageId-${record.key || index}`}
                      rules={[{ required: true, message: '请填写字段名称' }]}
                    >
                      <Select placeholder='请选择' options={languageOptions} />
                    </Form.Item>
                  );
                },
              },
              {
                title: '字段名称',
                dataIndex: 'languageContent',
                render(t, record, index) {
                  return (
                    <Form.Item
                      name={`languageContent-${record.key || index}`}
                      rules={[{ required: true, message: '请填写字段名称' }]}
                    >
                      <Input maxLength={1000} placeholder='请输入' />
                    </Form.Item>
                  );
                },
              },
              {
                title: '操作',
                dataIndex: 'languageId',
                width: 200,
                render(txt, r, index) {
                  return (
                    <>
                      {!isEnglish(txt) && !isDisabled && (
                        <Button
                          type='link'
                          onClick={() => {
                            Modal.confirm({
                              title: '确定删除该字段？',
                              onOk: () => {
                                setDataSource(s =>
                                  s.filter((s, i) => i !== index),
                                );
                              },
                            });
                          }}
                        >
                          删除
                        </Button>
                      )}
                      {(index === 0 || index === dataSource.length - 1) &&
                        !isDisabled && (
                          <Button
                            type='link'
                            onClick={() =>
                              setDataSource(s => [
                                ...s,
                                { key: `${Date.now()}` },
                              ])
                            }
                          >
                            添加
                          </Button>
                        )}
                    </>
                  );
                },
              },
            ]}
            pagination={false}
          />
        </div>
      </Form>
      <FormActions
        buttons={compact([
          pageType !== PageType.show && {
            title: '确定',
            type: 'primary',
            onClick: async () => {
              form
                .validateFields()
                .then(values => {
                  const resultData = {
                    ...values,
                    languageList: dataSource.map(d => ({
                      languageId: d.languageId,
                      languageContent: d.languageContent,
                    })),
                  } as SysMultiLanguage;
                  const successFn = (data: any) => {
                    if (data.code === 200) {
                      if (languageId) Toast('success', '修改成功');
                      else {
                        Toast('success', '添加成功');
                      }
                      history.replace(RouteMaps.saasLanguage);
                    }
                  };
                  if (languageId) {
                    return languageEditUsingPOSTSaasControllerApi({
                      ...resultData,
                      id: languageId,
                    }).then(({ data }) => {
                      successFn(data);
                    });
                  }
                  return languageAddUsingPOSTSaasControllerApi(resultData).then(
                    ({ data }) => {
                      successFn(data);
                    },
                  );
                })
                .catch(err => {
                  // eslint-disable-next-line
                  console.log(err, dataSource);
                });
            },
          },
          {
            title: '返回',
            onClick: async () => {
              history.go(-1);
            },
          },
        ])}
      />
    </div>
  );
};

export default LanguageDetail;
