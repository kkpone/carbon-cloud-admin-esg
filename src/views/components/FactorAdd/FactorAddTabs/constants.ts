/** 甲烷（CH₄） */
export const GreenhouseGasesCH4Type = 'g2';

/** 氧化亚氮（N₂O） */
export const GreenhouseGasesN2OType = 'g3';

/** 氢氟碳化物（HFCs） */
export const GreenhouseGasesHFCsType = 'g4';

/** 全氟化碳（PFCs） */
export const GreenhouseGasesPFCsType = 'g5';

/** 1-项目计算值 / 2-其他机构或出版社(选择来源) / 3自建来源 */
export const IsItemCcalculation = {
  ITEM: 1,
  SELECT: 2,
  WRITE: 3,
};

export const IsItemCcalculationLabel = {
  [IsItemCcalculation.ITEM]: '项目计算值',
  [IsItemCcalculation.SELECT]: '选择来源',
  [IsItemCcalculation.WRITE]: '自建来源',
};
