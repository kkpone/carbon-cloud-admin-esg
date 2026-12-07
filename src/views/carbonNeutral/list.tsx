/*
 * @@description:数据字典配置
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2022-11-07 12:08:03
 * @LastEditors: qifeng qifeng@carbonstop.net
 * @LastEditTime: 2023-01-09 14:46:36
 */

import { IconFont } from '@components/IconFont';
import SearchForm, { SearchFormItem } from '@views/components/SearchForm';
import { Form, Input, InputNumber, message, Modal, Upload } from 'antd';
import moment from 'dayjs';
import { FC, useEffect, useState, useMemo } from 'react';
import { useHistory } from 'react-router-dom';

import { Table } from '@/components/AutoHeightTable';
import { Button } from '@/components/Button';
import styles from '@/components/Upload/index.module.scss';
import { combineClassName } from '@/utils';
import { useIndexColumn } from '@/utils/columns';
import { getToken } from '@/utils/cookie';
import Permission from '@/utils/permission';
import { Toast } from '@/utils/verifty';
import style from '@/views/emission/index.module.less';

import {
  GoodListType,
  goodsList,
  goodsUpdateStatus,
  ordersUpdateStatus,
  SearchGoodType,
  apiOutStock,
  apiInStock,
  apiOrdersByProof,
} from './service';
import {
  OrderFromArr,
  proofFlagArr,
  statusArr,
  testFlag,
  useDictListColumn,
} from './utils/columns';
import { apiMnumListALLByDictTypeBatch } from '../emission/service';
import { Dicts } from '../emission/utils/index-type';

