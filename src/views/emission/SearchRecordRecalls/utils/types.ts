/*
 * @@description:
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2022-12-19 13:30:27
 * @LastEditors: qifeng qifeng@carbonstop.net
 * @LastEditTime: 2022-12-19 14:06:37
 */
export interface SearchRecordRecallsRow {
  searchKeywords: string;
  searchCounts: number;
  factorCounts: number;
  relatedWords: number;
}
export interface SearchRecordRecallsDetailRow {
  companyId: string;
  searchKeywords: string;
  searchCounts: number;
  createTime: string;
  companyName: string;
  factorCounts: number;
  relatedWords: string;
  productType: string;
}
