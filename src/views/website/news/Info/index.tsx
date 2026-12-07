import { FC, useEffect, useMemo, useState } from 'react';
import {
  DatePicker,
  Form,
  FormGrid,
  FormItem,
  FormLayout,
  Input,
  Radio,
  Select,
  TreeSelect,
} from '@formily/antd-v5';
import { createForm } from '@formily/core';
import { createSchemaField } from '@formily/react';
import useUrlState from '@ahooksjs/use-url-state';
import { useHistory, useParams } from 'react-router-dom';
import { schema } from './schema';
import FormilyPictureCardUpload from '@/components/FormilyPictureCardUpload';
import { listALLByDictTypeBatch } from '@/api/api';
import {
  FormMulliteWebsiteArticleDeviceData,
  ImageURL,
  WebsiteArticleDataType,
  WebsiteContentType,
} from '../../type';
import FormilyMyEditor from '@/components/FormilyMyEditor';
import { FormActions } from '@/components/FormActions';
import style from './index.module.scss';
import {
  addWebsiteArticleApi,
  editWebsiteArticleApi,
  getWebsiteArticleApi,
} from '../../service';
import { Toast } from '@/utils/verifty';
import { FormilyFileUpload } from '@/components/FormilyFileUpload';
import { WebsiteRouteRouteMaps } from '@/router/routes/website/websiteEnum';

const SchemaField = createSchemaField({
  components: {
    Input,
    Select,
    Form,
    FormItem,
    FormGrid,
    FormLayout,
    Radio,
    DatePicker,
    TreeSelect,
    FormilyPictureCardUpload,
    FormilyMyEditor,
    FormilyFileUpload,
  },
});

