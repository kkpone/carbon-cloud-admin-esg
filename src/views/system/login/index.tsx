/**
 * @file 登录页
 */
import { useEffect, useState } from 'react';
import { Button, Form } from 'antd';
import './index.less';
import { connect } from 'react-redux';
import { useHistory } from 'react-router-dom';
import { setUserInfo } from '../../../store/module/user';
import FormWrap from '../component/FormWrap';
import LoginItem from '../component/LoginItem';
import { apiMenuList, middleLogin } from '../../../api/api';
import { removeToken, setToken } from '../../../utils/cookie';
import VerifyUtils, { Toast } from '@/utils/verifty';
import { RoleFilter } from '@/components/LayoutSideBar/role';
import { RouteMaps } from '@/router';

const DEMO_ACCOUNTS: Record<string, string> = {
  esgadmin: 'Esg@2026',
  admin: 'Esg@2026',
};

interface FormProp {
  account?: string;
  mobile?: string;
  password?: string;
  code?: number;
}

function Login() {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [activeTab, setActiveTab] = useState('account');
  const [form] = Form.useForm();
  const history = useHistory();

  const onSubmit = async () => {
    await form.validateFields().then(res => {
      const values = res as FormProp;
      if (values.account && values.password) {
        const account = values.account.trim();
        if (
          DEMO_ACCOUNTS[account] &&
          DEMO_ACCOUNTS[account] === values.password
        ) {
          setToken('DEMO_ESG_PREVIEW_TOKEN');
          window.localStorage.setItem('BOSS_ESG_FRAMEWORK_PREVIEW', '1');
          Toast('success', '登录成功');
          history.push(RouteMaps.ESGFrameworkLib);
          return;
        }
        middleLogin({
          password: values.password,
          username: values.account,
          // eslint-disable-next-line @typescript-eslint/no-shadow
        })
          .then((res: any) => {
            // @ts-ignore
            if (res.data.code === 200) {
              setToken(res?.data?.token as string);
              // eslint-disable-next-line @typescript-eslint/no-unsafe-call
              apiMenuList().then((es: any) => {
                if (es.data.code === 200) {
                  // console.log(
                  //   RoleFilter(es.data.data),
                  //   filterChaeck(es.data.data),
                  //   '989989',
                  // );
                  sessionStorage.setItem('updatePsw', res.data.updatePsw);
                  if (res.data.updatePsw) {
                    // @ts-ignore
                    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
                    sessionStorage.setItem('username', res.data.userId);
                  }
                  history.push(RoleFilter(es.data.data)[0].path as string);
                  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
                } else VerifyUtils.Toast('info', es.data.msg);
              });
            } else {
              // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
              Toast('error', res.data.msg);
            }
          })
          .catch(() => {});
      }
    });
  };
  useEffect(() => {
    removeToken();
  }, []);
  return (
    <FormWrap className='page-login'>
      {/*  eslint-disable-next-line @typescript-eslint/no-misused-promises */}
      <Form onFinish={onSubmit} form={form}>
        {activeTab === 'account' ? (
          <>
            <LoginItem.Account form={form} />
            <LoginItem.Password form={form} />
          </>
        ) : (
          <>
            <LoginItem.Mobile form={form} />
            <LoginItem.Code form={form} />
          </>
        )}

        <Form.Item>
          <Button block htmlType='submit' type='primary'>
            登录
          </Button>
        </Form.Item>

        <Form.Item>
          <div className='align--between' />
        </Form.Item>
      </Form>
    </FormWrap>
  );
}

export default connect(() => ({}), {
  setUserInfo,
})(Login);
