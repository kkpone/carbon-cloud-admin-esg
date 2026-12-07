import { Button, Form, Modal, Table } from 'antd';
import { useEffect, useMemo, useState } from 'react';
import { useHistory } from 'react-router-dom';
import {
  operatingRecordaddOperating,
  projectInspectqueryByPage,
} from '@/api/api';
import { apigetInfo } from '../auth/user/service';
import { authCulomn, ProductStatuslist, SearchAuth } from './authjson';
import style from './index.module.scss';

const Authentication = () => {
  const history = useHistory();
  const [loading, setloading] = useState(true);
  const [form] = Form.useForm();
  const [status] = useState([]);
  const [dataSource, setdataSource] = useState([]);
  const [collection, setcollection] = useState<any>({});
  const [showCollect, setshowCollect] = useState<any>(false);
  const [total, setTotal] = useState(0);
  const [page, setpage] = useState({
    pageSize: 10,
    current: 1,
  });
  const handleClick = (e: any, b: any) => {
    switch (e) {
      case 'url':
        return history.push(b);
      case 'handle':
        setcollection({ ...b });
        return setshowCollect(true);
      default:
    }
  };
  const getSearch = useMemo(() => {
    return SearchAuth(ProductStatuslist());
  }, [status]);
  const getprojectInspectqueryByPage = (obj: any) => {
    setloading(true);
    projectInspectqueryByPage(obj).then((res: any) => {
      // console.log(res.data.rows, res, 'total');
      setdataSource(res.data.rows);
      setTotal(res.data.total);
      setloading(false);
    });
  };
  useEffect(() => {
    getprojectInspectqueryByPage({
      pageNum: page.current,
      pageSize: page.pageSize,
    });
  }, []);
  return (
    <div className={style.authcon}>
      {/* 搜索 */}
      <Form
        className={style.searchForm}
        form={form}
        onFinish={e => {
          console.log(e);
          setpage({
            pageSize: 10,
            current: 1,
          });
          getprojectInspectqueryByPage({
            pageNum: page.current,
            pageSize: page.pageSize,
            ...e,
          });
        }}
      >
        {getSearch.map((item: any) => {
          return (
            <Form.Item name={item.name} label={item.label}>
              {item.hml}
            </Form.Item>
          );
        })}
        <Form.Item>
          <Button
            htmlType='submit'
            type='primary'
            className={`${style.search}${style.searchbtn}`}
          >
            查询
          </Button>
          <Button
            htmlType='reset'
            className={`${style.searchbtn}`}
            onClick={() => {
              setpage({
                pageSize: 10,
                current: 1,
              });
              getprojectInspectqueryByPage({
                pageNum: page.current,
                pageSize: page.pageSize,
              });
            }}
          >
            重置
          </Button>
        </Form.Item>
      </Form>
      <Table
        loading={loading}
        columns={authCulomn(handleClick)}
        dataSource={dataSource}
        pagination={{
          pageSize: page.pageSize,
          current: page.current,
          total,
          showSizeChanger: true,
          onChange: (e, size) => {
            if (page.current === e) {
              getprojectInspectqueryByPage({
                pageNum: page.current,
                pageSize: size,
                ...form.getFieldsValue(),
              });
              setpage({
                ...page,
                pageSize: size,
              });
            } else {
              getprojectInspectqueryByPage({
                pageNum: e,
                ...form.getFieldsValue(),
                pageSize: size,
              });
              setpage({
                current: e,
                pageSize: size,
              });
            }
            console.log(e, size);
          },
        }}
      />
      <Modal
        open={showCollect}
        title={collection?.itemlist?.label}
        onCancel={() => setshowCollect(false)}
        onOk={() => {
          apigetInfo().then((res: any) => {
            console.log(collection, {
              platform: '2',
              projectId: history.location.search.split('?')[1] || '',
              userName: res.data.user.userName,
              userId: res.data.user.userId,
              operatingFlag: collection?.itemlist.text,
              phoneNumber: res.data.user.phonenumber, // res.data.user.phonenumber
              status: collection?.itemlist.value,
            });
            operatingRecordaddOperating({
              platform: '2',
              projectId: collection?.recoedList.projectId,
              userName: res.data.user.userName,
              userId: res.data.user.userId,
              operatingFlag: collection?.itemlist.text,
              phoneNumber: res.data.user.phonenumber, // res.data.user.phonenumber
              status: collection?.itemlist.value,
            }).then(() => {
              setshowCollect(false);
              getprojectInspectqueryByPage({
                pageNum: page.current,
                pageSize: page.pageSize,
              });
            });
          });
        }}
      >
        <p>
          此操作不可撤销，{' '}
          {collection?.itemlist?.label.indexOf('确认') !== -1
            ? collection?.itemlist?.label
            : `确认${collection?.itemlist?.label}`}
          吗？
        </p>
      </Modal>
    </div>
  );
};
export default Authentication;
