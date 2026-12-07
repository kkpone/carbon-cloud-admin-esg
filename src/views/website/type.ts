import { Dicts } from '@/hooks/useFieldUnitDictSource';

export interface WebsiteArticleRequest {
  /**
   * 页码
   */
  pageNum: number;
  /**
   * 每页条数
   */
  pageSize: number;
  [property: string]: any;
}

export type WebsiteContentType = {
  websiteContentType: Dicts[];
  websiteArticleIndustry: Dicts[];
  websiteLableKeyword: Dicts[];
  websitePage: Dicts[];
};

export interface WebsiteArticleDataType {
  title: string;
  titleOther: string;
  titleEn?: string;
  titleOtherEn?: string;
  content: string;
  auth: string;
  orderNum: string;
  isTop: string;
  jumpUrl: string;
  herfUrl: string;
  path: string;
  describes: string;
  imageUrl: string;
  buttonText: string;
  remark: string;
  imageUrlH5: string;
  articleLabel: string;
  showPage: string | undefined;
  contentType: string;
  industry: string | undefined;
  publishTime: Date;
  modelType: string;
  langType?: number;
  id: number | string;
  articleLabelList: { cname: string }[];
  reportUrl?: string;
}

export interface FormMulliteWebsiteArticleDeviceData {
  title: string;
  titleOther: string;
  titleEn?: string;
  titleOtherEn?: string;
  articleLabel: string;
  showPage: string | undefined;
  contentType: string;
  industry: string | undefined;
  modelType: number;
  langType?: number;
  imageUrl: ImageURL[] | string;
  imageUrlH5: ImageURL[] | string;
  content: string;
  reportUrl: ImageURL[] | string;
  [x: string]: any;
}

export interface ImageURL {
  url: string;
  name: string;
  uid: string;
}
