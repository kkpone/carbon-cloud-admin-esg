/*
 * @@description:
 * @Author: 李星辰 xingchen@carbonstop.net
 * @Date: 2022-02-15 17:02:12
 * @LastEditors: 李星辰 xingchen@carbonstop.net
 * @LastEditTime: 2023-02-21 11:45:29
 */
import { memo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import classnames from 'classnames';
import AdminConfig from '../../config/index';
import './index.less';
import { Settings } from '../../store/module/settings';

import Hamburger from '../Hamburger';
import { IStoreState } from '@/store/types';

interface LogoProps {
  opened: boolean;
  layout: Settings['layout'];
}

function Logo({ opened, layout }: LogoProps) {
  const dispatch = useDispatch();
  const selector = useSelector<IStoreState, IStoreState>(state => state);
  const { sidebar } = selector.app;
  return (
    <div
      className={classnames('layout__side-bar-logo-wrap', {
        'layout__side-bar-logo-wrap--close': !opened,
      })}
    >
      {(!opened || layout === 'top') && (
        <>
          <Link to='/' className='layout__side-bar-link'>
            {AdminConfig.logo && (
              <img
                src={AdminConfig.logo}
                className='layout__side-bar-logo'
                alt='logo'
              />
            )}

            <h1 className='layout__side-bar-title'>{AdminConfig.title}</h1>
          </Link>
        </>
      )}
      <Hamburger
        isActive={sidebar.opened}
        onTrigger={() =>
          dispatch({
            type: 'SET_SIDE_BAR_OPENED',
            payload: {
              opened: !sidebar.opened,
            },
          })
        }
      />
    </div>
  );
}

export default memo(Logo);
