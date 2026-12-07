/** 单位组info配置 */
export const infoUnitFiledColumns = [
  {
    title: '单位组信息',
    infoItems: [
      { label: '单位组名称', key: 'name' },
      { label: '单位组UUID', key: 'uuid' },
      { label: '单位组分类', key: 'unitGroupDataClassifications' },
      { label: '参考单位', key: 'referenceUnitName' },
      { label: '单位组描述', key: 'generalComment' },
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
