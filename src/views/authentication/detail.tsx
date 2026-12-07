import { Button, Form, Table, Tooltip } from 'antd';
import {
  ReactChild,
  ReactFragment,
  ReactPortal,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useHistory } from 'react-router-dom';
import {
  materialsqueryByPage,
  operatingRecordaddOperating,
  operatingRecordqueryByPage,
  operatingRecordsendMsg,
  projectInspectqueryById,
} from '@/api/api';
import { IconFont } from '@/components/IconFont';
import VerifyUtils from '@/utils/verifty';
import { apigetInfo } from '../auth/user/service';
import Auditproject from './audit';
import { filterIcon, Operation_record, ProductStatus } from './authjson';
import style from './index.module.scss';

const AuthenticationDetail = () => {
  const history = useHistory();
  const [statusText, setStatusText] = useState('3');
  const [form] = Form.useForm();
  const [total, settotal] = useState(0);
  const [page, setpage] = useState({
    pageNum: 1,
    pageSize: 10,
  });
  const [basicList, setbasicList] = useState<any>({});
  const [uploadfile, setuploadfile] = useState<any[]>([]);
  const [datasrouce, setDataSource] = useState([]);
  const [getload, setgetload] = useState<any[]>([]);
  const getlist = (id: string) => {
    projectInspectqueryById({ id })
      .then((res: any) => {
        console.log(res.data.data);
        setbasicList(() => {
          return res.data.data;
        });
      })
      .catch(() => {});
    materialsqueryByPage({ projectId: id })
      .then((res: any) => {
        console.log(res.data.data);
        const aleardyFile = res.data.data.filter(
          (item: { type: string }) => Number(item.type) === 1,
        );
        const loadfile = res.data.data.filter(
          (item: { type: string }) => Number(item.type) === 0,
        );
        setuploadfile(aleardyFile);
        setgetload(loadfile);
      })
      .catch(() => {});
  };
  const getoperatingRecordqueryByPage = (obj: any) => {
    operatingRecordqueryByPage({
      projectId: history.location.search.split('?')[1],
      ...obj,
    })
      .then((res: any) => {
        console.log(res);
        setDataSource(res.data.data.rows);
        settotal(res.data.data.total);
      })
      .catch(() => {});
  };
  const showCancel = useMemo(() => {
    return history.location.pathname.indexOf('detail') !== -1;
  }, [history.location.pathname]);
  useEffect(() => {
    form.setFieldsValue({
      ...form.getFieldsValue(),
      status: '3',
    });
  }, []);
  useEffect(() => {
    getoperatingRecordqueryByPage(page);
  }, [page]);
  const downloadFile = (e: any, b: string) => {
    if (b === '下载报告') {
      return window.open(e.filePath, '_blank');
    }
    return window.open(e.inventoryPath, '_blank');
    // window.open(e.filePath, '_blank');
  };
  const filterType = (type: string, status: number) => {
    let statusNum = 1;
    if (Number(type) === 0) {
      status === 1 ? (statusNum = 1) : (statusNum = 3);
    }
    if (Number(type) === 1) {
      status === 1 ? (statusNum = 1) : (statusNum = 3);
    }
    console.log(type, statusNum);
    return statusNum;
  };
  useEffect(() => {
    if (
      history.location.search !== '' &&
      history.location.search.split('?').length > 1
    ) {
      getlist(history.location.search.split('?')[1]);
    }
  }, []);
  return (
    <Form
      form={form}
      onValuesChange={e => {
        const keys = Object.keys(e);
        if (keys[0] === 'status') {
          setStatusText(e.status);
        }
      }}
      onFinish={e => {
        if (e.status === '2') {
          delete e.actualExpenses;
        }
        if (showCancel) {
          return history.go(-1);
        }
        apigetInfo().then((res: any) => {
          console.log({
            ...e,
            platform: '2',
            projectId: history.location.search.split('?')[1] || '',
            userName: res.data.user.userName,
            userId: res.data.user.userId,
            operatingFlag: ProductStatus(e.status).text,
            phoneNumber: res.data.user.phonenumber,
          });
          operatingRecordaddOperating({
            ...e,
            platform: '2',
            projectId: history.location.search.split('?')[1] || '',
            userName: res.data.user.userName,
            userId: res.data.user.userId,
            operatingFlag: ProductStatus(e.status).text,
          })
            .then(() => {
              operatingRecordsendMsg({
                status: Number(e.status) === 3 ? '1' : '2',
                projectId: history.location.search.split('?')[1] || '',
                type: filterType(basicList.type, Number(basicList.status)),
                phoneNumber: res.data.user.phonenumber,
              }).then((res: any) => {
                console.log(res);
                VerifyUtils.Toast('success', '操作成功');
                history.go(-1);
              });
            })
            .catch(err => {
              console.log(err);
            });
        });
      }}
    >
      <div className={style.AuthenticationDetailCon}>
        {history.location.pathname === '/authentication/index/Audit' &&
        String(basicList.status) === '1' ? (
          <Auditproject status={statusText} />
        ) : (
          ''
        )}
        {/* 基本信息 */}
        <div className={style.verification}>
          <div className={style.title}>
            {Operation_record(basicList.type).verification_materials.title}
          </div>
          <div className={style.listGrid}>
            {Operation_record(basicList.type).verification_materials.list.map(
              (item: {
                label:
                  | boolean
                  | ReactChild
                  | ReactFragment
                  | ReactPortal
                  | null
                  | undefined;
                name: string | number;
                identification: string | number;
                status: any;
              }) => {
                return (
                  <div className={style.listflex}>
                    <span className={style.gridLable}>{item.label}</span>
                    <Tooltip
                      title={
                        item.name === 'createTime'
                          ? VerifyUtils.get_time(basicList[item.name])
                          : basicList[item.name] || '--'
                      }
                    >
                      <span
                        className={`${style[item.identification]} ${
                          style.ellipsis
                        }`}
                      >
                        {/* eslint-disable-next-line no-nested-ternary */}
                        {item.name === 'createTime'
                          ? VerifyUtils.get_time(basicList[item.name])
                          : basicList[item.name] === null
                          ? '--'
                          : basicList[item.name]}
                      </span>
                    </Tooltip>
                    {item.status ? (
                      <span className={ProductStatus(basicList.status)?.style}>
                        {ProductStatus(basicList.status)?.label}
                      </span>
                    ) : (
                      ''
                    )}
                  </div>
                );
              },
            )}
          </div>
        </div>
        {/* 核查材料 */}
        <div className={style.verification}>
          <div className={style.title}>
            {Operation_record(basicList.type).essential_information.title}
          </div>
          <div className={style.Subtitle}>
            材料报告{getload.length === 0 ? '：暂无文件' : ''}
          </div>
          <div>
            {getload.length > 0
              ? getload.map(tem => {
                  return (
                    <div>
                      {tem.inventoryPath === null ? (
                        <div className={style.reportTitle}>
                          <IconFont
                            className={style.icon}
                            type={
                              tem.fileName === '碳减排'
                                ? 'icon-icon-tanjianbaibaogao'
                                : 'icon-icon-tanjujibaogao'
                            }
                          />
                          {tem.fileName}报告
                        </div>
                      ) : (
                        ''
                      )}
                      <div
                        className={`${style.listGrid} ${style.marginbottom}`}
                      >
                        {Operation_record(
                          basicList.type,
                        ).essential_information.list.map((item: any) => {
                          // eslint-disable-next-line
                          return basicList.type === 1 &&
                            item.label === '清册：' ? (
                            ''
                          ) : basicList.type === 1 &&
                            item.name === 'edition' ? (
                            ''
                          ) : (
                            <div>
                              <span className={style.gridLable}>
                                {item.label}
                              </span>
                              {item.icon !== '' ? (
                                <span
                                  className={style.download}
                                  onClick={() =>
                                    downloadFile(tem, item.icontext)
                                  }
                                >
                                  <IconFont type={item.icon} />
                                  {item.icontext}
                                </span>
                              ) : (
                                <Tooltip
                                  title={
                                    // eslint-disable-next-line no-nested-ternary
                                    item.name.name === 'edition'
                                      ? tem[item.name] === 1
                                        ? 'ISO'
                                        : 'GHG'
                                      : tem[item.name]
                                  }
                                >
                                  <span className={style.esplieText}>
                                    {/*  eslint-disable-next-line */}
                                    {item.name === 'edition'
                                      ? Number(tem[item.name]) === 1
                                        ? 'ISO'
                                        : 'GHG'
                                      : tem[item.name]}
                                  </span>
                                </Tooltip>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })
              : ''}
          </div>
          <div className={`${style.Subtitle} ${style.Subtitle_bottom}`}>
            其他支撑文件{uploadfile.length === 0 ? '：暂无文件' : ''}
          </div>
          <div className={style.twoGrid}>
            {uploadfile.length > 0
              ? uploadfile.map(item => {
                  return (
                    <div
                      className={style.fileFlex}
                      onClick={() => {
                        window.open(item.filePath, '_blank');
                      }}
                    >
                      <span>
                        <IconFont
                          type={filterIcon('doc')}
                          className={style.fileFlex_icon}
                        />
                        <span>{item.fileName || item.reportName || '--'}</span>
                      </span>
                      <IconFont
                        type='icon-icon-xiazai-3'
                        className={style.delIon}
                      />
                    </div>
                  );
                })
              : ''}
          </div>
        </div>
        {/* 操作记录 */}
        <div className={style.verification}>
          <div className={style.title}>
            {Operation_record(basicList.type).Project_record.title}
          </div>
          <Table
            columns={Operation_record(basicList.type).Project_record.list}
            dataSource={datasrouce}
            pagination={{
              total,
              pageSize: page.pageSize,
              current: page.pageNum,
              showSizeChanger: true,
              onChange: (pagenum, size) => {
                if (page.pageNum === pagenum) {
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
                console.log(page, size);
              },
            }}
          />
        </div>
      </div>
      <Form.Item className={style.sublist}>
        <Button
          className={style.btnRight}
          style={{ display: showCancel ? 'none' : '' }}
          onClick={() => history.go(-1)}
        >
          取消
        </Button>
        <Button htmlType='submit' type='primary'>
          {showCancel ? '返回' : '确定'}
        </Button>
      </Form.Item>
    </Form>
  );
};
export default AuthenticationDetail;
