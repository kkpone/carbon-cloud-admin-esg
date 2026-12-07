export interface DBDetailParamsRequest {
  /**
   * 流类型：Input/输入；Output/输出
   */
  exchangeDirection?: string;
  /**
   * 页码
   */
  pageNum: number;
  /**
   * 每页条数
   */
  pageSize: number;
  /**
   * 过程ID
   */
  processId: number;
  [property: string]: any;
}
