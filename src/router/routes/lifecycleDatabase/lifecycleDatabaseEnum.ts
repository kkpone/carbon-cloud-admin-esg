export enum LifecycleDatabaseRouteMaps {
  /** 生命周期数据库 */
  'lifecycleDatabase' = '/lifecycleDatabase',
  /** 生命周期数据库创建新页面 */
  'lifecycleDatabaseMenuIndex' = '/lifecycleDatabaseMenuIndex',
  /** 生命周期数据库不同数据集 */
  'lifecycleDatabaseDataSet' = '/lifecycleDatabaseMenuIndex/:dbId/:dataSetType',
  /** 生命周期数据库不同数据集-导入 */
  'lifecycleDatabaseDataSetImport' = '/lifecycleDatabaseMenuIndex/import',
  /** 生命周期数据库-结果 */
  'lifecycleDatabaseResult' = '/lifecycleDatabaseMenuIndex/resultInfo',
  /** 生命周期数据库-下载管理 */
  'lifecycleDatabaseDownloadRecord' = '/lifecycleDatabaseMenuIndex/download',
}

/**
 * dbId是数据id
 * dataSetType是数据集类型
 */
