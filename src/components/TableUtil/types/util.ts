/**
 * 遍历对象T中的所有属性 --- 将key设置为string
 */
export type InterKeyInString<T> = {
  [P in keyof T as string]: T[P];
};
/**
 * 接口分页--- 这边必须要定死(后端 稳定性和统一性)
 */
export interface FetchPage {
  // 页码
  page: number;
  // 每页条数
  size: number;
}

/** java 接口返回数据格式 */
export type JavaResponse<T> = {
  /**
   *
   * @type {number}
   * @memberof RPageResultThemeDto
   */
  code?: number;
  /**
   *
   * @type {PageResultThemeDto}
   * @memberof RPageResultThemeDto
   */
  data?: PageResult<T>;
  /**
   *
   * @type {string}
   * @memberof RPageResultThemeDto
   */
  msg?: string;
};

export interface PageResult<T> {
  /**
   * 当前页的数量
   * @type {number}
   * @memberof PageResultThemeDto
   */
  currSize?: number;
  /**
   * 页码，从1开始
   * @type {number}
   * @memberof PageResultThemeDto
   */
  pageNum?: number;
  /**
   * 页面大小
   * @type {number}
   * @memberof PageResultThemeDto
   */
  pageSize?: number;
  /**
   * 总页数
   * @type {number}
   * @memberof PageResultThemeDto
   */
  pages?: number;
  /**
   * rows
   * @type {Array<ThemeDto>}
   * @memberof PageResultThemeDto
   */
  rows?: Array<T>;
  /**
   * 总数
   * @type {number}
   * @memberof PageResultThemeDto
   */
  total?: number;
}
