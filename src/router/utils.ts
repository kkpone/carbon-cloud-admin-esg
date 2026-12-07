import { matchPath } from 'react-router-dom';
import config from '../config';
import routes, { Routes } from './config';

const getAppPathname = (pathname?: string): string => {
  const raw = pathname || window.location.pathname;
  const base = (config.BASENAME || '').replace(/\/+$/, '');
  if (base && raw.startsWith(base)) {
    return raw.slice(base.length) || '/';
  }
  return raw;
};

/**
 *
 * 将路由转换为一维数组
 * @param routeList 路由
 * @param deep 是否深层转化
 * @param auth 路由是否需要检查授权, 路由配置的auth优先级比这里高
 */

export function flattenRoute(
  routeList: Routes[],
  deep: boolean,
  auth: boolean,
): Routes[] {
  const result: Routes[] = [];

  for (let i = 0; i < routeList.length; i += 1) {
    const route = routeList[i];

    result.push({
      ...route,
      auth: typeof route.auth !== 'undefined' ? route.auth : auth,
    });

    if (route.children && deep) {
      result.push(...flattenRoute(route.children, deep, auth));
    }
  }

  return result;
}

function getLayoutRouteList(): Routes[] {
  return flattenRoute(routes, false, false);
}

function getBusinessRouteList(): Routes[] {
  const routeList = routes.filter(route => route.path === '/');

  if (routeList.length > 0) {
    return flattenRoute(routeList, true, true);
  }
  return [];
}

function getSystemRouteList(): Routes[] {
  const routeList = routes.filter(route => route.path === '/system');

  if (routeList.length > 0) {
    return flattenRoute(routeList, true, false);
  }
  return [];
}

/**
 * 这里会将 config 中所有路由解析成三个数组
 * 第一个: 最外层的路由，例如  Layout UserLayout ...
 * 第二个: 系统路由, 例如 Login Register RegisterResult
 * 第三个: 业务路由，为 / 路由下的业务路由
 */

export const layoutRouteList = getLayoutRouteList();

export const businessRouteList = getBusinessRouteList();

export const systemRouteList = getSystemRouteList();

export function getPageTitle(routeList: Routes[]): string {
  const currentPath = getAppPathname();
  const route = routeList.find(
    child => child.path === currentPath,
  );
  return route ? route.meta.title : '';
}

export function getPagePathList(pathname?: string): string[] {
  return getAppPathname(pathname)
    .split('/')
    .filter(Boolean)
    .map((value, index, array) =>
      '/'.concat(array.slice(0, index + 1).join('/')),
    );
}

export type ChildRoutes<T> = {
  $$$keyMap?: number[];
} & T;
// 获取所有的子路由
export const getFlatedRoutes = <T extends Routes>(
  routeTree: ChildRoutes<T>[],
  childRoutes?: ChildRoutes<T>[],
  $$$keyMap?: number[],
): ChildRoutes<T>[] => {
  let routes = childRoutes || [];
  const nowKeyArr = $$$keyMap || [];
  routeTree.forEach((route, index) => {
    if (!route?.children?.length) {
      routes.push({
        $$$keyMap: [...nowKeyArr, index],
        ...route,
      });
    } else {
      routes = routes.concat(
        [{ ...route, $$$keyMap: [...nowKeyArr, index] }],
        // @ts-ignore
        getFlatedRoutes<T>(route.children, [], [...nowKeyArr, index]),
      );
    }
  });

  return routes;
};

/** 系统所有的路由 */
export const allFlattenRoutes = getFlatedRoutes(routes, []);
/**
 * 只有业务路由会有面包屑
 */
export function getBreadcrumbs() {
  const currentPath = getAppPathname();
  const matchedRoute = allFlattenRoutes.find(
    r => !!matchPath(currentPath, { ...r, exact: true }),
  );
  const pathKeys = matchedRoute?.$$$keyMap;
  if (!matchedRoute) return [];
  if (!pathKeys?.length) return [matchedRoute];

  const resultRoutes = pathKeys.reduce(
    (tmp, next) => {
      const value = tmp.tree?.[next];
      if (!value) return tmp;
      return {
        routes: [...tmp.routes, value],
        tree: tmp.tree[next].children || [],
      };
    },
    { routes: [] as Routes[], tree: routes },
  );
  return resultRoutes.routes.slice(1);
}
