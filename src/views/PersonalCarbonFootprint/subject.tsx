/*
 * @@description: 个人碳足迹
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2022-04-24 16:55:41
 * @LastEditors: qifeng qifeng@carbonstop.net
 * @LastEditTime: 2023-01-30 12:06:58
 */
import { Button, Form, Input, Modal } from 'antd';
import React, { useEffect, useState } from 'react';
import { useHistory } from 'react-router-dom';

import {
  listALLByDictTypeBatch,
  subjecteditSub,
  subjectselectOnex,
  subjectsubject,
} from '@/api/api';
import { IconFont } from '@/components/IconFont';
import VerifyUtils from '@/utils/verifty';

import style from './index.module.less';
import { EditableTable } from './tableCell';
import { addSubject, addSubList } from './tableJson';

export const AppContact = React.createContext<any>({});
const PersonSubject = () => {
  const [form] = Form.useForm();
  const [form2] = Form.useForm();
  const [codeindex] = useState([
    'A',
    'B',
    'C',
    'D',
    'E',
    'F',
    'G',
    'H',
    'I',
    'J',
  ]);
  const [edit, setEditTable] = useState<{
    title: string;
    obj: {
      optionsCode: string;
    };
  }>({
    title: '添加选项',
    obj: {
      optionsCode: '',
    },
  });
  const history = useHistory();
  const [addOption, setAddOption] = useState(false);
  const [subjectType] = useState([
    {
      name: 1,
      label: '单选题',
    },
    {
      name: 2,
      label: '多选题',
    },
  ]);
  const [question_bank, setquestion_bank] = useState<any[]>();
  const [tablelist, setTableList] = useState<any[]>([]);
  const getslist = (id: number) => {
    subjectselectOnex({ id }).then((res: any) => {
      form.setFieldsValue(res.data.data);
      res.data.data.options.forEach((item: any, index: any) => {
        // eslint-disable-next-line
        item.optionsCode = codeindex[index];
      });
      setTableList(res.data.data.options);
    });
  };
  useEffect(() => {
    listALLByDictTypeBatch({
      dictTypes: 'question_bank',
    }).then((res: any) => {
      const newArr: any[] = [];
      res.data?.data.question_bank.forEach((item: { dictLabel: any }) => {
        newArr.push({ name: item.dictLabel, label: item.dictLabel });
      });
      setquestion_bank(newArr);
    });
    if (history.location.search.split('?').length > 1) {
      getslist(Number(history.location.search.split('?')[1]));
    }
  }, []);
  const handleChange = (e: any, name: string) => {
    form.setFieldsValue({
      ...form.getFieldsValue(),
      [name]: e,
    });
  };
  const handleEdit = (e: any) => {
    setAddOption(true);
    form2.setFieldsValue({ ...e });
    setEditTable({
      title: '编辑选项',
      obj: e,
    });
  };

  return (
    <div className={style.subject}>
      <Form
        className={style.subject_form}
        form={form}
        onFinish={e => {
          if (tablelist.length === 0) {
            return VerifyUtils.Toast('info', '配置选项不能为空');
          }
          if (tablelist.length < 2) {
            return VerifyUtils.Toast('info', '配置选项至少要两项');
          }
          const obj =
            history.location.search === ''
              ? { ...e, options: tablelist }
              : {
                  ...e,
                  options: tablelist,
                  id: history.location.search.split('?')[1],
                };
          const url =
            history.location.search === '' ? subjectsubject : subjecteditSub;
          url({ ...obj }).then((res: any) => {
            if (res.data.code === 200) {
              VerifyUtils.Toast(
                'success',
                history.location.search === '' ? '新增成功' : '编辑成功',
              );
              history.go(-1);
            } else VerifyUtils.Toast('success', res.data.msg);
          });
        }}
      >
        {addSubject(
          subjectType,
          question_bank,
          handleChange,
          history.location.search !== '',
        ).map(item => (
          <Form.Item
            rules={[
              {
                required: true,
                message: `${item.label === '题干' ? '请输入' : '请选择'}${
                  item.label
                }`,
              },
              {
                pattern: /^\S*$/,
                message: `请输入正确的${item.label}`,
              },
            ]}
            labelCol={{ span: item.span }}
            className={
              item.label === '题目分类'
                ? `${item.class} ${style.marginLeft}`
                : item.class
            }
            name={item.name}
            label={item.label}
          >
            {item.type}
          </Form.Item>
        ))}
        <Form.Item
          name='options'
          className={style.threeName}
          style={{ marginBottom: '0px' }}
        >
          <span className={style.span}>
            <span className={style.require}>*</span>
            配置选项：
          </span>
        </Form.Item>
        <Form.Item className={style.subjectSub}>
          <Button
            htmlType='button'
            className={style.subcancel}
            onClick={() => history.go(-1)}
          >
            取消
          </Button>
          <Button type='primary' htmlType='submit'>
            确定
          </Button>
        </Form.Item>
      </Form>
      <AppContact.Provider value={{ tablelist, setTableList, codeindex }}>
        <EditableTable handleEdit={handleEdit} />
      </AppContact.Provider>
      <div
        className={style.addsub}
        onClick={() => {
          if (tablelist.length < 10) {
            setAddOption(true);
          } else VerifyUtils.Toast('info', '最多可增加10个选项');
        }}
      >
        <IconFont type='icon-icon-tianjia-1' />
        添加选项
      </div>
      <Modal
        open={addOption}
        title={edit.title}
        footer={null}
        onCancel={() => setAddOption(false)}
      >
        <Form
          form={form2}
          onFinish={e => {
            if (edit.title === '添加选项') {
              const type = codeindex[tablelist.length];
              setTableList(tablelist => [
                ...tablelist,
                { ...e, optionsCode: type },
              ]);
            } else {
              setTableList(tablelist => {
                const newObj = { ...e, optionsCode: edit.obj.optionsCode };
                const list = [...tablelist];
                list.forEach((item: any, index: number) => {
                  if (item.optionsCode === newObj.optionsCode) {
                    list[index] = { ...newObj };
                  }
                });
                return list;
              });
            }
            setEditTable({
              title: '添加选项',
              obj: {
                optionsCode: '',
              },
            });
            form2.resetFields();
            setAddOption(false);
          }}
        >
          {addSubList.map((item: any) => (
            <Form.Item
              name={item.name}
              rules={[
                {
                  required: true,
                  message: `${item.label}不允许为空`,
                },
                item.label === '选项内容'
                  ? {
                      pattern: /^\S*$/,
                      message: `请输入正确的${item.label}`,
                    }
                  : {},
                item.rules,
              ]}
              label={item.label}
            >
              <Input maxLength={item.len} />
            </Form.Item>
          ))}
          <Form.Item className={style.sendoption}>
            <Button
              htmlType='reset'
              className={style.cancel}
              onClick={() => setAddOption(false)}
            >
              取消
            </Button>
            <Button htmlType='submit' type='primary'>
              确定
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};
export default PersonSubject;
