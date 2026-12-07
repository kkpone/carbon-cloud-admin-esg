/*
 * @@description:
 * @Author: 李星辰 xingchen@carbonstop.net
 * @Date: 2022-02-15 17:02:12
 * @LastEditors: 李星辰 xingchen@carbonstop.net
 * @LastEditTime: 2023-02-13 14:58:55
 */
import { memo, MouseEventHandler } from 'react';
import { MenuFoldOutlined, MenuUnfoldOutlined } from '@ant-design/icons';
import './index.less';

interface HamburgerProps {
  isActive: boolean;
  onTrigger: MouseEventHandler<HTMLDivElement>;
}

function Hamburger({ isActive, onTrigger }: HamburgerProps) {
  return (
    <div className='layout__nav-bar__hamburger' onClick={ev => onTrigger(ev)}>
      {isActive ? <MenuFoldOutlined /> : <MenuUnfoldOutlined />}
    </div>
  );
}

export default memo(Hamburger);
