import { Moment } from 'moment';

/** 项目因子链接参数 */
export type ProjectFactorDetailUrlParams = {
  status: 'add' | 'edit' | 'detail';
  itemTemporaryId?: number;
  id?: number;
};

/** 新增项目 - 表单提交的值显示 */
export type CreatProjectFactorDataFormSub = {
  // 项目名称
  name: string;
  // 核算周期开始时间
  periodBegin: number;
  // 核算周期结束时间
  periodEnd: number;
  // 项目负责人
  duty: string;
  // 结项年份
  finishYear: Moment;
  // 项目说明
  state: string;
  // 相关文件
  fileList: string[];
  // 项目临时Id,关联临时因子列表
  itemTemporaryId: number;
};

export type ProjectCreateFileImportParams = {
  pageSize: number;
  pageNum: number;
  // 0来源导入列表/1因子导入列表/3项目导入列表/4项目因子导入列表
  type: number;
  itemId?: number;
};
