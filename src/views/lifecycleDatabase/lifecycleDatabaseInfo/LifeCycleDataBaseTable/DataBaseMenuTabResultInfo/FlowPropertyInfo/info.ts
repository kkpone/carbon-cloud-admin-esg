/** 流特性info配置 */
export const infoFlowProprietyFiledColumns = [
  {
    title: '流特性信息',
    infoItems: [
      { label: '流特性名称', key: 'name' },
      { label: '流特性UUID', key: 'uuid' },
      { label: '同义词', key: 'synonyms' },
      { label: '参考单位组', key: 'referenceUnitGroup' },
      { label: '流特性分类', key: 'flowPropertyDataClassifications' },
      { label: '流特性描述', key: 'generalComment' },
      { label: '数据来源', key: 'dataSources' },
    ],
  },
  {
    title: '管理信息',
    infoItems: [
      { label: '数据集版本', key: 'dataSetVersion' },
      { label: '数据集URI', key: 'permanentDataSetUri' },
      { label: '版权归属', key: 'ownerShortName' },
      { label: '更新时间', key: 'timeStamp' },
    ],
  },
];
