/**
 * @file 组织详情
 */
import { FC, useEffect, useState } from 'react';

import { Form, Button, Table, Modal, Select } from 'antd';
import { useHistory } from 'react-router-dom';
import { ColumnType } from 'antd/es/table';
import { apiMnumListALLByDictTypeBatch } from '../../../emission/service';
import style from '../index.module.scss';
import { combineClassName } from '@/utils';
import {
  apiChangeCompanyMaster,
  apiGetCompanyInfo,
  apiGetCompanyUser,
  getSkuList,
} from '../../service';
import { Dicts } from '@/views/emission/utils/index-type';
import { RouteMaps } from '@/router';
import styleLess from './index.module.less';
import { CompanyUser } from '../type';
import { Toast } from '@/utils/verifty';

const OrgDetail: FC = () => {
  const [skuList, setSkuList] = useState<Record<string, any>[]>([]);
  const [companyProductSku, setCompanyProductSku] = useState<
    Record<string, any>[]
  >([]);

  /** 修改负责人弹框 */
  const [principalShow, setPrincipalShow] = useState(false);

  const [companyUserOpt, setCompanyUserOpt] = useState<CompanyUser[]>([]);

  const [companyUserVal, setCompanyUserVal] = useState<string>();

  const [infoData, setInfoData] = useState<any>({}); // 编辑 和保存功能
  const history = useHistory();
  const [tableData, setTableData] = useState<any[]>([]);
  interface TableItem {
    [key: string]: any;
  }
  const [scalearr, setScalearr] = useState<Dicts[]>([]);
  const [industryObj, setIndustryObj] = useState<Dicts[]>([]);
  const [form] = Form.useForm();
  const infoForm: {
    title: string;
    child: { name: string; label: string; value?: string }[];
  }[] = [
    {
      title: '基本信息',
      child: [
        {
          name: 'companyName',
          label: '组织名称：',
        },
        {
          name: 'companyNum',
          label: '组织编号：',
        },
        {
          name: 'industry',
          label: '所属行业：',
        },
        {
          name: 'scale',
          label: '组织规模：',
        },
        {
          name: 'masterName',
          label: '负责人账号：',
        },
        {
          name: 'status', // 0正常，1禁用
          label: '状态：',
        },
        {
          name: 'createTime',
          label: '创建时间：',
        },
      ],
    },
    {
      title: '联系信息',
      child: [
        {
          name: 'linkmanName',
          label: '联系人姓名：',
          value: '1',
        },
        {
          name: 'linkmanPhone',
          label: '联系人手机：',
          value: '1',
        },
        {
          name: 'landline',
          label: '固定电话：',
        },
        {
          name: 'linkmanEmail',
          label: '联系人邮箱：',
        },
        {
          name: 'postcode',
          label: '邮编：',
        },
        {
          name: 'detailedAddr',
          label: '联系地址：',
        },
      ],
    },
  ];

  const columnFn = <T extends Record<any, any>>(): ColumnType<T>[] => {
    return [
      {
        dataIndex: 'index',
        title: '序号',
        render: (t: string, record: TableItem, index: number) => index + 1,
      },
      {
        dataIndex: 'parentProductName',
        title: '产品名称',
      },
      {
        dataIndex: 'parentProductId',
        title: '产品ID',
      },
      {
        dataIndex: 'productName',
        title: '子产品名称',
      },
      {
        dataIndex: 'productId',
        title: '子产品ID',
      },
      {
        dataIndex: 'productInfo',
        title: '子产品简介',
      },
      {
        dataIndex: 'strSkus',
        title: '商品包含数量',
        ellipsis: true,
      },
      {
        dataIndex: 'expireTime',
        title: '有效期至',
      },
      {
        dataIndex: 'createTime',
        title: '创建时间',
      },
      {
        dataIndex: 'updateTime',
        title: '更新时间',
      },
    ];
  };
  const columns = columnFn<any>();
  const companyId = new URLSearchParams(window.location.search).get('id') || '';
  const getData = async () => {
    const { data } = await apiGetCompanyInfo({
      companyId,
    });
    const { company } = data.data;
    const status = company.status ? '禁用' : '启用';
    const industry =
      industryObj.find(d => d.dictValue === company.industry)?.dictLabel || '';
    const scale =
      scalearr?.find(d => d.dictValue === company.scale)?.dictLabel || '';
    setInfoData({ ...company, status, scale, industry });
    setTableData([...data.data.companyProducts]);
    setCompanyProductSku(data.data.companyProductSku || []);
  };

  /**
   * 修改负责人账号
   */
  const changePrincipal = async () => {
    setPrincipalShow(true);
  };

  const renderBaseInfo = () => {
    return (
      <div>
        {infoForm.map(item => {
          return (
            <div key={item.title}>
              <div className={combineClassName(style.titleBox)}>
                <p>{item.title}</p>
              </div>
              <Form form={form} labelCol={{ span: 2, offset: 0 }}>
                {item.child.map(formItem => {
                  return (
                    <Form.Item key={formItem.name} label={formItem.label}>
                      <span style={{ color: '#c3bcbc' }}>
                        {infoData[formItem.name] || '--'}
                      </span>
                      {formItem.name === 'masterName' && (
                        <Button
                          type='primary'
                          style={{ marginLeft: 20, fontSize: 12 }}
                          size='small'
                          onClick={changePrincipal}
                        >
                          修改负责人
                        </Button>
                      )}
                    </Form.Item>
                  );
                })}
              </Form>
            </div>
          );
        })}
      </div>
    );
  };
  const goService = () => {
    history.push(`${RouteMaps.serviceStart}?id=${infoData.companyNum}`);
  };
  const renderList = () => {
    return (
      <>
        <div
          className={combineClassName(style.titleBox)}
          style={{ marginBottom: '10px' }}
        >
          <p>订购信息</p>
          <Button type='primary' onClick={() => goService()}>
            开通服务
          </Button>
        </div>
        <Table bordered dataSource={tableData} columns={columns} />
      </>
    );
  };

  const getCompanys = async () => {
    const { data } = await apiGetCompanyUser({ companyId });
    setCompanyUserOpt(data.data);
  };

  useEffect(() => {
    apiMnumListALLByDictTypeBatch({
      dictTypes: 'organizationIndustry,organizationScale',
    }).then(({ data }) => {
      if (data?.data) {
        setIndustryObj(data.data.organizationIndustry);
        setScalearr(data.data.organizationScale);
      }
    });

    getSkuList().then(({ data }) => {
      setSkuList(data.data);
    });

    getCompanys();
  }, []);

  useEffect(() => {
    if (industryObj.length) {
      getData();
    }
  }, [industryObj, scalearr]);

  return (
    <div
      style={{
        background: '#fff',
        padding: '20px',
        marginBottom: '40px',
      }}
    >
      {renderBaseInfo()}
      {renderList()}
      <div className={style.skuList}>
        {skuList.map(sku => {
          const { skuType, skuLabel, skuCount, skuLimit } =
            companyProductSku.find(({ skuType }) => skuType === sku.skuType) ??
            sku;
          return (
            <div className={style.skuItem} key={skuType}>
              {skuLabel}：{skuLimit ? '不限' : Number(skuCount)}
            </div>
          );
        })}
      </div>
      <div className='Drawer-Btn'>
        <Button onClick={() => history.go(-1)}>返回</Button>
      </div>
      <Modal
        className={styleLess.principalModal}
        open={principalShow}
        width={600}
        title='修改负责人账号'
        maskClosable={false}
        getContainer={false}
        cancelText='关闭'
        onCancel={() => {
          setPrincipalShow(false);
          setCompanyUserVal(undefined);
        }}
        onOk={async () => {
          if (!companyUserVal) {
            Toast('warn', '请选择负责人账号');
            return;
          }
          if (companyUserVal) {
            await apiChangeCompanyMaster({
              companyId,
              oldUserName: infoData.masterName,
              newUserName: companyUserVal,
            });
            await getData();
            setPrincipalShow(false);
          }
        }}
      >
        <div>
          <span>新账号:</span>
          <Select
            showSearch
            autoClearSearchValue
            placeholder='请选择'
            value={companyUserVal}
            style={{ width: 400, marginLeft: 16 }}
            options={companyUserOpt}
            fieldNames={{ label: 'employName', value: 'userName' }}
            filterOption={(inputValue: string, option) => {
              return option ? option?.employName.includes(inputValue) : false;
            }}
            onSelect={val => {
              setCompanyUserVal(val);
            }}
          />
        </div>
      </Modal>
    </div>
  );
};

export default OrgDetail;
