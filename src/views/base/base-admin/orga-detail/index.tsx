/**
 * @file 编辑，新建，查看产品 角色详情
 */
import { FC, useEffect, useState } from 'react';
import {
  Form,
  Input,
  Select,
  Col,
  Button,
  Row,
  Table,
  Tree,
  message,
} from 'antd';
import { Option } from 'antd/es/mentions';
import { Rule } from 'antd/lib/form';
import { ColumnsType } from 'antd/lib/table';
import { useFormik } from 'formik';
import { useHistory } from 'react-router-dom';
import style from '../index.module.scss';
import { combineClassName } from '@/utils';
import {
  apiGetRoleInfo,
  apiGetAllPermissions,
  TreeItemType,
  apiAddProduct,
  apiGetProductInfo,
  apiEditProduct,
} from '../../service';
import { useFormItems } from './utils';
import { RouteMaps } from '@/router';

interface ItemType {
  title: string;
  name: string;
  require: Rule[];
  placeholder: string;
  type: string;
  class?: string;
  buttontext?: string;
  value?: string;
  select_list?: { id: string | number; name: string; value?: string }[];
  maxLength?: number;
  isNeedButton?: boolean;
  disabled?: boolean;
}
const Orgstaff: FC = () => {
  const [isEdit] = useState(true); // 编辑 和保存功能
  const history = useHistory();
  const [menuDate, getMenuDate] = useState<any[]>([]);
  const [checkedKeys, setCheckedKeys] = useState<string[]>([]); // 全选
  const [halfCheckedKeys, setHalfCheckedKeys] = useState<string[]>([]);
  const formik = useFormik({
    initialValues: [
      {
        key: '1',
        name: '二氧化碳（CO₂）',
        age: '二氧化碳（CO₂）',
        address: '西湖区湖底公园1号',
      },
      {
        key: '2',
        name: '甲烷（CH₄）',
        age: '甲烷（CH₄）',
        address: '西湖区湖底公园1号',
      },
      {
        key: '3',
        name: '氧化亚氮（N₂O）',
        age: '氧化亚氮（N₂O）',
        address: '西湖区湖底公园1号',
      },
      {
        key: '4',
        name: '氢氟碳化物（HFCs）',
        age: 42,
        address: '西湖区湖底公园1号',
      },
      {
        key: '5',
        name: '全氟碳化物（PFCs）',
        age: 42,
        address: '西湖区湖底公园1号',
      },
      {
        key: '6',
        name: '六氟化硫（SF₆）',
        age: '六氟化硫（SF₆）',
        address: '西湖区湖底公园1号',
      },
      {
        key: '7',
        name: '三氟化氮（NF₃）',
        age: '三氟化氮（NF₃）',
        address: '西湖区湖底公园1号',
      },
    ],
    onSubmit: values => {
      console.log(values, 'values');
    },
  });
  const [form] = Form.useForm();

  const columns: ColumnsType<{
    name: string;
    age: string | number;
    address: string;
  }> = [
    {
      title: '温室气体类型',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '温室气体',
      dataIndex: 'age',
      key: 'age',
      render: (value, record, index: number) => {
        if ([3, 4].indexOf(index) >= 0) {
          return <Select value={value} placeholder='请选择' />;
        }
        return record.age;
      },
    },
    {
      title: '因子数值',
      dataIndex: 'address',
      key: 'address',
      render: (value, _, index: number) => {
        return (
          <Input
            placeholder='请选择'
            value={value}
            onChange={e => {
              const arr = formik.values;
              arr[index].address = e.target.value;
              formik.setValues([...arr]);
            }}
          />
        );
      },
    },
    {
      title: '因子单位',
      dataIndex: 'address',
      key: 'address',
      render: (value: string) => {
        return (
          <Row gutter={24}>
            <Col span='11'>
              <Select value={value} placeholder='请选择' />
            </Col>
            /
            <Col span='11'>
              <Select value={value} placeholder='请选择' />
            </Col>
          </Row>
        );
      },
    },
    {
      title: '活动数据单位',
      dataIndex: 'address',
      key: 'address',
    },
  ];

  const leftItem: ItemType[] = useFormItems({ isEdit });
  const onCheck = (checked: any, e: any): void => {
    if (Array(checked)) {
      setCheckedKeys(checked);
      setHalfCheckedKeys([...e.halfCheckedKeys]);
      form.setFieldsValue({
        ...form.getFieldsValue(),
        permissionIds: [...checked],
      });
    }
  };
  const renderFormItem = (LeftItem: ItemType[], className?: string) => {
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
              >
                <Input
                  aria-label={item.name}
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
              >
                <Select
                  aria-label={item.name}
                  disabled={item.disabled}
                  placeholder={item.placeholder}
                >
                  {item?.select_list &&
                    item.select_list?.map(
                      (tem: { id: string | number; name: string }) => {
                        return (
                          <Option value={String(tem.id || '')}>
                            {tem.name}
                          </Option>
                        );
                      },
                    )}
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
                  aria-label={item.name}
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
                <span aria-label={item.name}> {item.value}</span>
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
                      aria-label={item.name}
                      disabled={item.disabled}
                      placeholder={item.placeholder}
                      maxLength={100}
                      onChange={e => {
                        console.log(e.target.value, 'onChange');
                      }}
                    />
                  </Col>
                  {item.isNeedButton ? (
                    ''
                  ) : (
                    <Col span={4}>
                      <Button aria-label={item.buttontext}>
                        {item.buttontext}
                      </Button>
                    </Col>
                  )}
                </Row>
              </Form.Item>
            );
          }
          if (item.type === 'oneTable') {
            return (
              <Form.Item
                name={item.title}
                label={item.name}
                labelAlign='right'
                rules={item.require}
                className={item.class ? style[item.class] : ''}
              >
                <Row gutter={24} justify='space-between'>
                  <Col flex='1'>
                    <Table
                      bordered
                      dataSource={formik.values}
                      columns={columns}
                      pagination={false}
                    />
                  </Col>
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
                  aria-label={item.name}
                  disabled={item.disabled}
                  rows={4}
                  placeholder={item.placeholder}
                  maxLength={500}
                />
              </Form.Item>
            );
          }
          if (item.type === 'tree') {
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
                  // style={{ height: 'ƒ32px' }}
                >
                  <Col flex='1'>
                    <Tree
                      aria-label={item.name}
                      checkable
                      height={800}
                      disabled={item.disabled}
                      onCheck={onCheck} // 点击复选框触发
                      // autoExpandParent={autoExpandParent} // 是否自动展开父节点
                      checkedKeys={{
                        checked: checkedKeys,
                        halfChecked: halfCheckedKeys,
                      }} // 选中复选框的树节点
                      treeData={menuDate} // treeNodes 数据
                    />
                  </Col>
                </Row>
              </Form.Item>
            );
          }
          return '';
        })}
      </Col>
    );
  };
  const id = new URLSearchParams(history.location.search).get('id') || '';
  // 预置角色详情、包含权限
  const apiGetRoleInfoFn = async () => {
    await apiGetRoleInfo({
      id,
    }).then(({ data }) => {
      setCheckedKeys([...data.data.permissionIds]);
      setHalfCheckedKeys([...data.data.half]);
      form.setFieldsValue({ ...data.data });
    });
  };
  // 获取顶级组织
  const sortTreeByOrder = (arr: Array<TreeItemType>) => {
    if (arr.length > 0) {
      arr.sort((obj1: TreeItemType, obj2: TreeItemType) => {
        const val = obj1?.orderNum - obj2?.orderNum;
        return val;
      });
    }
  };
  const formatToTree = (treeData: TreeItemType[], key?: number | string) => {
    return treeData
      ?.filter(item => {
        const backF = item;
        if (!backF.parentId) {
          backF.parentId = 0;
        }
        return !key ? backF.parentId === 0 : backF.parentId === key;
      })
      .map(item => {
        const back = item;
        back.title = item.permissionName;
        back.key = item.permissionId;
        back.children = formatToTree(treeData, item.permissionId);
        sortTreeByOrder(back.children);
        return back;
      });
  };
  const apiGetAllPermissionsFn = async () => {
    await apiGetAllPermissions().then(({ data }) => {
      if (data.code === 200) {
        const arr = formatToTree(data.data);
        getMenuDate([...arr]);
      }
    });
  };
  const apiGetProductInfoFn = async () => {
    await apiGetProductInfo({
      id,
    }).then(({ data }) => {
      setCheckedKeys([...data.data.permissionIds]);
      setHalfCheckedKeys([...data.data.half]);
      form.setFieldsValue({ ...data.data });
    });
  };
  // 产品详情- 编辑和查看
  const isShowProductDetail = () => {
    return [RouteMaps.productEdit, RouteMaps.productDetail].some(item => {
      return history.location.pathname.indexOf(item) >= 0;
    });
  };
  useEffect(() => {
    if (history.location.pathname.includes(RouteMaps.roleDetail)) {
      apiGetRoleInfoFn(); // 预置角色详情、包含权限
    }
    if (isShowProductDetail()) {
      apiGetProductInfoFn();
    }
    apiGetAllPermissionsFn(); // 获取权限
  }, []);

  const renderFooter = () => {
    if (history.location.pathname.includes(RouteMaps.roleDetail)) {
      return <Button onClick={() => history.go(-1)}>返回</Button>;
    }
    return (
      <>
        <Button
          onClick={() => {
            history.go(-1);
          }}
        >
          取消
        </Button>
        {history.location.pathname.indexOf('detail') >= 0 ? (
          ''
        ) : (
          <Button
            className='marginLeft20'
            type='primary'
            onClick={async () => {
              await form.validateFields().then(async value => {
                if (
                  history.location.pathname.indexOf('basic-admin/product/add') >
                  0
                ) {
                  await apiAddProduct({
                    ...value,
                    half: [...halfCheckedKeys],
                  }).then(({ data }) => {
                    if (data.code === 200) {
                      message.success(data.msg);
                      history.go(-1);
                    } else {
                      message.error(data.msg);
                    }
                  });
                }
                if (
                  `${history.location.pathname}`.indexOf(
                    'basic-admin/product/edit',
                  ) >= 0
                ) {
                  await apiEditProduct({
                    ...value,
                    half: [...halfCheckedKeys],
                    id,
                  }).then(({ data }) => {
                    if (data.code === 200) {
                      message.success(data.msg);
                      history.go(-1);
                    } else {
                      message.error(data.msg);
                    }
                  });
                }
              });
            }}
          >
            提交
          </Button>
        )}
      </>
    );
  };
  return (
    <>
      <div className={style.organization}>
        <div className={style.left_content}>
          <div className={style.content}>
            <Form form={form} layout='vertical' size='middle'>
              {renderFormItem(leftItem)}
            </Form>
          </div>
        </div>
      </div>
      <div
        className='Drawer-Btn'
        style={{
          textAlign: 'center',
          padding: '20px',
          borderTop: '1px solid #efefef',
        }}
      >
        {renderFooter()}
      </div>
    </>
  );
};

export default Orgstaff;
