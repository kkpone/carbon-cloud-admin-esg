export interface MenuData {
  id: string;
  name: string;
  dataSetList?: {
    dataSetType: number;
    name: string;
  }[];
}

/*
 * @@description:
 */
export interface LifeCycleMenuDatum {
  dataSetList: DataSetList[];
  id: number;
  name: string;
}

export interface DataSetList {
  name: string;
  dataSetType: number;
}

export interface LifeCyclePageRequest {
  /**
   * 数据库ID
   */
  db: number;
  /**
   * 名称/简称/UUID
   */
  likeName?: string;
  /**
   * 页码
   */
  pageNum: number;
  /**
   * 每页条数
   */
  pageSize: number;
  [property: string]: any;
}

export interface LifeCyclePageResponse<T> {
  code: number;
  msg: string;
  data: {
    list: T[];
    total: number;
  };
}

export interface DownloadRecordResq {
  createBy?: number;
  createByName?: string;
  createTime?: string;
  db?: number;
  deleted?: boolean;
  errorUrl?: string;
  exportFileName?: string;
  exportStatus?: number;
  exportStatusName?: string;
  fileName?: string;
  fileUrl?: string;
  id?: number;
  updateBy?: number;
  updateByName?: string;
  updateTime?: string;
  userId?: number;
}
