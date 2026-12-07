/**
 * @file 线索详情
 */
import { FC, useEffect, useState, useCallback } from 'react';
import { Form, Col, Row } from 'antd';
import { DetailType, apiClewDetail } from './service';
import { FormActions } from '@/components/FormActions';

const Orgstaff: FC = () => {
  const [form] = Form.useForm();
  // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
  const [infoData, setInfoData] = useState<any>({});

  const leftItemFn = (): DetailType[] => {
    return [
      {
        name: '线索ID：',
        title: 'clewId',
      },
      {
        name: '渠道来源：',
        title: 'sourceType',
      },
      {
        name: '创建时间：',
        title: 'createTimeFormat',
      },
      {
        name: '客户姓名：',
        title: 'clientName',
      },
      {
        name: '邮箱：',
        title: 'email',
      },
      {
        name: '联系电话：',
        title: 'phonenumber',
      },
      {
        name: '所属组织：',
        title: 'orgName',
      },
      {
        name: '部门：',
        title: 'deptName',
      },
      {
        name: '职位：',
        title: 'postName',
      },
      {
        name: '项目阶段：',
        title: 'projectStage',
      },
      {
        name: '创建方式：',
        title: 'createType',
      },
      {
        name: '创建人：',
        title: 'createBy',
      },
      {
        name: '留言备注：',
        title: 'remark',
      },
    ];
  };
  const renderLeftItem = useCallback(
    (LeftItem: DetailType[]) => {
      return (
        <Row gutter={[48, 16]}>
          {LeftItem.map((item: DetailType) => {
            return (
              <Col span={8}>
                <Form.Item
                  colon={false}
                  name={item.title}
                  label={item.name}
                  labelAlign='right'
                >
                  <span> {infoData?.[item.title] || '-'} </span>
                </Form.Item>
              </Col>
            );
          })}
        </Row>
      );
    },
    [infoData],
  );
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get('id');
    apiClewDetail(id).then(
      ({ data }) => {
        setInfoData(data.data);
      },
      () => {},
    );
  }, []);

  return (
    <div style={{ background: '#fff', minHeight: '84vh', padding: '20px' }}>
      <div>
        <h2>基本信息</h2>
      </div>
      <div>
        <Form form={form} layout='vertical' size='middle'>
          {renderLeftItem(leftItemFn())}
        </Form>
      </div>

      <FormActions
        buttons={[
          {
            title: '返回',
            onClick: async () => {
              window.history.go(-1);
            },
          },
        ]}
      />
    </div>
  );
};

export default Orgstaff;
