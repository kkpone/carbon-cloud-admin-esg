/**
 * @file tabs 卡片式标签 基础状态
 */
import { TabPaneProps, Tabs as AntTabs, TabsProps } from 'antd';
import { FC } from 'react';
import styles from './index.module.scss';

export type CardTabsBaseProps = {
  tabPane: (TabPaneProps & { key: string })[];
} & TabsProps;

export const CardTabsBase: FC<CardTabsBaseProps> = ({
  tabPane,
  children,
  ...props
}) => {
  return (
    <AntTabs type='card' className={styles.tabs} {...props}>
      {tabPane.map(t => (
        <AntTabs.TabPane {...t} />
      ))}
    </AntTabs>
  );
};
