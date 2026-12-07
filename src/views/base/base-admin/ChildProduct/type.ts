export type ProductSku = {
  id: number;
  productType: string;
  productId: string;
  skuType: string;
  skuLabel: string;
  skuLimit: 0 | 1;
  skuCount: number;
};

export type ChildProduct = {
  id: number | string;
  parentId: number | string;
  productName: string;
  productId: string;
  status: string | number;
  priority: string | number;
  productInfo: string;
  permissionIds: (string | number)[];
  half: (string | number)[];
  productSkuList: ProductSku[];
};
