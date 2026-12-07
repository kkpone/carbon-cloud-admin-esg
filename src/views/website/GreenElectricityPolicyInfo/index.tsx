import { Button, Cascader, DatePicker, Form, Input } from 'antd';
import { FC, useEffect, useState } from 'react';
import { useHistory, useParams } from 'react-router-dom';
import {
  getGreenElectricityPolicyInfo,
  getProvince,
  updateGreenElectricityPolicy,
  addGreenElectricityPolicy,
} from './service';
import dayjs from 'dayjs';
import { WebsiteRouteRouteMaps } from '@/router/routes/website/websiteEnum';
import { Toast } from '@/utils/verifty';
const { Item, useForm } = Form;

const GreenElectricityPolicyInfo: FC = () => {
  const { id } = useParams<{ id: string }>();

  const [provinceList, setProvinceList] = useState<Record<string, any>[]>([]);

  const [form] = useForm();

  const history = useHistory();

  const submit = async () => {
    const values = await form.validateFields();
    const postData = {
      ...values,
      areaCode: values.areaCode?.join(','),
      publishTime: values.publishTime?.format('YYYY-MM-DD'),
    };

    if (id) {
      await updateGreenElectricityPolicy({ ...postData, id });
    } else {
      await addGreenElectricityPolicy(postData);
    }
    Toast('success', '操作成功');
    history.push(WebsiteRouteRouteMaps.greenElectricityPolicy);
  };

  useEffect(() => {
    getProvince({ level: 2 }).then(({ data }) => {
      setProvinceList(data.data);
    });
    if (id) {
      getGreenElectricityPolicyInfo({ id }).then(({ data }) => {
        form.setFieldsValue({
          ...data.data,
          publishTime: data.data.publishTime
            ? dayjs(data.data.publishTime)
            : null,
          areaCode: data.data.areaCode
            ?.split(',')
            .map((code: string) => Number(code)),
        });
      });
    }
  }, [id]);
  return (
    <div>
      <Form form={form} layout='vertical'>
        <Item name='content' label='政策内容' rules={[{ required: true }]}>
          <Input.TextArea placeholder='政策内容' />
        </Item>
        <Item
          name='contentEn'
          label='政策内容-英文'
          rules={[{ required: true }]}
        >
          <Input.TextArea placeholder='政策内容-英文' />
        </Item>
        <Item
          name='areaCode'
          label='标签（适用地区/行业）'
          rules={[{ required: true }]}
        >
          <Cascader
            options={provinceList}
            changeOnSelect
            fieldNames={{ label: 'name', value: 'code' }}
            placeholder='标签（适用地区/行业）'
          />
        </Item>
        <Item name='publishTime' label='发布时间' rules={[{ required: true }]}>
          <DatePicker placeholder='发布时间' />
        </Item>
        <Item name='publishBy' label='发布者'>
          <Input placeholder='发布者' />
        </Item>
      </Form>
      <div
        style={{
          marginTop: 16,
          display: 'flex',
          justifyContent: 'center',
          columnGap: 16,
        }}
      >
        <Button
          onClick={() =>
            history.push(WebsiteRouteRouteMaps.greenElectricityPolicy)
          }
        >
          返回
        </Button>
        <Button type='primary' onClick={submit}>
          提交
        </Button>
      </div>
    </div>
  );
};

export default GreenElectricityPolicyInfo;
