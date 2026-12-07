export type CBAMParameter = {
  id: number;
  defaultNameEn: string;
  categoryName: string;
  unit: string;
  unitName: string;
  isExists: number;
  isExists_name: string;
  defaultProcessList: {
    id: number;
    defaultNameEn: string;
    defaultName: string;
  }[];
  defaultPrecursorList: {
    id: number;
    defaultNameEn: string;
    defaultName: string;
  }[];
  defaultProductList: {
    id: number;
    defaultNameEn: string;
    defaultName: string;
  }[];
  defaultCnList: {
    id: number;
    defaultCode: string;
    defaultName: string;
    defaultNameEn: string;
    defaultPer: number;
  }[];
  defaultSaleList: {
    id: number;
    defaultName: string;
    defaultNameEn: string;
    isShow: number;
    isRequired: number;
  }[];
};
