/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { memo, useEffect, useState } from 'react';
import { Form, Input, Tree, Row, Col, Button } from 'antd';
import { useHistory } from 'react-router-dom';
import {
  apiGetTreeList,
  apiRoleAdd,
  apiRoleCheck,
  apiRoleEdit,
} from '@/api/api';
import { TreeAddForm } from '../routeAuth/service';
import VerifyUtils from '@/utils/verifty';

function AddOrEditRole() {
  const [form] = Form.useForm();
  const history = useHistory();
  const [checkedKeys, setCheckedKeys] = useState<string[]>([]);
  const [menuDate, getMenuDate] = useState<any[]>([]);
  const [halfCheck, setHalf] = useState<any[]>([]);
  const onCheck = (info: any, e: any): void => {
    console.log(info, e.halfCheckedKeys);
    setCheckedKeys(info);
    form.setFieldsValue({
      ...form.getFieldsValue(),
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      menuIds: info || [],
    });
    const arr: number[] = [];
    e.halfCheckedKeys.forEach((item: any) => {
      if (item !== '0-0') arr.push(item);
    });
    setHalf(arr);
  };

  const sortTreeByOrder = (arr: Array<TreeAddForm>) => {
    if (arr.length > 0) {
      arr.sort((obj1: TreeAddForm, obj2: TreeAddForm) => {
        const val = obj1.orderNum - obj2.orderNum;
        return val;
      });
    }
  };
  const formatToTree = (treeData: TreeAddForm[], key?: number | string) => {
    return treeData
      .filter(item => {
        const backF = item;
        if (!backF.parentId) {
          backF.parentId = 0;
        }
        return !key ? backF.parentId === 0 : backF.parentId === key;
      })
      .map(item => {
        const back = item;
        back.children = formatToTree(treeData, item.key);
        sortTreeByOrder(back.children);
        return back;
      });
  };
  const initTreeStructure = (treeData: TreeAddForm[]) => {
    return formatToTree(treeData);
  };
  const getApiGetTreeList = (id?: number | string) => {
    // eslint-disable-next-line @typescript-eslint/no-floating-promises
    apiGetTreeList({ status: '' }).then((res: any) => {
      const auth: TreeAddForm = {
        id: 0,
        menuId: 0,
        menuType: 'M',
        value: 0,
        component_path: '',
        is_link: 'false',
        hidden: 'false',
        isFrame: 'false',
        visible: 'false',
        title: '碳云',
        kind: 0,
        ident: '1',
        orderNum: 1,
        status: 'true',
        name: '碳云',
        key: '0-0',
        children: [],
      };
      auth.children = initTreeStructure(res.data.data);
      console.log(auth);
      sortTreeByOrder(auth.children);
      // 将每条数据加上0-0-x..的关系
      // console.log(formatToTreeKey(auth.children, '0'));
      getMenuDate([auth]);
      if (id) {
        apiRoleCheck(id).then((es: any) => {
          console.log(es);
          if (es.data.code === 500) VerifyUtils.Toast('info', res.data.msg);
          if (es.data.code === 200) {
            form.setFieldsValue({
              remark: es.data.data.remark,
              roleName: es.data.data.roleName,
              menuIds: es.data.data.keys,
            });
            setHalf(es.data.data.mainKeys);
            setCheckedKeys(es.data.data.keys);
            console.log(es.data, '789798798');
          }
        });
      }
    });
  };

  useEffect(() => {
    if (window.location.search.split('?id=').length > 1) {
      getApiGetTreeList(window.location.search.split('?id=')[1]);
    } else {
      getApiGetTreeList();
    }
    // console.log(window.location.search.split('?id='), '445454554');
  }, []);
  // eslint-disable-next-line no-console
  return (
    <div style={{ width: '100%', background: '#fff', padding: '16px' }}>
      <Row gutter={24}>
        <Col span={12}>
          <Form
            form={form}
            // validateTrigger='onChange'
            onFinishFailed={e => console.log(e)}
            onFinish={(e: any) => {
              console.log(e, halfCheck);
              // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
              // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
              // e.menuIds = e.menuIds.shift();
              e.menuIds.forEach((element: number | string, index: number) => {
                if (element === '0-0') e.menuIds.splice(index, 1);
              });
              if (window.location.search.split('?id=').length > 1) {
                apiRoleEdit({
                  ...e,
                  roleId: window.location.search.split('?id=')[1],
                  mainMenuIds: halfCheck,
                }).then((res: any) => {
                  if (res.data.code === 500)
                    VerifyUtils.Toast('info', res.data.msg);
                  if (res.data.code === 200) {
                    history.push('/auth/role');
                    VerifyUtils.Toast('success', '修改成功');
                  }
                });
              } else {
                console.log(e);
                apiRoleAdd({ ...e, mainMenuIds: halfCheck }).then(
                  (res: any) => {
                    if (res.data.code === 500)
                      VerifyUtils.Toast('info', res.data.msg);
                    if (res.data.code === 200) {
                      history.push('/auth/role');
                      VerifyUtils.Toast('success', '新增成功');
                    }
                  },
                );
              }
            }}
          >
            <Form.Item
              rules={[{ required: true, message: '角色名称不能为空' }]}
              name='roleName'
              label='角色名称'
            >
              <Input placeholder='请输入' maxLength={30} />
            </Form.Item>
            <Form.Item
              rules={[{ required: true, message: '角色描述不能为空' }]}
              name='remark'
              label='角色描述'
            >
              <Input.TextArea
                placeholder='最多输入100个字符'
                showCount
                maxLength={100}
                rows={4}
              />
            </Form.Item>
            <Form.Item
              rules={[{ required: true, message: '请选择权限' }]}
              name='menuIds'
              label='权限'
            >
              {menuDate?.length ? (
                <Tree
                  height={400}
                  style={{ marginTop: '6px' }}
                  checkable
                  defaultExpandAll
                  onCheck={onCheck} // 点击复选框触发
                  checkedKeys={{
                    checked: checkedKeys,
                    halfChecked: [],
                  }} // 选中复选框的树节点
                  treeData={menuDate} // treeNodes 数据
                />
              ) : (
                ''
              )}
            </Form.Item>
            <Row className='footerButton' gutter={24} justify='end'>
              <div className='Drawer-Btn'>
                <Button onClick={() => history.push('/auth/role')}>取消</Button>
                <Button
                  className='marginLeft20'
                  type='primary'
                  htmlType='submit'
                  onClick={() => {}}
                >
                  保存
                </Button>
              </div>
            </Row>
          </Form>
        </Col>
      </Row>
    </div>
  );
}

export default memo(AddOrEditRole);
