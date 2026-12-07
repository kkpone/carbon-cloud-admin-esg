/*
 * @@description:修改业务方 基本信息   & 组织因子配置 - 配置管理 - 新增、修改、编辑 配置
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2022-04-24 16:55:41
 * @LastEditors: qifeng qifeng@carbonstop.net
 * @LastEditTime: 2023-01-05 18:35:31
 */

import { FC, useEffect, useState } from 'react';
import { Form, Input, Select, Col, Button, Row } from 'antd';
import { useHistory } from 'react-router-dom';
import { Rule } from 'antd/lib/form';
import style from '../../index.module.less';
import { combineClassName } from '@/utils';
import EmissionModel from '@/views/emission/library/component/modal';
import {
  apiBusinessAdd,
  apiBusinessQuery,
  apiBusinessEdit,
  apiMnumListALLByDictTypeBatch,
  apiGetAllProducts,
  apiProAdd,
  apiProQuery,
  apiProEdit,
} from '../../service';
import VerifyUtils, { PersonKeys } from '@/utils/verifty';
import useSyncCallback from '@/utils/useSyncCallback';
import { Dicts } from '../../utils/index-type';
import { RouteMaps } from '@/router';
import { FormActions } from '@/components/FormActions';

interface ItemType {
  title: string;
  name: string;
  require: Rule[];
  placeholder: string;
  type: string;
  class?: string;
  buttontext?: string;
  value?: string;
  select_list?: {
    id?: string | number;
    name?: string;
    value?: string;
    dictLabel?: string;
    dictValue?: string;
    productId?: string;
    productName?: string;
    productParentName?: string;
  }[];
  maxLength?: number;
  isNeedButton?: boolean;
  disabled?: boolean;
}

