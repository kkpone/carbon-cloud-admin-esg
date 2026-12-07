import { Button, Form } from 'antd';
import { useEffect, useState } from 'react';
import { useHistory } from 'react-router-dom';
import { addorganizationForm } from './indexjson';
import style from './index.module.scss';
import {
  listALLByDictTypeBatch,
  systemsysOrganization,
  systemsysOrganizationedit,
  systesysOrganization,
} from '@/api/api';
import VerifyUtils from '@/utils/verifty';

const Addorganization = () => {
  const [form] = Form.useForm();
  const history = useHistory();
  const [dictTypes, setdictTypes] = useState([]);
  const getlistALLByDictTypeBatch = () => {
    listALLByDictTypeBatch({
      dictTypes: 'industry',
    }).then((res: any) => {
      // console.log(res.data.data.industry);
      setdictTypes(res.data.data.industry);
    });
  };
  const getEdit = (id: number) => {
    systesysOrganization(id).then((res: any) => {
      // console.log(res);
      form.setFieldsValue(res.data.data);
    });
  };
  useEffect(() => {
    getlistALLByDictTypeBatch();
    if (history.location.search !== '') {
      getEdit(Number(history.location.search.split('?')[1]));
    }
  }, []);
  return (
    <div className={style.addCon}>
      <Form
        form={form}
        className={style.addfromuser}
        labelAlign='left'
        labelCol={{ span: 2 }}
        onFinish={e => {
          const url =
            history.location.search === ''
              ? systemsysOrganization
              : systemsysOrganizationedit;
          const obj =
            history.location.search === ''
              ? { ...e }
              : { ...e, organizationId: history.location.search.split('?')[1] };
          url({ ...obj }).then((res: any) => {
            // console.log(res);
            VerifyUtils.Toast('success', res.data.msg);
            history.go(-1);
          });
        }}
      >
        {addorganizationForm(dictTypes, history.location.search !== '').map(
          (item: any) => {
            return (
              <Form.Item
                labelAlign='right'
                name={item.name}
                key={item.name}
                label={item.label}
                rules={[
                  {
                    required: true,
                    message: ` `,
                  },
                  () => ({
                    validator(rule, value) {
                      if (
                        value === null ||
                        value === undefined ||
                        value === ''
                      ) {
                        return Promise.reject(
                          new Error(`${item.label}不能为空`),
                        );
                      }
                      const reg = /^\S*$/;
                      if (!reg.test(value)) {
                        return Promise.reject(
                          new Error(`请输入正确的${item.label}`),
                        );
                      }
                      if (
                        item.require.pattern &&
                        !item.require.pattern.test(value)
                      ) {
                        return Promise.reject(new Error(item.require.message));
                      }
                      return Promise.resolve();
                    },
                  }),
                ]}
              >
                {item.render}
              </Form.Item>
            );
          },
        )}
        <Form.Item className={style.addposition}>
          <Button htmlType='submit' type='primary'>
            保存
          </Button>
          <Button onClick={() => history.go(-1)}>取消</Button>
        </Form.Item>
      </Form>
    </div>
  );
};
export default Addorganization;
