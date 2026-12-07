import { Menu } from 'antd';
import { Link } from 'react-router-dom';
import { Routes } from '../../router/config';
import './index.less';
import config from '../../config';

function renderTitle(meta: Routes) {
  /* eslint-disable no-confusing-arrow */
  // console.log(meta, 'meta');
  return (
    <span className='menu-item-inner'>
      <span className='menu-title'> {meta?.title} </span>
    </span>
  );
}

function renderMenuRoute(menu: Routes) {
  const pathKey = `${config.BASENAME || ''}${menu.path}`;
  return (
    <Menu.Item key={pathKey}>
      <Link to={menu.path || ''}>{renderTitle(menu)}</Link>
    </Menu.Item>
  );
}

function renderSubMenu(menu: Routes) {
  const pathKey = `${config.BASENAME || ''}${menu.path}`;
  return (
    <Menu.SubMenu title={renderTitle(menu)} key={pathKey}>
      {menu.children!.map(item =>
        item.children && item.children?.length > 0
          ? renderSubMenu(item)
          : renderMenuRoute(item),
      )}
    </Menu.SubMenu>
  );
}

function renderMenu(menu: Routes) {
  if (menu.children && menu.children?.length > 0) {
    // console.log(menu.children?.length);
    return renderSubMenu(menu);
  }
  return renderMenuRoute(menu);
}

export default renderMenu;