const Dict: FC = () => {
  const history = useHistory();
  // const [form] = Form.useForm<SysDictDataResult>();
  const [modalOkLoading] = useState(false);
  // const [modalFormVal, setModalFormVal] =
  //   useState<Partial<SysDictDataResult>>();
  /**
   * 控制支付弹窗组件  显示 隐藏
   *
   */
  const [payModelShow, changePayModelShow] = useState(false);
  const [fileList, setFileList]: any = useState<
    { name: string; url: string }[]
  >([]);
  const [isShowputWay, changeIsShowPutWay] = useState(false);
  const [putWayOkLoading] = useState(false);
  const [data, getData] = useState<{
    goodsName?: string;
    status?: string;
    goodsId?: string;
    id?: string;
  }>({});
  const [dataSource, getDataSource] = useState([]);
  const [total, getTotal] = useState(0);
  const [menuList, getMenuList] = useState<{ CarbonNeutralChannel?: Dicts[] }>(
    {},
  );

  const [searchParams, setSearchParams] = useState<SearchGoodType>({
    page: 1,
    size: 10,
  });
  // 出库入库数据信息
  const [goodsForm] = Form.useForm();
  const [showCargoPop, setShowCargoPop] = useState(false);
  const [goodsName, setGoodsName] = useState('');
  const [popTitle, setPopTitle] = useState('入库');
  // 查看关联订单
  const [showOrder, setShowOrder] = useState(false);
  const [orderList, setOrderList] = useState<any[]>([]);
  const indexColumn = useIndexColumn<any>(
    (searchParams.page - 1) * searchParams.size,
  );
  const columns = useDictListColumn<GoodListType>({
    onEdit: () => {},
    relevanceOrder: (record: any) => {
      getData({ ...record });
      apiOrdersByProof({ id: record.id || 0 }).then(res => {
        setOrderList(res.data.data);
        setShowOrder(true);
      });
    },
    comfirePay: record => {
      changePayModelShow(true);
      getData({ ...record });
    },
    putWay: record => {
      changeIsShowPutWay(true);
      getData({ ...record });
    },
    updateStatus: () => {},
    delFn: () => {},
    // 出库
    outStorage: record => {
      setGoodsName(record.goodsName || '--');
      setPopTitle('出库');
      getData({ ...record });
      setShowCargoPop(true);
    },
    // 入库
    inputStorage: record => {
      setGoodsName(record.goodsName || '--');
      setPopTitle('入库');
      getData({ ...record });
      setShowCargoPop(true);
    },
    history,
    CarbonNeutralChannel: menuList.CarbonNeutralChannel
      ? menuList?.CarbonNeutralChannel
      : [],
    indexColumn,
  });
  // 出入库弹窗
  const renderOutInputStorage = () => {
    const commItem = {
      name: 'goodsName',
      label: '商品名称',
      type: 'word',
    };
    const formList =
      popTitle === '入库'
        ? [
            commItem,
            {
              name: 'amount',
              label: '入库数量（吨）',
              type: 'text',
              rules: [{ required: true }],
              custemSet: {
                max: 99999999,
                min: 0,
              },
            },
            {
              name: 'price',
              label: '成本价（元/吨）',
              type: 'text',
              rules: [{ required: true }],
              custemSet: {
                max: 99999,
                min: 0,
              },
            },
            {
              name: 'remark',
              label: '说明',
              rules: [{ required: false }],
              type: 'textarea',
              custemSet: {
                maxLength: 200,
                showCount: 200,
              },
            },
          ]
        : [
            commItem,
            {
              name: 'amount',
              label: '出库数量（吨）',
              type: 'text',
              rules: [{ required: true }],
              custemSet: {
                max: 99999,
                min: 0,
                // formatter: (value: any) => Number(value).toFixed(4),
                // parser: (value: any) => Number(value)!.toFixed(4),
              },
            },
            {
              name: 'remark',
              label: '说明',
              type: 'textarea',
              rules: [{ required: true }],
              custemSet: {
                maxLength: 200,
                showCount: 200,
              },
            },
          ];
    return (
      <Modal
        title={popTitle}
        open={showCargoPop}
        onCancel={() => {
          setShowCargoPop(false);
          goodsForm.resetFields();
        }}
        maskClosable={false}
        width={480}
        onOk={async () => {
          goodsForm.validateFields().then(values => {
            const api = popTitle === '出库' ? apiOutStock : apiInStock;
            if (popTitle === '出库') {
              Object.assign(values, {
                goodsId: data.goodsId,
                amount: Number(values.amount).toFixed(4),
              });
            } else {
              Object.assign(values, {
                goodsId: data.goodsId,
                price: Number(values.price).toFixed(4),
                amount: Number(values.amount).toFixed(4),
              });
            }

            // return;
            api(values).then(res => {
              if (res.data.code === 200) {
                Toast('success', `${popTitle}成功`);
                setShowCargoPop(false);
                goodsForm.resetFields();
                goodsListFn();
              }
            });
          });
        }}
      >
        <Form form={goodsForm} labelCol={{ span: 8 }}>
          {formList.map((item: any) => {
            return (
              <Form.Item {...item}>
                {/* eslint-disable-next-line no-nested-ternary */}
                {item.type === 'text' ? (
                  <InputNumber {...item.custemSet} />
                ) : item.type === 'textarea' ? (
                  <Input.TextArea {...item.custemSet} />
                ) : (
                  goodsName
                )}
              </Form.Item>
            );
          })}
        </Form>
      </Modal>
    );
  };
  // 查看订单弹窗
  const checkOreder = () => {
    const handleCancel = () => {
      setShowOrder(false);
    };
    return (
      <Modal
        open={showOrder}
        width={705}
        title='查看关联订单'
        onCancel={handleCancel}
        footer={[
          <Button
            type='primary'
            onClick={async () => {
              handleCancel();
            }}
          >
            返回
          </Button>,
        ]}
      >
        <div className={style.orderBox}>
          {orderList.map(item => {
            return <div>{item.orderId}</div>;
          })}
        </div>
      </Modal>
    );
  };
  const apiMnumListALLByDictTypeBatchFn = async () => {
    await apiMnumListALLByDictTypeBatch({
      dictTypes: `CarbonNeutralChannel`,
    }).then(({ data }) => {
      getMenuList({ ...data.data });
    });
  };
  useEffect(() => {
    apiMnumListALLByDictTypeBatchFn();
  }, []);
  // 搜索封装的组件
  const formList = useMemo<SearchFormItem[]>(() => {
    if (history.location.pathname.indexOf('record') >= 0) {
      return [
        {
          name: 'companyName',
          placeholder: '请输入',
          label: '组织名称',
          type: 'Input',
        },
        {
          name: 'goodsName',
          placeholder: '请输入',
          label: '商品名称',
          type: 'Input',
        },
        {
          name: 'channel',
          placeholder: '请输入',
          label: '渠道来源',
          type: 'select',
          searchOptionData: menuList.CarbonNeutralChannel,
        },
        {
          name: 'orderFrom',
          placeholder: '请选择',
          label: '订单来源',
          type: 'select',
          searchOptionData: OrderFromArr,
        },
        {
          name: 'status',
          placeholder: '请选择',
          label: '订单状态',
          type: 'select',
          searchOptionData: statusArr,
        },
        {
          name: 'proofFlag',
          placeholder: '请选择',
          label: '关联凭证',
          type: 'select',
          searchOptionData: proofFlagArr,
        },
        {
          name: 'testFlag',
          placeholder: '请选择',
          label: '测试数据',
          type: 'select',
          searchOptionData: testFlag,
        },
      ];
    }
    if (history.location.pathname.includes('goods')) {
      return [
        {
          name: 'goodsName',
          placeholder: '请输入',
          label: '商品名称',
          type: 'Input',
        },
        {
          name: 'status',
          placeholder: '请选择',
          label: '状态',
          type: 'Select',
          searchOptionData: [
            {
              value: '0',
              label: '未上架',
            },
            {
              value: '1',
              label: '上架',
            },
          ],
        },
      ];
    }
    if (history.location.pathname.includes('inventoryHistory')) {
      return [
        {
          name: 'goodsName',
          placeholder: '请输入',
          label: '商品名称',
          type: 'Input',
          maxLengt: 50,
        },
        {
          name: 'changeType',
          placeholder: '请输入',
          label: '变更类型',
          type: 'select',
          searchOptionData: [
            { label: '手动出库', value: 2 },
            { label: '手动入库', value: 1 },
            { label: '销售出库', value: 3 },
          ],
        },
        {
          name: 'time',
          placeholder: '请选择操作时间',
          label: '操作时间',
          type: 'selectTimck',
        },
      ];
    }
    if (history.location.pathname.includes('writeoffVoucher')) {
      return [
        {
          name: 'proofName',
          placeholder: '请输入',
          label: '凭证名称',
          type: 'Input',
        },
        {
          name: 'proofCode',
          placeholder: '请输入',
          label: '凭证单号',
          type: 'Input',
        },
      ];
    }
    return [];
  }, [menuList]);
  /**
   * 获取产品列表
   * **/
  const goodsListFn = async () => {
    await goodsList(
      {
        ...searchParams,
      },
      history.location.pathname,
    ).then(({ data }) => {
      if (data.code === 200) {
        getDataSource(data.data.rows);
        getTotal(data.data.total);
      }
    });
  };
  useEffect(() => {
    goodsListFn();
  }, [searchParams]);
  // 搜索点击
  const onSearch = (params: SearchGoodType) => {
    if (params.time && params.time.length) {
      Object.assign(params, {
        beginTime: moment(params.time[0]).format('YYYY-MM-DD'),
        endTime: moment(params.time[1]).format('YYYY-MM-DD'),
      });
      // eslint-disable-next-line no-param-reassign
      delete params.time;
    }

    setSearchParams({ ...params, page: 1, size: 10 });
  };
  const renderAddBtn = () => {
    if (history.location.pathname.includes('record')) {
      return (
        <Permission flag='neutral:orders:add'>
          <Button
            className={style.addDict}
            type='link'
            icon={<IconFont type='icon-icon-tianjia' />}
            onClick={async () => {
              // const fieldsValues = form.getFieldsValue();
              // clearObject(fieldsValues);
              // form.setFieldsValue(fieldsValues);
              // setModalFormVal({});
              history.push('/carbonNeutral/record/add');
            }}
          >
            手动添加记录
          </Button>
        </Permission>
      );
    }
    if (history.location.pathname.includes('goods')) {
      return (
        <Permission flag='neutral:goods:add'>
          <Button
            className={style.addDict}
            type='link'
            icon={<IconFont type='icon-icon-tianjia' />}
            onClick={async () => {
              // const fieldsValues = form.getFieldsValue();
              // clearObject(fieldsValues);
              // form.setFieldsValue(fieldsValues);
              // setModalFormVal({});
              history.push('/carbonNeutral/goods/add');
            }}
          >
            新增碳中和商品
          </Button>
        </Permission>
      );
    }
    if (history.location.pathname.includes('writeoffVoucher')) {
      return (
        <Permission flag='neutral:proof:add'>
          <Button
            className={style.addDict}
            type='link'
            icon={<IconFont type='icon-icon-tianjia' />}
            onClick={async () => {
              history.push('/carbonNeutral/writeoffVoucher/add');
            }}
          >
            新增
          </Button>
        </Permission>
      );
    }
    return '';
  };
  return (
    <div className={style.dictWrapper} style={{ flex: '1' }}>
      <div className={style.header}>
        <SearchForm
          formList={formList}
          onSearch={onSearch}
          onClick={() => {}}
        />
      </div>
      <div className={style.tableWrapper}>
        {renderAddBtn()}
        <Table
          columns={columns}
          dataSource={dataSource}
          className={style.table}
          scroll={{ x: 1000 }}
          pagination={{
            pageSize: searchParams.size,
            total: total || 0,
            current: searchParams.page,
            onChange(page: number, pagesize?: number) {
              setSearchParams({
                ...searchParams,
                page: page as number,
                size: pagesize as number,
              });
            },
          }}
          rowKey={
            history.location.pathname.indexOf('record') >= 0
              ? 'orderId'
              : 'goodsId'
          }
        />
      </div>
      <Modal
        title='确认支付'
        open={!!payModelShow}
        onCancel={() => changePayModelShow(false)}
        maskClosable={false}
        width={440}
        confirmLoading
        className={style.dictModal}
        onOk={async () => {
          if (fileList?.length === 0) {
            return message.error('请上传支付凭证');
          }
          await ordersUpdateStatus({
            id: data.id || '',
            payImgPath: fileList[0].url,
          }).then(({ data }) => {
            if (data.code === 200) {
              changePayModelShow(false);
              setFileList([]);
              goodsListFn();
            }
          });
        }}
        okButtonProps={{
          loading: modalOkLoading,
        }}
      >
        <p>请确认并上传截图，确认后不可修改。</p>
        <div className={combineClassName(styles.uplodaContainer)}>
          {fileList[0]?.url && (
            <>
              <div
                className={combineClassName(
                  styles.showUploadWrapper,
                  'show-upload-img-wrapper',
                )}
              >
                <img src={fileList[0]?.url} alt='封面图' />
              </div>
              <div className={styles.reuploadWrapper}>
                <IconFont type='icon-icon-tongxinshangzhuan-1' />
                <div className={styles.reuploadText}>重新上传</div>
              </div>
            </>
          )}
          <Upload
            name='file'
            listType='picture-card'
            className={combineClassName(
              styles['avatar-uploader'],
              fileList[0]?.url && styles.opacityUpload,
            )}
            action={`${
              import.meta.env.REACT_APP_API_URL || ''
            }/system/file/uploadImg`}
            headers={{
              Authorization: getToken(),
            }}
            showUploadList={false}
            style={{ width: 400 }}
            accept='image/*'
            onChange={({ fileList: newFileList }) => {
              const newArr = newFileList.map((item, index) => {
                if (item.status === 'done' && item.originFileObj) {
                  if (item.response.code === 200) {
                    return { ...item.response.data, uid: index };
                  }
                }
                return item;
              });
              setFileList([...newArr]);
            }}
            fileList={fileList}
          >
            <div>
              <p>
                <IconFont type='icon-icon-shangzhuantupian' />
              </p>
              <p className='ant-upload-text'>
                拖拽至此或<span style={{ color: '#09C199' }}>点击上传</span>
              </p>
              <p className='ant-upload-hint'>仅支持jpg/png格式</p>
            </div>
          </Upload>
        </div>
      </Modal>
      <Modal
        title='提示'
        open={!!isShowputWay}
        onCancel={() => changeIsShowPutWay(false)}
        maskClosable={false}
        width={400}
        className={style.dictModal}
        onOk={async () => {
          await goodsUpdateStatus({
            goodsId: data.goodsId ? data.goodsId : '',
            status: Number(data.status) ? '0' : '1',
          }).then(({ data }) => {
            if (data.code === 200) {
              changeIsShowPutWay(false);
              goodsListFn();
            }
          });
        }}
        okButtonProps={{
          loading: putWayOkLoading,
        }}
      >
        确认对【{data?.goodsName}】进行
        {Number(data?.status) === 0 ? '上架' : '下架'}？
      </Modal>
      {renderOutInputStorage()}
      {checkOreder()}
    </div>
  );
};

export default Dict;
