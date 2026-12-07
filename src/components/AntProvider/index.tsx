import { ConfigProvider } from 'antd';
import 'moment/locale/zh-cn';

import { themeConfig } from './theme';

export const AntdProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  return (
    <ConfigProvider
      theme={themeConfig}
      button={{
        autoInsertSpace: false,
      }}
    >
      {children}
    </ConfigProvider>
  );
};
