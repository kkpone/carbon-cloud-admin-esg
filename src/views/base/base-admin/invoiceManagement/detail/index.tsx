/*
 * @Author: 张明尧
 * @Date: 2022-10-19 11:17:22
 */
/**
 * 发票管理 - 发票详情
 * @returns
 */
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Button, Col, Row, Table, Tabs } from 'antd';
import { ColumnsType } from 'antd/lib/table';
import { UploadFiles } from '@/views/emission/utils/index-type';

import { getInvoiceManagementDetail } from '../service';
import { InvoiceManagementDetailData } from '../type';

const BaseInvoiceManagementDetail = () => {
  const { id } = useParams<{ id: string }>();
  /** 上传发票 */
  const [info, setInfo] = useState<InvoiceManagementDetailData>();
  /** 处理JSON格式 */
  const getFile = (fileInfo?: string) => {
    if (!fileInfo) {
      return undefined;
    }
    return JSON.parse(fileInfo) as UploadFiles;
  };
  const columns: ColumnsType<any> = [
    {
      title: '产品/服务名称',
      width: 200,
      fixed: 'left',
      dataIndex: 'orderName',
    },
    {
      title: '时长/数量',
      dataIndex: 'period',
    },
    {
      title: '订单号',
      dataIndex: 'orderId',
    },
    {
      title: '下单时间',
      dataIndex: 'createTime',
    },
    {
      title: '支付方式',
      dataIndex: 'payWay',
      render: (val: string) => (val === '1' ? '微信支付' : '其他'),
    },
    {
      title: '金额',
      dataIndex: 'realMoney',
    },
    {
      title: '订单状态',
      dataIndex: 'status',
      render: (val: string) => {
        return val === '1' ? '已支付' : '未支付';
      },
    },
    {
      title: '支付日期',
      dataIndex: 'payTime',
    },
    {
      title: '付款人',
      dataIndex: 'createBy',
    },
  ];
  /** 获取详情 */
  const getDetail = async () => {
    const back = await getInvoiceManagementDetail({ id });
    setInfo(back.data.data);
  };
  const init = () => {
    getDetail();
  };
  useEffect(() => {
    init();
  }, []);
  return (
    <div>
      {info && (
        <div>
          <Tabs type='card'>
            <Tabs.TabPane
              tab={
                <div style={{ width: 140, textAlign: 'center' }}>开票申请</div>
              }
              key='1'
            >
              <div style={{ padding: '0 20px' }}>
                <Row>
                  <Col span={3}>申请时间:</Col>
                  <Col span={18}>{info?.createTime}</Col>
                </Row>
                <Row style={{ marginTop: 16 }}>
                  <Col span={3}>开票金额:</Col>
                  <Col span={18}>{info?.money}</Col>
                </Row>

                <Row style={{ marginTop: 16 }}>
                  <Col span={3}>组织名称:</Col>
                  <Col span={18}>{info?.companyName}</Col>
                </Row>
                <Row style={{ marginTop: 16 }}>
                  <Col span={3}>组织编号:</Col>
                  <Col span={18}>{info?.companyNum}</Col>
                </Row>
                <Row style={{ marginTop: 16 }}>
                  <Col span={3}>申请人:</Col>
                  <Col span={18}>{info?.createBy}</Col>
                </Row>
                <Row style={{ marginTop: 16 }}>
                  <Col span={3}>开票状态:</Col>
                  <Col span={18}>
                    {info?.status === 1 ? (
                      <span
                        style={{
                          color: '#09C199',
                        }}
                      >
                        已开票
                      </span>
                    ) : (
                      <span
                        style={{
                          color: '#F8A231',
                        }}
                      >
                        开票中
                      </span>
                    )}
                  </Col>
                </Row>
              </div>
            </Tabs.TabPane>
            <Tabs.TabPane
              tab={
                <div style={{ width: 140, textAlign: 'center' }}>发票信息</div>
              }
              key='2'
            >
              <div style={{ padding: '0 20px' }}>
                <Row>
                  <Col span={3}>发票类型:</Col>
                  <Col span={18}>增值税电子普通发票</Col>
                </Row>
                <Row style={{ marginTop: 16 }}>
                  <Col span={3}>抬头类型:</Col>
                  <Col span={18}>{info.type === 0 ? '企业' : '个人'}</Col>
                </Row>
                <Row style={{ marginTop: 16 }}>
                  <Col span={3}>发票抬头:</Col>
                  <Col span={18}>{info.invoiceTitile}</Col>
                </Row>
                <Row style={{ marginTop: 16 }}>
                  <Col span={3}>税号:</Col>
                  <Col span={18}>{info.taxCode || '无'}</Col>
                </Row>
                <Row style={{ marginTop: 16 }}>
                  <Col span={3}>发票内容:</Col>
                  <Col span={18}>{info.content || '无'}</Col>
                </Row>
                <Row style={{ marginTop: 16 }}>
                  <Col span={3}>注册地址:</Col>
                  <Col span={18}>{info.registeredAddress || '无'}</Col>
                </Row>
                <Row style={{ marginTop: 16 }}>
                  <Col span={3}>注册电话:</Col>
                  <Col span={18}>{info.registeredPhone || '无'}</Col>
                </Row>
                <Row style={{ marginTop: 16 }}>
                  <Col span={3}>开户银行:</Col>
                  <Col span={18}>{info.bank || '无'}</Col>
                </Row>
                <Row style={{ marginTop: 16 }}>
                  <Col span={3}>银行账号:</Col>
                  <Col span={18}>{info.bankAccount || '无'}</Col>
                </Row>
                <Row style={{ marginTop: 16 }}>
                  <Col span={3}>联系方式:</Col>
                  <Col span={18}>{info.phone || '无'}</Col>
                </Row>
                <Row style={{ marginTop: 16 }}>
                  <Col span={3}>发票文件:</Col>
                  <Col span={18}>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <div>
                        {getFile(info.filePath)
                          ? getFile(info.filePath)?.name
                          : '无'}
                      </div>
                      {getFile(info.filePath) && (
                        <div style={{ marginLeft: 20 }}>
                          <Button
                            onClick={() => {
                              if (getFile(info.filePath)) {
                                window.open(
                                  getFile(info.filePath)?.url,
                                  '_blank',
                                );
                              }
                            }}
                            type='text'
                            style={{ color: '#09C199' }}
                          >
                            下载文件
                          </Button>
                        </div>
                      )}
                    </div>
                  </Col>
                </Row>
              </div>
            </Tabs.TabPane>
            <Tabs.TabPane
              tab={
                <div style={{ width: 140, textAlign: 'center' }}>开票订单</div>
              }
              key='3'
            >
              <div style={{ padding: '0 20px' }}>
                <Table
                  bordered
                  columns={columns}
                  dataSource={info.orderList}
                  pagination={false}
                />
              </div>
            </Tabs.TabPane>
          </Tabs>
        </div>
      )}
    </div>
  );
};

export default BaseInvoiceManagementDetail;
