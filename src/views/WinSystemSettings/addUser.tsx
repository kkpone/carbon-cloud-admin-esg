import { Button, Form } from 'antd';
import { useHistory } from 'react-router-dom';
import { useCallback, useEffect, useState } from 'react';
import { addUserForm } from './indexjson';
import style from './index.module.scss';

import {
  rolelist,
  sysOrganizationqueryByPage,
  systemuser,
  systemuseradd,
  systemuserPut,
} from '@/api/api';
import VerifyUtils from '@/utils/verifty';
import { userorgRow } from './interface';

const AddUser = () => {
  const history = useHistory();
  const [form] = Form.useForm();
  // 组织列表
  const [origanList, setOriganList] = useState<userorgRow[]>([]);
  // 角色列表
  const [roleList, setroleList] = useState([]);
  const [orgName, setOrg] = useState('');
  const disable = useCallback(() => {
    return history.location.pathname === '/authentication/user/detail'
      ? {
          disable: true,
          title: '查看',
          url: systemuser,
        }
      : {
          disable: false,
          title:
            history.location.pathname === '/authentication/user/add'
              ? '新增'
              : '编辑',
          url: systemuser,
        };
  }, [history.location.pathname]);
  const getothterList = (organizationName: string) => {
    sysOrganizationqueryByPage({
      pageNum: 1,
      pageSize: 1000000000,
      organizationName,
    }).then((res: any) => {
      // console.log(res);
      setOriganList(res.data.rows);
    });
  };
  const getrolelist = (name: string) => {
    rolelist({
      pageNum: 1,
      pageSize: 500,
      organizationType: name,
    }).then((res: any) => {
      // console.log(res);
      setroleList(res.data.rows);
    });
  };
  useEffect(() => {
    if (history.location.search !== '') {
      disable()
        .url(Number(history.location.search.split('?')[1]))
        .then((res: any) => {
          // console.log(res.data, '77');
          form.setFieldsValue({ ...res.data.data });
          setOrg(res.data.data.organizationType);
          // getothterList(res.data.data.organizationType);
        });
    }
  }, [disable()]);
  useEffect(() => {
    getothterList(orgName);
  }, [orgName]);
  const onsearch = (e: string) => {
    // console.log(e);
    getothterList(e);
  };
  useEffect(() => {
    getrolelist(orgName);
  }, [orgName]);
  const onchanage = (e: any, b: any) => {
    console.log(e);
    setOrg(b.dataname);
  };
  return (
    <div className={style.addCon}>
      <Form
        form={form}
        className={style.addfromuser}
        labelAlign='left'
        labelCol={{ span: 2 }}
        onFinish={e => {
          if (history.location.pathname === '/authentication/user/detail') {
            return history.go(-1);
          }
          const url =
            history.location.search === '' ? systemuseradd : systemuserPut;
          const obj =
            history.location.search === ''
              ? { ...e }
              : { ...e, userId: history.location.search.split('?')[1] };
          url({ ...obj }).then((res: any) => {
            // console.log(res);
            VerifyUtils.Toast('success', res.data.msg);
            history.go(-1);
          });
        }}
      >
        {addUserForm(
          origanList,
          roleList,
          disable(),
          onsearch,
          onchanage,
          orgName,
        ).map(item => {
          return (
            <Form.Item
              key={item.name}
              name={item.name}
              labelAlign='right'
              label={item.label}
              rules={[
                {
                  required: true,
                  message: `${item.label}不能为空`,
                },
                () => ({
                  validator(_, value) {
                    if (value) {
                      const reg = /^\S*$/;
                      if (!reg.test(value)) {
                        return Promise.reject(
                          new Error(`请输入正确的${item.label}`),
                        );
                      }
                      if (item.require.length) {
                        if (!item.require[0].pattern.test(value)) {
                          return Promise.reject(
                            new Error(`请输入正确的${item.label}`),
                          );
                        }
                      }
                      // console.log(item.require);
                      return Promise.resolve();
                    }
                    return Promise.resolve();
                  },
                }),
              ]}
            >
              {item.render}
            </Form.Item>
          );
        })}
        <Form.Item className={style.addposition}>
          <Button htmlType='submit' type='primary'>
            {history.location.pathname === '/authentication/user/detail'
              ? '返回'
              : '保存'}
          </Button>
          <Button
            htmlType='reset'
            style={{
              display:
                history.location.pathname === '/authentication/user/detail'
                  ? 'none'
                  : 'inline-block',
            }}
            onClick={() => history.go(-1)}
          >
            取消
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
};
export default AddUser;
