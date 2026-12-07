/**场景管理 */
export interface sceneManagementTableItem {
  id: number; //场景id
  sceneCode: string; //场景编码
  sceneName: string; //场景名称
  sceneType: 0 | 1; //类型:0默认，1小任务，2自定义
  rate: number; //场景系数
  sceneStatus: 0 | 1; //0启用 1未启用
  createBy: string; // 创建人
  createTime: string; // 创建时间
  updateBy: string; // 更新人
  updateTime: string; // 更新时间
  remark: string; // 备注
}

/**跳转场景详情的路由携带参数 */
export interface sceneManagementDetailLoaction {
  status: 'detail' | 'edit'; // 只有查看或者编辑两种场景
  id: number; // 场景详情
}

/**获取列表的接口返回 */
export interface ApiGetSceneManagement {
  code: number;
  msg: string;
  data: {
    rows: sceneManagementTableItem[];
    total: number;
  };
}

/**场景管理-表单提交 */
export interface SceneManagementItemSub {
  sceneTypeName?: string;
  id: number; //场景id
  sceneName: string; //场景名称
  sceneType: 0 | 1 | 2; //类型:0默认，1小任务，2自定义
  rate: number; //场景系数
}
