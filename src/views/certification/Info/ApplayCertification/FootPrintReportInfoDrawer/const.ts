export enum FactorModalTabType {
  'time' = 'time',
  'position' = 'positon',
  'tech' = 'tech',
  'data' = 'data',
  'method' = 'method',
}

export const FACTORMODALTABTYPE_LABEL = {
  [FactorModalTabType.time]: '时间相关性',
  [FactorModalTabType.position]: '地域相关性',
  [FactorModalTabType.tech]: '技术相关性',
  [FactorModalTabType.data]: '数据准确度',
  [FactorModalTabType.method]: '方法学',
};

export enum DATATYPE {
  // 1. 原材料获取
  RawMaterialAcquisition = 0,
  // 2. 能源资源类
  EnergyResources = 1,
  // 3. 运输类
  Transportation = 2,
  // 4. 产品使用类
  ProductUsage = 3,
  // 5. 废弃处置类
  Disposal = 4,
}

export const DATATYPE_ICON = {
  [DATATYPE.RawMaterialAcquisition]: 'icon-icon_yuancailiaohuoqu1',
  [DATATYPE.EnergyResources]: 'icon-icon_shuihao',
  [DATATYPE.Transportation]: 'icon-icon_yunshu',
  [DATATYPE.ProductUsage]: 'icon-icon_chanpinshiyong',
  [DATATYPE.Disposal]: 'icon-icon_kezaishengfeiliao',
};

export const DATATYPE_COLOR = {
  [DATATYPE.RawMaterialAcquisition]: '#35B3FA',
  [DATATYPE.EnergyResources]: '#2BB6E1',
  [DATATYPE.Transportation]: '#F39864',
  [DATATYPE.ProductUsage]: '#01C1CD',
  [DATATYPE.Disposal]: '#999EA4',
};
