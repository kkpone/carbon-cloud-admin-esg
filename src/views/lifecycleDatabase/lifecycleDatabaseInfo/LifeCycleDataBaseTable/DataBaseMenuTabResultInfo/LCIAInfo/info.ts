/** LCIA方法info配置 */
export const infoLCIAFiledColumns = [
  {
    title: 'LCIA方法信息',
    infoItems: [
      { label: 'LCIA方法名称', key: 'name' },
      { label: 'LCIA方法UUID', key: 'uuid' },
      { label: 'LCIA方法分类', key: 'methodDataClassifications' },
      { label: '影响类别', key: 'impactCategory_name' },
      { label: '保护范围', key: 'areaOfProtection_name' },
      { label: '影响指标', key: 'impactIndicator' },
      { label: '参考量', key: 'referenceQuantity' },
      { label: 'LCIA方法描述', key: 'generalComment' },
    ],
  },
  {
    title: '建模和验证',
    infoItems: [
      { label: 'LCIA方法类型', key: 'dataSetType_name' },
      { label: 'LCIA方法原理', key: 'lciaMethodPrinciple_name' },
      { label: '使用建议', key: 'useAdviceForDataset' },
      { label: '数据来源', key: 'dataSources' },
    ],
  },
  {
    title: '管理信息',
    infoItems: [
      { label: '数据集版本', key: 'dataSetVersion' },
      { label: '数据集URI', key: 'permanentDataSetUri' },
      { label: '版权归属', key: 'ownerShortName' },
      { label: '是否存在版权', key: 'copyright' },
      { label: '访问和使用限制', key: 'accessRestrictions' },
      { label: '修订日期', key: 'dateOfLastRevision' },
      { label: '更新人', key: 'updateUser' },
      { label: '更新时间', key: 'timeStamp' },
    ],
  },
];
