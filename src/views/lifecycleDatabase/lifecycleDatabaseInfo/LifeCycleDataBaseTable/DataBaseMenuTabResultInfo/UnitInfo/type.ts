export interface UnitPageRequest {
  /**
   * 页码
   */
  pageNum: number;
  /**
   * 每页条数
   */
  pageSize: number;
  /**
   * 单位组ID
   */
  unitGroupId: number;
  [property: string]: any;
}
