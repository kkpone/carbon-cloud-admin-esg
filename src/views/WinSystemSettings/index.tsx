import { Button, Form, Table } from 'antd';
import { useEffect, useMemo, useState } from 'react';
import { useHistory } from 'react-router-dom';
import { searFormWin } from './indexjson';
import style from './index.module.scss';
import Permission from '@/utils/permission';

const WinSystemSettings = () => {
  const history = useHistory();
  const [form] = Form.useForm();
  const [page, setpage] = useState({
    pageNum: 1,
    pageSize: 10,
  });
  const [loading, setloading] = useState(true);
  const [datasource, setDataSource] = useState([]);
  const [total, settotal] = useState(0);
  const [searchfromlist, setsearchform] = useState({});
  const [opertime, setopertime] = useState<string[] | []>([]);
  const handle = (e: any, b: any) => {
    // console.log(e, b);
    switch (e) {
      case 'check':
        return history.push(`${history.location.pathname}/detail?${b}`);
      case 'edit':
        return history.push(`${history.location.pathname}/edit?${b}`);
      case 'disable':
        setpage({
          pageSize: 10,
          pageNum: 1,
        });
        form.resetFields();
        setsearchform({});
        return getslist(page);
      case 'operTime':
        return setopertime(b);
      default:
    }
  };
  const searchFrom = useMemo(() => {
    const list = searFormWin([], handle).filter(
      (item: { url: string }) => item.url === history.location.pathname,
    );
    // console.log(list);
    return list[0];
  }, [history.location.pathname]);
  useEffect(() => {
    getslist(page);
  }, [searchFrom]);
  const getslist = (obj: any) => {
    setloading(true);
    searchFrom
      .TableUrl(obj)
      .then((res: any) => {
        // console.log(res.data, obj);
        setDataSource(res.data.rows);
        settotal(res.data.total);
        setloading(false);
      })
      .catch(() => {
        setloading(false);
      });
  };
  useEffect(() => {
    getslist({ ...page, ...searchfromlist });
    // searchFrom
    //   .TableUrl()
    //   .then((res: any) => {
    //     console.log(res.data);
    //     setDataSource(res.data.rows);
    //   })
    //   .catch(() => {});
  }, [searchfromlist, page]);
  return (
    <div className={style.wincon}>
      {searchFrom.searchlist.length > 0 ? (
        <Form
          form={form}
          className={
            history.location.pathname === '/authentication/operation'
              ? style.searchfromopera
              : style.searchfrom
          }
          onFinish={e => {
            if (opertime.length > 0) {
              const obj = { ...e };
              delete obj.operTime;
              // eslint-disable-next-line prefer-destructuring
              obj.beginTime = opertime[0];
              // eslint-disable-next-line prefer-destructuring
              obj.endTime = opertime[1];
              // console.log(obj, opertime);
              setsearchform({ ...obj });
            } else {
              setsearchform({ ...e });
            }
            setpage({
              pageNum: 1,
              pageSize: 10,
            });
          }}
        >
          {searchFrom.searchlist.map((item: any) => {
            return (
              <Form.Item name={item.name} key={item.name} label={item.label}>
                {item.hml}
              </Form.Item>
            );
          })}
          <Form.Item>
            <Button
              type='primary'
              htmlType='submit'
              className={style.searchfrom_btn}
            >
              查询
            </Button>
            <Button
              htmlType='reset'
              onClick={() => {
                setsearchform({});
                setpage({
                  pageNum: 1,
                  pageSize: 10,
                });
              }}
            >
              重置
            </Button>
          </Form.Item>
        </Form>
      ) : (
        ''
      )}
      {searchFrom.addbtn.text === '' ? (
        ''
      ) : (
        <div className={style.addlist}>
          <Permission flag={searchFrom.addbtn.permission}>
            <Button
              type='primary'
              className={style.searchfrom_btn}
              onClick={() => history.push(searchFrom.addbtn.url)}
            >
              {searchFrom.addbtn.text}
            </Button>
          </Permission>
        </div>
      )}
      <Table
        loading={loading}
        columns={searchFrom.tableColumn}
        dataSource={datasource}
        pagination={{
          showSizeChanger: true,
          pageSize: page.pageSize,
          current: page.pageNum,
          total,
          onChange: (pagenum, size) => {
            if (pagenum === page.pageNum) {
              setpage({
                pageNum: 1,
                pageSize: size,
              });
            } else {
              setpage({
                pageNum: pagenum,
                pageSize: size,
              });
            }
          },
        }}
      />
    </div>
  );
};
export default WinSystemSettings;
