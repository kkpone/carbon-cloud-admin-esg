import { Button, Form, Modal, Tree } from 'antd';
import { Key } from 'antd/es/table/interface';
// import { EventDataNode } from 'antd/lib/tree';
import { useEffect, useState } from 'react';
import VerifyUtils from '@/utils/verifty';
import Permission from '@/utils/permission';
import {
  listALLByDictTypeBatch,
  systemmenu,
  systemmenuDelete,
  systemmenulist,
  systemmenuput,
} from '@/api/api';
import style from './index.module.scss';
import {
  filterListTree,
  permissionList,
  permissionListFace,
} from './indexjson';

const WinPermission = () => {
  const [treeData, settreeData] = useState([{}]);
  const [dictTypes, setdictTypes] = useState([]);
  const [changeText, setchangeText] = useState('');
  const [CheckObj, setCheckObj] = useState<any>({});
  const [changeDis, setchangeDis] = useState(true);
  const [showDelete, setshowDelete] = useState(false);
  const [checkKey, setCheckKey] = useState<Key[]>(['0-0']);
  const [form] = Form.useForm();
  const [edittitle, setedittitle] = useState('权限详情');
  const getlistALLByDictTypeBatch = () => {
    listALLByDictTypeBatch({
      dictTypes: 'industry',
    }).then((res: any) => {
      // console.log(res.data.data.industry);
      setdictTypes(res.data.data.industry);
    });
  };
  const getlist = () => {
    systemmenulist({ pageNum: 1, pageSize: 10000000 }).then((res: any) => {
      // console.log(filterListTree(res.data.data));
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
          status: 0,
          menuName: '零碳管理平台',
          key: '0-0',
          children: filterListTree(res.data.data),
        },
      ];
      let list;
      if (Object.keys(CheckObj).length > 0) {
        list = res.data.data.filter(
          (item: any) => item.menuId === CheckObj.menuId,
        );
      }
      setCheckObj(Object.keys(CheckObj).length > 0 ? list[0] : auth[0]);
      form.setFieldsValue(Object.keys(CheckObj).length > 0 ? list : auth[0]);
      setchangeText('');
      //   setCheckKey([0]);
      settreeData(auth);
    });
  };
  useEffect(() => {
    getlistALLByDictTypeBatch();
    getlist();
  }, []);
  const handleClick = (e: string) => {
    setchangeText(e);
    switch (e) {
      case 'delete':
        setshowDelete(true);
        setchangeText('');
        return '';
      case 'add':
        setedittitle('新增权限');
        return form.resetFields();
      case 'edit':
        // console.log(CheckObj);
        // setCheckObj({
        //   ...CheckObj[0],
        //   organizationType:
        //     CheckObj.organizationType === undefined
        //       ? form.getFieldValue('organizationType')
        //       : CheckObj.organizationType,
        // });
        setedittitle('编辑权限');
        return form.setFieldsValue({
          ...CheckObj,
          organizationType: CheckObj?.organizationType?.split(','),
        });
      default:
    }
  };
  const submitList = (e: permissionListFace['subobj']) => {
    // console.log(e, CheckObj, changeText);
    // let a = 0;
    // if (a > 0) {
    const url = changeText === 'add' ? systemmenu : systemmenuput;
    const obj =
      changeText === 'add'
        ? {
            parentId: CheckObj.menuId,
            parentName: CheckObj.menuName,
          }
        : {
            menuId: CheckObj.menuId,
            parentId: CheckObj.parentId,
            parentName: CheckObj.parentName,
          };
    url({
      ...e,
      organizationType: e.organizationType?.join(','),
      ...obj,
    }).then((res: any) => {
      // console.log(res);
      VerifyUtils.Toast('success', res.data.msg);
      getlist();
    });
    // }
  };
  const hmlText = (
    item:
      | {
          label: string;
          name: string;
          require: boolean;
          rules: { pattern?: undefined; message?: undefined };
          hml: JSX.Element;
        }
      | {
          label: string;
          name: string;
          require: boolean;
          rules: { pattern: RegExp; message: string };
          hml: JSX.Element;
        },
  ) => {
    if (item.label === '权限类型') {
      // let list = [
      //   {
      //     name: 'M',
      //     text: '目录权限',
      //   },
      //   {
      //     name: 'C',
      //     text: '菜单权限',
      //   },
      //   {
      //     name: 'F',
      //     text: '按钮权限',
      //   },
      // ];
      // list.filter(
      //   (item: { name: string }) => item.name === form.getFieldValue(item.name),
      // );
      // console.log(list, form.getFieldValue(item.name), '8888');
      // eslint-disable-next-line no-nested-ternary
      return form.getFieldValue(item.name) === 'M'
        ? '目录权限'
        : form.getFieldValue(item.name) === 'F'
        ? '按钮权限'
        : '菜单权限';
    }
    if (item.label === '启用/禁用') {
      return Number(form.getFieldValue(item.name)) === 0 ? '启用' : '禁用';
    }
    if (item.label === '组织类型') {
      // console.log(form.getFieldValue(item.name));
      // eslint-disable-next-line no-nested-ternary
      return form.getFieldValue(item.name) === undefined
        ? form.getFieldValue(item.name)
        : typeof form.getFieldValue(item.name) === 'string'
        ? form.getFieldValue(item.name)
        : form.getFieldValue(item.name).join(',');
    }
    return form.getFieldValue(item.name);
  };
  return (
    <div className={style.permissions}>
      <div className={style.permissions_line}>
        <div className={style.permissions_btn}>
          <Permission flag='authentication:Permissions:delete'>
            <Button
              type='primary'
              onClick={() => handleClick('delete')}
              disabled={changeDis}
            >
              删除权限
            </Button>
          </Permission>
          <Permission flag='authentication:Permissions:edit'>
            <Button
              type='primary'
              onClick={() => handleClick('edit')}
              disabled={changeDis}
            >
              编辑权限
            </Button>
          </Permission>
          <Permission flag='authentication:Permissions:add'>
            <Button type='primary' onClick={() => handleClick('add')}>
              新增权限
            </Button>
          </Permission>
        </div>
        {treeData.length > 0 ? (
          <Tree
            treeData={treeData}
            defaultExpandAll
            height={900}
            autoExpandParent
            selectedKeys={checkKey}
            onSelect={(e, b: { node: any }) => {
              console.log(e, b.node);
              setchangeDis(e[0] === '0-0');
              if (e.length > 0) setCheckKey(e);
              form.setFieldsValue(b.node);
              setCheckObj(b.node);
              setchangeText('');
              setedittitle('权限详情');
            }}
            className={style.permission_tree}
          />
        ) : (
          ''
        )}
      </div>
      <div className={style.permission_detail}>
        <div className={style.title}>{edittitle}</div>
        <Form
          className={changeText === '' ? style.fromlistCheck : style.fromlist}
          form={form}
          onFinish={submitList}
        >
          {permissionList(dictTypes, changeText).map((item: any) => {
            return changeText === '' ? (
              <div className={style.chanagetext}>
                <span>{item.label}：</span>
                <span className={style.textsub}>{hmlText(item)}</span>
              </div>
            ) : (
              <Form.Item
                labelAlign='right'
                name={item.name}
                key={item.name}
                label={item.label}
                rules={[
                  {
                    required: item.require,
                    message: ` `,
                  },
                  //   {
                  //     pattern: /^\S*$/,
                  //     message: `请输入正确的${item.label}`,
                  //   },
                  () => ({
                    validator(rule, value) {
                      const reg = /^\S*$/;
                      if (!reg.test(value)) {
                        return Promise.reject(
                          new Error(`请输入正确的${item.label}`),
                        );
                      }
                      if (
                        (value === '' && item.require) ||
                        (value === undefined && item.require)
                      ) {
                        return Promise.reject(
                          new Error(`${item.label}不能为空`),
                        );
                      }
                      if (
                        item.rules.pattern &&
                        !item.rules.pattern.test(value)
                      ) {
                        return Promise.reject(new Error(item.rules.message));
                      }
                      // if(item.require)
                      return Promise.resolve();
                    },
                  }),
                  //   item.rules,
                ]}
              >
                {changeText === '' ? hmlText(item) : item.hml}
              </Form.Item>
            );
          })}
          <Form.Item
            className={style.formlist_btn}
            style={{ opacity: changeText === '' ? 0 : 1 }}
          >
            <Button onClick={() => setchangeText('')}>取消</Button>
            <Button type='primary' htmlType='submit'>
              保存
            </Button>
          </Form.Item>
        </Form>
      </div>
      <Modal
        title='系统提示'
        open={showDelete}
        width={450}
        onOk={() => {
          // console.log(CheckObj);
          systemmenuDelete(CheckObj.menuId).then((res: any) => {
            VerifyUtils.Toast('success', res.data.msg);
            setshowDelete(false);
            getlist();
          });
        }}
        onCancel={() => setshowDelete(false)}
      >
        <p className={style.deltext}>此操作将永久删除该权限, 是否继续?</p>
      </Modal>
    </div>
  );
};
export default WinPermission;
