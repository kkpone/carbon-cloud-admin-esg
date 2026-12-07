import { SysProductFree } from '@/sdks/java/v3';

/**
 * @description 产品类型 1 产品碳足迹基础班 2 再生塑料
 */
export enum ProductType {
  'footprint' = 1,
  'plastics' = 2,
}

export type FreeProductType = SysProductFree;

export type FreeProductSearchParams = {
  productName?: string;
  productId?: string;
};
export interface LanguageList {
  multiId: string;
  languageId: string;
  languageContent: string;
  id: number;
  key: string;
  [k: string]: any;
}
