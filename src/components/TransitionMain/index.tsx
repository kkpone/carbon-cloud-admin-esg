import { Route, Switch, useHistory } from 'react-router-dom';
import { ReactNode } from 'react';
import { combineClassName } from '@/utils';

interface TransitionMainProps {
  children: ReactNode;
}

function TransitionMain({ children }: TransitionMainProps) {
  const history = useHistory();
  const nobackground = [
    '/authentication/index/detail',
    '/authentication/index/Audit',
  ]; //不需要背景色的页面
  const culOtherStyle = () => {
    return ['/emission-factor/index'].some(
      item => history.location.pathname.indexOf(item) >= 0,
    );
  };
  return (
    <Route
      render={({ location }) => (
        <div
          style={{
            background:
              nobackground.filter(
                (item: string) => history.location.pathname === item,
              ).length > 0
                ? '#F8F8F8'
                : '',
          }}
          className={combineClassName(
            'layout__route',
            culOtherStyle() ? '' : '',
          )}
        >
          <Switch location={location}>{children}</Switch>
        </div>
      )}
    />
  );
}

export default TransitionMain;
