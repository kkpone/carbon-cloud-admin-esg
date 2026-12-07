/**
 * @description 生命周期模块tab导航
 */
import { Reducer } from 'redux';
import LocalStore from '@/utils/store';
import { IAction } from '@/store/types';

/**
 * Tab状态接口
 * @property tabs 标签页数组，每个标签页包含标题和路径
 */
export interface TabState {
  tabs: { title: string; path: string; databaseId?: string }[];
}

// 定义存储标签页数据的键名
const TABS_KEY = 'React-ant-Admin-Tabs';

// 从本地存储中获取已保存的标签页数据，若无则使用空数组
const savedTabs = LocalStore.getValue<
  { title: string; path: string; databaseId?: string }[]
>(TABS_KEY, []);

// 定义默认的标签页状态
const defaultTabState: TabState = {
  tabs: savedTabs || [],
};

// 定义操作类型常量
const ADD_TAB = 'ADD_TAB';
const REMOVE_TAB = 'REMOVE_TAB';
const SET_TABS = 'SET_TABS';

/**
 * 添加标签页的动作生成函数
 * @param tab 要添加的标签页对象，包含标题和路径
 * @returns 返回一个动作对象，类型为ADD_TAB，负载为新的标签页对象
 */
export const addTab = (tab: {
  title: string;
  path: string;
  /** 数据库的id */
  databaseId?: string;
}) => ({
  type: ADD_TAB,
  payload: tab,
});

/**
 * 移除标签页的动作生成函数
 * @param path 要移除的标签页的路径
 * @returns 返回一个动作对象，类型为REMOVE_TAB，负载为要移除的标签页的路径
 */
export const removeTab = (path: string) => ({
  type: REMOVE_TAB,
  payload: path,
});

/**
 * 设置标签页数组的动作生成函数
 * @param tabs 要设置的标签页数组，每个标签页包含标题和路径
 * @returns 返回一个动作对象，类型为SET_TABS，负载为新的标签页数组
 */
export const setTabs = (tabs: { title: string; path: string }[]) => ({
  type: SET_TABS,
  payload: tabs,
});

/**
 * 标签页状态的reducer函数
 * @param state 当前状态，默认使用默认标签页状态
 * @param action 动作对象，包含类型和负载
 * @returns 返回新的状态对象
 */
const tabsReducer: Reducer<TabState, IAction<any>> = (
  state = defaultTabState,
  action: IAction<any>,
) => {
  const { type, payload } = action;

  switch (type) {
    case ADD_TAB: {
      // 检查待添加的标签页是否已存在，若存在则不作处理
      const exists = state.tabs.find(tab => tab.path === payload.path);
      if (exists) {
        return state;
      }
      // 添加新标签页到状态并同步到本地存储
      const newTabs = [...state.tabs, payload];
      LocalStore.setValue(TABS_KEY, newTabs);
      return {
        ...state,
        tabs: newTabs,
      };
    }

    case REMOVE_TAB: {
      // 移除指定路径的标签页 from 状态并同步到本地存储
      const newTabs = state.tabs.filter(tab => tab.path !== payload);
      LocalStore.setValue(TABS_KEY, newTabs);
      return {
        ...state,
        tabs: newTabs,
      };
    }

    case SET_TABS: {
      // 设置新的标签页数组到状态并同步到本地存储
      LocalStore.setValue(TABS_KEY, payload);
      return {
        ...state,
        tabs: payload,
      };
    }

    default:
      return state;
  }
};

export default tabsReducer;
