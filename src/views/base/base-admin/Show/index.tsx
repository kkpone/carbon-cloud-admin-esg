import { FC, useEffect, useState } from 'react';
// import IconFont from '@components/iconfont';
import { Form, Input, Select, Col, Button, Row, Table } from 'antd';
import { Option } from 'antd/es/mentions';
// import { UploadChangeParam } from 'antd/lib/upload';
// import { UploadFile } from 'antd/lib/upload/interface';
// import { getToken } from '@utils/cookie';
import { Rule } from 'antd/lib/form';
import { ColumnsType } from 'antd/lib/table';
import { useFormik } from 'formik';
import { useHistory } from 'react-router-dom';
import style from '../index.module.scss';
import { combineClassName } from '@/utils';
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
}

const Orgstaff: FC = () => {
  // const [imageLoading, changeImageLoading] = useState(false);
  const [isEdit] = useState(true); // 编辑 和保存功能
  const history = useHistory();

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
  useEffect(() => {}, []);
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
              // setQuoteFormData({
              //   type: 'update',
              //   index,
              //   datas: [
              //     {
              //       key: '1',
              //       name: '二氧化碳（CO₂）',
              //       age: '二氧化碳（CO₂）',
              //       address: e.target.value,
              //     },
              //   ],
              //   valueKey: 'address',
              //   value: e.target.value,
              // });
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
  // 基本信息
  const leftItem = (): ItemType[] => {
    if (history.location.pathname.includes(RouteMaps.roleDetail)) {
      return [
        {
          name: '角色名称：',
          type: 'input',
          title: 'companyName',
          placeholder: isEdit ? '请输入' : '',
          require: isEdit
            ? [
                { required: true, message: '角色名称不能为空' },
                { max: 100, message: '最多可输入100个字符' },
              ]
            : [],
        },

        {
          name: '角色ID',
          type: 'select',
          title: 'companyNum',
          placeholder: isEdit ? '请选择' : '',
          require: [{ required: true, message: '请选择角色ID' }],
        },
        {
          name: '角色描述',
          type: 'input',
          title: 'industry',
          placeholder: isEdit ? '请输入' : '',
          require: isEdit
            ? [
                { required: true, message: '角色描述不能为空' },
                { max: 100, message: '最多可输入100个字符' },
              ]
            : [],
        },
        {
          name: '权限：',
          type: 'input',
          title: 'companyName',
          placeholder: isEdit ? '请输入' : '',
          require: isEdit
            ? [
                { required: true, message: '权限不能为空' },
                { max: 100, message: '最多可输入100个字符' },
              ]
            : [],
        },
        {
          name: '规格/型号：',
          type: 'input',
          title: 'companyName',
          placeholder: isEdit ? '请输入' : '',
          require: isEdit
            ? [
                { required: true, message: '规格/型号不能为空' },
                { max: 100, message: '最多可输入100个字符' },
              ]
            : [],
        },
        {
          name: '设施/活动：',
          placeholder: isEdit ? '多个设施/活动用逗号间隔' : '',
          title: 'principal',
          type: 'input',
          value: '13688998878',
          require: [],
        },
        {
          name: '通用行业：',
          placeholder: isEdit ? '逗号间隔' : '',
          title: 'principal',
          type: 'oneInput',
          value: '13688998878',
          class: 'oneRow',
          buttontext: '选择行业',
          require: isEdit
            ? [
                { required: true, message: '请选择通用行业' },
                { max: 100, message: '最多可输入100个字符' },
              ]
            : [],
        },
        {
          name: '因子标签：',
          placeholder: isEdit ? '逗号间隔' : '',
          title: 'principal',
          type: 'oneInput',
          value: '13688998878',
          class: 'oneRow1',
          buttontext: '选择标签',
          require: isEdit
            ? [
                { required: true, message: '因子标签不能为空' },
                { max: 100, message: '最多可输入100个字符' },
              ]
            : [],
        },
        {
          name: '场景描述：',
          placeholder: isEdit ? '请描述改因子的适用场景' : '',
          title: 'principal',
          type: 'oneTextarea',
          value: '13688998878',
          class: 'oneRow2',
          require: isEdit
            ? [
                { required: true, message: '场景描述不能为空' },
                { max: 100, message: '最多可输入100个字符' },
              ]
            : [],
        },
      ];
    }
    return [];
  };
  // 因子数量
  const rightItem: ItemType[] = [
    {
      name: '数据类型：',
      type: 'select',
      title: 'typeKey',
      placeholder: isEdit ? '请输入' : '',
      select_list: [
        {
          name: '数值类',
          id: '1',
        },
        {
          name: '公式类',
          id: '2',
        },
      ],
      class: 'oneRow4',
      require: isEdit
        ? [
            { required: true, message: '请选择数据类型' },
            { max: 100, message: '最多可输入100个字符' },
          ]
        : [],
    },
    {
      name: '因子列表（至少必填其一）：',
      type: 'oneTable',
      title: 'linkmanName',
      placeholder: isEdit ? '请输入' : '',
      class: 'oneRow5',
      require: isEdit
        ? [
            { required: true, message: '因子列表不能为空' },
            { max: 100, message: '最多可输入100个字符' },
          ]
        : [],
    },
  ];
  // 来源信息
  const sourceItem: ItemType[] = [
    {
      name: '发布机构（全称）：',
      type: 'input',
      title: 'companyName',
      placeholder: isEdit ? '请输入' : '',
      require: isEdit
        ? [
            { required: true, message: '发布机构（全称）不能为空' },
            { max: 100, message: '最多可输入100个字符' },
          ]
        : [],
    },

    {
      name: '发布机构',
      type: 'select',
      title: 'companyNum',
      placeholder: isEdit ? '请输入' : '',
      require: [{ required: true, message: '发布机构不能为空' }],
    },
    {
      name: '来源类别',
      type: 'select',
      title: 'industry',
      placeholder: isEdit ? '请选择' : '',
      select_list: [
        {
          id: 12,
          name: '其他',
        },
        {
          id: 8,
          name: '航空',
        },
        {
          id: 7,
          name: '电力',
        },
        {
          id: 6,
          name: '造纸',
        },
        {
          id: 5,
          name: '有色',
        },
        {
          id: 4,
          name: '建材',
        },
        {
          id: 3,
          name: '化工',
        },
        {
          id: 2,
          name: '石化',
        },
        {
          id: 1,
          name: '钢铁',
        },
        {
          id: 9,
          name: '科技',
        },
        {
          id: 10,
          name: '金融',
        },
        {
          id: 11,
          name: '消费',
        },
      ],
      require: isEdit ? [{ required: true, message: '请选择来源类别' }] : [],
    },
    {
      name: '发布年份：',
      type: 'input',
      title: 'companyName',
      placeholder: isEdit ? '请输入' : '',
      require: isEdit
        ? [
            { required: true, message: '发布年份不能为空' },
            { max: 100, message: '最多可输入100个字符' },
          ]
        : [],
    },
    {
      name: '发布国家组织：',
      type: 'input',
      title: 'companyName',
      placeholder: isEdit ? '请输入' : '',
      require: isEdit
        ? [
            { required: true, message: '发布国家组织不能为空' },
            { max: 100, message: '最多可输入100个字符' },
          ]
        : [],
    },
    {
      name: '发布地区：',
      placeholder: isEdit ? '发布地区用逗号间隔' : '',
      title: 'principal',
      type: 'input',
      value: '13688998878',
      require: [],
    },
    {
      name: '来源文件名称：',
      placeholder: isEdit ? '逗号间隔' : '',
      title: 'principal',
      type: 'oneInput',
      value: '13688998878',
      class: 'oneRow',
      isNeedButton: true,
      buttontext: '选择行业',
      require: [],
    },
    {
      name: '网址资源：',
      placeholder: isEdit ? '逗号间隔' : '',
      title: 'principal',
      type: 'oneInput',
      value: '13688998878',
      class: 'oneRow1',
      buttontext: '选择标签',
      isNeedButton: true,
      require: [],
    },
    {
      name: '源文件：',
      placeholder: isEdit ? '逗号间隔' : '',
      title: 'principal',
      type: 'upload',
      class: 'oneRow1',
      require: [],
    },
  ];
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
              >
                <Input
                  disabled={!isEdit}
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
                <Select disabled={!isEdit} placeholder={item.placeholder}>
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
                      disabled={!isEdit}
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
                      <Button>{item.buttontext}</Button>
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
                <Row
                  gutter={24}
                  justify='space-between'
                  // style={{ height: 'ƒ32px' }}
                >
                  <Col flex='1'>
                    <Input.TextArea
                      rows={4}
                      disabled={!isEdit}
                      placeholder={item.placeholder}
                      maxLength={100}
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

  // 图片上传
  // const apiFileUploadFn = async file => {
  //   const { data } = await apiFileUpload(file);
  // };
  useEffect(() => {
    // console.log(apiFileUploadFn, 'apiFileUploadFn');
    // apiFileUploadFn();
  }, []);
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
        <div className={style.right_content}>
          <div className={style.title}>
            <h2>因子数量</h2>
          </div>
          <div className={style.content}>
            <Form form={form} layout='vertical' size='middle'>
              {renderLeftItem(rightItem, 'two')}
            </Form>
          </div>
        </div>
        <div className={style.right_content}>
          <div className={style.title}>
            <h2>信息来源</h2>
            <div>
              {' '}
              <Button>选择来源</Button>
              <Button>清除选择</Button>{' '}
            </div>
          </div>
          <div className={style.content}>
            <Form form={form} layout='vertical' size='middle'>
              {renderLeftItem(sourceItem)}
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
        <Button onClick={() => {}}>取消</Button>
        <Button className='marginLeft20' type='primary' onClick={() => {}}>
          提交
        </Button>
      </div>
    </>
  );
};

export default Orgstaff;
