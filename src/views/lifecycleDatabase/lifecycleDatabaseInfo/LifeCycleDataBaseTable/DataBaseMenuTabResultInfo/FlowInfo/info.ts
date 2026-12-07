/** 流info配置 */
export const infoFlowFiledColumns = [
  {
    title: '流信息',
    infoItems: [
      { label: '流名称', key: 'baseName' },
      { label: '处理、标准和路线', key: 'treatmentStandardsRoutes' },
      { label: '混合和位置类型', key: 'mixAndLocationTypes' },
      { label: '定量流特性', key: 'flowProperties' },
      { label: '流UUID', key: 'uuid' },
      { label: '流类型', key: 'typeOfDataSet_name' },
      { label: '基本流分类', key: 'category_name' },
      { label: '流分类', key: 'flowDataClassifications' },
      { label: '同义词', key: 'synonyms' },
      { label: '参考流特性', key: 'referenceFlowProperty' },
      { label: '地理代表性', key: 'locationOfSupply' },
      { label: '技术代表性', key: 'technologicalApplicability' },
      { label: 'CAS码', key: 'casNumber' },
      { label: '化学和式', key: 'sumFormula' },
      { label: '流描述', key: 'generalComment' },
    ],
  },
  {
    title: '管理信息',
    infoItems: [
      { label: '数据集版本', key: 'dataSetVersion' },
      { label: '数据集URI', key: 'permanentDataSetUri' },
      { label: '版权归属', key: 'ownerShortName' },
      { label: '更新人', key: 'updateUser' },
      { label: '更新时间', key: 'timeStamp' },
    ],
  },
];
