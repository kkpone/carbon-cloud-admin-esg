/*
 * @@description:
 */
export interface LifeCycleImportProps {
  /**
   * 创建人
   */
  createBy?: number;
  /**
   * 创建人名称
   */
  createByName: string;
  /**
   * 创建时间
   */
  createTime: Date;
  /**
   * 是否删除，是否删除
   */
  deleted?: boolean;
  /**
   * 导入错误文件url
   */
  errorFileUrl?: string;
  /**
   * 导入文件名
   */
  fileName?: string;
  /**
   * 导入文件url
   */
  fileUrl?: string;
  /**
   * 主键ID
   */
  id: number;
  /**
   * 导入状态
   */
  status?: null;
  /**
   * 所属域名称
   */
  orgName: string;
  /**
   * 修改人
   */
  updateBy?: number;
  /**
   * 修改人名称
   */
  updateByName: string;
  /**
   * 修改时间
   */
  updateTime: Date;
  [property: string]: any;
}
