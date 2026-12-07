/*
 * @@description:
 * @Author: 李星辰 xingchen@carbonstop.net
 * @Date: 2022-02-15 17:02:12
 * @LastEditors: 李星辰 xingchen@carbonstop.net
 * @LastEditTime: 2023-01-09 15:14:19
 */
import { useDispatch, useSelector } from 'react-redux';
import { Suspense, useState } from 'react';
import { Helmet } from 'react-helmet';
import { Route, Switch, Link } from 'react-router-dom';
import { Spin, Result, Button, Typography } from 'antd';
import { getPageTitle, systemRouteList } from '../router/utils';
import { Routes } from '../router/config';
import './UserLayout.less';
import Hamburger from '@/components/Hamburger';
import { RootState } from '@/store';

const UserLayout = () => {
  const [isError] = useState(false);
  // const onTrigger = useCallback(() => {
  //   ActionUpdateSideBar({
  //     ...sidebar,
  //     opened: !sidebar.opened,
  //   });
  // }, [sidebar, ActionUpdateSideBar]);
  const dispatch = useDispatch();
  const selector = useSelector<RootState, RootState['app']>(s => s.app);
  if (isError) {
    return (
      <Result
        status='warning'
        title='系统错误，请联系管理员'
        extra={
          <Button type='primary' key='console'>
            Go Contact
          </Button>
        }
      />
    );
  }

  const title = getPageTitle(systemRouteList);

  return (
    <>
      <Helmet>
        <title>{title}</title>
        <meta name='description' content={title} />
      </Helmet>

      <div className='container'>
        <div className='content'>
          <div className='top'>
            <Typography.Title className='header'>
              <Link to='/'>
                <span className='title'>碳阻迹运营平台</span>
              </Link>

              <Hamburger
                isActive={selector.sidebar.opened}
                onTrigger={() =>
                  dispatch({
                    type: 'SET_SIDE_BAR_OPENED',
                    payload: {
                      sidebar: { opened: !selector.sidebar.opened },
                    },
                  })
                }
              />
            </Typography.Title>
            {/* <div className='desc'>让所有产品都有碳足迹</div> */}
          </div>
          <Suspense fallback={<Spin className='layout__loading' />}>
            <Switch>
              {systemRouteList.map((menu: Routes) => (
                <Route
                  exact
                  key={menu.path}
                  path={menu.path}
                  // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
                  component={menu.component}
                />
              ))}
            </Switch>
          </Suspense>
        </div>
      </div>
    </>
  );
};

export default UserLayout;
