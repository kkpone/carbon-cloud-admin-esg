/**
 * @file 新增订单
 */
import React, { FC, useEffect, useState } from 'react';
import {
  Form,
  Input,
  Select,
  Col,
  Button,
  Table,
  Row,
  Modal,
  Space,
  InputNumber,
  Switch,
  Radio,
} from 'antd';
import { IconFont } from '@components/IconFont';
import { useHistory } from 'react-router-dom';
import VerifyUtils from '@utils/verifty';
import { addEditForm, useProductColumn, useGooodsColumn } from './formColumn';
import style from '../index.module.scss';
import { combineClassName, removeRepeat, querystringToObject } from '@/utils';
import { apiMnumListALLByDictTypeBatch } from '../../../emission/service';
import {
  apiGoodsInfo,
  apiEditGoods,
  apiAddGoods,
  EditGoodsProps,
  getAllChildProduct,
  getSkuList,
} from '../../service';
import useSyncCallback from '@/utils/useSyncCallback';
import { Dicts } from '@/views/emission/utils/index-type';
import { RouteMaps } from '@/router';
import {
  GoodsListProps,
  LocalProductProp,
  ProductProps,
  QueryProps,
} from '../utils/type';
import { BILLING_MODE } from './constant';

const AddEidtGoods: FC = () => {
  const history = useHistory();
  const [isEdit, setIsEdit] = useState(true); // 编辑 和保存功能
  const [form] = Form.useForm<EditGoodsProps>();

  const billingMode = Form.useWatch('mode', form);
  const skuList = Form.useWatch('skuList', form);
  // 添加商品标签
  const [goodsTarget, setGoodsTarget] = useState<string[]>([]);
  // 本地产品列表
  const [localProductList, setLocalProductList] = useState<LocalProductProp[]>(
    [],
  );
  // 临时产品列表
  const [tmpProductMap, setTmpProductMap] = useState(new Map());
  // 记录选择位置
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  // 接口返回产品列表数据
  const [productList, setProductList] = useState([]);
  // 产品列表数据条数
  const [productCount, setProductCount] = useState(0);
  const [modalOkLoading, setModalOkLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  // 产品列表搜索
  const [productform] = Form.useForm<ProductProps>();
  // 商品类型
  const [goodsType, setGoodsType] = useState<Dicts[]>([]);
  // 商品属性

  const [goodsAttribute, setGoodsAttribute] = useState<Dicts[]>([]);
  // 产品弹窗
  const [showProductModal, setShowProductModal] = useState<boolean>(false);
  // 传值对象
  const [queryObj, setQueryObj] = useState<QueryProps>();

  // 商品列表
  const [goodsList, setGoodsList] = useState<GoodsListProps[]>([
    { priceType: '天', value: 0, realPrice: 0, standPrice: 0 },
  ]);

  const [countGoodsList, setCountGoodsList] = useState<GoodsListProps[]>([
    { priceType: '份', value: 0, realPrice: 0, standPrice: 0 },
  ]);

  const getDicData = async () => {
    const { data } = await apiMnumListALLByDictTypeBatch({
      dictTypes: 'goods_type,goods_attribute',
    });
    setGoodsType(data.data.goods_type);
    setGoodsAttribute(data.data.goods_attribute);
  };

  // 获取商品详情
  const getDetail = async (goodsId: string) => {
    const { data } = await apiGoodsInfo({ goodsId });
    const { data: skuListResp } = await getSkuList();
    const skuList = skuListResp.data;

    data.data.labels && setGoodsTarget(data.data.labels.split(','));
    setLocalProductList(data.data.productList || []);

    if (data.data.mode === BILLING_MODE.TIME) {
      setGoodsList(data.data.priceList);
    } else if (data.data.mode === BILLING_MODE.COUNT) {
      setCountGoodsList(data.data.priceList);
    }

    form.setFieldsValue({
      ...data.data,
      labels: '',
      type: String(data.data.type),
      skuList: undefined,
    });

    Promise.resolve().then(() => {
      form.setFieldsValue({
        skuList: skuList.map(skuOption => {
          const skuOptionInGood = data.data.skuList?.find(
            ({ skuType }) => skuType === skuOption.skuType,
          );

          return skuOptionInGood
            ? {
                ...skuOption,
                id: skuOptionInGood.id,
                skuCount: skuOptionInGood.skuCount,
                skuLimit: skuOptionInGood.skuLimit,
              }
            : skuOption;
        }),
      });
    });
  };
  // 添加编辑商品详情
  const addEidtGoods = async () => {
    const api = isEdit ? apiEditGoods : apiAddGoods;
    const mode = form.getFieldValue('mode');

    const obj: EditGoodsProps = {
      goodsName: form.getFieldValue('goodsName'),
      goodsId: form.getFieldValue('goodsId'),
      goodsAttribute: form.getFieldValue('goodsAttribute'),
      goodsInfo: form.getFieldValue('goodsInfo'),
      type: form.getFieldValue('type'),
      online: form.getFieldValue('online'),
      labels: goodsTarget.join(','),
      mode,
      productList:
        mode === BILLING_MODE.TIME
          ? localProductList?.map(item => {
              return { productId: item.productId };
            })
          : undefined,
      skuList:
        mode === BILLING_MODE.TIME ? undefined : form.getFieldValue('skuList'),
      priceList: mode === BILLING_MODE.TIME ? goodsList : countGoodsList,
    };
    isEdit && (obj.id = queryObj?.id);

    const { data } = await api(obj);
    if (data.code === 200) {
      VerifyUtils.Toast('success', data.msg);
      setTimeout(() => {
        history.go(-1);
      }, 500);
    } else {
      VerifyUtils.Toast('warn', data.msg);
    }
  };

  useEffect(() => {
    getDicData();
    if (history.location.pathname.includes(RouteMaps.goodsAdd)) {
      setIsEdit(false);

      form.setFieldsValue({ mode: BILLING_MODE.TIME });

      getSkuList().then(({ data }) => {
        form.setFieldsValue({ skuList: data.data });
      });
    } else {
      setQueryObj(querystringToObject());
      const queryObjs: any = querystringToObject();
      getDetail(queryObjs?.goodsId);
    }
  }, []);
  // 上部表单
  const renderForm = () => {
    const addTarget = () => {
      if (goodsTarget.length < 10) {
        const lable = form.getFieldValue('labels');
        if (!lable) {
          VerifyUtils.Toast('warn', '请填写标签内容');
          return;
        }
        form.setFieldsValue({
          ...form.getFieldsValue(true),
          labels: '',
        });
        setGoodsTarget([...goodsTarget, lable]);
      } else {
        VerifyUtils.Toast('warn', '最多添加十个标签');
      }
    };
    const deleteTarget = (index: number) => {
      goodsTarget.splice(index, 1);
      setGoodsTarget([...goodsTarget]);
    };

    return (
      <Form form={form} style={{ width: '780px' }}>
        <Row>
          {
            // eslint-disable-next-line array-callback-return
            addEditForm?.map(item => {
              if (item.type === 'Input') {
                return (
                  <Col
                    key={item.name}
                    span={10}
                    offset={item.offset}
                    className={combineClassName(`${style.col}`)}
                  >
                    <Form.Item key={item.name} {...item}>
                      <Input
                        maxLength={item.max}
                        placeholder='请输入'
                        disabled={isEdit && item.name === 'goodsId'}
                      />
                    </Form.Item>
                  </Col>
                );
              }
            })
          }
        </Row>
        <Row>
          {/*  eslint-disable-next-line array-callback-return */}
          {addEditForm?.map(item => {
            if (item.type === 'Select') {
              const form = (
                <Col
                  key={item.name}
                  span={10}
                  offset={item.offset}
                  className={combineClassName(`${style.col}`)}
                >
                  <Form.Item key={item.name} {...item}>
                    <Select placeholder='请选择'>
                      {(
                        item.options ||
                        (item.name === 'goodsAttribute'
                          ? goodsAttribute
                          : goodsType)
                      )?.map(ite => {
                        return (
                          <Select.Option
                            key={ite.dictValue}
                            value={ite.dictValue}
                          >
                            {ite.dictLabel}
                          </Select.Option>
                        );
                      })}
                    </Select>
                  </Form.Item>
                </Col>
              );
              return form;
            }

            if (item.type === 'Radio') {
              return (
                <Col
                  key={item.name}
                  span={10}
                  offset={item.offset}
                  className={combineClassName(`${style.col}`)}
                >
                  <Form.Item key={item.name} {...item}>
                    <Radio.Group
                      options={(item.options || []).map(
                        ({ dictValue, dictLabel }) => ({
                          label: dictLabel,
                          value: dictValue,
                        }),
                      )}
                    />
                  </Form.Item>
                </Col>
              );
            }
          })}
        </Row>
        {/*  eslint-disable-next-line array-callback-return */}
        {addEditForm?.map(item => {
          if (item.type === 'TextArea') {
            return (
              <Form.Item key={item.name} {...item}>
                <Input.TextArea placeholder='请输入' maxLength={200} />
              </Form.Item>
            );
          }
          if (item.type === 'Button') {
            return (
              <div key={item.name}>
                <Form.Item key={item.name} {...item}>
                  <Input maxLength={20} placeholder='商品标签' />
                </Form.Item>
                <Button
                  type='primary'
                  onClick={() => {
                    addTarget();
                  }}
                >
                  添加
                </Button>
                <ul className={combineClassName(`${style.targetFlex}`)}>
                  {goodsTarget.map((ite, index) => {
                    return (
                      <li key={ite}>
                        {ite}
                        <div
                          onClick={() => deleteTarget(index)}
                          className={combineClassName(`${style.close}`)}
                        />
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          }
        })}
      </Form>
    );
  };

  // 产品列表
  const productColumn = useProductColumn<any>();

  const renderProductList = () => {
    const onDelete = (record: any) => {
      // eslint-disable-next-line no-plusplus
      for (let i = 0; i < localProductList.length; i++) {
        const item: any = localProductList[i];
        if (String(record.productId) === String(item.productId)) {
          localProductList.splice(i, 1);
        }
      }
      setLocalProductList([...localProductList]);
    };
    const deletes = {
      title: '操作',
      render: (t: string, record: any) => {
        return (
          <Space>
            <Button type='link' danger onClick={() => onDelete?.(record)}>
              删除
            </Button>
          </Space>
        );
      },
    };
    return (
      <Table
        bordered
        pagination={false}
        columns={[...productColumn, deletes]}
        dataSource={localProductList}
      />
    );
  };

  // 选择产品弹窗
  const getProductData = async () => {
    const obj: Partial<ProductProps> = {};
    Object.assign(productform.getFieldsValue(true), {
      status: 0,
    });
    Object.keys(productform.getFieldsValue(true)).forEach(key => {
      if (productform.getFieldsValue(true)[key] !== '') {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        obj[key] = productform.getFieldsValue(true)[key];
      }
    });

    const { data } = await getAllChildProduct({ ...obj, page, size });
    setProductList(
      data.data.rows.map((item, index) => {
        return Object.assign(item, { key: index });
      }),
    );
    setProductCount(data.data.total);
    // 重新匹配勾选项
    const localIds = localProductList.map((item: any) => item.productId);
    // console.log(localIds);
    if (localIds.length) {
      const rows: any[] = [];
      const keys: number[] = [];
      data.data.rows.forEach((item: any, index) => {
        if (localIds.includes(item.productId)) {
          rows.push(item);
          keys.push(index);
        }
      });
      tmpProductMap.set(`key${page}`, keys);
      tmpProductMap.set(page, rows);
    }
    setSelectedRowKeys(Array.from(tmpProductMap.get(`key${page}`) || []));
  };
  const UseSyncCallbackFn = useSyncCallback(getProductData);
  const renderProductModal = () => {
    const forms = (
      <Form style={{ marginBottom: '20px' }} layout='inline' form={productform}>
        <Form.Item label='子产品名称' name='productName'>
          <Input placeholder='产品名称' />
        </Form.Item>
        <Form.Item label='子产品ID' name='productId'>
          <Input placeholder='产品ID' />
        </Form.Item>
        <Form.Item>
          <Button type='primary' onClick={() => getProductData()}>
            查询
          </Button>
          <Button
            style={{ marginLeft: '20px' }}
            onClick={() => productform.resetFields()}
          >
            重置
          </Button>
        </Form.Item>
      </Form>
    );
    return (
      <Modal
        title='选择产品'
        open={showProductModal}
        onCancel={() => setShowProductModal(false)}
        maskClosable={false}
        width={1000}
        className={style.dictModal}
        onOk={async () => {
          setModalOkLoading(true);
          await productform
            .validateFields()
            .then(() => {
              const tmpArr = [];
              // eslint-disable-next-line no-plusplus
              for (let index = 1; index <= tmpProductMap.size; index++) {
                tmpArr.push(...(tmpProductMap.get(index) || []));
              }
              setLocalProductList([...tmpArr]);
              setShowProductModal(false);
            })
            .finally(() => {
              setModalOkLoading(false);
            });
        }}
        okButtonProps={{
          loading: modalOkLoading,
        }}
      >
        {forms}
        <Table
          rowSelection={{
            type: 'checkbox',
            selectedRowKeys,
            onChange: (selectedRowKeys: React.Key[], selectedRows: any) => {
              tmpProductMap.set(page, selectedRows);
              tmpProductMap.set(`key${page}`, selectedRowKeys);
              setTmpProductMap(tmpProductMap);
              setSelectedRowKeys(selectedRowKeys);
            },
          }}
          columns={productColumn}
          dataSource={productList}
          bordered
          pagination={{
            pageSize: size,
            total: productCount,
            current: page,
            onChange: (pageNum, pageSize) => {
              removeRepeat([], 'id');
              setPage(pageNum);
              setSize(pageSize);
              UseSyncCallbackFn();
            },
          }}
        />
      </Modal>
    );
  };
  // 商品定价
  const goodsColumn = useGooodsColumn<any>({
    onChanges: (value, type, index) => {
      // let value = e.target.value;
      switch (type) {
        case 'priceType':
          goodsList[index].priceType = value;
          break;
        case 'value':
          goodsList[index].value = value;
          break;
        case 'realPrice':
          goodsList[index].realPrice = value;
          break;
        case 'standPrice':
          goodsList[index].standPrice = value;
          break;
        default:
          break;
      }
      setGoodsList([...goodsList]);
    },
  });

  const renderGoodsPrice = () => {
    const onAdd = () => {
      setGoodsList([
        ...goodsList,
        { priceType: '天', value: 0, realPrice: 0, standPrice: 0 },
      ]);
    };
    const onDelete = (item: any, index: number) => {
      goodsList.splice(index, 1);
      setGoodsList([...goodsList]);
    };
    const operate = {
      title: '操作',
      render: (t: string, record: any, index: number) => {
        // render: () => {
        const len = goodsList.length;
        const addBtn = (
          <Space>
            <Button type='link' onClick={() => onAdd()}>
              增加
            </Button>
          </Space>
        );
        const deleteBtn = (
          <Space>
            <Button
              type='link'
              danger
              onClick={() => onDelete?.(record, index)}
            >
              删除
            </Button>
          </Space>
        );
        if (len === 1) {
          return addBtn;
        }
        if (len > 1 && len !== index + 1) {
          return deleteBtn;
        }
        return [addBtn, deleteBtn];
      },
    };
    return (
      <Table
        pagination={false}
        bordered
        columns={[...goodsColumn, operate]}
        dataSource={goodsList}
      />
    );
  };

  const countGoodsTable = (
    <Table
      columns={[
        {
          title: '份数',
          dataIndex: 'value',
          render: (value, record) => (
            <Space>
              <span>商品份数</span>
              <InputNumber
                style={{ width: '200px' }}
                formatter={value => Number(value).toFixed(0)}
                onChange={value => {
                  record.value = value;
                  setCountGoodsList([...countGoodsList]);
                }}
                value={value}
              />
              <span>份</span>
            </Space>
          ),
        },
        ...useGooodsColumn({
          onChanges: (value, key, index) => {
            const countGood = countGoodsList[index];
            // prettier-ignore
            countGood[
              key as keyof Omit<typeof countGoodsList[number], 'priceType'>
            ] = value;
            setCountGoodsList([...countGoodsList]);
          },
        }).slice(1),
        {
          title: '操作',
          dataIndex: '__operate__',
          render: (_, record, index) => {
            const len = countGoodsList.length;
            return (
              <Space>
                {len === index + 1 && (
                  <Button
                    type='link'
                    onClick={() => {
                      setCountGoodsList([
                        ...countGoodsList,
                        {
                          priceType: '份',
                          value: 0,
                          realPrice: 0,
                          standPrice: 0,
                        },
                      ]);
                    }}
                  >
                    增加
                  </Button>
                )}
                {len > 1 && (
                  <Button
                    type='link'
                    danger
                    onClick={() => {
                      setCountGoodsList(
                        countGoodsList.filter((_, idx) => idx !== index),
                      );
                    }}
                  >
                    删除
                  </Button>
                )}
              </Space>
            );
          },
        },
      ]}
      dataSource={countGoodsList}
      pagination={false}
      bordered
    />
  );
  // 底部取消保存按钮
  const renderFooterBtn = () => {
    return (
      <div>
        {renderForm()}
        {billingMode === BILLING_MODE.TIME && (
          <>
            <div className={combineClassName(style.titleBox)}>
              <p>产品列表</p>
              <Button
                type='link'
                onClick={() => {
                  setShowProductModal(true);
                  UseSyncCallbackFn();
                }}
                icon={<IconFont type='icon-icon-tianjia' />}
              >
                新增产品
              </Button>
            </div>
            {renderProductList()}
          </>
        )}
        {billingMode === BILLING_MODE.COUNT && (
          <>
            <div className={style.titleBox}>
              <p>商品包含数量</p>
            </div>
            <Form form={form} layout='horizontal'>
              <Form.List name='skuList'>
                {fields =>
                  fields.map(({ key, name, ...restField }) => {
                    return (
                      <Row gutter={24} key={key}>
                        <Form.Item {...restField} hidden name={[name, 'id']} />
                        <Form.Item
                          {...restField}
                          hidden
                          name={[name, 'productType']}
                        />
                        <Form.Item
                          {...restField}
                          hidden
                          name={[name, 'productId']}
                        />
                        <Form.Item
                          {...restField}
                          hidden
                          name={[name, 'skuType']}
                        />
                        <Form.Item
                          {...restField}
                          hidden
                          name={[name, 'skuLabel']}
                        />
                        <Col span={8}>
                          <Form.Item
                            {...restField}
                            name={[name, 'skuCount']}
                            label={skuList?.[name]?.skuLabel}
                            colon={false}
                            initialValue={null}
                            labelCol={{ span: 8 }}
                            wrapperCol={{ span: 16 }}
                            labelAlign='left'
                          >
                            <InputNumber
                              controls={false}
                              disabled={!!skuList?.[name]?.skuLimit}
                              placeholder='请输入内容'
                              precision={0}
                              // 未提供供应商账号扩容时保留 0，不改变其他 SKU 的约束。
                              min={
                                skuList?.[name]?.skuType === 'supplierAccount'
                                  ? 0
                                  : 1
                              }
                              max={999999}
                              addonAfter='个'
                            />
                          </Form.Item>
                        </Col>
                        <Form.Item
                          {...restField}
                          name={[name, 'skuLimit']}
                          label='不限'
                          colon={false}
                          initialValue={0}
                          labelCol={{ span: 16 }}
                          wrapperCol={{ span: 8 }}
                          valuePropName='checked'
                          getValueFromEvent={val => Number(val)}
                        >
                          <Switch
                            onChange={() =>
                              form.setFieldValue(
                                ['skuList', name, 'skuCount'],
                                null,
                              )
                            }
                          />
                        </Form.Item>
                      </Row>
                    );
                  })
                }
              </Form.List>
            </Form>
          </>
        )}
        <div className={combineClassName(style.titleBox)}>
          <p>商品定价</p>
        </div>
        {billingMode === BILLING_MODE.TIME && renderGoodsPrice()}
        {billingMode === BILLING_MODE.COUNT && countGoodsTable}
        <div className='Drawer-Btn'>
          <Button
            style={{ marginRight: '10px' }}
            onClick={() => history.go(-1)}
          >
            取消
          </Button>
          <Button
            type='primary'
            onClick={() => {
              addEidtGoods();
            }}
          >
            保存
          </Button>
        </div>
        {renderProductModal()}
      </div>
    );
  };

  return (
    <div style={{ background: '#fff', padding: '16px' }}>
      {renderFooterBtn()}
    </div>
  );
};

export default AddEidtGoods;
