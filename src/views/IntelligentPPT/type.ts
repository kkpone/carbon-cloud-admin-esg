export interface QueryPPTParams {
  /**
   * 内容
   */
  query?: string;
  /**
   * 类型
   */
  type?: string;
  [property: string]: any;
}

export interface QueryPPTResponse {
  code: number;
  data: QueryPPTResponseData[];
  message: string;
}

export interface QueryPPTResponseData {
  id?: number;
  fileId?: number;
  pageNum?: number;
  content?: string;
  pageUrl?: string;
  createBy?: number;
  createTime?: string;
  updateBy?: number;
  updateTime?: string;
  updateByName?: string;
  delFlag?: number;
  star?: number;
  [property: string]: any;
}
