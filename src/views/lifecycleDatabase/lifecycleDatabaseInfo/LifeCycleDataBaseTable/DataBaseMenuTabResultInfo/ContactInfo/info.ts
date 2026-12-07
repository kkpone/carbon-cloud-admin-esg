/** 联系人info配置 */
export const infoContactFiledColumns = [
  {
    title: '联系人信息',
    infoItems: [
      { label: '联系人简称', key: 'shortName' },
      { label: '联系人名称', key: 'name' },
      { label: '联系人UUID', key: 'uuid' },
      { label: '联系人分类', key: 'contactDataClassifications' },
      { label: '联系地址', key: 'contactAddress' },
      { label: '电话', key: 'telephone' },
      { label: '传真', key: 'telefax' },
      { label: '电子邮件', key: 'email' },
      { label: '网址', key: 'wwwAddress' },
      { label: '联系人描述', key: 'contactDescriptionOrComment' },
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
