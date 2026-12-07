import { FC, useEffect, useCallback } from 'react';
import { Form, Input, Select, Col, Button, Row } from 'antd';
import { Rule } from 'antd/lib/form';
import { checkSubmit } from '@/utils';
import { apiClewAll } from './service';

interface ItemType {
  title?: string;
  name?: string;
  require?: Rule[];
  placeholder?: string;
  type?: string;
  class?: string;
  buttontext?: string;
  value?: string;
  disabled?: boolean;
  showCount?: boolean;
  select_list?: {
    dictLabel?: string;
    dictValue?: string;
    id?: string | number;
    name?: string;
  }[];
  maxLength?: number;
  isNeedButton?: boolean;
  defaultValue?: string;
  dataSource?: [];
  modelLabel?: string;
  allowClear?: boolean;
}
const Orgstaff: FC = () => {
  const [form] = Form.useForm();
  // 基本信息
  const leftItemFn = (): ItemType[] => {
    return [
      {
        name: '客户姓名：',
        type: 'input',
        title: 'clientName',
        showCount: true,
        placeholder: '请输入',
        maxLength: 20,
        require: [
          { required: true, message: '客户姓名不能为空' },
          {
            type: 'string',
            max: 20,
            message: '不能超过20个字符',
          },
        ],
      },
      {
        name: '邮箱：',
        type: 'input',
        title: 'email',
        require: [
          { required: false, message: '正确邮箱不能为空' },
          {
            type: 'email',
            message: '请输入正确邮箱',
          },
        ],
        placeholder: '请输入',
      },
      {
        name: '联系电话：',
        type: 'input',
        maxLength: 11,
        showCount: true,
        title: 'phonenumber',
        placeholder: '请选择',
        require: [
          { required: true, message: '联系电话不能为空' },
          () => ({
            validator(_, value) {
              if (value) {
                // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
                if (checkSubmit(value)) {
                  return Promise.resolve();
                }
                return Promise.reject(new Error('联系电话不正确'));
              }
              return Promise.resolve();
            },
          }),
        ],
      },
      {
        name: '所属组织：',
        type: 'input',
        showCount: true,
        maxLength: 30,
        title: 'orgName',
        placeholder: '请输入所属组织',
        require: [
          { required: true, message: '所属组织不能为空' },
          {
            type: 'string',
            max: 30,
            message: '不能超过30个字符',
          },
        ],
      },
      {
        name: '部门：',
        maxLength: 30,
        showCount: true,
        type: 'input',
        title: 'deptName',
        placeholder: '请输入部门',
        require: [
          {
            type: 'string',
            max: 30,
            message: '不能超过30个字符',
          },
        ],
      },
      {
        name: '职位：',
        maxLength: 30,
        showCount: true,
        placeholder: '请输入职位',
        title: 'postName',
        type: 'input',
        require: [{ required: false }],
      },
      {
        name: '项目阶段：',
        placeholder: '请选择项目阶段',
        title: 'projectStage',
        type: 'select',
        select_list: [
          { dictValue: '1', dictLabel: '学习交流' },
          { dictValue: '2', dictLabel: '立项材料整理' },
          { dictValue: '3', dictLabel: '供应商筛选' },
          { dictValue: '4', dictLabel: '其他' },
        ],
        require: [{ required: false }],
      },
      {
        name: '留言备注：',
        placeholder: '请输入留言备注',
        maxLength: 300,
        showCount: true,
        title: 'remark',
        type: 'textarea',
        require: [{ required: false }],
      },
    ];
  };
  const addData = () => {
    form
      .validateFields()
      .then(values => {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
        apiClewAll(values).then(
          res => {
            if (res.data.code === 200) {
              setTimeout(() => {
                window.history.go(-1);
              }, 500);
            }
          },
          () => {},
        );
      })
      .catch(() => {
        // console.log(errorInfo);
      });
  };
  const renderLeftItem = useCallback((LeftItem: ItemType[]) => {
    return (
      <Row gutter={[48, 16]}>
        {/*  eslint-disable-next-line */}
        {LeftItem.map(item => {
          if (item.type === 'input') {
            return (
              <Col span={8}>
                <Form.Item
                  key={item.title}
                  colon={false}
                  name={item.title}
                  label={item.name}
                  labelAlign='right'
                  rules={item.require}
                >
                  <Input
                    disabled={item.disabled}
                    showCount={item.showCount}
                    placeholder={item.placeholder}
                    maxLength={item.maxLength}
                  />
                </Form.Item>
              </Col>
            );
          }
        })}
        {LeftItem.map(item => {
          if (item.type === 'select') {
            return (
              <Col span={24}>
                <Form.Item
                  key={item.title}
                  colon={false}
                  name={item.title}
                  label={item.name}
                  labelAlign='right'
                  rules={item.require}
                  initialValue={item.defaultValue}
                >
                  <Select
                    disabled={item.disabled}
                    allowClear
                    placeholder={item.placeholder}
                  >
                    {item?.select_list &&
                      item.select_list?.map(tem => {
                        return (
                          <Select.Option value={String(tem.dictValue)}>
                            {tem.dictLabel}
                          </Select.Option>
                        );
                      })}
                  </Select>
                </Form.Item>
              </Col>
            );
          }
          if (item.type === 'textarea') {
            return (
              <Col span={24}>
                <Form.Item
                  key={item.title}
                  colon={false}
                  name={item.title}
                  label={item.name}
                  labelAlign='right'
                  rules={item.require}
                >
                  <Input.TextArea
                    showCount
                    rows={4}
                    disabled={item.disabled}
                    placeholder={item.placeholder}
                    maxLength={item.maxLength}
                  />
                </Form.Item>
              </Col>
            );
          }
          return '';
        })}
      </Row>
    );
  }, []);

  useEffect(() => {}, []);
  return (
    <>
      <div style={{ overflow: 'hidden' }}>
        <div>
          <h2>基本信息</h2>
        </div>
        <div>
          <Form form={form} layout='vertical' size='middle'>
            {renderLeftItem(leftItemFn())}
          </Form>
        </div>
      </div>

      <div
        className='Drawer-Btn Drawer-Btn_position'
        style={{
          position: 'absolute',
          textAlign: 'center',
          padding: '20px',
          borderTop: '1px solid #efefef',
        }}
      >
        <Button
          onClick={() => {
            window.history.go(-1);
          }}
        >
          取消
        </Button>
        <Button
          className='marginLeft20'
          type='primary'
          onClick={() => addData()}
        >
          提交
        </Button>
      </div>
    </>
  );
};

export default Orgstaff;
