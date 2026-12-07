/**
 * @file 因子审核状态
 */
import { FC, useState, useEffect, useMemo } from 'react';
import { Button, Modal, Form, Table, Input, Row } from 'antd';
import ComStomFrom from '@views/carbonNeutral/component/From';
import { useHistory } from 'react-router-dom';
import BigNumber from 'bignumber.js';
import { AuditInfo, apiSassOperate, apiSassOperateAdd } from '../../service';
// import { apiAuditOrder } from '@/views/base/service';
import VerifyUtils, { PersonKeys } from '@/utils/verifty';
import style from './examine.module.scss';

interface ExamineProps {
  examinData?: AuditInfo;
}

const Rating: FC<ExamineProps> = () => {
  const [isModalVisible, changeIsModalVisible] = useState(false);
  const [dataSource, getDataSource] = useState<
    { operateId?: string; opFlag?: string }[]
  >([]);
  const [fromData, getFromData] = useState({});
  const history = useHistory();
  const [examForm] = Form.useForm();
  const [isSumit, changeIsSumit] = useState(false);
  // 审核 - 判断是否是排放因子详情 和排放因子审核
  const culContent = () => {
    return (
      <Row justify='end'>
        <Button
          className={style.examineBtn}
          type='primary'
          onClick={() => {
            changeIsModalVisible(true);
            initValue();
          }}
        >
          审核
        </Button>
      </Row>
    );
  };
  const culModifyRecords = () => {
    return (
      <Form layout='vertical' style={{ marginTop: '20px' }}>
        <h2 style={{ fontSize: '16px' }}>说明</h2>
        <Input.TextArea
          disabled
          style={{ background: '#fff', cursor: 'pointer' }}
          value={
            Number(dataSource.length) - 1 >= 0 ? dataSource[0]?.opFlag : ''
          }
          rows={10}
        />
      </Form>
    );
  };
  const columns = [
    {
      title: '序号',
      dataIndex: 'name',
      width: 80,
      render: (t: string, _: any, index: number) => index + 1,
    },
    {
      title: '审核结果',
      dataIndex: 'status',
      render: (text: string) => {
        return { 1: '审核通过', 2: '审核不通过' }[Number(text)] || '-';
      },
    },
    {
      title: '奖励类型',
      dataIndex: 'awardType',
      render: (text: string) => {
        return { 1: '现金', 2: '次数' }[Number(text)] || '-';
      },
    },
    {
      title: '奖励数量',
      dataIndex: 'awardDouble',
      render: (
        text: string,
        record: { awardType: string; awardNum: string },
      ) => {
        return Number(record.awardType) === 1
          ? text || '-'
          : record.awardNum || '-';
      },
    },
    {
      title: '审核人',
      dataIndex: 'opUserName',
      render: (text: string) => {
        return text || '-';
      },
    },
    {
      title: '审核时间',
      dataIndex: 'opTime',
      render: (text: string) => {
        return text || '-';
      },
    },
  ];
  // 查询审核记录的方法
  const apiSassOperateFn = async () => {
    const facId =
      new URLSearchParams(window.location.search).get('facid') || '';
    await apiSassOperate({ facId }).then(({ data }) => {
      if (data.code === 200) {
        getDataSource([...data.data]);
      }
    });
  };
  const initValue = () => {
    const shared =
      new URLSearchParams(window.location.search).get('shared') || '';
    const type = new URLSearchParams(window.location.search).get('type') || '';
    examForm.setFieldsValue({
      shared: Number(shared) === 1 ? '不公开' : '公开',
      awardType: Number(type) === 2 ? 1 : 2, // Number(type) === 2 是小程序来的 默认是现金
      status: 1,
      awardNum: null,
      opFlag: null,
    });
    getFromData({
      shared: Number(shared) === 1 ? '不公开' : '公开',
      awardType: 1,
      status: 1,
      awardNum: null,
      opFlag: null,
    });
  };
  useEffect(() => {
    apiSassOperateFn();
    initValue();
  }, []);
  const returnArr: any[] = useMemo(() => {
    return [
      {
        label: '审核结果',
        name: 'status',
        className: 'a1',
        rules: [{ required: true, message: '审核结果不能为空' }],
        baseType: 'RadioGroup',
        baseItem: {
          style: { width: '100%' },
          options: [
            {
              label: '审核通过',
              value: 1,
            },
            {
              label: '审核不通过',
              value: 2,
            },
          ],
          onChange: (e: any) => {
            getFromData({
              ...examForm.getFieldsValue(true),
              status: e.target.value,
            });
            // if (e.target.value === 2) {
            //   examForm.getFieldsValue({
            //     ...examForm.getFieldsValue(true),
            //     awardNum: null,
            //   });
            // }
            // examForm.getFieldsValue({
            //   ...examForm.getFieldsValue(true),
            // });
          },
        },
      },
      {
        label: '是否愿意公开',
        name: 'shared',
        className: 'a1',
        baseType: 'Input',
        baseItem: {
          style: { width: '100%' },
          disabled: true,
        },
      },
      examForm.getFieldValue('status') === 2
        ? { baseType: null }
        : {
            label: '奖励类型',
            name: 'awardType',
            className: 'a1',
            rules: [{ required: true, message: '奖励类型不能为空' }],
            baseType: 'RadioGroup',
            baseItem: {
              disabled: true,
              style: { width: '100%' },
              options: [
                {
                  label: '现金',
                  value: 1,
                },
                {
                  label: '查询次数',
                  value: 2,
                },
              ],
              onChange: (e: any) => {
                getFromData({
                  ...examForm.getFieldsValue(true),
                  awardType: e.target.value,
                });
                // if
              },
            },
          },
      examForm.getFieldValue('status') === 2
        ? { baseType: null }
        : {
            label: '奖励数额',
            name: 'awardNum',
            className: 'a1',
            rules:
              // eslint-disable-next-line no-nested-ternary
              examForm.getFieldValue('status') === 2
                ? []
                : examForm.getFieldValue('awardType') === 1
                ? [
                    { required: true, message: '奖励数额不能为空' },
                    {
                      pattern: /^(\d+)(.\d{0,2})?$/,
                      message: '奖励金额小数点后两位',
                    },
                  ]
                : [
                    { required: true, message: '奖励数额不能为空' },
                    {
                      pattern: /^\+?[1-9][0-9]*$/,
                      message: '奖励次数必须为正整数',
                    },
                  ],
            baseType: 'InputNumber',
            baseItem: {
              style: { width: '100%' },
              disabled: examForm.getFieldValue('status') === 2,
              placeholder: '请输入',
              addonAfter:
                examForm.getFieldValue('awardType') === 1 ? '元' : '次',
              min: 0,
              max: 999,
            },
          },
      {
        label: '说明',
        name: 'opFlag',
        className: 'a1',
        rules:
          examForm.getFieldValue('status') === 2
            ? [{ required: true, message: '说明不能为空' }]
            : [],
        baseType: 'TextArea',
        baseItem: {
          placeholder: '请输入',
        },
      },
    ];
  }, [fromData, isModalVisible]);
  return (
    <div>
      {!(history.location.pathname.indexOf('detail') >= 0) && culContent()}
      <Table
        dataSource={[...dataSource]}
        // @ts-ignore
        columns={columns}
        pagination={false}
        scroll={{ y: 600 }}
      />
      {culModifyRecords()}
      <Modal
        title='评价因子审核'
        open={isModalVisible}
        confirmLoading={isSumit}
        onOk={async () => {
          changeIsSumit(true);
          await examForm.validateFields().then(async value => {
            const facId =
              new URLSearchParams(window.location.search).get('facid') || '';
            await apiSassOperateAdd({
              // 审核接口
              ...value,
              awardNum:
                Number(value.awardType) === 1
                  ? `${new BigNumber(
                      Number(value.awardNum) * 100,
                    ).integerValue()}`
                  : value.awardNum,
              facId,
            }).then(async ({ data }) => {
              changeIsSumit(false);
              if (data.code === 200) {
                initValue();
                changeIsModalVisible(false);
                apiSassOperateFn();
                await VerifyUtils.ToastText(data.code as PersonKeys, data.msg);
              }
            });
            return '';
          });
        }}
        onCancel={() => {
          changeIsModalVisible(false);
          examForm.resetFields();
        }}
      >
        <ComStomFrom
          form={examForm}
          // layout='horizontal'
          listArr={[...returnArr]}
        />
      </Modal>
    </div>
  );
};

export default Rating;
