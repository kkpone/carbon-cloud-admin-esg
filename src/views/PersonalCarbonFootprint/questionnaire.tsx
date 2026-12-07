/*
 * @@description:
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2022-12-20 15:12:39
 * @LastEditors: qifeng qifeng@carbonstop.net
 * @LastEditTime: 2023-01-30 13:59:11
 */
import { Button, Form, Input, Modal, Select, Table } from 'antd';
import { useEffect, useState } from 'react';
import { useHistory } from 'react-router-dom';

import {
  addQueries,
  editQueries,
  listALLByDictTypeBatch,
  questionnaireselectOne,
  subjectqueryByPage,
} from '@/api/api';
import { IconFont } from '@/components/IconFont';
import VerifyUtils from '@/utils/verifty';

import style from './index.module.less';
import { queColumns, queColumnsIndex } from './tableJson';

const { Option } = Select;
const Personquestionnaire = () => {
  const [form] = Form.useForm();
  const [formSearch] = Form.useForm();
  const [SearchForm, setSearchForm] = useState({});
  const [optiontype, setoptiontype] = useState<any[]>([]);
  const history = useHistory();
  const [shwoModal, setShowModal] = useState(false);
  const [showOrder, setshowOrder] = useState(false);
  const [orderIndex, setOrderIndex] = useState('');
  const [selectedRowKeysList, setselectedRowKeysList] = useState([]); // 问卷浮框选中id
  const [selectedRowKeys, setselectedRowKeys] = useState([]); // 问卷浮框选中id
  const [questionnaire, setquestionnaire] = useState([]);
  const [chanageQue, setsetshowOrder] = useState<any>({});
  const [listpage, setlistpage] = useState({
    page: 1,
    size: 10,
  });
  const [questionnaireTotal, setquestionnaireTotal] = useState(0);
  const [finallist, setfinallist] = useState([]);
  const [finalTotal, setfinalTotal] = useState(0);
  const [questionnairePage, setquestionnairePage] = useState({
    page: 1,
    size: 10,
  });
  const rowSelection = {
    selectedRowKeys,
    hideSelectAll: false,
    preserveSelectedRowKeys: true,
    onChange: (e: any, b: any) => {
      const list: any[] = [];
      b.forEach((item: any) => {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        if (item) list.push(item);
      });

      const newlist = [...finallist, ...list];
      const listfinal: any[] = [];
      e.forEach((element: any) => {
        newlist.forEach((item: any) => {
          if (element === item.id) listfinal.push(item);
        });
      });
      const obj: { [key: string]: boolean } = {};
      const listData = listfinal.reduce((item, next) => {
        if (!obj[next.id]) {
          item.push(next);
          obj[next.id] = true;
        }
        return item;
      }, []);
      const lists: any[] = [...finallist];

      lists.forEach(item => {
        listData.forEach((element: { suId: any; orderNum: any }) => {
          // eslint-disable-next-line no-param-reassign
          if (item.suId === element.suId) element.orderNum = item.orderNum;
        });
      });
      setselectedRowKeysList(listData);

      setselectedRowKeys(e);
    },
  };
  const chanage = (e: any, b: any) => {
    setsetshowOrder(b);
    if (e === 'chanage') {
      setshowOrder(true);
      setOrderIndex(b.orderNum);
    } else {
      const tablelist = [...finallist];
      const selectid: never[] = [];
      tablelist.forEach(
        (
          item: {
            id: never;
          },
          index: number,
        ) => {
          if (item.id === b.id) {
            tablelist.splice(index, 1);
          }
        },
      );
      tablelist.forEach((item: { id: never }) => {
        selectid.push(item.id);
      });
      tablelist.sort((a: any, b: any) => a.orderNum - b.orderNum);
      setselectedRowKeys(selectid);
      setselectedRowKeysList(tablelist);
      setfinallist(tablelist);
    }
  };
  const getsubjectqueryByPage = (e: any) => {
    subjectqueryByPage({ ...e }).then((res: any) => {
      res.data.data.rows.forEach((item: any) => {
        // eslint-disable-next-line
        item.suId = item.id;
      });
      setquestionnaire(res.data.data.rows);
      setquestionnaireTotal(res.data.data.total);
    });
  };
  const getEditlit = () => {
    questionnaireselectOne({
      id: history.location.search.split('?')[1],
      page: 1,
      size: 100,
    }).then((res: any) => {
      form.setFieldsValue({ ...res.data.data });
      const selectid: never[] = [];
      res.data.data.subs.forEach((item: { suId: never; id: never }) => {
        // eslint-disable-next-line no-param-reassign
        item.id = item.suId;
        selectid.push(item.suId);
      });
      setselectedRowKeys(selectid);
      setfinallist(res.data.data.subs);
      setfinalTotal(res.data.data.total);
      // setselectedRowKeysTable(selectid);
      setselectedRowKeysList(res.data.data.subs);
    });
  };

  const getsetoptiontype = () => {
    listALLByDictTypeBatch({
      dictTypes: 'question_bank',
    }).then((res: any) => {
      const newArr: any[] = [];
      res.data?.data.question_bank.forEach((item: { dictLabel: any }) => {
        newArr.push({ name: item.dictLabel, label: item.dictLabel });
      });
      setoptiontype(newArr);
    });
  };
  useEffect(() => {
    getsubjectqueryByPage({ ...SearchForm, ...questionnairePage });
  }, [questionnairePage, SearchForm]);
  useEffect(() => {
    if (history.location.search !== '') {
      getEditlit();
    }
    getsetoptiontype();
  }, []);
  return (
    <div className={style.searchPerson}>
      <Form
        form={form}
        onFinish={e => {
          if (finallist.length === 0) {
            return VerifyUtils.Toast('info', '请至少添加一道题目');
          }
          if (finallist.length > 100) {
            return VerifyUtils.Toast('info', '最多可添加100道题目');
          }
          const tablelist = [...finallist];
          let singleSelection = 0;
          let multipleChoice = 0;
          tablelist.forEach((item: any) => {
            if (Number(item.suType) === 1) {
              singleSelection += 1;
            }
            if (Number(item.suType) === 2) {
              multipleChoice += 1;
            }
          });
          const url = history.location.search === '' ? addQueries : editQueries;
          const obj = {
            ...e,
            subs: finallist,
            multipleChoice,
            singleSelection,
            id:
              history.location.search.split('?').length > 0
                ? history.location.search.split('?')[1]
                : '',
          };
          if (history.location.search === '') delete obj.id;
          url({ ...obj })
            .then((res: any) => {
              if (res.data.code === 200) {
                VerifyUtils.Toast(
                  'info',
                  history.location.search === '' ? '新增成功' : '编辑成功',
                );
                history.go(-1);
              } else {
                VerifyUtils.Toast('info', res.data.msg);
              }
            })
            .catch(err => {
              // eslint-disable-next-line
              console.log(err);
            });
        }}
      >
        <Form.Item
          label='问卷名称'
          rules={[
            { required: true, message: '请输入问卷名称' },
            {
              pattern: /^\S*$/,
              message: '请输入正确的问卷名称',
            },
          ]}
          name='questionnaireName'
        >
          <Input maxLength={30} className={style.addipt} />
        </Form.Item>
        <Form.Item
          label='版本标识'
          name='questionnaireCode'
          rules={[
            { required: true, message: '请输入版本标识' },
            {
              pattern: /^[A-Za-z0-9_]*$/g,
              message: '请输入数字、字母或下划线',
            },
            {
              pattern: /^\S*$/,
              message: '请输入正确的版本标识',
            },
          ]}
        >
          <Input
            maxLength={30}
            className={style.addipt}
            disabled={
              history.location.pathname ===
              '/Personalcarbonfootprint/questionnaire/edit'
            }
          />
        </Form.Item>
        <Form.Item
          label={
            <span>
              <span style={{ color: '#ff4d4f', marginRight: '4px' }}>*</span>
              添加题目
            </span>
          }
          name='subs'
        >
          <div className={style.flex}>
            <Button
              type='link'
              htmlType='button'
              className={style.addbtn}
              style={{ marginBottom: '20px' }}
              onClick={() => {
                setShowModal(true);
              }}
            >
              <IconFont type='icon-icon-xincengmoren' /> 添加题目
            </Button>
          </div>
          <Table
            columns={queColumns(chanage)}
            bordered
            dataSource={finallist}
            pagination={{
              pageSize: listpage.size,
              current: listpage.page,
              total: finalTotal,
              onChange: (page, size) => {
                setlistpage({
                  page,
                  size,
                });
              },
            }}
          />
        </Form.Item>
        {/* 添加题目的弹窗 */}
        <Modal
          open={shwoModal}
          width='1000px'
          onCancel={() => setShowModal(false)}
          title='添加题目'
          footer={[
            <Button
              key='back'
              htmlType='button'
              onClick={() => {
                const list = [...finallist];
                const selectkey: never[] = [];
                list.forEach((item: { suId: never }) => {
                  selectkey.push(item.suId);
                });
                setselectedRowKeysList(list);
                setselectedRowKeys(selectkey);
                setShowModal(false);
                setquestionnairePage({
                  page: 1,
                  size: 10,
                });
              }}
            >
              取消
            </Button>,
            <Button
              type='primary'
              htmlType='button'
              onClick={() => {
                const tableList = [...selectedRowKeysList];
                tableList.forEach((item: any, index: number) => {
                  if (!item.orderNum) {
                    // eslint-disable-next-line
                    item.orderNum = index;
                  }
                  // eslint-disable-next-line
                  item.suId = item.id;
                });
                tableList.sort((a: any, b: any) => a.orderNum - b.orderNum);
                setfinallist(tableList);
                setfinalTotal(tableList.length);
                setquestionnairePage({
                  page: 1,
                  size: 10,
                });
                setShowModal(false);
              }}
            >
              确定
            </Button>,
          ]}
        >
          <Form
            form={formSearch}
            className={style.searchque}
            onFinish={e => {
              setSearchForm(e);
              setquestionnairePage({
                page: 1,
                size: 10,
              });
            }}
          >
            <Form.Item label='题干' name='topic'>
              <Input placeholder='请输入' />
            </Form.Item>
            <Form.Item label='题目类型' name='suType'>
              <Select>
                <Option value='1'>单选题</Option>
                <Option value='2'>多选题</Option>
              </Select>
            </Form.Item>
            <Form.Item label='题目分类' name='suClassify'>
              <Select>
                {optiontype.map(Element => (
                  <Option value={Element.name}>{Element.name}</Option>
                ))}
              </Select>
            </Form.Item>
            <Form.Item>
              <Button
                htmlType='submit'
                type='primary'
                style={{ marginRight: '10px' }}
              >
                查询
              </Button>
              <Button
                htmlType='reset'
                onClick={() => {
                  setSearchForm({});
                  setquestionnairePage({
                    page: 1,
                    size: 10,
                  });
                }}
              >
                重置
              </Button>
            </Form.Item>
          </Form>
          <div>
            <Table
              rowKey='id'
              rowSelection={rowSelection}
              columns={queColumnsIndex(selectedRowKeysList.length)}
              scroll={{ y: 240 }}
              dataSource={questionnaire}
              pagination={{
                total: questionnaireTotal,
                pageSize: questionnairePage.size,
                current: questionnairePage.page,
                onChange: (page, size) => {
                  setquestionnairePage({
                    page,
                    size,
                  });
                },
              }}
            />
          </div>
        </Modal>
        {/* 修改排序的弹窗 */}
        <Modal
          open={showOrder}
          title='修改排序'
          onCancel={() => setshowOrder(false)}
          footer={[
            <Button
              key='back'
              htmlType='button'
              onClick={() => setshowOrder(false)}
            >
              取消
            </Button>,
            <Button
              type='primary'
              htmlType='button'
              onClick={() => {
                // setshowOrder(false);
                const reg = /^((?!0)\d{1,5}|100000|0)$/;
                if (!reg.test(orderIndex))
                  VerifyUtils.Toast('info', '请输入0-100000之间的整数');
                else {
                  const tablelist = [...selectedRowKeysList];
                  tablelist.forEach((item: any) => {
                    if (item.id === chanageQue.id) {
                      // eslint-disable-next-line
                      item.orderNum = orderIndex;
                    }
                  });
                  tablelist.sort((a: any, b: any) => a.orderNum - b.orderNum);
                  setfinallist(tablelist);
                  setshowOrder(false);
                }
              }}
            >
              确定
            </Button>,
          ]}
        >
          <div>
            <span>请输入0-100000之间的整数，数值越小，排序越靠前</span>
            <div>
              <Input
                placeholder='请输入0-100000之间的整数'
                className={style.input}
                value={orderIndex}
                onInput={e => {
                  setOrderIndex(e.currentTarget.value);
                }}
              />
            </div>
          </div>
        </Modal>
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
    </div>
  );
};
export default Personquestionnaire;
