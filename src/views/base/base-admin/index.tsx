/*
 * @@description:组织管理 用户管理 list
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2022-08-30 17:45:16
 * @LastEditors: qifeng qifeng@carbonstop.net
 * @LastEditTime: 2023-01-05 16:01:56
 */

import { FC, useEffect, useState, useMemo } from 'react';
import {
  Form,
  Input,
  Modal,
  Button,
  Select,
  message,
  InputNumber,
  InputProps,
} from 'antd';
import { useHistory } from 'react-router-dom';
import SearchForm, { SearchFormItem } from '@views/components/SearchForm';
import { IconFont } from '@components/IconFont';
import { Moment } from 'moment';
import VerifyUtils, { PersonKeys } from '@utils/verifty';
import { Rule } from 'antd/es/form';
import style from './index.module.scss';
import { Table } from '@/components/AutoHeightTable';
import { useDictColumn } from './utils/columns';
import { SearchParams } from './utils';
import Permission from '@/utils/permission';
import { SysDictDataResult } from '@/api/industry/index-type';
import {
  apiGetAllUsers,
  apiGetAllCompanys,
  apiGetGetRoles,
  apiGetProducts,
  apiGetGuides,
  apiAddGuide,
  NavForm,
  apiEditGuide,
  apiDeleteGuide,
  apiGetGoods,
  apiUpdateGoodsStatus,
  EditGoodsProps,
  apigetOrders,
  apiUpdateProductStatus,
} from '../service';
import { apiMnumListALLByDictTypeBatch } from '../../emission/service';

import useSyncCallback from '@/utils/useSyncCallback';
import { RouteMaps } from '@/router';
import { DetailModal } from './component/DetailModule';
import { creatOrganizationIsDisabled } from '@/api/saas';
import { CompanyUsers } from '@/api/saas/type';
import { BILLING_MODE } from './goods/constant';

