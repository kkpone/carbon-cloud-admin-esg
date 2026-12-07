/**
 * @file 订单审核 订单详情 开通服务 新增商品
 */
import VerifyUtils, { PersonKeys } from '@utils/verifty';
import {
  Form,
  Input,
  Select,
  Button,
  Table,
  Row,
  Space,
  InputNumber,
  DatePicker,
} from 'antd';
import moment from 'dayjs';
import { useFormik } from 'formik';
import { FC, useEffect, useState } from 'react';
import { useHistory } from 'react-router-dom';

import { RouteMaps } from '@/router';
import useSyncCallback from '@/utils/useSyncCallback';
import Examine from '@/views/emission/library/component/examine';

import { addEditForm, detailEditForm } from './formColumn';
import style from './style.module.scss';
import {
  apiOrderInfo,
  apiaddOrder,
  GoogType,
  apiEditOrder,
  CurrentType,
  apiGetAllCompanys,
} from '../../service';
import EmissionModel, { modelObj } from '../component/modal';
import { SexObjType } from '../utils/columns';
import { EditPrderProps } from '../utils/type';

const AddEidtGoods: FC = () => {
  const history = useHistory();
  const [modelVisBle, changeModelVisBle] = useState<boolean>(false);
  const [currentLableIds, changeCurrentLableIds] = useState<React.Key[]>();
  const [currentLableArr, changeCurrentArr] = useState<CurrentType[]>();
  const [organizationId, changeOrganizationId] = useState<React.Key[]>();
  const [oragnizationArr, changeOrganizationArr] = useState<CurrentType[]>();
  const [examineData, getExamineData] = useState<any>({});
  const [editId, getEditId] = useState<string>('');
  const [currentLabel, changeCurrentLabel] = useState<string>('');
  const [form] = Form.useForm<EditPrderProps & GoogType>();
  const companyNum =
    new URLSearchParams(window.location.search).get('id') || '';
  // 产品列表
  const culDisAble = () => {
    return ['exam', 'detail'].some(
      item => history.location.pathname.indexOf(item) >= 0,
    );
  };
  const culAddButton = () => {
    return ['exam', 'detail', 'openService'].some(
      item => history.location.pathname.indexOf(item) >= 0,
    );
  };

  const formik = useFormik<GoogType[]>({
    // 数值类
    initialValues: [],
    onSubmit: () => {},
  }); // 数值类
  const returnOption = (index: number) => {
    if (currentLableArr && currentLableArr[index]?.priceList) {
      return currentLableArr[index] && currentLableArr[index]?.priceList
        ? currentLableArr[index]?.priceList.map(item => {
            return (
              <Select.Option
                value={`${item.priceId}`}
                key={JSON.stringify(item)}
              >{`${item.value}${item.priceType}`}</Select.Option>
            );
          })
        : '';
    }
    return '';
  };

  // 计算订单信息 计算价格
  const culOrderNumber = (type?: string) => {
    if (type === 'recieveMoney') {
      // @ts-ignore
      const recieveMoney = formik.values.reduce((prev, cur) => {
        return Number(prev) + Number(cur?.recieveMoney);
      }, 0);

      form.setFieldsValue({
        ...form.getFieldsValue(),
        recieveMoney: `${Number(recieveMoney).toFixed(2)}`,
      });
      return;
    }
    if (type === 'realMoney') {
      // @ts-ignore
      const realMoney = formik.values.reduce((prev, cur) => {
        return Number(prev) + Number(cur?.realMoney);
      }, 0);
      // @ts-ignore
      const cutMoney = formik.values.reduce((prev, cur) => {
        return Number(prev) + Number(cur?.cutMoney);
      }, 0);
      form.setFieldsValue({
        ...form.getFieldsValue(),
        realMoney: `${Number(realMoney).toFixed(2)}`,
        cutMoney: `${Number(cutMoney).toFixed(2)}`,
      });
      return;
    }
    // 计算商品总价
    // @ts-ignore
    const totalMoney = formik.values.reduce((prev, cur) => {
      return Number(prev) + Number(cur?.totalMoney);
    }, 0);
    const cutMoney = formik.values.reduce((prev, cur) => {
      return Number(prev) + Number(cur?.cutMoney);
    }, 0);
    const realMoney = formik.values.reduce((prev, cur) => {
      return Number(prev) + Number(cur?.realMoney);
    }, 0);
    const recieveMoney = formik.values.reduce((prev, cur) => {
      return Number(prev) + Number(cur?.recieveMoney);
    }, 0);

    form.setFieldsValue({
      ...form.getFieldsValue(),
      totalMoney: `${Number(totalMoney).toFixed(2)}`,
      realMoney: `${Number(realMoney).toFixed(2)}`,
      cutMoney: `${Number(cutMoney).toFixed(2)}`,
      recieveMoney: `${Number(recieveMoney).toFixed(2)}`,
    });
  };

  const [page, setPage] = useState({ current: 1, pageSize: 10 });
  // @ts-ignore
  const syncCallbackFn = useSyncCallback(culOrderNumber);
  const columns = [
    {
      title: '序号',
      dataIndex: 'id',
      key: 'id',
      render: (__: string, _: GoogType, index: number) => {
        return index + (page.current - 1) * page.pageSize + 1;
      },
    },
    {
      title: '商品名称',
      dataIndex: 'goodsName',
      key: 'goodsName',
    },
    {
      title: '商品编号',
      dataIndex: 'goodsId',
      key: 'goodsId',
    },
    {
      title: '计费模式',
      dataIndex: 'mode',
      key: 'mode',
      render: (t: keyof SexObjType) => {
        return modelObj[t];
      },
    },
    {
      title: '定价方式',
      dataIndex: 'priceId',
      key: 'priceId',
      width: 200,
      render: (t: keyof SexObjType, _: any, i: number) => {
        const index = i + (page.current - 1) * page.pageSize;
        return (
          <Select
            style={{ width: '100%' }}
            placeholder='请选择'
            disabled={culDisAble()}
            onChange={(e, option) => {
              // @ts-ignore
              const keyObj = JSON.parse(option.key);
              const arr = formik.values;
              arr[index].priceId = `${e}`;
              arr[index].priceType = keyObj.priceType;
              arr[index].value = keyObj.value;
              arr[index].goodsPeriod = `${keyObj.value}${keyObj.priceType}`;
              arr[index].totalMoney = `${keyObj.realPrice}`;
              // eslint-disable-next-line no-nested-ternary
              arr[index].cutMoney = Number(arr[index].realMoney)
                ? Number(keyObj.realPrice) - Number(arr[index].realMoney) < 0
                  ? `0`
                  : `${(
                      Number(keyObj.realPrice) - Number(arr[index].realMoney)
                    ).toFixed(2)}`
                : null;

              culOrderNumber();
              formik.setValues([...arr]);
            }}
            value={
              `${formik.values[index].priceId}`
                ? `${formik.values[index].priceId}`
                : null
            }
          >
            {returnOption(index)}
          </Select>
        );
      },
    },
    {
      title: '商品价格（元）',
      dataIndex: 'totalMoney',
      key: 'totalMoney',
      render: (totalMoney: string) => {
        return totalMoney;
      },
    },
    {
      title: '应收金额（元）',
      dataIndex: 'recieveMoney',
      key: 'recieveMoney',
      width: 200,
      render: (recieveMoney: string, _: any, i: number) => {
        const index = i + (page.current - 1) * page.pageSize;
        return (
          <InputNumber
            disabled={culDisAble()}
            style={{ width: '100%' }}
            placeholder='请填写'
            value={recieveMoney}
            min='0'
            onChange={e => {
              const arr = formik.values;
              arr[index].recieveMoney = e ? `${Number(e).toFixed(2)}` : null;
              formik.setValues([...arr]);
              culOrderNumber('recieveMoney');
            }}
          />
        );
      },
    },
    {
      title: '实收金额（元）',
      dataIndex: 'realMoney',
      key: 'realMoney',
      width: 200,
      render: (realMoney: string, _: any, i: number) => {
        const index = i + (page.current - 1) * page.pageSize;
        return (
          <InputNumber
            disabled={culDisAble()}
            placeholder='请填写'
            style={{ width: '100%' }}
            min='0'
            value={realMoney}
            onChange={e => {
              const arr = formik.values;
              const result = (
                Number(formik.values[index].totalMoney) - Number(e)
              ).toFixed(2);
              arr[index].realMoney = e ? `${Number(e).toFixed(2)}` : null;
              arr[index].cutMoney = +result > 0 ? result : '0';

              formik.setValues([...arr]);
              culOrderNumber('realMoney');
            }}
          />
        );
      },
    },
    {
      title: '优惠金额（元）',
      dataIndex: 'cutMoney',
      key: 'cutMoney',
      render: (value: string) => {
        return value;
      },
    },
    culDisAble()
      ? {}
      : {
          title: '操作',
          dataIndex: 'address',
          key: 'address',
          render: (t: keyof SexObjType, _: any, i: number) => {
            const index = i + (page.current - 1) * page.pageSize;
            return (
              <Space>
                <Button
                  type='link'
                  onClick={() => {
                    const arr = formik.values.filter((_, ind) => ind !== index);
                    if (currentLableIds) {
                      const laberKeyArr = currentLableIds.filter(
                        (_: unknown, ind: number) => ind !== index,
                      );
                      changeCurrentLableIds([...laberKeyArr]);
                    }
                    if (currentLableArr) {
                      const laberKeyArr = currentLableArr.filter(
                        (_: unknown, ind: number) => ind !== index,
                      );
                      changeCurrentArr([...laberKeyArr]);
                    }

                    formik.setValues([...arr]);
                    syncCallbackFn();
                  }}
                >
                  删除
                </Button>
              </Space>
            );
          },
        },
  ];
  // 获取商品详情
  const getDetail = async (orderId: string) => {
    try {
      const { data } = await apiOrderInfo({ orderId });
      const newObj = {
        totalMoney: data.data.totalMoney,
        testFlag: data.data.testFlag,
        recieveMoney: data.data.recieveMoney,
        realMoney: data.data.realMoney,
        cutMoney: data.data.cutMoney,
        companyName: data.data.companyName,
        companyNum: data.data.companyNum,
        payTime: moment(data.data.payTime, ''),
        remark: data.data.remark,
        companyId: data.data.companyId,
        id: data.data.id,
        priceList: [],
        goodsName: '',
        mode: '',
      };
      getEditId(data.data.id);
      getExamineData({
        auditResult: data.data.auditState,
        auditList: data.data.orderAuditRecords,
      });
      changeOrganizationArr([{ ...newObj }]);
      changeOrganizationId([data.data.companyNum]);
      formik.setValues([...data.data.orderGoods]);
      changeCurrentArr([...data.data.orderGoods]);
      changeCurrentLableIds([
        ...data.data.orderGoods.map(item => item.goodsId),
      ]);
      form.setFieldsValue({
        ...newObj,
        // @ts-ignore
        orderId: data.data.orderId,
        // @ts-ignore
        origin: data.data.origin,
      });
    } catch (error) {
      // eslint-disable-next-line
      console.log(error);
    }
  };
  const apiGetAllCompanysFn = async () => {
    const { data } = await apiGetAllCompanys({
      companyNum,
      page: 1,
      size: 100000,
    });
    if (data.code === 200) {
      form.setFieldsValue({
        ...form.getFieldsValue(true),
        // ...data.data.rows[0],
        ...form.getFieldsValue(true),
        // @ts-ignore
        companyName: data.data.rows[0].companyName
          ? // @ts-ignore
            data.data.rows[0].companyName
          : '',
        // @ts-ignore
        companyNum: data.data.rows[0].companyNum
          ? // @ts-ignore
            data.data.rows[0].companyNum
          : '',
      });
      // @ts-ignore
      changeOrganizationArr(data.data.rows);
    }
  };
  useEffect(() => {
    // 新增商品
    if (history.location.pathname.includes(RouteMaps.goodsAdd)) {
      // setIsEdit(false);
    } else {
      // 组织审核
      // eslint-disable-next-line no-lonely-if
      if (history.location.pathname.includes(RouteMaps.serviceStart)) {
        apiGetAllCompanysFn();
        // 订单详情
      } else if (companyNum) {
        getDetail(companyNum);
      }
    }
  }, []);

  // 上部表单
  const returnFrom = () => {
    const arr =
      history.location.pathname.indexOf('detail') >= 0
        ? detailEditForm
        : addEditForm;
    // eslint-disable-next-line array-callback-return
    return arr?.map(item => {
      if (item.type === 'Input') {
        return (
          <Form.Item
            labelCol={{ span: 5, offset: 0 }}
            key={item.name}
            {...item}
          >
            <Input disabled={culDisAble()} placeholder='请输入' />
          </Form.Item>
        );
      }
      if (item.type === 'disAbleInput') {
        return (
          <Form.Item
            labelCol={{ span: 5, offset: 0 }}
            key={item.name}
            {...item}
          >
            <Input disabled />
          </Form.Item>
        );
      }
      if (item.type === 'Select') {
        const form = (
          <Form.Item
            labelCol={{ span: 5, offset: 0 }}
            key={item.name}
            {...item}
          >
            <Select
              disabled={culDisAble()}
              placeholder='请选择'
              options={item.option}
            />
          </Form.Item>
        );
        return form;
      }
      if (item.type === 'TextArea') {
        return (
          <Form.Item
            key={item.name}
            {...item}
            labelCol={{ span: 5, offset: 0 }}
          >
            <Input.TextArea
              disabled={culDisAble()}
              showCount
              placeholder='最多输入100个字符'
              maxLength={100}
            />
          </Form.Item>
        );
      }
      if (item.type === 'DatePicker') {
        return (
          <Form.Item
            labelCol={{ span: 5, offset: 0 }}
            key={item.name}
            {...item}
          >
            <DatePicker
              disabled={culDisAble()}
              showTime
              style={{ width: '100%' }}
              format='YYYY-MM-DD HH:mm:ss'
              placeholder='请选择'
            />
          </Form.Item>
        );
      }
      if (item.type === 'Button') {
        return (
          <div style={{ position: 'relative' }}>
            {/* <Col span={2} style={{ paddingRight: '0' }}> */}
            <Form.Item
              labelCol={{ span: 5, offset: 0 }}
              key={item.name}
              {...item}
            >
              <Input
                style={{ width: '100%' }}
                disabled
                placeholder={culDisAble() ? '-' : '请添加'}
              />
            </Form.Item>
            {/* </Col> */}
            {culAddButton() ? (
              ''
            ) : (
              <Button
                type='primary'
                onClick={() => {
                  changeModelVisBle(true);
                  changeCurrentLabel('organization');
                }}
                style={{
                  marginLeft: 10,
                  position: 'absolute',
                  right: 0,
                  zIndex: 99,
                }}
              >
                添加
              </Button>
            )}
          </div>
        );
      }
    });
  };

  // 底部取消保存按钮
  // 去除排放因子审核信息
  const reExamine = () => {
    return [RouteMaps.orderExam, RouteMaps.ordersDetail].some(
      item => history.location.pathname.indexOf(item) >= 0,
    );
  };

  const renderFooterBtn = () => {
    return (
      <div className={style.orderContent}>
        <h2>订单商品详情</h2>
        <p>
          {culDisAble() ? (
            ''
          ) : (
            <Button
              type='primary'
              onClick={() => {
                changeModelVisBle(true);
                changeCurrentLabel('');
              }}
            >
              选择商品
            </Button>
          )}
        </p>
        <Table
          dataSource={formik.values}
          columns={columns}
          rowKey={item => {
            return `${item.goodsId}`;
          }}
          pagination={{
            ...page,
            total: formik.values?.length,
            onChange(current, pageSize) {
              setPage({ ...page, current, pageSize });
            },
          }}
        />
        <h2 style={{ marginTop: '20px' }}>订单信息</h2>
        <Form form={form} style={{ width: '50%' }} layout='horizontal'>
          {returnFrom()}
        </Form>
        {reExamine() && (
          <Examine
            examinData={examineData}
            SyncCallApiMarkQueryFn={() => getDetail(companyNum)}
          />
        )}
        {modelVisBle && (
          <EmissionModel
            currentLabel={currentLabel}
            visible={modelVisBle}
            selectKeys={
              currentLabel === 'organization' ? organizationId : currentLableIds
            }
            seleckRows={
              currentLabel === 'organization'
                ? oragnizationArr
                : currentLableArr
            }
            onCancel={() => {
              changeModelVisBle(false);
            }}
            onConfime={(value: React.Key[]) => {
              if (currentLabel === 'organization') {
                return changeOrganizationId([...value]);
              }
              return changeCurrentLableIds([...value]);
            }}
            onConfimeRow={(value: CurrentType[]) => {
              if (value.length === 0) return;
              if (currentLabel === 'organization') {
                changeOrganizationArr([...value]);
                changeModelVisBle(false);
                form.setFieldsValue({
                  ...form.getFieldsValue(true),
                  companyName: value[0].companyName ? value[0].companyName : '',
                  companyNum: value[0].companyNum ? value[0].companyNum : '',
                });
                return;
              }
              // 判断当前
              const newArr = value.map((item: CurrentType) => {
                return {
                  goodsName: item.goodsName,
                  goodsId: item.goodsId ? item.goodsId : '',
                  mode: item.mode,
                  priceId: '',
                  priceType: '',
                  value: '',
                  goodsPeriod: '',
                  totalMoney: '',
                  recieveMoney: '',
                  realMoney: '',
                  cutMoney: '',
                  id: '',
                  priceList: [],
                };
              });
              newArr.forEach((item: CurrentType, index) => {
                // 从 currentLableArr找出对应的值
                formik.values?.forEach(it => {
                  if (`${it.goodsId}` === `${item.goodsId}`) {
                    // @ts-ignore
                    newArr[index] = { ...item, ...it };
                  }
                });
              });
              // @ts-ignore
              formik.setValues([...newArr]);
              // @ts-ignore
              changeCurrentArr([...value]);
              changeModelVisBle(false);
            }}
          />
        )}
        {culDisAble() ? (
          <Row className='Drawer-Btn' style={{ paddingBottom: '0' }}>
            <Button
              style={{ marginRight: '10px' }}
              onClick={() => history.go(-1)}
            >
              返回
            </Button>
          </Row>
        ) : (
          <Row className='Drawer-Btn'>
            <Button
              style={{ marginRight: '10px' }}
              onClick={() => history.go(-1)}
            >
              取消
            </Button>
            <Button
              type='primary'
              onClick={async () => {
                await form.validateFields().then(async values => {
                  const resultVlaue = {
                    ...values,
                    payTime: values?.payTime?.format('YYYY-MM-DD HH:mm:ss'),
                    orderGoods: formik.values,
                  };
                  if (history.location.pathname.indexOf('edit') >= 0) {
                    await apiEditOrder({
                      ...resultVlaue,
                      orderGoods: formik.values,
                      companyId:
                        oragnizationArr && oragnizationArr[0]?.companyId
                          ? oragnizationArr[0]?.companyId
                          : '',
                      id: editId,
                      orderId: companyNum,
                    }).then(({ data }) => {
                      VerifyUtils.ToastText(data.code as PersonKeys, data.msg);
                      if (data.code === 200) {
                        history.go(-1);
                      }
                    });
                    return;
                  }
                  await apiaddOrder({
                    ...resultVlaue,
                    orderGoods: formik.values,
                    companyId:
                      oragnizationArr && oragnizationArr[0]?.companyId
                        ? oragnizationArr[0]?.companyId
                        : '',
                  }).then(data => {
                    VerifyUtils.ToastText(data.code as PersonKeys, data.msg);
                    if (data?.data?.code === 200) {
                      history.go(-1);
                    }
                  });
                });
              }}
            >
              提交审核
            </Button>
          </Row>
        )}
      </div>
    );
  };

  return <div>{renderFooterBtn()}</div>;
};

export default AddEidtGoods;
