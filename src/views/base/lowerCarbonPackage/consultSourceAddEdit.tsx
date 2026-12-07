/*
 * @@description:
 * @Author: 李星辰 xingchen@carbonstop.net
 * @Date: 2022-10-26 11:09:58
 * @LastEditors: 李星辰 xingchen@carbonstop.net
 * @LastEditTime: 2023-02-06 18:23:16
 */
import { Button, Form, FormProps } from 'antd';
import moment from 'dayjs';
import { FC, useEffect, useState } from 'react';
import { useHistory } from 'react-router-dom';

import { FormActions } from '@/components/FormActions';
import FormItemUtil from '@/components/FormUtil/FormItemUtil';
import { formPropsInit } from '@/components/FormUtil/util';
import { RouteMaps } from '@/router';
import { Toast } from '@/utils/verifty';
import { apiMnumListALLByDictTypeBatch } from '@/views/emission/service';
import { Dicts } from '@/views/emission/utils/index-type';

import { LowerFormData } from './commData/fromData';
import { apiInformationAdd, apiSourceInfo } from './service';

const ConsultSourceAddEdit: FC = () => {
  const history = useHistory();
  const path = history.location.pathname;
  const [pageType, setPageType] = useState<'reprint' | 'detail'>('detail');
  const [imageUrl, setImageUrl] = useState<string>('');
  const [mobileImageUrl, setMobileImageUrl] = useState<string>('');
  const [bannerImageUrl, setBannerImageUrl] = useState<string>('');
  const [orBanner, setOrBanner] = useState<boolean>(false);
  //   const [pageType, setPageType] = useState<'edit' | 'add' | 'detail'>('');
  const [form] = Form.useForm();
  const [classifyList, setClassifyList] = useState<Dicts[]>([]);
  const [context, setContext] = useState<string>('');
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
  const informationMessageCrawlingId =
    new URLSearchParams(window.location.search).get(
      'informationMessageCrawlingId',
    ) || '';
  const getInfoData = () => {
    apiSourceInfo(informationMessageCrawlingId).then((res: any) => {
      const datas = res.data.data;
      form.setFieldsValue({
        ...datas,
        categorys: datas.categorys?.split(','),
        createTime: moment(datas.createTime),
        publicTime: moment(datas.publicTime),
      });
      setOrBanner(!!datas.orBanner);
      setImageUrl(datas.titleUrl);
      setContext(datas.content);
      setMobileImageUrl(datas.mobileTitleUrl);
      setBannerImageUrl(datas.bannerUrl);
    });
  };
  const getDictData = () => {
    apiMnumListALLByDictTypeBatch({ dictTypes: 'informationClassify' }).then(
      res => {
        setClassifyList(res.data.data.informationClassify);
      },
    );
  };
  useEffect(() => {
    getInfoData();
    getDictData();
    if (path === RouteMaps.consultSourceReprint) {
      setPageType('reprint');
    } else if (path === RouteMaps.consultSourceDetail) {
      setPageType('detail');
    }
  }, []);
  return (
    <div style={{ position: 'relative' }}>
      {pageType === 'detail' ? (
        <Button
          type='primary'
          style={{ position: 'absolute', top: 44, left: 840, zIndex: 2 }}
          onClick={() =>
            history.replace(
              `${RouteMaps.consultSourceReprint}?informationMessageCrawlingId=${informationMessageCrawlingId}`,
            )
          }
        >
          转载
        </Button>
      ) : (
        ''
      )}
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
                      const data = {
                        ...formDat,
                        mainKeyword,
                        categorys: formDat.categorys?.join(','),
                        createTime: null,
                        publicTime: null,
                      };
                      apiInformationAdd(data).then(() => {
                        Toast('success', '转载成功');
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
    </div>
  );
};
export default ConsultSourceAddEdit;
