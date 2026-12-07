import { ArrowLeftOutlined } from '@ant-design/icons';
import { Button } from 'antd';
import { memo, useEffect, useState } from 'react';
import classNames from 'classnames';
import { connect } from 'react-redux';
import { useHistory } from 'react-router-dom';
import { getBreadcrumbs } from '@/router/utils';
import { IStoreState } from '../../store/types';
import { AppState, updateSideBar } from '../../store/module/app';
import { Settings } from '../../store/module/settings';
import './index.less';
// import Hamburger from '../Hamburger';
// import NoticeIcon from '../NoticeIcon';
import AvatarDropdown from './AvatarDropdown';

interface LayoutNavBarProps extends AppState {
  layout: Settings['layout'];

  theme: Settings['theme'];

  // ActionUpdateSideBar: (sidebar: AppState['sidebar']) => void;
}

function LayoutNavBar({
  // sidebar,
  // ActionUpdateSideBar,
  layout,
  theme,
}: LayoutNavBarProps) {
  // const onTrigger = useCallback(() => {
  //   ActionUpdateSideBar({
  //     ...sidebar,
  //     opened: !sidebar.opened,
  //   });
  // }, [sidebar, ActionUpdateSideBar]);

  const history = useHistory();
  const [parentPath, setParentPath] = useState<string | undefined>();

  useEffect(() => {
    const syncParent = () => {
      const crumbs = getBreadcrumbs();
      if (crumbs.length >= 3) {
        const prev = crumbs[crumbs.length - 2];
        setParentPath(prev?.path);
      } else {
        setParentPath(undefined);
      }
    };
    syncParent();
    const unlisten = history.listen(() => {
      window.setTimeout(syncParent, 0);
    });
    return () => {
      unlisten();
    };
  }, [history]);

  const handleBack = () => {
    if (history.length > 1) {
      history.goBack();
      return;
    }
    if (parentPath && !parentPath.includes(':')) {
      history.push(parentPath);
      return;
    }
    history.goBack();
  };

  return (
    <div className='layout__navbar'>
      {layout === 'side' && (
        <div className='layout__navbar__nav'>
          {/* <Hamburger isActive={sidebar.opened} onTrigger={onTrigger} /> */}
          {parentPath && (
            <Button
              type='text'
              icon={<ArrowLeftOutlined />}
              className='layout__navbar__back'
              onClick={handleBack}
            >
              返回上一页
            </Button>
          )}
        </div>
      )}

      <div className='layout__navbar__menu'>
        {/* 搜索暂时不做 */}
        {/* <Search></Search> */}
        {/* <NavBarItem
          className={classNames(
            'layout__navbar__menu-item',
            `layout__navbar__menu-item--${theme}`,
          )}
          onClick={onHelpItemClick}
          icon='github'
          count={0}
        /> */}
        {/* <NoticeIcon /> */}
        <AvatarDropdown
          classNames={classNames(
            'layout__navbar__menu-item',
            `layout__navbar__menu-item--${theme}`,
          )}
        />
      </div>
    </div>
  );
}

export default connect(
  ({ app, user: { avatar }, settings: { layout, theme } }: IStoreState) => ({
    ...app,
    avatar,
    layout,
    theme,
  }),
  {
    ActionUpdateSideBar: updateSideBar,
  },
)(memo(LayoutNavBar));
