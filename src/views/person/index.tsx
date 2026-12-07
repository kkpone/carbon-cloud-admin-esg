import { Button, Form, Input, Modal } from 'antd';
import { useEffect, useState } from 'react';
import './index.scss';
import { RuleObject } from 'antd/lib/form';
import { useForm } from 'antd/es/form/Form';
import { apigetInfo, updatePwd } from '../auth/user/service';
import VerifyUtils from '@/utils/verifty';

function PersonIndex() {
  const [form] = useForm();
  const [visible, setVisible] = useState(false);
  const userlist = [
    {
      name: '账号：',
      form_id: 'userName',
    },
    {
      name: '员工姓名：',
      form_id: 'nickName',
    },
    {
      name: '部门：',
      form_id: 'deptName',
    },
    {
      name: '岗位：',
      form_id: 'postName',
    },
    {
      name: '联系方式：',
      form_id: 'phonenumber',
    },
    {
      name: '状态：',
      form_id: 'status',
    },
    {
      name: '账号角色：',
      form_id: 'roles',
    },
  ];
  const [formList, setFormList] = useState({
    deptName: '前端',
    nickName: 'zzhtest',
    phonenumber: '198****7666',
    postName: '苹果',
    roles: [],
    status: '0',
    userName: 'zzh2',
  });
  const getlist = () => {
    // eslint-disable-next-line @typescript-eslint/no-floating-promises
    apigetInfo()
      .then((res: any) => {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        res.data.user.roles =
          res.data.user.roles.length > 0
            ? // eslint-disable-next-line
              res.data.user.roles.join(',')
            : '暂无角色';
        res.data.user.status = res.data.user.status === '0' ? '正常' : '停用';
        setFormList(res.data.user);
      })
      .catch(() => {});
  };
  const handleCfmPwd = (
    _rules: RuleObject,
    value: any,
    callback: (error?: any) => void,
  ) => {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const loginpass = form.getFieldsValue().password;
    // console.log(loginpass);
    if (loginpass === undefined) {
      callback(new Error('请输入新密码'));
    } else if (loginpass && loginpass !== value) {
      // @ts-ignore
      callback(new Error('两次密码输入不一致'));
    } else {
      // Note: 必须总是返回一个 callback，否则 validateFieldsAndScroll 无法响应
      callback();
    }
    // console.log(_rules, value, callback, form.getFieldsValue());
  };
  useEffect(() => {
    getlist();
  }, []);
  return (
    <div>
      {userlist.map((item: { name: string; form_id: string }) => {
        return (
          <p className='reset_pass_p'>
            <span className='restPass_text_apn'>{item.name}</span>
            <span className='restPass_text'>
              {/** @ts-ignore */}
              <span> {formList[item.form_id]} </span>
              <span
                onClick={() => setVisible(true)}
                className='reset_pass'
                style={{
                  display: item.name === '账号：' ? 'inline-block' : 'none',
                }}
              >
                修改密码
              </span>
            </span>
          </p>
        );
      })}
      {/* 自定义布局设置按钮 */}
      <Modal
        title='修改密码'
        closable={false}
        footer={null}
        // @ts-ignore
        open={visible}
        onCancel={() => {}}
      >
        <Form
          form={form}
          className='
            changePass'
          labelAlign='right'
          labelCol={{ span: 5, offset: 1 }}
          onFinish={e => {
            console.log(e);
            updatePwd({
              newPassword: e.checkPassowrd as string,
            })
              .then((res: any) => {
                if (res.data.code === 200) {
                  VerifyUtils.Toast('success', '修改成功');
                  setVisible(false);
                }
                if (res.data.code === 500)
                  VerifyUtils.Toast('info', res.data.msg);
              })
              .catch(() => {});
          }}
        >
          <Form.Item
            label='新密码'
            name='password'
            rules={[
              {
                validator: (
                  _rules: RuleObject,
                  value: any,
                  callback: (error?: any) => void,
                ) => {
                  const re = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[^]{8,32}$/;
                  const result = re.test(value);
                  if (result) {
                    callback();
                  } else {
                    callback(
                      new Error(
                        '密码至少包含大写字母，小写字母，数字，且不少于8位',
                      ),
                    );
                  }
                },
              },
            ]}
          >
            <Input.Password min={8} max={32} />
          </Form.Item>
          <Form.Item
            label='确认新密码'
            name='checkPassowrd'
            rules={[
              {
                validator: (rules, value, callback) => {
                  handleCfmPwd(rules, value, callback);
                },
              },
            ]}
          >
            <Input.Password min={8} max={32} />
          </Form.Item>
          <Form.Item className='footer_btn'>
            <Button
              className='footer_btn_sub'
              onClick={() => setVisible(false)}
            >
              取消
            </Button>
            <Button type='primary' className='footer_btn_sub' htmlType='submit'>
              确定
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

export default PersonIndex;
