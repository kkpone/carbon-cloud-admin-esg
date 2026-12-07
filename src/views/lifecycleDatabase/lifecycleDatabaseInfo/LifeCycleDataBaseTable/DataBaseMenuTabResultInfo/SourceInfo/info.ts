/** 来源info配置 */
export const infoSourceFiledColumns = [
  {
    title: '来源信息',
    infoItems: [
      { label: '来源简称', key: 'shortName' },
      { label: '来源UUID', key: 'uuid' },
      { label: '来源分类', key: 'sourceDataClassificationList' },
      { label: '来源引文', key: 'sourceCitation' },
      { label: '出版类型', key: 'publicationType_name' },
      { label: '数字文件URI', key: 'digitalFileUri' },
      { label: '来源描述', key: 'sourceDescriptionOrComment' },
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
