import { Moment } from 'moment';
import { Dicts } from '@/views/emission/utils/index-type';

export interface ProductProps {
  productform?: string;
  productId?: string | null;
  status: number;
  auth?: number | null;
  [key: string]: any;
}

export interface LocalProductProp {
  productName: string;
  productId: string;
  productInfo: string;
}

export interface QueryProps {
  goodsId?: string | undefined;
  id?: string;
}

export interface GoodsListProps {
  priceType?: string;
  value: number | string;
  realPrice: number;
  standPrice: number;
}

export interface EditPrderProps {
  totalMoney?: number | string;
  id?: number | string;
  goodsName: string | number;
  goodsId: string | number;
  goodsAttribute: string | number;
  type: string | number;
  goodsInfo: string | number;
  labels: string | number;
  productList: { productId: string }[];
  payTime?: Moment; // 行业类别
  status?: string;
  priceList: {
    priceType: string;
    value: number | string;
    realPrice: number | string;
    standPrice: number | string;
  }[];
}

export type PublishTypeData = Record<
  // 'message_publish' |
  'notice_publish',
  Dicts[]
>;
