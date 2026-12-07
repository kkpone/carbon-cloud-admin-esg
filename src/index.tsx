import { ProConfigProvider } from '@ant-design/pro-components';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ConfigProvider } from 'antd';
import zhCN from 'antd/es/locale/zh_CN';
import moment from 'dayjs';
import ReactDOM from 'react-dom';
import { Provider } from 'react-redux';

import App from './App';
import { AntdProvider } from './components/AntProvider';
import { Paragraph } from './components/ValueType/Paragraph';
import reportWebVitals from './reportWebVitals';
import 'moment/dist/locale/zh-cn';

import store from './store';

moment.locale('zh-cn');

const queryClient = new QueryClient();

ReactDOM.render(
  <ConfigProvider locale={zhCN}>
    <Provider store={store}>
      {/* <AntdProvid */}
      <AntdProvider>
        <QueryClientProvider client={queryClient}>
          <ProConfigProvider valueTypeMap={{ Paragraph }}>
            <App />
          </ProConfigProvider>
        </QueryClientProvider>
      </AntdProvider>
    </Provider>
  </ConfigProvider>,
  document.getElementById('root'),
);
// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
