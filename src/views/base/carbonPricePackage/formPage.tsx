import { Form, FormProps } from 'antd';
import moment from 'dayjs';
import { FC, useEffect, useState } from 'react';
import { useHistory } from 'react-router-dom';

import { FormActions } from '@/components/FormActions';
import FormItemUtil from '@/components/FormUtil/FormItemUtil';
import { formPropsInit } from '@/components/FormUtil/util';
import { Toast } from '@/utils/verifty';
import { apiMnumListALLByDictTypeBatch } from '@/views/emission/service';
import { Dicts } from '@/views/emission/utils/index-type';

import {
  apiCarbonPriceAdd,
  apiCarbonPriceEdit,
  apiCarbonPriceInfo,
  apiListDictTypeAndDataByType,
} from '../lowerCarbonPackage/service';

const CarbonPricePackage: FC = () => {
  const history = useHistory();
  const path = history.location.pathname;
  const [pageType, setPageType] = useState<'detail' | 'edit' | 'add'>('detail');
  const carbonPriceId =
    new URLSearchParams(window.location.search).get('carbonPriceId') || '';
  const [form] = Form.useForm();
  const [bazaarList, setBazaarList] = useState<Dicts[]>([]);
  const [productList, setProductList] = useState<any[]>([]);
  const [productOption, setProductOption] = useState<any[] | undefined>([]);

  const basicsFormProps: FormProps = {
    ...formPropsInit(),
    form,
    layout: 'vertical',
    labelCol: { span: 24 },
    wrapperCol: { span: 24 },
  };
  const formItems: any = [
    {
      label: '交易日期',
      name: 'dealDate',
      type: 'date',
      col: 12,
      placeholder: '请输入',
      rules: pageType !== 'detail',
      props: {
        style: { width: 400 },
        disabled: pageType === 'detail',
        disabledDate: (current: any) => {
          return current && current > moment().endOf('day');
        },
      },
    },
    {
      label: '市场',
      name: 'bazaar',
      type: 'select',
      col: 12,
      placeholder: '请输入',
      rules: pageType !== 'detail',
      props: {
        style: { width: 400 },
        options: bazaarList,
        disabled: pageType === 'detail',
        fieldNames: {
          label: 'dictLabel',
          value: 'dictValue',
        },
        onChange(value: string) {
          setProductOption(
            productList?.find(item => item.dictValue === value)?.enumList,
          );
          form.setFieldsValue({ ...form.getFieldsValue(true), product: null });
        },
      },
    },
    {
      label: '交易产品',
      name: 'product',
      type: 'select',
      col: 12,
      placeholder: '请输入',
      rules: pageType !== 'detail',
      props: {
        style: { width: 400 },
        options: productOption,
        disabled: pageType === 'detail',
        fieldNames: {
          label: 'dictLabel',
          value: 'dictValue',
        },
      },
    },
    {
      label: '成交量（吨）',
      name: 'turnover',
      type: 'inputNumber',
      col: 12,
      placeholder: '请输入',
      rules: pageType !== 'detail',
      props: {
        style: { width: 400 },
        disabled: pageType === 'detail',
        max: 999999999999.999,
        min: 0,
        onChange(val: number) {
          form.setFieldsValue({
            ...form.getFieldsValue(true),
            turnover: Number(val?.toFixed(3)),
          });
          const turnoverPrice = form.getFieldValue('turnoverPrice');
          if (turnoverPrice && val) {
            form.setFieldsValue({
              ...form.getFieldsValue(true),
              turnoverPriceAvg: Number(turnoverPrice / val)?.toFixed(2),
            });
          }
        },
      },
    },
    {
      label: '成交金额（元）',
      name: 'turnoverPrice',
      type: 'inputNumber',
      col: 12,
      placeholder: '请输入',
      rules: pageType !== 'detail',
      props: {
        style: { width: 400 },
        disabled: pageType === 'detail',
        max: 999999999999.99,
        min: 0,
        onChange(val: number) {
          form.setFieldsValue({
            ...form.getFieldsValue(true),
            turnoverPrice: Number(val?.toFixed(2)),
          });
          const turnover = form.getFieldValue('turnover');
          if (turnover && val) {
            form.setFieldsValue({
              ...form.getFieldsValue(true),
              turnoverPriceAvg: Number(val / turnover)?.toFixed(2),
            });
          }
        },
      },
    },
    {
      label: '成交均价（元/吨）',
      name: 'turnoverPriceAvg',
      type: 'inputNumber',
      col: 12,
      placeholder: '请输入',
      rules: pageType !== 'detail',
      props: {
        style: { width: 400 },
        disabled: pageType === 'detail',
        min: 0,
        max: 999999.99,
      },
    },
    {
      label: '开盘价（元/吨）',
      name: 'openingPrice',
      type: 'inputNumber',
      col: 12,
      placeholder: '请输入',
      rules: false,
      props: {
        style: { width: 400 },
        disabled: pageType === 'detail',
        max: 999999.99,
        min: 0,
        onChange(val: number) {
          form.setFieldsValue({
            ...form.getFieldsValue(true),
            openingPrice: Number(val?.toFixed(2)),
          });
        },
      },
    },
    {
      label: '最高价（元/吨）',
      name: 'highestPrice',
      type: 'inputNumber',
      col: 12,
      placeholder: '请输入',
      rules: false,
      props: {
        style: { width: 400 },
        disabled: pageType === 'detail',
        max: 999999.99,
        min: 0,
        onChange(val: number) {
          form.setFieldsValue({
            ...form.getFieldsValue(true),
            highestPrice: Number(val?.toFixed(2)),
          });
        },
      },
    },
    {
      label: '最低价（元/吨）',
      name: 'lowestPrice',
      type: 'inputNumber',
      col: 12,
      placeholder: '请输入',
      rules: false,
      props: {
        style: { width: 400 },
        disabled: pageType === 'detail',
        max: 999999.99,
        min: 0,
        onChange(val: number) {
          form.setFieldsValue({
            ...form.getFieldsValue(true),
            lowestPrice: Number(val?.toFixed(2)),
          });
        },
      },
    },
    {
      label: '收盘价（元/吨）',
      name: 'closingPrice',
      type: 'inputNumber',
      col: 12,
      placeholder: '请输入',
      rules: false,
      props: {
        style: { width: 400 },
        disabled: pageType === 'detail',
        max: 999999.99,
        min: 0,
        onChange(val: number) {
          form.setFieldsValue({
            ...form.getFieldsValue(true),
            closingPrice: Number(val?.toFixed(2)),
          });
        },
      },
    },
  ];
  const getDictData = () => {
    apiMnumListALLByDictTypeBatch({ dictTypes: 'carbon_price' }).then(
      (res: any) => {
        setBazaarList(res.data.data.carbon_price);
      },
    );
  };
  const getDicProduct = () => {
    apiListDictTypeAndDataByType({ dictType: 'base_pruduct' }).then(
      (res: any) => {
        setProductList(res.data.data);
      },
    );
  };
  const getDetail = () => {
    apiCarbonPriceInfo(carbonPriceId).then((res: any) => {
      const datas = res.data.data;
      form.setFieldsValue({
        ...datas,
        dealDate: moment(datas.dealDate),
      });
      apiListDictTypeAndDataByType({ dictType: 'base_pruduct' }).then(
        (base_pruduct: any) => {
          setProductList(base_pruduct.data.data);
          const bazaarValue = base_pruduct.data.data.find(
            (item: any) => item.dictLabel === datas.bazaar,
          )?.dictValue;
          setProductOption(
            base_pruduct.data.data?.find(
              (item: any) => item.dictValue === bazaarValue,
            )?.enumList,
          );
        },
      );
    });
  };
  useEffect(() => {
    getDictData();
    if (path.includes('Detail')) {
      setPageType('detail');
    } else if (path.includes('Edit')) {
      setPageType('edit');
    } else if (path.includes('Add')) {
      setPageType('add');
      getDicProduct();
    }

    carbonPriceId && getDetail();
  }, []);
  return (
    <>
      <FormItemUtil
        antdFormProps={basicsFormProps}
        formItems={formItems}
        paddRight={30}
      />
      <FormActions
        buttons={
          pageType === 'detail'
            ? [
                {
                  type: 'default',
                  title: '返回',
                  onClick: async () => {
                    history.goBack();
                  },
                },
              ]
            : [
                {
                  type: 'primary',
                  title: `保存`,
                  onClick: async () => {
                    form.validateFields().then(() => {
                      const formDat = form.getFieldsValue(true);

                      let data = {
                        ...formDat,
                        dealDate: moment(formDat.dealDate).format('YYYY-MM-DD'),
                      };
                      let api;
                      let tip = '';
                      if (carbonPriceId) {
                        api = apiCarbonPriceEdit;
                        data = { ...data, carbonPriceId };
                        tip = '编辑成功';
                      } else {
                        api = apiCarbonPriceAdd;
                        tip = '添加成功';
                      }
                      api(data).then(() => {
                        Toast('success', tip);
                        setTimeout(() => {
                          history.go(-1);
                        }, 500);
                      });
                    });
                  },
                },
                {
                  type: 'default',
                  title: '返回',
                  onClick: async () => {
                    history.goBack();
                  },
                },
              ]
        }
      />
    </>
  );
};
export default CarbonPricePackage;
