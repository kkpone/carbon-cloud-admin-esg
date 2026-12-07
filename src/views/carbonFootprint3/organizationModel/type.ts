import { FetchNewPage } from '../type';

export type OrgModelListParams = {
  productName?: string;
  /**
   * 核算类型：0快速，1过程
   */
  type?: number;
  /**
   * 核算状态：0创建核算，1核算建模，2完成核算
   */
  accountStatus?: number;
  /**
   * 是否进入 CCDB：0 否，1 是
   */
  ccdbFlag?: number;
} & FetchNewPage;

export type AccountProduct = {
  /**
   * 功能单位
   */
  accountName: string;
  /**
   * 核算状态：0创建核算，1核算建模，2完成核算，3全部
   */
  accountStatus?: number;
  accountStatusList?: string[];
  /**
   * AI状态:1-AI建模中
   */
  aiStatus?: number;
  /**
   * 核算数量
   */
  amount: string;
  /**
   * 组织ID
   */
  companyId?: number;
  /**
   * 创建人
   */
  createBy?: number;
  /**
   * 创建时间/核算时间
   */
  createTime?: string;
  /**
   * 0正常,1删除
   */
  delFlag?: number;
  /**
   * 碳排放量
   */
  emissionTotal?: number;
  /**
   * 碳排放量+临时
   */
  emissionTotalTmp?: string;
  /**
   * 核算周期-结束时间
   */
  endTime: string;
  excludeIds?: string[];
  /**
   * 单位产品排放量
   */
  factor?: string;
  /**
   * 核算单位
   */
  factorUnit?: string;
  /**
   * id
   */
  id: number;
  /**
   * AI导入状态:1-导入中
   */
  inStatus?: number;
  /**
   * 核算模型
   */
  modelId?: number;
  pageNum: number;
  pageSize: number;
  /**
   * 产品编码
   */
  productCode?: string;
  /**
   * 产品ID
   */
  productId?: number;
  productIds?: string[];
  /**
   * 产品名称
   */
  productName: string;
  productNameLike?: string;
  /**
   * 产品图片路径
   */
  productPic?: string;
  /**
   * 评价目的
   */
  purpose?: string;
  /**
   * 评价范围:0-半生命周期;1-全生命周期;2-自定义.
   */
  scope: number;
  /**
   * 评价范围自定义值用,拼接
   */
  scopeValue?: string;
  /**
   * 产品规格型号
   */
  specification?: string;
  /**
   * 核算周期-开始时间
   */
  startTime: string;
  /**
   * 保存为模型状态
   */
  status?: number;
  /**
   * 核算类型：0快速，1过程
   */
  type: number;
  /**
   * 是否进入 CCDB：0 否，1 是
   */
  ccdbFlag?: number;
  /**
   * 单位标识
   */
  unitCode: string;
  /**
   * 单位名称
   */
  unitName: string;
  /**
   * 单位类型ID
   */
  unitType?: string;
  /**
   * 更新人
   */
  updateBy?: number;
  updateByName?: string;
  /**
   * 更新时间
   */
  updateTime?: string;
};
