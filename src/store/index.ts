/*
 * @@description:
 * @Author: 李星辰 xingchen@carbonstop.net
 * @Date: 2022-05-20 10:45:02
 * @LastEditors: Please set LastEditors
 * @LastEditTime: 2024-06-11 18:51:48
 */
import {
  createStore,
  combineReducers,
  applyMiddleware,
  compose,
  Reducer,
} from 'redux';
import reduxThunk from 'redux-thunk';
import reduxLogger from 'redux-logger';
import { IStoreState, IAction } from './types';
import userReducer from './module/user';
import appReducer from './module/app';
import settingsReducer from './module/settings';
import noticeReducer from './module/notice';
import menuReducer from './module/menu';
import tabsReducer from './module/lifeCycleDatabase';
import refreshReducer from './module/lifeCycleDatabase/refreshLeftMenu';

const reducers: Reducer<
  IStoreState,
  IAction<any>
> = combineReducers<IStoreState>({
  user: userReducer,
  app: appReducer,
  settings: settingsReducer,
  notices: noticeReducer,
  menu: menuReducer,
  tabsInfo: tabsReducer,
  refreshInfo: refreshReducer,
});

const middleware: any[] = [reduxThunk];

if (import.meta.env.NODE_ENV === 'development') {
  middleware.push(reduxLogger);
}

function createMyStore() {
  /* eslint-disable no-underscore-dangle */
  const store = window.__REDUX_DEVTOOLS_EXTENSION__
    ? createStore(
        reducers,
        compose(
          applyMiddleware(...middleware),
          window.__REDUX_DEVTOOLS_EXTENSION__({}),
        ),
      )
    : createStore(reducers, applyMiddleware(...middleware));

  return store;
}
export type RootState = ReturnType<typeof store.getState>;

const store = createMyStore();

export default store;
