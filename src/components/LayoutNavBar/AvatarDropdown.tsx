import { memo, useCallback } from 'react';
import { LogoutOutlined, UserOutlined } from '@ant-design/icons';
import { Avatar, Menu } from 'antd';
import { connect } from 'react-redux';
import { MenuProps } from 'antd/lib/menu';
import { useHistory } from 'react-router-dom';
import NavDropdown from './NavDropdown';
import { IStoreState } from '../../store/types';
import { clearSideBarRoutes } from '../../store/module/app';
import { setUserInfo, UserState } from '../../store/module/user';
import { removeToken } from '../../utils/cookie';
import { logoutSend } from '../../api/api';

interface AvatarDropdownProps {
  avatar?: string;
  account: string;
  classNames: string;
  clearSideBarRoutes: () => void;
  setUserInfo: (user: UserState) => void;
}

function renderManageUser(onMenuClick: MenuProps['onClick']) {
  return (
    <Menu selectedKeys={[]} onClick={onMenuClick}>
      <Menu.Item key='center'>
        <UserOutlined />
        个人中心
      </Menu.Item>

      <Menu.Item key='logout'>
        <LogoutOutlined />
        退出登录
      </Menu.Item>
    </Menu>
  );
}

function AvatarDropdown(props: AvatarDropdownProps) {
  const history = useHistory();

  const onMenuClick = useCallback(async ({ key }: { key: string }) => {
    if (key === 'logout') {
      const finishLogout = () => {
        removeToken();
        props.setUserInfo({
          token: '',
          account: '',
          avatar: '',
          mobile: '',
          id: 0,
          role: 0,
        });
        props.clearSideBarRoutes();
        sessionStorage.clear();
        localStorage.removeItem('BOSS_ESG_FRAMEWORK_PREVIEW');
        history.replace('/system/login');
      };
      if (window.location.hostname.endsWith('.github.io')) {
        finishLogout();
        return;
      }
      await logoutSend().finally(finishLogout);
      return;
    }
    history.push('/auth/person');
  }, []);

  return (
    <NavDropdown overlay={renderManageUser(onMenuClick)} trigger={['hover']}>
      <div className={props.classNames}>
        <Avatar
          size='small'
          icon={<UserOutlined />}
          className='layout__navbar__avatar'
          src={props.avatar}
          alt='avatar'
        />
        <span className='layout__navbar__account'>{props.account}</span>
      </div>
    </NavDropdown>
  );
}

export default connect(
  ({ user: { avatar, account } }: IStoreState) => ({ avatar, account }),
  {
    clearSideBarRoutes,
    setUserInfo,
  },
)(memo(AvatarDropdown));
