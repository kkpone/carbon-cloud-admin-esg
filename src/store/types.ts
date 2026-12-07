import { UserState } from './module/user';
import { AppState } from './module/app';
import { Settings } from './module/settings';
import { NoticeState } from './module/notice';
import { MenuState } from './module/menu';
import { TabState } from './module/lifeCycleDatabase';
import { RefreshState } from './module/lifeCycleDatabase/refreshLeftMenu';

export interface IStoreState {
  app: AppState;
  user: UserState;
  settings: Settings;
  notices: NoticeState;
  menu: MenuState;
  tabsInfo: TabState;
  refreshInfo: RefreshState;
}

export interface IAction<T> {
  type: string;
  payload: T;
}
