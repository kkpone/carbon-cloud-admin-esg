import { useQuery } from '@tanstack/react-query';
import { Result, Spin } from 'antd';
import { useLocation } from 'react-router-dom';

import { apiMenuList } from '@/api/api';

import Dashboard from './Dashboard';
import { Logs, Records } from './History';
import Merchants from './Merchants';
import Products from './Products';
import styles from './index.module.less';
import { writeOffQueryOptions } from './shared';

export default function WriteOff() {
  const section = useLocation().pathname.split('/')[2] || 'dashboard';
  const permissions = useQuery(
    ['writeOff', 'pagePermissions'],
    async () => {
      const result = await apiMenuList<{
        code: number;
        msg: string;
        data: { path: string }[];
      }>();
      if (result.data.code !== 200) throw new Error(result.data.msg);
      return result.data.data.map(menu => menu.path);
    },
    writeOffQueryOptions,
  );
  if (permissions.isLoading) return <Spin />;
  if (permissions.error) return null;
  if (!permissions.data?.includes(`/writeOff/${section}`))
    return <Result status='403' title='暂无权限' />;
  const content = {
    dashboard: <Dashboard />,
    audit: <Merchants key='audit' audit />,
    merchants: <Merchants key='files' />,
    products: <Products />,
    records: <Records />,
    logs: <Logs />,
  };
  return (
    <section className={styles.page}>
      {content[section as keyof typeof content]}
    </section>
  );
}