const NewsInfo: FC = () => {
  const params = useParams<{ pageType: string }>();
  const history = useHistory();
  const [urlState] = useUrlState<{
    id: string;
    pageSize: number;
    current: number;
    searchKey: string;
  }>();
  /** 文章详情页面 */
  const [actDetail, setActDetail] = useState<WebsiteArticleDataType>();
  const form = useMemo(
    () =>
      createForm({
        readPretty: params.pageType === 'show',
        initialValues: {
          langType: 1, // 默认值为全平台
        },
      }),
    [params.pageType],
  );
  /** 内容分类 */
  const [websiteContentTypeList, setWebsiteContentType] = useState<
    WebsiteContentType['websiteContentType']
  >([]);
  /** 行业分类 */
  const [websiteArticleIndustryList, setWebsiteArticleIndustry] = useState<
    WebsiteContentType['websiteArticleIndustry']
  >([]);
  /** 文章标签 */
  const [websiteLableKeywordList, setWebsiteLableKeyword] = useState<
    WebsiteContentType['websiteLableKeyword']
  >([]);
  /** 文章可展示页面 */
  const [websitePageList, setWebsitePage] = useState<
    WebsiteContentType['websitePage']
  >([]);

  const getContentTypeList = async () => {
    const { data } = await listALLByDictTypeBatch<WebsiteContentType>({
      dictTypes:
        'websiteContentType,websiteArticleIndustry,websiteLableKeyword,websitePage',
    });
    setWebsiteContentType(data?.data?.websiteContentType);
    setWebsiteArticleIndustry(data?.data?.websiteArticleIndustry);
    setWebsiteLableKeyword(data?.data?.websiteLableKeyword);
    setWebsitePage(data?.data?.websitePage);
  };

  /** 设置表单枚举值 */
  useEffect(() => {
    /** 内容分类 */
    form.setFieldState('contentType', {
      dataSource: websiteContentTypeList?.map?.(item => ({
        label: item.dictLabel,
        value: item.dictValue,
      })),
    });
    /** 行业分类 */
    form.setFieldState('industry', {
      dataSource: websiteArticleIndustryList?.map?.(item => ({
        label: item.dictLabel,
        value: item.dictValue,
      })),
    });
    /** 文章标签 */
    form.setFieldState('articleLabel', {
      dataSource: websiteLableKeywordList?.map?.(item => ({
        label: item.dictLabel,
        value: item.dictValue,
      })),
    });
    /** 文章可展示页面 */
    form.setFieldState('showPage', {
      dataSource: websitePageList?.map?.(item => ({
        label: item.dictLabel,
        value: item.dictValue,
      })),
    });
  }, [
    websiteContentTypeList,
    websiteArticleIndustryList,
    websiteLableKeywordList,
    websitePageList,
  ]);

  /** 获取详情接口数据 */
  const getActDetail = async () => {
    const { data } = await getWebsiteArticleApi({ id: urlState.id });
    setActDetail(data?.data);
  };

  const onEditorChange = (val: any, type: string) => {
    form.setFieldState([type], {
      value: val,
    });
  };

  useEffect(() => {
    getContentTypeList();
  }, []);

  /** 如果是详情或编辑 */
  useEffect(() => {
    if (urlState.id && params.pageType !== 'add') {
      getActDetail();
    }
  }, []);

  useEffect(() => {
    if (actDetail) {
      const isShow = params.pageType === 'edit';
      const articleLabel = isShow
        ? actDetail?.articleLabel?.split(',') || []
        : actDetail?.articleLabelList?.map(item => item.cname);
      const formValues = {
        ...actDetail,
        articleLabel,
        imageUrl: [{ url: actDetail?.imageUrl }],
        imageUrlH5:
          (actDetail?.imageUrlH5 && [{ url: actDetail?.imageUrlH5 }]) ||
          undefined,
        contentType: actDetail?.contentType?.split(','),
        showPage: actDetail?.showPage?.split(','),
        industry: actDetail?.industry?.split(','),
        reportUrl: [{ url: actDetail?.reportUrl, name: actDetail?.reportUrl }],
      };
      // 确保 langType 被正确设置，优先使用接口返回的值
      if (actDetail?.langType !== undefined && actDetail?.langType !== null) {
        formValues.langType = Number(actDetail.langType);
      } else {
        formValues.langType = 1; // 如果没有则默认为1
      }
      form.setValues(formValues);
    }
  }, [actDetail]);

  return (
    <div className={style.newsInfo}>
      <Form form={form} previewTextPlaceholder='-'>
        <SchemaField schema={schema(onEditorChange)} />
      </Form>
      <FormActions
        buttons={
          params.pageType === 'show'
            ? [
                {
                  type: 'default',
                  title: '返回',
                  onClick: async () => {
                    history.push({
                      pathname: WebsiteRouteRouteMaps.news,
                      search: `?current=${urlState?.current}&pageSize=${
                        urlState?.pageSize
                      }${
                        urlState?.searchKey
                          ? `&searchKey=${urlState?.searchKey}`
                          : ''
                      }`,
                    });
                  },
                },
              ]
            : [
                {
                  type: 'primary',
                  title: '确认',
                  onClick: async () => {
                    const values =
                      await form.submit<FormMulliteWebsiteArticleDeviceData>();
                    const processValues = (
                      valuesInfo: FormMulliteWebsiteArticleDeviceData,
                    ): Partial<FormMulliteWebsiteArticleDeviceData> => ({
                      imageUrl: (valuesInfo?.imageUrl as ImageURL[])[0]?.url,
                      imageUrlH5: (valuesInfo?.imageUrlH5 as ImageURL[])?.[0]
                        ?.url,
                      reportUrl: (valuesInfo?.reportUrl as ImageURL[])?.[0]
                        ?.url,
                      articleLabel: valuesInfo?.articleLabel.toString(),
                      contentType: valuesInfo?.contentType.toString(),
                      showPage: valuesInfo?.showPage
                        ? valuesInfo.showPage.toString()
                        : undefined,
                      industry: valuesInfo?.industry
                        ? valuesInfo?.industry?.toString()
                        : undefined,
                      publishTime: `${valuesInfo?.publishTime} 00:00:00`,
                      langType: valuesInfo?.langType
                        ? Number(valuesInfo.langType)
                        : 1,
                    });
                    const apiCall =
                      params.pageType === 'edit'
                        ? editWebsiteArticleApi
                        : addWebsiteArticleApi;
                    const { data } = await apiCall({
                      ...values,
                      ...processValues(values),
                      id: params.pageType === 'edit' ? urlState.id : undefined,
                    });
                    if (data?.code === 200) {
                      Toast('success', '提交成功');
                      // 新增保留页数，去掉搜索词，
                      if (params.pageType === 'add') {
                        history.push({
                          pathname: WebsiteRouteRouteMaps.news,
                          search: `?current=1&pageSize=${urlState?.pageSize}`,
                        });
                      } else {
                        history.push({
                          pathname: WebsiteRouteRouteMaps.news,
                          search: `?current=${urlState?.current}&pageSize=${
                            urlState?.pageSize
                          }${
                            urlState?.searchKey
                              ? `&searchKey=${urlState?.searchKey}`
                              : ''
                          }`,
                        });
                      }
                    } else {
                      Toast('warn', data?.msg ?? '提交失败');
                    }
                  },
                },
                {
                  title: '取消',
                  onClick: async () => {
                    history.push({
                      pathname: WebsiteRouteRouteMaps.news,
                      search: `?current=${urlState?.current}&pageSize=${
                        urlState?.pageSize
                      }${
                        urlState?.searchKey
                          ? `&searchKey=${urlState?.searchKey}`
                          : ''
                      }`,
                    });
                  },
                },
              ]
        }
      />
    </div>
  );
};
export default NewsInfo;
