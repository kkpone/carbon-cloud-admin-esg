export interface FlowPropertyPageRequest {
  /**
   * 流ID
   */
  flowId: number;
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
