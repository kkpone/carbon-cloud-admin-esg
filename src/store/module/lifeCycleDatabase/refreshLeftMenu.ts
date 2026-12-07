import { Reducer } from 'redux';
import { IAction } from '@/store/types';
import LocalStore from '@/utils/store';

// Define the state interface for the refresh status
export interface RefreshState {
  isRefreshing: boolean;
}

// Define the action type for refreshing
export const REFRESH_MENU = 'REFRESH_MENU';

// Initialize the refresh state from local storage or default to false
const initialRefreshState = LocalStore.getValue<{ isRefreshing: boolean }>(
  REFRESH_MENU,
  { isRefreshing: false },
) as RefreshState;

// 动作创建器：用于改变刷新状态
export const toggleRefreshStatus = (): IAction<string> => ({
  type: REFRESH_MENU,
  payload: '',
});
// Define the reducer for managing the refresh state
const refreshReducer: Reducer<RefreshState, IAction<string>> = (
  state = initialRefreshState,
  action: IAction<string>,
) => {
  switch (action.type) {
    case REFRESH_MENU:
      // Toggle or set the refresh state based on your logic
      return { ...state, isRefreshing: !state.isRefreshing };
    default:
      return state;
  }
};

export default refreshReducer;
