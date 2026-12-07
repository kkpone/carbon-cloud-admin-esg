/*
 * @@description:
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2022-04-24 16:55:41
 * @LastEditors: qifeng qifeng@carbonstop.net
 * @LastEditTime: 2023-01-30 14:02:20
 */
import { Button, Form, Table } from 'antd';
import { useCallback, useEffect, useState } from 'react';
import { useHistory } from 'react-router-dom';
import Permission from '@/utils/permission';
import {
  listALLByDictTypeBatch,
  queryQuestionnairesByPage,
  subjectdeleteSub,
  subjectqueryByPage,
} from '@/api/api';
import style from './index.module.less';
import { PersonInput, PersonSelct, SearchPerson } from './tableJson';

const PersonTable = () => {
  const history = useHistory();
  const [form] = Form.useForm();
  const [optiontype, setoptiontype] = useState<any[]>([]);
  const [pageSize, setPageSize] = useState({
    page: 1,
    size: 10,
  });
  const [total, setTotal] = useState(0);
  const [dateSource, setDateSource] = useState([]);
  const getlist = useCallback(
    (obj: any) => {
      const url =
        searchList().id === '题目管理'
          ? subjectqueryByPage
          : queryQuestionnairesByPage;
      url(obj).then((res: any) => {
        setDateSource(res.data.data.rows);
        setTotal(res.data.data.total);
      });
    },
    [pageSize],
  );
  const DeleteList = (e: any) => {
    const url = subjectdeleteSub;
    // }
    url({ id: e.id }).then(() => {
      setPageSize({
        page: 1,
        size: 10,
      });
      getlist({ ...pageSize, ...form.getFieldsValue() });
    });
  };
  const EditList = (e: any) => {
    history.location.pathname === '/Personalcarbonfootprint/questionnaire'
      ? history.push(`/Personalcarbonfootprint/questionnaire/edit?${e.id}`)
      : history.push(`/Personalcarbonfootprint/subject/edit?${e.id}`);
  };
  const handleEdit = (e: string, b: any) => {
    switch (e) {
      case '删除':
        return DeleteList(b);
      case '编辑':
        return EditList(b);
      default:
        return '';
    }
  };
  const searchList = () => {
    const url = history.location.pathname;
    const list = SearchPerson(handleEdit, optiontype).filter(
      item => item.url === url,
    );
    return list[0];
  };

  const getsetoptiontype = () => {
    listALLByDictTypeBatch({
      dictTypes: 'question_bank',
    }).then(res => {
      const newArr: any[] = [];
      res.data?.data.question_bank.forEach((item: { dictLabel: any }) => {
        newArr.push({ name: item.dictLabel, label: item.dictLabel });
      });
      setoptiontype(newArr);
    });
  };
  useEffect(() => {
    getsetoptiontype();
  }, []);
  useEffect(() => {
    getlist({ ...form.getFieldsValue(), ...pageSize });
  }, [pageSize]);
  return (
    <div className={style.searchPerson}>
      <Form
        form={form}
        className={style.searchfrom}
        onFinish={e => {
          setPageSize({
            page: 1,
            size: 10,
          });
          getlist({ ...e, page: 1, size: 10 });
        }}
      >
        {searchList().list.map((item: any) => {
          return (
            <Form.Item name={item.name} label={item.label}>
              {item.type === 'input' ? PersonInput : PersonSelct(item.val)}
            </Form.Item>
          );
        })}
        <Form.Item className={style.sublist}>
          <Button htmlType='submit' type='primary' className={style.search}>
            查询
          </Button>
          <Button
            htmlType='reset'
            onClick={() => {
              setPageSize({
                page: 1,
                size: 10,
              });
              form.resetFields();
              getlist({ page: 1, size: 10 });
            }}
          >
            重置
          </Button>
        </Form.Item>
      </Form>
      <div className={style.addbtn}>
        <Permission flag={searchList().adddPersinon}>
          <Button
            type='primary'
            onClick={() => history.push(searchList().addUrl)}
          >
            {searchList().addtext}
          </Button>
        </Permission>
      </div>
      <Table
        columns={searchList().columns}
        dataSource={dateSource}
        pagination={{
          pageSize: pageSize.size,
          current: pageSize.page,
          total,
          showSizeChanger: true,
          onChange: (page, size) => {
            if (page === pageSize.page) {
              setPageSize({
                page: 1,
                size,
              });
            } else {
              setPageSize({
                page,
                size,
              });
            }
          },
        }}
      />
    </div>
  );
};

export default PersonTable;
