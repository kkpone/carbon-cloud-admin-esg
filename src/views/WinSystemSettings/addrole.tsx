import { Button, Form, Spin } from 'antd';
import { useHistory } from 'react-router-dom';
import { useCallback, useEffect, useState } from 'react';
import { addRoleForm, filterListTree } from './indexjson';
import style from './index.module.scss';
import {
  listALLByDictTypeBatch,
  rolelistadd,
  rolelistEdit,
  rolelistPUT,
  // roleMenuTreeselect,
  systemmenulist,
} from '@/api/api';
import VerifyUtils from '@/utils/verifty';

const AddRole = () => {
  const history = useHistory();
  const [form] = Form.useForm();
  const [spinning, setspinning] = useState(false);
  const [dictTypes, setdictTypes] = useState([]);
  const [treeData, settreeData] = useState([]);
  const [organizationType, setorganizationType] = useState('');
  const [mainkeys, setmainkeys] = useState([]);
  const [checkedKeys, setcheckedKeys] = useState([]);
  const disable = useCallback(() => {
    return history.location.pathname === '/authentication/role/detail'
      ? {
          disable: true,
          title: '查看',
        }
      : {
          disable: false,
          title:
            history.location.pathname === '/authentication/role/edit'
              ? '编辑'
              : '新增',
        };
  }, [history.location.pathname]);
  const getlistALLByDictTypeBatch = () => {
    listALLByDictTypeBatch({
      dictTypes: 'industry',
    }).then((res: any) => {
      // console.log(res.data.data.industry);
      setdictTypes(res.data.data.industry);
    });
  };
  const getEditList = (id: number | string) => {
    setspinning(true);
    rolelistEdit(id).then((res: any) => {
      // console.log(res.data.data);
      // roleMenuTreeselect({
      //   roleId: res.data.data.roleId,
      //   type: res.data.data.organizationType,
      // }).then((item: any) => {
      form.setFieldsValue({
        ...res.data.data,
        menuIds: [...res.data.data.keys, ...res.data.data.mainKeys],
      });
      setmainkeys(res.data.data.mainKeys);
      setcheckedKeys(res.data.data.keys);
      setorganizationType(res.data.data.organizationType);
      setspinning(false);
      // getMenu();
      // console.log(form.getFieldsValue());
      // });
    });
  };
  useEffect(() => {
    getlistALLByDictTypeBatch();
    if (history.location.search !== '') {
      getEditList(history.location.search.split('?')[1]);
    }
  }, []);
  const getMenu = () => {
    setspinning(true);
    systemmenulist({
      pageNum: 1,
      pageSize: 10000000,
      organizationType,
    }).then((res: any) => {
      // console.log(res.data.data);
      res.data.data.forEach(
        (item: { key: any; menuId: any; title: any; menuName: any }) => {
          // eslint-disable-next-line no-param-reassign
          item.key = item.menuId;
          // eslint-disable-next-line no-param-reassign
          item.title = item.menuName;
        },
      );
      const auth: any = [
        {
          id: 0,
          menuId: 0,
          menuType: 'M',
          value: 0,
          component_path: '',
          is_link: 'false',
          hidden: 'false',
          isFrame: 'false',
          visible: 'false',
          title: '零碳管理平台',
          kind: 0,
          ident: '1',
          orderNum: 1,
          status: 'true',
          menuName: '零碳管理平台',
          key: 0,
          children: filterListTree(res.data.data),
        },
      ];
      settreeData(auth);
      setspinning(false);
    });
  };
  useEffect(() => {
    if (organizationType !== '') {
      getMenu();
    } else {
      settreeData([]);
    }
  }, [organizationType]);
  const oncheck = (e: any, b: any) => {
    const arr = b.halfCheckedKeys.filter((item: number) => item !== 0);
    const newarr = e.concat(arr);
    // setmainkeys(arr.filter);
    form.setFieldsValue({
      ...form.getFieldsValue(),
      menuIds: newarr,
    });
    setcheckedKeys(e);
  };
  return (
    <Spin spinning={spinning}>
      <div className={style.addCon}>
        <Form
          form={form}
          className={style.addfromuser}
          labelAlign='left'
          labelCol={{ span: 2 }}
          onValuesChange={e => {
            if (e.organizationType) {
              setorganizationType(() => {
                return e.organizationType;
              });
            }
          }}
          onFinish={e => {
            // console.log(e, form.getFieldsValue());
            if (history.location.pathname === '/authentication/role/detail') {
              return history.push('/authentication/role');
            }
            // console.log('pppp');
            const url =
              history.location.pathname === '/authentication/role/edit'
                ? rolelistPUT
                : rolelistadd;
            const obj =
              history.location.pathname === '/authentication/role/edit'
                ? { ...e, roleId: history.location.search.split('?')[1] }
                : { ...e };

            console.log(mainkeys, obj.menuIds);
            // let arr = [...obj.menuIds];
            // arr.
            console.log(url, obj, mainkeys);
            url({ ...obj }).then((res: any) => {
              VerifyUtils.Toast('success', res.data.msg);
              history.go(-1);
            });
          }}
        >
          {addRoleForm(
            dictTypes,
            treeData,
            disable(),
            oncheck,
            checkedKeys,
          ).map((item: any) => {
            return (
              <Form.Item
                key={item.name}
                labelAlign='right'
                name={item.name}
                label={item.label}
                rules={[
                  ...item.require,
                  {
                    required: true,
                    message: `${item.label}不能为空 `,
                  },
                  {
                    pattern: /^\S*$/,
                    message: `请输入正确的${item.label}`,
                  },
                ]}
              >
                {item.render}
              </Form.Item>
            );
          })}
          <Form.Item className={style.addposition}>
            {history.location.pathname === '/authentication/role/detail' ? (
              <Button
                htmlType='submit'
                type='primary'
                onClick={() => history.push('/authentication/role')}
              >
                返回
              </Button>
            ) : (
              <Button htmlType='submit' type='primary'>
                保存
              </Button>
            )}
            <Button
              htmlType='reset'
              style={{
                display:
                  history.location.pathname === '/authentication/role/detail'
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
    </Spin>
  );
};
export default AddRole;
