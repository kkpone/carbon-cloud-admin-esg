/*
 * @@description: 组织因子配置 - 排序配置
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2023-01-05 18:47:38
 * @LastEditors: qifeng qifeng@carbonstop.net
 * @LastEditTime: 2023-01-16 10:50:44
 */
import { Form, Modal, Table } from 'antd';
import { useEffect, useState } from 'react';
import { useForm } from 'antd/es/form/Form';
import { Button } from '@/components/Button';
import { apiQueryCompany } from '../../service';
import style from './index.module.less';
import { FormActions } from '@/components/FormActions';
import { columns } from './utils/columns';
import {
  initWeightUsingGETCCarbonFactorWeightControllerApi,
  queryUsingGETCCarbonFactorWeightControllerApi,
  updateUsingPOSTCCarbonFactorWeightControllerApi,
} from '@/sdks/java/v3';
import { SortConfing } from './utils/types';
import { listALLByDictTypeBatch } from '@/api/api';
import { Dicts } from '../../utils/index-type';
import { Toast } from '@/utils/verifty';

const SortConf = () => {
  const [orgDetail, setOrgDetail] = useState<{
    companyName: string;
    companyId: string;
    companyPhone: string;
    companyNum: string;
  }>({
    companyName: '',
    companyId: '',
    companyPhone: '',
    companyNum: '',
  });
  const [dataSource, setDataSource] = useState<SortConfing[]>([]);
  const editId = new URLSearchParams(window.location.search).get('id') || '';
  const [weightDicts, setWeightDicts] = useState<Dicts[]>([]);
  const [form] = useForm();
  // 获取表格数据
  const getDataSource = () => {
    queryUsingGETCCarbonFactorWeightControllerApi(+editId).then(({ data }) => {
      const configs = (data?.data as any)?.data as unknown as SortConfing[];
      if (configs.length) {
        form.setFieldsValue(
          Object.values(configs).reduce((tmp, next) => {
            return {
              ...tmp,
              [`type-${next.weightId}`]: next.type,
              [`weight-${next.weightId}`]: next.weight,
            };
          }, {} as Record<string, any>),
        );
      }
      setDataSource(configs);
    });
  };
  useEffect(() => {
    // 组织详情
    if (editId) {
      // 获取组织信息
      apiQueryCompany({
        companyId: editId,
      }).then(({ data }) => {
        setOrgDetail(data.data);
      });
      getDataSource();
      listALLByDictTypeBatch({ dictTypes: 'weightType' }).then(({ data }) => {
        setWeightDicts(data?.data?.weightType || []);
      });
    }
  }, [editId]);
  return (
    <div className={style.wrapper}>
      <div className={style.orgMsgWrapper}>
        <div className={style.orgInfos}>
          <p>组织名称：{orgDetail.companyName}</p>
          <p>组织编码：{orgDetail.companyNum}</p>
          <p>组织负责人账号：{orgDetail.companyPhone}</p>
        </div>
        <Button
          type='primary'
          onClick={async () => {
            Modal.confirm({
              title: '是否重置排序规则至初始化设置？',
              okText: '确定重置',
              cancelText: '取消',
              onOk: () => {
                initWeightUsingGETCCarbonFactorWeightControllerApi(
                  +editId,
                ).then(({ data }) => {
                  // @ts-ignore
                  if (data?.code === 200) {
                    Toast('success', '数据恢复成功');
                    getDataSource();
                  }
                });
              },
            });
          }}
        >
          恢复初始化排序
        </Button>
      </div>
      <Form form={form}>
        <Table
          columns={columns({
            setDataSource,
            weightDicts,
            dataSource,
            companyId: +editId,
          })}
          rowClassName={style.tableRow}
          dataSource={dataSource}
        />
      </Form>
      <FormActions
        buttons={[
          {
            title: '确定',
            type: 'primary',
            onClick: () =>
              form.validateFields().then(() => {
                if (dataSource.length <= 0) {
                  return Toast('error', '必须添加一条数据');
                }
                updateUsingPOSTCCarbonFactorWeightControllerApi(
                  dataSource,
                ).then(({ data }) => {
                  // @ts-ignore
                  if (data?.code === 200) Toast('success', '更新成功');
                });
              }),
          },
          {
            title: '取消',
            onClick: async () => history.go(-1),
          },
        ]}
      />
    </div>
  );
};

export default SortConf;
