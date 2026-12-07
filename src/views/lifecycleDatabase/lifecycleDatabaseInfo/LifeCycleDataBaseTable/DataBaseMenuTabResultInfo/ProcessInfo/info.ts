/** 过程信息info配置 */
export const infoFiledColumns = [
  {
    title: '过程信息',
    infoItems: [
      { label: '过程名称', key: 'baseName' },
      { label: '处理、标准和路线', key: 'treatmentStandardsRoutes' },
      { label: '混合和位置类型', key: 'mixAndLocationTypes' },
      { label: '定量产品或工艺特性', key: 'functionalUnitFlowProperties' },
      { label: '过程UUID', key: 'uuid' },
      { label: '过程类型', key: 'dataSetType_name' },
      { label: '过程分类', key: 'classificationList' },
      { label: '同义词', key: 'synonyms' },
      {
        label: '背景信息',
        key: 'backgroundInfoList',
      },
      { label: '过程描述', key: 'generalComment' },
    ],
  },
  {
    title: '定量参考',
    infoItems: [
      { label: '定量参考类型', key: 'quantitativeReferenceType_name' },
      {
        label: '定量参考',
        key: 'quantitativeReferenceList',
      },
    ],
  },
  {
    title: '时间代表性',
    infoItems: [
      {
        label: '时间周期',
        key: 'timePeriod',
      },
      {
        label: '时间代表性描述',
        key: 'timeRepresentativenessDescription',
      },
    ],
  },
  {
    title: '地理代表性',
    infoItems: [
      { label: '位置', key: 'location' },
      { label: '经纬度', key: 'longitudeAndLatitude' },
      { label: '地理代表性描述', key: 'geographyDescription' },
    ],
  },
  {
    title: '技术代表性',
    infoItems: [
      { label: '技术说明', key: 'technologyDescription' },
      { label: '技术用途', key: 'technicalPurposeOfProductOrProcess' },
      { label: '技术图谱', key: 'pictogramOfTechnology' },
      { label: '工艺流程图', key: 'flowDiagramOrPictureList' },
    ],
  },
  {
    title: '建模和验证',
    infoItems: [
      { label: 'LCI方法原理', key: 'lciMethodPrinciple_name' },
      { label: 'LCI方法', key: 'lciMethodApproaches_name' },
      { label: '建模常量', key: 'modelingConstants' },
      { label: '模型完整性', key: 'completenessProductModel_name' },
    ],
  },
  {
    title: '管理信息',
    infoItems: [
      { label: '数据集版本', key: 'dataSetVersion' },
      { label: '数据集URI', key: 'permanentDataSetUri' },
      { label: '版权归属', key: 'ownerShortName' },
      { label: '是否存在版权', key: 'copyright' },
      { label: '许可证类型', key: 'licenseType' },
      { label: '访问和使用限制', key: 'accessRestrictions' },
      { label: '更新人', key: 'updateUser' },
      { label: '更新时间', key: 'timeStamp' },
    ],
  },
];
