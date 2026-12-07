/**
 * @file 低碳资讯库
 */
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

import { LowerFormData } from './commData/fromData';
import {
  apiInformationAdd,
  apiInformationEdit,
  apiInformationInfo,
} from './service';

const LowerAddEdit: FC = () => {
  const history = useHistory();
  const path = history.location.pathname;
  const [pageType, setPageType] = useState<'detail' | 'edit' | 'add'>('detail');
  const [imageUrl, setImageUrl] = useState<string>('');
  const [mobileImageUrl, setMobileImageUrl] = useState<string>('');
  const [bannerImageUrl, setBannerImageUrl] = useState<string>('');
  const [classifyList, setClassifyList] = useState<Dicts[]>();
  const [context, setContext] = useState<string>('');
  const [orBanner, setOrBanner] = useState<boolean>(false);

  //   const [pageType, setPageType] = useState<'edit' | 'add' | 'detail'>('');
  const informationMessageId =
    new URLSearchParams(window.location.search).get('informationMessageId') ||
    '';
  const [form] = Form.useForm();
  const formItems: any = LowerFormData({
    history,
    pageType,
    imageUrl,
    setImageUrl,
    form,
    classifyList,
    context,
    setContext,
    mobileImageUrl,
    setMobileImageUrl,
    bannerImageUrl,
    setBannerImageUrl,
    orBanner,
    setOrBanner,
  });
  const basicsFormProps: FormProps = {
    ...formPropsInit(),
    form,
    layout: 'vertical',
    labelCol: { span: 24 },
    wrapperCol: { span: 24 },
  };
  const getDictData = () => {
    apiMnumListALLByDictTypeBatch({ dictTypes: 'informationClassify' }).then(
      res => {
        setClassifyList(res.data.data.informationClassify);
      },
    );
  };
  const getDetail = () => {
    apiInformationInfo(informationMessageId).then((res: any) => {
      const datas = res.data.data;
      form.setFieldsValue({
        ...datas,
        categorys: datas.categorys?.split(','),
      });
      setOrBanner(datas.orBanner !== 0);

      setContext(datas.content);
      setImageUrl(datas.titleUrl);
      setMobileImageUrl(datas.mobileTitleUrl);
      setBannerImageUrl(datas.bannerUrl);
    });
  };
  useEffect(() => {
    getDictData();
    form.setFieldsValue({ name: moment() });
    if (path.includes('Detail')) {
      setPageType('detail');
    } else if (path.includes('Edit')) {
      setPageType('edit');
    } else if (path.includes('Add')) {
      setPageType('add');
    }

    informationMessageId && getDetail();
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
                      let mainKeyword;

                      mainKeyword = formDat.mainKeyword.replaceAll('，', ',');
                      mainKeyword = mainKeyword.replaceAll('、', ',');
                      mainKeyword = mainKeyword.replaceAll('.', ',');
                      mainKeyword = mainKeyword.replaceAll('。', ',');
                      // return;
                      let data = {
                        ...formDat,
                        mainKeyword,
                        categorys: formDat.categorys.join(','),
                        content: context,
                      };

                      let api;
                      let tip = '';
                      if (informationMessageId) {
                        api = apiInformationEdit;
                        data = { ...data, informationMessageId };
                        tip = '编辑成功';
                      } else {
                        api = apiInformationAdd;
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
export default LowerAddEdit;