const Orgstaff: FC = () => {
  // const [imageLoading, changeImageLoading] = useState(false);
  const [isEdit] = useState(true); // 编辑 和保存功能
  const [modelVisBle, changeModelVisBle] = useState<boolean>(false);
  const [productList, getProductList] = useState<any[]>([]);
  const [menList, getMenuList] = useState<{
    companyProduct?: Dicts[];
    factorLabel?: Dicts[];
  }>({});
  const [lableArr, getLabelArr] = useState<string[]>([]);
  const [currentLableIds, changeCurrentLableIds] = useState<string[]>();
  const history = useHistory();
  const [form] = Form.useForm();
  const editId = new URLSearchParams(window.location.search).get('id') || '';
  useEffect(() => {}, []);
  // 基本信息
  const isShowDisAblee = () => {
    return ['emission-factor/orgConfig/product-list/detail'].some(item => {
      return history.location.pathname.includes(item);
    });
  };
  const isShowBussDisAblee = () => {
    return [RouteMaps.businessFactorEdit, 'detail'].some(item => {
      return history.location.pathname.includes(item);
    });
  };
  // 控制因子标签是否可以选中
  const isShowFactor = () => {
    return [RouteMaps.factorProductsDetail].some(item => {
      return history.location.pathname.includes(item);
    });
  };
  const leftItem = (): ItemType[] => {
    if (history.location.pathname.includes(RouteMaps.factorProducts)) {
      return [
        {
          name: '产品',
          type: 'select',
          title: 'productId',
          placeholder: isEdit ? '请选择' : '',
          class: 'oneRow',
          select_list: productList,
          require: isEdit
            ? [
                { required: true, message: '请选择产品' },
                { max: 100, message: '最多可输入100个字符' },
              ]
            : [],
          disabled: isShowDisAblee(),
        },
        {
          name: '因子标签',
          type: 'oneInput',
          class: 'oneRow',
          title: 'labelIds',
          placeholder: isEdit ? '请选择' : '',
          buttontext: '选择标签',
          require: [{ required: true, message: '请选择因子标签' }],
          disabled: true,
        },
      ];
    }
    return [
      {
        name: '业务方名称：',
        type: 'input',
        title: 'businessName',
        placeholder: isEdit ? '请输入' : '',
        require: isEdit
          ? [
              { required: true, message: '业务方名称不能为空' },
              { max: 100, message: '最多可输入100个字符' },
            ]
          : [],
      },

      {
        name: '业务方标识',
        type: 'input',
        title: 'businessLabel',
        placeholder: isEdit ? '请输入' : '',
        disabled: isShowBussDisAblee(),
        require: [
          { required: true, message: '业务方标识不能为空' },
          { max: 50, message: '最多可输入50个字符' },
        ],
      },
      {
        name: '备注',
        placeholder: isEdit ? '请填写' : '',
        title: 'remark',
        type: 'oneTextarea',
        class: 'oneRow2',
        maxLength: 1000,
        require: isEdit ? [{ max: 1000, message: '最多可输入1000个字符' }] : [],
      },
    ];
  };
  const renderLeftItem = (LeftItem: ItemType[], className?: string) => {
    return (
      <Col
        span={24}
        className={combineClassName(
          `${style.col} ${className ? style[className] : ''}`,
        )}
      >
        {LeftItem.map(item => {
          if (item.type === 'input') {
            return (
              <Form.Item
                name={item.title}
                label={item.name}
                labelAlign='right'
                rules={item.require}
                key={item.name}
              >
                <Input
                  disabled={item.disabled}
                  placeholder={item.placeholder}
                  maxLength={100}
                />
              </Form.Item>
            );
          }
          if (item.type === 'select') {
            return (
              <Form.Item
                name={item.title}
                label={item.name}
                labelAlign='right'
                rules={item.require}
                key={item.name}
              >
                <Select placeholder={item.placeholder} disabled={item.disabled}>
                  {item?.select_list &&
                    item.select_list?.map(tem => {
                      return (
                        <Select.Option
                          key={tem.productId || ''}
                          value={String(tem.productId || '')}
                        >
                          {tem.productParentName}-{tem.productName}，
                          {tem.productId}
                        </Select.Option>
                      );
                    })}
                </Select>
              </Form.Item>
            );
          }
          if (item.type === 'disabledinput') {
            return (
              <Form.Item
                name={item.title}
                label={item.name}
                labelAlign='right'
                rules={item.require}
              >
                <Input
                  disabled
                  placeholder={item.placeholder}
                  maxLength={100}
                />
              </Form.Item>
            );
          }
          if (item.type === 'text') {
            return (
              <Form.Item
                name={item.title}
                label={item.name}
                labelAlign='right'
                rules={item.require}
              >
                <span> {item.value}</span>
              </Form.Item>
            );
          }
          if (item.type === 'oneInput') {
            return (
              <Form.Item
                name={item.title}
                label={item.name}
                labelAlign='right'
                rules={item.require}
                className={item.class ? style[item.class] : ''}
              >
                <Row
                  gutter={24}
                  justify='space-between'
                  style={{ height: '32px' }}
                >
                  <Col flex='1'>
                    <Input
                      placeholder={item.placeholder}
                      maxLength={100}
                      disabled={item.disabled}
                      value={lableArr}
                    />
                  </Col>
                  {item.isNeedButton ? (
                    ''
                  ) : (
                    <Col span={4}>
                      {isShowDisAblee() ? (
                        ''
                      ) : (
                        <Button
                          onClick={() => {
                            changeModelVisBle(true);
                            const str = form
                              ?.getFieldValue('labelIds')
                              ?.split(',');
                            if (str) {
                              changeCurrentLableIds([...str]);
                            }
                          }}
                        >
                          {item.buttontext}
                        </Button>
                      )}
                    </Col>
                  )}
                </Row>
              </Form.Item>
            );
          }
          if (item.type === 'oneTextarea') {
            return (
              <Form.Item
                name={item.title}
                label={item.name}
                labelAlign='right'
                rules={item.require}
                className={item.class ? style[item.class] : ''}
              >
                <Input.TextArea
                  showCount
                  rows={4}
                  placeholder={item.placeholder}
                  maxLength={item.maxLength}
                />
              </Form.Item>
            );
          }
          return '';
        })}
      </Col>
    );
  };

  // 获取业务方编辑数据
  const apiBusinessQueryFn = async () => {
    await apiBusinessQuery({ id: editId }).then(({ data }) => {
      form.setFieldsValue({ ...data.data });
    });
  };
  // 获取产品配置详情
  const apiProQueryFn = async () => {
    await apiProQuery({ id: editId }).then(({ data }) => {
      const arr: string[] = [];
      const value: string[] = data.data.labelIds.split(',');
      if (menList.factorLabel) {
        menList.factorLabel.forEach(item => {
          if (value.indexOf(`${item.dictValue}`) >= 0) {
            arr.push(item.dictLabel);
          }
        });
      }
      changeCurrentLableIds([...value]);
      getLabelArr([...arr]);
      form.setFieldsValue({ ...data.data });
    });
  };
  const syncCallbackFn = useSyncCallback(apiProQueryFn);

  // 获取产品列表相关枚举值
  const apiMnumListALLByDictTypeBatchFn = async () => {
    await apiMnumListALLByDictTypeBatch({
      dictTypes: 'factorLabel,companyProduct',
    }).then(({ data }) => {
      getMenuList({ ...data.data });
      // 编辑 获取基本信息
      if (
        history.location.pathname.indexOf(
          'emission-factor/orgConfig/product-list/edit',
        ) >= 0
      ) {
        syncCallbackFn();
      }
      // 详情 获取基本信息
      if (
        history.location.pathname.indexOf(
          'emission-factor/orgConfig/product-list/detail',
        ) >= 0
      ) {
        syncCallbackFn();
      }
    });
    await apiGetAllProducts().then(({ data }) => {
      getProductList(data.data);
    });
  };

  useEffect(() => {
    // 组织因子配置枚举列表
    if (history.location.pathname.indexOf(RouteMaps.factorProducts) >= 0) {
      apiMnumListALLByDictTypeBatchFn();
    }
    // 配置详情 编辑修改 -获取产品配置详情
    if (
      history.location.pathname.indexOf('emission-factor/business/edit') >= 0
    ) {
      // 业务方的编辑数据
      apiBusinessQueryFn();
    }
  }, []);
  // 弹窗取消的方法
  const modelCancelFn = () => {
    changeModelVisBle(false);
  };
  // 弹窗确定的方法
  const modelConfirmeFn = (value: React.Key[]) => {
    const arr: string[] = [];
    if (menList.factorLabel) {
      menList.factorLabel.forEach(item => {
        if (value.indexOf(item.dictValue) >= 0) {
          arr.push(item.dictLabel);
        }
      });
    }
    form.setFieldsValue({
      labelIds: value.toString(),
    });
    getLabelArr([...arr]);
    changeModelVisBle(false);
  };
  return (
    <>
      <div className={style.organization}>
        <div className={style.left_content}>
          <div className={style.title}>
            <h2>基本信息</h2>
          </div>
          <div className={style.content}>
            <Form form={form} layout='vertical' size='middle'>
              {renderLeftItem(leftItem())}
            </Form>
          </div>
        </div>
      </div>
      <FormActions
        buttons={
          isShowFactor()
            ? [
                {
                  title: '返回',
                  onClick: async () => {
                    history.go(-1);
                  },
                },
              ]
            : [
                {
                  title: '提交',
                  type: 'primary',
                  onClick: async () => {
                    return form.validateFields().then(async value => {
                      // 排放因子业务方 修改
                      if (
                        history.location.pathname.includes(
                          'emission-factor/business/edit',
                        )
                      ) {
                        return apiBusinessEdit({
                          ...value,
                          id: editId,
                        }).then(({ data }) => {
                          VerifyUtils.ToastText(
                            data.code as PersonKeys,
                            data.msg,
                          );
                          if (data.code === 200) {
                            history.go(-1);
                          }
                        });
                      }
                      // 排放因子业务方 新增
                      if (
                        history.location.pathname.includes(
                          'emission-factor/business/add',
                        )
                      ) {
                        return apiBusinessAdd({ ...value }).then(({ data }) => {
                          VerifyUtils.ToastText(
                            data.code as PersonKeys,
                            data.msg,
                          );
                          if (data.code === 200) {
                            history.go(-1);
                          }
                        });
                      }
                      // 新增产品配置
                      if (
                        history.location.pathname.includes(
                          'emission-factor/orgConfig/product-list/add',
                        )
                      ) {
                        return apiProAdd({
                          ...value,
                          companyId: editId,
                        }).then(({ data }) => {
                          VerifyUtils.ToastText(
                            data.code as PersonKeys,
                            data.msg,
                          );
                          if (data.code === 200) {
                            history.go(-1);
                          }
                        });
                      }
                      if (
                        history.location.pathname.includes(
                          'emission-factor/orgConfig/product-list/edit',
                        )
                      ) {
                        return apiProEdit({
                          ...value,
                          id: editId,
                        }).then(({ data }) => {
                          VerifyUtils.ToastText(
                            data.code as PersonKeys,
                            data.msg,
                          );

                          if (data.code === 200) {
                            history.go(-1);
                          }
                        });
                      }
                    });
                  },
                },
                {
                  title: '取消',
                  onClick: async () => {
                    history.go(-1);
                  },
                },
              ]
        }
      />

      <EmissionModel
        visible={modelVisBle}
        selectKeys={currentLableIds}
        onCancel={() => modelCancelFn()}
        onConfime={(value: React.Key[]) => modelConfirmeFn(value)}
      />
    </>
  );
};

export default Orgstaff;
