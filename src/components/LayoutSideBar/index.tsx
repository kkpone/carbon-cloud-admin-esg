/*
 * @@description:
 * @Author: 李星辰 xingchen@carbonstop.net
 * @Date: 2023-01-09 11:16:24
 * @LastEditors: 李星辰 xingchen@carbonstop.net
 * @LastEditTime: 2023-02-21 11:50:37
 */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable import/no-named-as-default */
/**
 * @file 菜单
 */
import { useEffect, useState } from 'react';
import classnames from 'classnames';
import { Menu } from 'antd';
import { useHistory } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Logo from '../SidebarLogo';
import { IStoreState } from '../../store/types';
// import { Routes } from '../../router/config';
import renderMenu from '../SideMenu';
import './index.less';
import { getPagePathList } from '../../router/utils';
import { apiMenuList } from '@/api/api';
import { RoleFilter } from './role';
import { getToken } from '@/utils/cookie';
import { filterChaeck } from './filterCheck';
import VerifyUtils from '@/utils/verifty';
import { RouteMaps } from '@/router';

const DEV_PREVIEW_MENU = [
  {
    path: RouteMaps.ESG,
    title: 'ESG',
    children: [
      {
        path: RouteMaps.ESGFrameworkLib,
        title: 'ESG框架库',
      },
      {
        path: RouteMaps.ESGIndicatorLib,
        title: 'ESG指标库',
      },
    ],
  },
];

export const LayoutSideBar = () => {
  const inlineCollapsed: {
    inlineCollapsed?: boolean;
  } = {};

  const selector = useSelector<IStoreState, IStoreState>(state => state);
  const { layout, theme } = selector.settings;
  const { sidebar } = selector.app;
  // redux 里面有路由，暂时不需要
  const [routes, setRoutes] = useState([{}]);
  const [breadcrumbs, setBreadcrumbs] = useState<string[]>([]);
  const history = useHistory();
  useEffect(() => {
    setBreadcrumbs(getPagePathList());

    const unListen = history.listen(() => {
      setBreadcrumbs(getPagePathList());
    });

    return () => {
      unListen();
    };
  }, []);
  if (layout === 'side') {
    inlineCollapsed.inlineCollapsed = !sidebar.opened;
  }
  const { pathname } = window.location;
  const [path, setPath] = useState('');
  const getList = async () => {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call
    await apiMenuList().then((res: any) => {
      if (res.data.code === 200) {
        setRoutes(RoleFilter(res.data.data));
        sessionStorage.setItem('role', JSON.stringify(res.data.data));
        if (filterChaeck(res.data.data))
          setPath(String(filterChaeck(res.data.data)));
        // eslint-disable-next-line @typescript-eslint/no-unsafe-call
        // setPath(filterCheck(res.data.data) as string);
        // console.log(filterCheck(res.data.data), 'sidebar.opened');
      } else VerifyUtils.Toast('info', res.data.msg);
    });
  };
  useEffect(() => {
    const token = getToken();
    const isDemoOrPreview =
      token === 'DEMO_ESG_PREVIEW_TOKEN' ||
      window.location.search.includes('preview=1') ||
      window.localStorage.getItem('BOSS_ESG_FRAMEWORK_PREVIEW') === '1';
    if (isDemoOrPreview) {
      setRoutes(DEV_PREVIEW_MENU);
      setPath(RouteMaps.ESG);
    } else if (token) {
      getList();
    }
  }, [window.location.href]);
  return (
    <aside
      className={classnames(
        'layout__side-bar',
        `layout__side-bar--${theme}`,
        `layout__side-bar--${layout}`,
        {
          'layout__side-bar--close': !sidebar.opened && layout === 'side',
        },
      )}
    >
      <div className={`layout__side-bar__logo--${layout}`}>
        <Logo opened={!sidebar.opened} layout={layout} />
      </div>
      <div className='layout__side-bar__menu'>
        {sidebar.opened && (
          <Menu
            selectedKeys={breadcrumbs}
            defaultOpenKeys={
              layout === 'side' && sidebar.opened
                ? getPagePathList(path || pathname)
                : []
            }
            mode={layout === 'side' ? 'inline' : 'horizontal'}
            theme={theme}
            {...inlineCollapsed}
          >
            {routes.length > 0
              ? routes.map((menu: any) => renderMenu(menu))
              : ''}
          </Menu>
        )}
      </div>
    </aside>
  );
};