const Dict: FC = () => {
  interface GoodsProps {
    goodsId?: string;
    goodsName?: string;
    status?: string;
  }
  const history = useHistory();
  const [searchParams, setSearchParams] = useState<SearchParams & GoodsProps>(
    {},
  );
  const modalTitle = {
    add: '新增',
    edit: '编辑',
  };
  const [form] = Form.useForm<SysDictDataResult & NavForm>();
  const [modalOkLoading, setModalOkLoading] = useState(false);
  const [isEdit, setIsEdit] = useState<string>(modalTitle.add);
  const [dataSource, getDataSource] = useState([]);
  const [page, getPage] = useState(1);
  const [size, changeSize] = useState(10);
  const [count, getCount] = useState(10);
  const [modalFormVal, setModalFormVal] = useState<boolean>(false);
  const getDicts = async () => {
    if (history.location.pathname.includes(RouteMaps.users)) {
      await apiGetAllUsers({ ...searchParams, page, size }).then(({ data }) => {
        if (data.code === 200) {
          getDataSource(data.data.rows);
          getCount(data.data.total);
        }
      });
    }
    if (history.location.pathname.includes(RouteMaps.organizations)) {
      await apiGetAllCompanys({ ...searchParams, page, size }).then(
        ({ data }) => {
          if (data.code === 200) {
            getDataSource(data.data.rows);
            getCount(data.data.total);
          }
        },
      );
    }
    if (history.location.pathname.indexOf('basic-admin/pre-role') >= 0) {
      await apiGetGetRoles({ page, size }).then(({ data }) => {
        if (data.code === 200) {
          getDataSource(data.data.rows);
          getCount(data.data.total);
        }
      });
    }
    if (history.location.pathname.indexOf('basic-admin/product') >= 0) {
      await apiGetProducts({ ...searchParams, page, size }).then(({ data }) => {
        if (data.code === 200) {
          getDataSource(data.data.rows);
          getCount(data.data.total);
        }
      });
    }
    if (history.location.pathname.includes('basic-admin/goods')) {
      if (String(searchParams.status) === '3') delete searchParams.status;
      if (searchParams.beginTime === null) delete searchParams.beginTime;
      if (searchParams.endTime === null) delete searchParams.endTime;
      if (!searchParams.goodsId) delete searchParams.goodsId;
      if (!searchParams.goodsName) delete searchParams.goodsName;
      const dics = await apiMnumListALLByDictTypeBatch({
        dictTypes: 'goods_type,goods_attribute',
      });

      const { data } = await apiGetGoods({ ...searchParams, page, size });
      getDataSource(
        data.data.rows.map((item: any, index: number) => {
          const goodsAttribute = dics.data.data.goods_attribute.find(
            (dic: any) => dic.dictValue === item.goodsAttribute,
          )?.dictLabel;
          // eslint-disable-next-line
          item.goodsAttribute = goodsAttribute;
          const goods_type = dics.data.data.goods_type.find(
            (dic: any) => dic.dictValue === String(item.type),
          )?.dictLabel;
          // eslint-disable-next-line
          item.type = goods_type;
          return Object.assign(item, { key: index });
        }),
      );
      getCount(data.data.total);
    }

    if (history.location.pathname.includes('basic-admin/nav')) {
      const { data } = await apiGetGuides({ page, size });
      getDataSource(
        data.data.rows.map((item, index) => {
          return Object.assign(item, { key: index });
        }),
      );
      getCount(data.data.total);
    }
    // 订单列表
    if (history.location.pathname.includes('basic-admin/orders')) {
      const { data } = await apigetOrders({ ...searchParams, page, size });
      getDataSource(
        data.data.rows.map((item, index) => {
          return Object.assign(item, { key: index });
        }),
      );
      getCount(data.data.total);
    }
  };
  const syncCallbackFn = useSyncCallback(getDicts);

  const formList = useMemo<SearchFormItem[]>(() => {
    // 用户管理
    if (history.location.pathname.includes(RouteMaps.users)) {
      return [
        {
          name: 'userName',
          label: '碳云账号',
          type: 'Input',
          placeholder: '请填写',
          rules: [],
        },
        {
          name: 'beginTime',
          label: '注册时间',
          type: 'selectTimck',
          placeholder: '请填写',
        },
        {
          name: 'status',
          label: '状态',
          type: 'Select',
          placeholder: '请选择',
          searchOptionData: [
            { value: '0', label: '正常' },
            { value: '1', label: '禁用' },
            { value: '2', label: '未激活' },
          ],
        },
      ];
    }
    // 组织管理
    if (history.location.pathname.includes(RouteMaps.organizations)) {
      return [
        {
          name: 'companyName',
          label: '组织名称',
          type: 'Input',
          placeholder: '请填写',
          rules: [],
        },
        {
          name: 'companyNum',
          label: '组织编号',
          type: 'Input',
          placeholder: '请填写',
          rules: [],
        },
        {
          name: 'beginTime',
          label: '创建时间',
          type: 'selectTimck',
          placeholder: '请填写创建时间',
        },
        {
          name: 'masterName',
          label: '账号负责人',
          type: 'Input',
          placeholder: '请填写',
          rules: [
            {
              type: 'string',
              max: 50,
              message: '账号负责人不能超过50个字符',
            },
          ],
        },
        {
          name: 'status',
          label: '状态',
          type: 'Select',
          placeholder: '请选择',
          searchOptionData: [
            { value: '0', label: '启用' },
            { value: '1', label: '禁用' },
          ],
        },
      ];
    }
    // 产品管理
    if (history.location.pathname.indexOf('basic-admin/product') >= 0) {
      return [
        {
          name: 'productName',
          label: '产品名称',
          type: 'Input',
          placeholder: '请填写',
          rules: [],
        },
        {
          name: 'productId',
          label: '产品ID',
          type: 'Input',
          placeholder: '请填写',
          rules: [],
        },
        {
          name: 'status',
          label: '状态',
          type: 'Select',
          placeholder: '请选择',
          searchOptionData: [
            { value: '0', label: '启用' },
            { value: '1', label: '禁用' },
          ],
        },
        {
          name: 'auth',
          label: '是否上线',
          type: 'Select',
          placeholder: '请选择',
          searchOptionData: [
            { value: '0', label: '否' },
            { value: '1', label: '是' },
          ],
        },
      ];
    }
    // 商品管理
    if (history.location.pathname.indexOf('basic-admin/goods') >= 0) {
      return [
        {
          name: 'goodsName',
          label: '商品名称',
          type: 'Input',
          placeholder: '请填写',
          rules: [],
        },
        {
          name: 'goodsId',
          label: '商品编码',
          type: 'Input',
          placeholder: '请填写',
          rules: [],
        },
        {
          name: 'status',
          label: '状态',
          type: 'Select',
          placeholder: '请选择',
          searchOptionData: [
            { value: '3', label: '全部' },
            { value: '0', label: '启用' },
            { value: '1', label: '禁用' },
          ],
        },
        {
          name: 'mode',
          label: '计费模式',
          type: 'Select',
          placeholder: '请选择',
          searchOptionData: [
            { value: BILLING_MODE.TIME, label: '按时间收费' },
            { value: BILLING_MODE.COUNT, label: '按数量收费' },
          ],
        },
      ];
    }
    // 订单管理
    if (history.location.pathname.indexOf('basic-admin/orders') >= 0) {
      return [
        {
          name: 'orderId',
          label: '订单号',
          type: 'Input',
          placeholder: '请填写',
        },
        {
          name: 'companyNum',
          label: '组织编号',
          type: 'Input',
          placeholder: '请填写',
          rules: [],
        },
        {
          name: 'beginTime',
          label: '创建时间',
          type: 'selectTimck',
          placeholder: '请填写',
        },
        {
          name: 'status',
          label: '订单状态',
          type: 'Select',
          placeholder: '请选择',
          searchOptionData: [
            { value: '0', label: '待支付' },
            { value: '1', label: '已完成' },
            { value: '2', label: '已取消' },
          ],
        },
        {
          name: 'auditState',
          label: '审核状态',
          type: 'Select',
          placeholder: '请选择',
          searchOptionData: [
            { value: '0', label: '待审核' },
            { value: '1', label: '通过' },
            { value: '2', label: '未通过' },
          ],
        },
        {
          name: 'testFlag',
          label: '是否测试',
          type: 'Select',
          placeholder: '请选择',
          searchOptionData: [
            { value: '0', label: '正常' },
            { value: '1', label: '测试' },
          ],
        },
      ];
    }

    return [];
  }, []);

  const createNav = (): {
    name: string;
    label: string;
    required?: boolean;
    rules?: Rule[];
    type: string;
    props?: InputProps;
  }[] => [
    {
      name: 'guideName',
      label: '导航名称：',
      type: 'Input',
      rules: [
        {
          required: true,
          message: '导航名称不能为空',
        },
        {
          type: 'string',
          max: 20,
          message: '导航名称不能超过20个字符',
        },
      ],
    },
    {
      name: 'guideLabel',
      label: '导航标识：',
      type: 'Input',
      rules: [
        {
          required: true,
          message: '导航标识不能为空',
        },
        {
          type: 'string',
          max: 20,
          message: '导航标识不能超过20个字符',
        },
      ],
    },
    {
      name: 'isFloat',
      label: '是否有浮窗：',
      type: 'Select',
      rules: [
        {
          required: true,
          message: '请选择',
        },
      ],
    },
    {
      name: 'orderNum',
      label: '排序：',
      // id: 3,
      type: 'InputNumber',
      rules: [
        {
          required: true,
          message: '排序不能为空',
        },
      ],
    },
  ];

  // 判断是用户列表还是组织列表
  // eslint-disable-next-line no-nested-ternary
  const type = history.location.pathname.includes(RouteMaps.users)
    ? 'user'
    : history.location.pathname.includes(RouteMaps.organizations)
    ? 'organization'
    : undefined;
  // 展示用户列表或组织列表的modal
  const [detailModalVisiable, setDetailModalVisiable] = useState<
    string | number
  >();
  const columns = useDictColumn<
    SysDictDataResult & NavForm & EditGoodsProps & CompanyUsers
  >({
    onEdit: record => {
      form.setFieldsValue(record);
      setIsEdit(modalTitle.edit);
      setModalFormVal(true);
    },
    onDelete: (record: any) => {
      Modal.confirm({
        title: '系统提示',
        content: '此操作将永久删除该数据, 是否继续?',
        async onOk() {
          const formData = new FormData();
          formData.append('id', record.id);
          await apiDeleteGuide(formData);
          syncCallbackFn();
          message.success('删除成功！');
        },
      });
    },
    onProduct: (record, type) => {
      let path = '';
      if (type === 'class') {
        path = `/basic-admin/nav/product-class`;
      } else if (type === 'list') {
        path = `/basic-admin/nav/product-list`;
      }
      history.push(
        `${path}?id=${record.guideId}&name=${record.guideName}&isFloat=${record.isFloat}`,
      );
    },
    onGoodsDetail: record => {
      history.push(`${RouteMaps.goodsDetail}?id=${record.goodsId}`);
    },
    onGoodsEdit: record => {
      history.push(
        `/basic-admin/goods/edit?goodsId=${record.goodsId}&id=${record.id}`,
      );
    },
    onGoodsOn: record => {
      Modal.confirm({
        title: '提示',
        content: `确认${record?.status === '0' ? '禁用' : '启用'}该商品：${
          record.goodsName
        }？`,
        async onOk() {
          const status = record?.status === '0' ? '1' : '0';
          await apiUpdateGoodsStatus({ id: record.id, status });
          syncCallbackFn();
          message.success('操作成功！');
        },
      });
    },
    onEnableDisable: async (record: CompanyUsers) => {
      await creatOrganizationIsDisabled({ companyId: record?.companyId });
      syncCallbackFn();
      message.success('操作成功！');
    },
    updateStatus: async record => {
      if (history.location.pathname.indexOf('basic-admin/product') >= 0) {
        await apiUpdateProductStatus({
          id: `${record.id}`,
          status: Number(record.status) === 0 ? `${1}` : `${0}`,
        }).then(async data => {
          getDicts();
          await VerifyUtils.ToastText(
            data.data.code as PersonKeys,
            data.data.msg,
          );
        });
      }
    },
    history,
    setDetailModalVisiable,
  });

  const closeCreateDictModal = () => {
    form.resetFields();
    setModalFormVal(false);
  };

  const onSearch = (
    params: SearchParams & {
      beginTime: [Moment, Moment] | null;
    },
  ) => {
    const rangeValue = params?.beginTime;
    setSearchParams({
      ...params,
      beginTime: rangeValue?.[0]?.format('YYYY-MM-DD') || null,
      endTime: rangeValue?.[1]?.format('YYYY-MM-DD') || null,
    });
    getPage(1);
    syncCallbackFn();
  };

  useEffect(() => {
    syncCallbackFn();
  }, []);
  const returnNavText = () => {
    if (history.location.pathname === '/basic-admin/nav') {
      return '新增导航';
    }
    if (history.location.pathname === '/basic-admin/goods') {
      return '新增商品';
    }
    if (history.location.pathname === '/basic-admin/product') {
      return '新增产品';
    }
    if (history.location.pathname === '/basic-admin/orders') {
      return '新增订单';
    }
    return '';
  };

  return (
    <div className={style.dictWrapper} style={{ flex: '1' }}>
      {!(
        ['/basic-admin/pre-role', '/basic-admin/nav'].indexOf(
          history.location.pathname,
        ) >= 0
      ) && (
        <div className={style.header}>
          <SearchForm
            formList={formList}
            onSearch={onSearch}
            onClick={() => {}}
          />
        </div>
      )}
      <div className={style.tableWrapper}>
        {[
          '/basic-admin/nav',
          '/basic-admin/goods',
          '/basic-admin/product',
          '/basic-admin/orders',
        ].indexOf(history.location.pathname) >= 0 && (
          <Permission
            flag={
              // eslint-disable-next-line no-nested-ternary
              history.location.pathname.indexOf('/basic-admin/product') >= 0
                ? 'aas:product:add'
                : // eslint-disable-next-line no-nested-ternary
                history.location.pathname.indexOf('/basic-admin/nav') >= 0
                ? 'saas:guide:add'
                : // eslint-disable-next-line no-nested-ternary
                history.location.pathname.indexOf('/basic-admin/orders') >= 0
                ? 'saas:orders:add'
                : history.location.pathname.indexOf('/basic-admin/goods') >= 0
                ? 'saas:goods:add'
                : ''
            }
          >
            <Button
              className={style.addDict}
              type='link'
              icon={<IconFont type='icon-icon-tianjia' />}
              onClick={() => {
                if (
                  history.location.pathname.indexOf('/basic-admin/product') >= 0
                ) {
                  return history.push(`/basic-admin/product/add`);
                }
                if (
                  history.location.pathname.indexOf('/basic-admin/nav') >= 0
                ) {
                  setIsEdit(modalTitle.add);
                  setModalFormVal(true);
                  form.setFieldsValue({
                    guideName: '',
                    isFloat: 1,
                    orderNum: 1,
                  });
                  return null;
                }
                if (
                  history.location.pathname.indexOf('/basic-admin/goods') >= 0
                ) {
                  return history.push(RouteMaps.goodsAdd);
                }
                // 新增订单
                if (
                  history.location.pathname.indexOf('/basic-admin/orders') >= 0
                ) {
                  history.push(`/basic-admin/orders/add`);
                  return null;
                }
                return null;
              }}
            >
              {returnNavText()}
            </Button>
          </Permission>
        )}

        <Table
          columns={columns}
          scroll={{ x: 1000 }}
          dataSource={dataSource}
          bordered
          className={style.table}
          pagination={{
            pageSize: size,
            total: count,
            current: page,
            showSizeChanger: false,
            onChange: (pageNum, pageSize) => {
              getPage(pageNum);
              changeSize(pageSize);
              syncCallbackFn();
            },
          }}
        />
      </div>
      <Modal
        title={`${isEdit}导航`}
        open={modalFormVal}
        onCancel={() => closeCreateDictModal()}
        maskClosable={false}
        width={500}
        className={style.dictModal}
        onOk={async () => {
          setModalOkLoading(true);
          await form
            .validateFields()
            .then(async fields => {
              const id: unknown = form.getFieldValue('id');
              if (id && isEdit === modalTitle.edit) {
                Object.assign(fields, { id });
                await apiEditGuide(fields);
              } else {
                await apiAddGuide(fields);
              }
              form.resetFields();
              setModalFormVal(false);
              syncCallbackFn();
            })
            .finally(() => {
              setModalOkLoading(false);
            });
        }}
        okButtonProps={{
          loading: modalOkLoading,
        }}
      >
        <Form form={form} labelCol={{ span: 6, offset: 0 }}>
          {createNav().map(item => {
            if (item.type === 'Select') {
              return (
                <Form.Item key={item.name} {...item}>
                  <Select placeholder='请选择'>
                    <Select.Option value={1}>是</Select.Option>
                    <Select.Option value={0}>否</Select.Option>
                  </Select>
                </Form.Item>
              );
            }
            if (item.type === 'InputNumber') {
              return (
                <Form.Item key={item.name} {...item}>
                  <InputNumber
                    controls={false}
                    min={1}
                    max={999}
                    formatter={value => `${Number(value).toFixed(0)}`}
                  />
                </Form.Item>
              );
            }
            return (
              <Form.Item key={item.name} {...item}>
                <Input placeholder='请输入' maxLength={20} {...item?.props} />
              </Form.Item>
            );
          })}
        </Form>
      </Modal>
      {/* 员工、组织弹窗 */}
      {type && detailModalVisiable && (
        <DetailModal
          searchId={detailModalVisiable}
          title={type === 'user' ? '组织列表' : '员工列表'}
          visible={!!detailModalVisiable}
          onCancel={() => setDetailModalVisiable(undefined)}
          type={type}
        />
      )}
    </div>
  );
};

export default Dict;
