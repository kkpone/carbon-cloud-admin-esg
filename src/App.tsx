/**
  @file app
 */
import { Suspense } from 'react';
import { Spin } from 'antd';
import { BrowserRouter as Router, Switch, Route } from 'react-router-dom';
import { layoutRouteList } from './router/utils';
import { Routes } from './router/config';
import config from './config';
import './styles/public.less';
import './styles/index.less';

function App() {
  return (
    <Suspense fallback={<Spin size='large' className='layout__loading' />}>
      <Router basename={config.BASENAME}>
        <Switch>
          {layoutRouteList.map((route: Routes) => (
            <Route
              key={route.path}
              path={route.path}
              component={route.component}
            />
          ))}
        </Switch>
      </Router>
    </Suspense>
  );
}

export default App;
