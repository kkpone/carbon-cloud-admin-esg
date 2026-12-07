/*
 * @@description:面包屑
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2022-08-30 17:45:16
 * @LastEditors: qifeng qifeng@carbonstop.net
 * @LastEditTime: 2023-01-13 15:05:06
 */

import { Breadcrumb } from 'antd';
import { memo, useState, useEffect } from 'react';
import { useHistory } from 'react-router-dom';

import { Routes } from '../../router/config';

import './index.less';
import { getBreadcrumbs } from '@/router/utils';
import { RouteMaps } from '@/router';

/** 路径携带参数 - 点击后只需要返回上一步即可 */
const historyGoBackPath: string[] = [
  RouteMaps.projectFactorEdit,
  RouteMaps.projectFactorAdd,
  RouteMaps.auditOpreation,
  RouteMaps.finalAssessmentDetail,
  RouteMaps.assessOpreation,
  RouteMaps.reAuditOpreation,
  RouteMaps.reAuditDetail,
  RouteMaps.finalAssessmentOperation,
];

function Breadcrumbs() {
  const [breadcrumbs, setBreadcrumbs] = useState<Routes[]>([]);

  const history = useHistory();

  useEffect(() => {
    setBreadcrumbs(getBreadcrumbs());

    const unListen = history.listen(() => {
      setBreadcrumbs(getBreadcrumbs());
    });

    return () => {
      unListen();
    };
  }, []);
  // 不展示首页面包屑
  if (breadcrumbs.length === 2 && breadcrumbs[1]?.path === RouteMaps.home)
    return null;
  return (
    <div className='breadcrumb-container'>
      <Breadcrumb style={{ cursor: 'pointer' }}>
        {breadcrumbs.map((route: Routes, index) => (
          <Breadcrumb.Item
            key={route.path}
            onClick={() => {
              if (historyGoBackPath.includes(route.path)) {
                history.goBack();
                return;
              }

              if (index > 0 && index !== breadcrumbs.length - 1) {
                history.push(route.path);
              }
            }}
          >
            {route.meta.title}
          </Breadcrumb.Item>
        ))}
      </Breadcrumb>
    </div>
  );
}

export default memo(Breadcrumbs);
