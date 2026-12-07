/**
 * @file 因子审核状态
 */
import { FC, useState } from 'react';
import { Button, Modal, Form, Radio, Input, Table, message } from 'antd';
import { useHistory } from 'react-router-dom';
import {
  AuditInfo,
  apiAuditAdd,
  AuditStatus,
  FactorMarkType,
} from '../../service';
import { apiAuditOrder } from '@/views/base/service';
import VerifyUtils, { PersonKeys } from '@/utils/verifty';
import { RouteMaps } from '@/router';
import style from './examine.module.scss';

interface ExamineProps {
  examinData?: AuditInfo;
  SyncCallApiMarkQueryFn?: () => void;
}

const Examine: FC<ExamineProps> = ({ examinData, SyncCallApiMarkQueryFn }) => {
  const [isModalVisible, changeIsModalVisible] = useState(false);
  const history = useHistory();
  const [examForm] = Form.useForm();
  const editId = new URLSearchParams(history.location.search).get('id') || '';
  // 审核 - 判断是否是排放因子详情 和排放因子审核
  const culContent = () => {
    // if (history.location.pathname.includes(RouteMaps.myFactorsDetail)) { 只有审核状态
    const isFactorExamineDo = history.location.pathname.includes(
      RouteMaps.factorExamineDo,
    );

    return (
      <div className={style.wrapper}>
        <div className={style.infos}>
          {isFactorExamineDo && (
            <div className={style.examineType}>
              类型：
              {examinData?.factorIsNew &&
                FactorMarkType[examinData.factorIsNew]}
            </div>
          )}
          <div className={style.examineStatus}>
            审核状态：
            {AuditStatus[examinData?.auditResult || 0]}
          </div>
        </div>
        {((AuditStatus[examinData?.auditResult || 0] === AuditStatus[0] &&
          isFactorExamineDo) ||
          history.location.pathname.includes(RouteMaps.orderExam)) && (
          <Button
            className={style.examineBtn}
            type='primary'
            onClick={() => {
              changeIsModalVisible(true);
            }}
          >
            审核
          </Button>
        )}
      </div>
    );
  };
  const culModifyRecords = () => {
    if (
      (history.location.pathname.includes(RouteMaps.myFactorsDetail) &&
        AuditStatus[examinData?.auditResult || 0] === AuditStatus[1]) ||
      (history.location.pathname.includes(RouteMaps.factorExamine) &&
        examinData?.factorIsNew === FactorMarkType['修改因子'])
    ) {
      return (
        <Form layout='vertical' style={{ marginTop: '20px' }}>
          <h2 style={{ fontSize: '16px' }}>修改记录</h2>
          <Input.TextArea
            disabled
            style={{ background: '#fff', cursor: 'pointer' }}
            value={examinData?.modifyRecords}
            rows={10}
          />
        </Form>
      );
    }
    return '';
  };
  // 判断是否订单
  const culOrder = () => {
    return history.location.pathname.includes(RouteMaps.orders);
  };
  const columns = [
    {
      title: '序号',
      dataIndex: 'name',
      key: 'name',
      render: (t: string, _: any, index: number) => index + 1,
    },
    {
      title: '审核结果',
      dataIndex: culOrder() ? 'auditState' : 'auditResult',
      key: 'auditResult',
      render: (t: AuditStatus) => AuditStatus[t] || AuditStatus[0],
    },
    {
      title: '备注',
      dataIndex: culOrder() ? 'remark' : 'auditContent',
      key: 'auditContent',
    },
    {
      title: '审核人',
      dataIndex: culOrder() ? 'auditBy' : 'auditUser',
      key: 'auditUser',
    },
    {
      title: '审核时间',
      dataIndex: 'auditTime',
      key: 'auditTime',
    },
  ];
  return (
    <div>
      {culContent()}
      <Table
        dataSource={examinData?.auditList}
        columns={columns}
        pagination={false}
      />
      {culModifyRecords()}
      <Modal
        title='审核'
        open={isModalVisible}
        onOk={async () => {
          await examForm.validateFields().then(async value => {
            if (
              AuditStatus[value.auditResult] === AuditStatus[2] &&
              !value.auditContent &&
              !value.auditRemark
            ) {
              return message.error('请填写审核不通过原因');
            }

            if (culOrder()) {
              await apiAuditOrder({
                // 审核接口
                ...value,
                orderId: editId,
              }).then(async ({ data }) => {
                if (data.code === 200) {
                  SyncCallApiMarkQueryFn?.(); // 详情接口 数据更新
                  changeIsModalVisible(false);
                  examForm.resetFields();
                  history.go(-1);
                }
                await VerifyUtils.ToastText(data.code as PersonKeys, data.msg);
              });
              return;
            }
            await apiAuditAdd({
              // 审核接口
              ...value,
              factorMarkId: editId,
            }).then(async ({ data }) => {
              if (data.code === 200) {
                SyncCallApiMarkQueryFn?.(); // 详情接口 数据更新
                changeIsModalVisible(false);
                examForm.resetFields();
                history.go(-1);
              }
              await VerifyUtils.ToastText(data.code as PersonKeys, data.msg);
            });
            return '';
          });
        }}
        onCancel={() => {
          changeIsModalVisible(false);
          examForm.resetFields();
        }}
      >
        <Form form={examForm} size='middle'>
          <Form.Item
            name={culOrder() ? 'auditState' : 'auditResult'}
            label='审核意见'
            rules={[{ required: true, message: '请选择审核意见' }]}
          >
            <Radio.Group>
              <Radio value={AuditStatus['审核通过']}>{AuditStatus[1]}</Radio>
              <Radio value={AuditStatus['审核不通过']}>{AuditStatus[2]}</Radio>
            </Radio.Group>
          </Form.Item>
          <Form.Item
            label='审核说明'
            name={culOrder() ? 'auditRemark' : 'auditContent'}
          >
            <Input.TextArea placeholder='请输入审核说明' />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Examine;
