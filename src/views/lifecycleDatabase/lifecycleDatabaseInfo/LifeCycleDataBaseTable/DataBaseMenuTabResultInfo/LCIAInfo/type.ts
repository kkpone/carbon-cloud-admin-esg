export interface LCIARequest {
  /**
   * Lcia方法ID
   */
  lciaMethodId: number;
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
