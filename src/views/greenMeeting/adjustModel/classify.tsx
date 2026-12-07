/*
 * @@description:
 * @Author: 李星辰 xingchen@carbonstop.net
 * @Date: 2022-05-20 10:38:30
 * @LastEditors: 李星辰 xingchen@carbonstop.net
 * @LastEditTime: 2023-02-06 18:35:13
 */
import {
  Button,
  Form,
  Input,
  InputNumber,
  Modal,
  Popconfirm,
  Table,
} from 'antd';
import { ColumnsType } from 'antd/lib/table';
import { ReactElement, useEffect, useState } from 'react';

import { IconFont } from '@/components/IconFont';
import useSyncCallback from '@/utils/useSyncCallback';
import { Toast } from '@/utils/verifty';

import style from '../index.module.scss';
import {
  apitplModelClassList,
  apitplModelClassAdd,
  apitplModelClassEdit,
  apitplModelClassDelete,
} from '../service';

interface Column {
  classifyName: any;
  classId: number;
  parentId: number;
  className: string;
  accessTime: string;
  inputOne: string | null;
  inputTwo: string | null;
  inputThree: string | null;
}
function MenuManage(): ReactElement {
  const [tableList, setTableList] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [visible, setVisible] = useState(false);
  const [classifyLevel, setClassifyLevel] = useState(1);
  const [firstName, setFirstName] = useState('');
  const [isEidt, setIsEidt] = useState(false);
  const [modelId, setModelId] = useState('');
  const [firstId, setFirstId] = useState(0);
  const [info, setInfo] = useState<any>();
  const [form] = Form.useForm();
  const [flatList, setFlatList] = useState<any>();
  const listToTree = (list: string | any[]) => {
    const map: any = {};
    let node;
    const tree = [];
    let i;
    // eslint-disable-next-line no-plusplus
    for (i = 0; i < list.length; i++) {
      // eslint-disable-next-line
      list[i].children = [];
      // eslint-disable-next-line
      list[i].key = i;
      map[list[i].classId] = list[i];
    }
    for (i = 0; i < list.length; i += 1) {
      // eslint-disable-next-line
      list[i].key = 1000 + i;
      node = list[i];
      if (node.parentId !== 0) {
        map[node.parentId].children.push(node);
      } else {
        tree.push(node);
      }
    }
    return tree;
  };
  const getList = async () => {
    setLoading(true);
    try {
      setLoading(false);
      const modelId =
        new URLSearchParams(window.location.search).get('id') || '0';
      setModelId(modelId);
      const res = await apitplModelClassList({ page: 1, size: 10000, modelId });
      setFlatList(res.data.data.rows);
      const list = listToTree(res.data.data.rows);
      list.forEach(item => {
        if (!item.children.length) {
          // eslint-disable-next-line
          delete item.children;
        } else {
          item.children.forEach((ite: any) => {
            if (!ite.children.length) {
              // eslint-disable-next-line
              delete ite.children;
            }
          });
        }
      });
      setTableList([...list]);
      setInfo(res.data.data.obj);
      // eslint-disable-next-line no-empty
    } finally {
    }
  };
  const UseSyncCallbackFn = useSyncCallback(getList);
  const deleteClass = (classId: number) => {
    const formData = new FormData();
    formData.append('classId', String(classId));
    apitplModelClassDelete(formData).then(
      (res: any) => {
        if (res.data.code === 200) {
          Toast('success', '删除成功');
          UseSyncCallbackFn();
        }
      },
      () => {},
    );
  };

  useEffect(() => {
    UseSyncCallbackFn();
  }, []);

  const columns: ColumnsType<Column> = [
    {
      title: '分类名称',
      dataIndex: 'className',
      render: (text: string) => <div className={style.downUpIcon}>{text}</div>,
    },
    {
      title: '排序',
      dataIndex: 'orderNum',
      // width: '50px',
      render: (text: string, record) => {
        if (record.parentId) {
          const firstObj = tableList.find(
            item => item.classId === record.parentId,
          );
          return (
            <p>
              {firstObj?.orderNum}-{text}
            </p>
          );
        }
        return <p>{text}</p>;
      },
    },
    {
      title: '操作',
      dataIndex: 'address',
      key: 'address',
      // width: '200px',
      render: (text: string, record) => (
        <>
          {record.parentId ? (
            <>
              <Button
                type='link'
                onClick={() => {
                  const firstObj = tableList.find(
                    item => item.classId === record.parentId,
                  );
                  setVisible(true);
                  setIsEidt(true);
                  form.setFieldsValue(record);
                  setClassifyLevel(2);
                  setFirstName(firstObj.className);
                  setFirstId(firstObj.classId);
                }}
              >
                编辑
              </Button>
              <Popconfirm
                title='此操作将永久删除该分类，同时删除排放源数据，是否继续?'
                onConfirm={() => deleteClass(record.classId)}
                onCancel={() => {}}
                okText='确定'
                cancelText='取消'
              >
                <Button type='link'>删除</Button>
              </Popconfirm>
            </>
          ) : (
            <>
              <Button
                type='link'
                style={{ color: '#1C94ED' }}
                onClick={() => {
                  setClassifyLevel(2);
                  setIsEidt(false);
                  setVisible(true);
                  setFirstId(record.classId);
                  form.setFieldsValue({ classId: record.classId });
                  setFirstName(record.className);
                }}
              >
                新增二级分类
              </Button>
              <Button
                type='link'
                onClick={() => {
                  setVisible(true);
                  setIsEidt(true);
                  setClassifyLevel(1);
                  form.setFieldsValue(record);
                  setFirstId(0);
                }}
              >
                编辑
              </Button>
              <Popconfirm
                title='此操作将永久删除该分类, 同时也删除下级分类，是否继续?'
                onConfirm={() => deleteClass(record.classId)}
                onCancel={() => {}}
                okText='确定'
                cancelText='取消'
              >
                <Button type='link'>删除</Button>
              </Popconfirm>
            </>
          )}
        </>
      ),
    },
  ];
  // 弹窗
  const renderModal = () => (
    <Modal
      title={`${isEidt ? '编辑' : '新增'}${
        classifyLevel === 1 ? '一' : '二'
      }级分类`}
      open={visible}
      onOk={() => {
        form.validateFields().then(
          () => {
            const className = form.getFieldValue('className');
            const classId = form.getFieldValue('classId');
            if (classId) {
              const index = flatList.findIndex(
                (item: any) => item.classId === classId,
              );
              flatList.splice(index, 1);
            }
            if (
              flatList.filter((item: any) => item.className === className)
                .length
            ) {
              Toast('warn', '分类名称重复');

              return;
            }

            const api = isEidt ? apitplModelClassEdit : apitplModelClassAdd;
            const params = {
              modelId,
              className,
              orderNum: form.getFieldValue('orderNum'),
              parentId: firstId,
            };

            if (isEidt) {
              Object.assign(params, {
                classId: form.getFieldValue('classId'),
              });
            }

            // return;
            api(params).then(
              (res: any) => {
                if (res.data.code === 200) {
                  Toast('success', '添加成功');
                  UseSyncCallbackFn();
                }
              },
              () => {},
            );
            setVisible(false);
            form.resetFields();
          },
          () => {},
        );
      }}
      onCancel={() => {
        setVisible(false);
        form.resetFields();
      }}
      width={400}
    >
      {classifyLevel === 2 ? (
        <div className={style.firstClassName}>一级分类：{firstName}</div>
      ) : (
        ''
      )}
      <Form
        className={style.formBox}
        form={form}
        labelCol={{ span: 6 }}
        wrapperCol={{ span: 16 }}
      >
        <Form.Item
          rules={[{ required: true, message: '请填写分类名称' }]}
          label='分类名称'
          name='className'
        >
          <Input style={{ width: '280px' }} />
        </Form.Item>

        <Form.Item
          rules={[{ required: true, message: '请填写排序' }]}
          label='排序'
          name='orderNum'
        >
          <InputNumber style={{ width: '280px' }} />
        </Form.Item>
      </Form>
    </Modal>
  );
  // 表格改变
  return (
    <div className={style.outterBox}>
      <div
        className={style.topWord}
        style={{ justifyContent: 'space-between' }}
      >
        <div className={style.topWord}>
          <p>模型名称：{info?.modelName}</p>
          <p>模型类别：{info?.modelType === '0' ? '通用' : '定制'}</p>
          <p>组织名称：{info?.companyName || '--'}</p>
          <p>组织编号：{info?.companyNum || '--'}</p>
        </div>
        <Button
          type='link'
          onClick={() => {
            setClassifyLevel(1);
            setFirstId(0);
            setIsEidt(false);
            setVisible(true);
          }}
          icon={<IconFont type='icon-icon-tianjia' />}
        >
          新增一级分类
        </Button>
      </div>
      <div>
        <Table
          bordered
          loading={loading}
          columns={columns}
          dataSource={tableList}
          pagination={false}
        />
      </div>
      {renderModal()}
      <div className={style.saveBtn}>
        <Button
          style={{ marginRight: '10px' }}
          onClick={() => window.history.go(-1)}
        >
          返回
        </Button>
      </div>
    </div>
  );
}

export default MenuManage;
