/**
 * @description 生命周期数据库首页
 */
import { FC } from 'react';
import { LifecycleDatabaseRouteMaps } from '@/router/routes/lifecycleDatabase/lifecycleDatabaseEnum';
import style from './index.module.less';

const LifecycleDatabase: FC = () => {
  const openNewWindow = () => {
    window.open(
      LifecycleDatabaseRouteMaps.lifecycleDatabaseMenuIndex,
      '_blank',
    );
  };

  return (
    <div className={style.lifeCyclePage} onClick={openNewWindow}>
      <h3> 生命周期数据库</h3>
    </div>
  );
};

export default LifecycleDatabase;
