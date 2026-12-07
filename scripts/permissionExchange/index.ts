/*
 * @@description:权限树移动脚本  目前使用 bunjs 测试通过， 使用时需要填写顶级权限名及对应环境的token和接口api地址目前由于bunjs 不支持formdata，导致删除接口无法使用，所以多写了一个 node 的 shell 脚本（乞丐版）仅针对SaaS权限使用
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2022-12-20 15:12:39
 * @LastEditors: qifeng qifeng@carbonstop.net
 * @LastEditTime: 2023-01-12 11:45:24
 */
/* eslint-disable */

import { TreeItemType } from '../../src/views/base/service';
import { BasicReq } from './type';
import { apiAddPermission, editAddPermission, getAuths } from './api';

const from: BasicReq = {
  token:
    'eyJhbGciOiJIUzUxMiJ9.eyJsb2dpbl91c2VyX2tleSI6ImY2MmUwYjE3LWM2MmEtNDkxMi04NjU3LTEwMDJhYWNkZGYwOSJ9.zYAKyFA4zAsOPUooqeGmWuFdE4PbChbgA5CJ1bz60Mlh6M-c76Yk-nz3f6GWCu7ufStzttz89IUkTItczXwLnQ',
  productName: '排放因子',
  uri: 'https://operation-test.carbonstop.net',
};
const to: BasicReq = {
  token:
    'eyJhbGciOiJIUzUxMiJ9.eyJsb2dpbl91c2VyX2tleSI6ImJkMzQ5NGRkLTVkZjctNGRiYS05N2RjLTJlMzY5MThmYWY3ZCJ9.Qs6sca8RAbt8Jr47qop8V0LwZDZJwlmIBawvQZT-4e2tcVzAuWhMlRnqF0UEU-98rTD7mu1cmUG8NvYzCl3bQA',
  productName: '排放因子',
  uri: 'https://operation-dev.carbonstop.net',
  // uri: 'http://192.168.10.73',
};

const formatToTree = (treeData: TreeItemType[], key?: number | string) => {
  return treeData
    .filter(item => {
      const backF = item;
      if (!backF.parentId) {
        backF.parentId = 0;
      }
      return !key ? backF.parentId === 0 : backF.parentId === key;
    })
    .map(item => {
      const back = item;
      back.title = item.permissionName;
      back.key = item.permissionId;
      back.children = formatToTree(treeData, item.permissionId);
      // sortTreeByOrder(back.children);
      return back;
    });
};
// 根据后台接口参数，结构化当前的目录结构
const initTreeStructure = (treeData: TreeItemType[]) => {
  return formatToTree(treeData);
};

const getAuthTree = (data: TreeItemType[]) => {
  const auth: TreeItemType = {
    id: 0,
    menuId: 0,
    menuType: 'M',
    value: 0,
    component_path: '',
    is_link: false,
    hidden: false,
    title: '碳云',
    kind: 0,
    ident: '1',
    orderNum: 1,
    name: '碳云',
    key: '0-0',
    children: [],
    auth: 1,
    base: 0,
    icon: 'icon-icon-gongzuosi',
    parentId: 10,
    path: '/work/index',
    permissionId: 0,
    permissionName: '工作台',
    perms: null,
    query: null,
    remark: '',
    status: 0,
    type: 'C',
    updateBy: '',
    updateTime: null,
    visible: false,
  };
  auth.children = initTreeStructure(data);
  return auth;
};

const getSameNode = (a: TreeItemType, t?: TreeItemType[]) => {
  return t?.find(
    c =>
      c.type === a.type &&
      a.permissionName === c.permissionName &&
      a.perms === c.perms &&
      a.path === c.path,
  );
};

const getChildren = (t: TreeItemType, path: string[]) => {
  let target = t;
  let parent = null;
  path.forEach((p, i) => {
    if (p === 'children') {
      if (i === path.length - 1) {
        parent = { ...target };
      }
      target = target?.children;
    } else {
      target = target?.find(c => c.permissionName === p);
      if (i === path.length - 1) {
        parent = { ...target };
      }
    }
  });
  return [target, parent];
};
/** 比较2棵树的不同点 */
const diffTree = async (
  fromTree: TreeItemType,
  toTree: TreeItemType,
  path: string[],
) => {
  if (!fromTree?.children?.length)
    return Promise.resolve('finish - ' + fromTree.permissionName);
  const [toChildren, parent] = getChildren(toTree, path) as [
    TreeItemType[] | undefined,
    TreeItemType | null,
  ];
  if (!parent) {
    return Promise.resolve('no Parent - ' + path.join('-'));
  }
  // 遍历节点 - 执行diff
  for await (const a of fromTree?.children) {
    const sameNode = getSameNode(a, toChildren);
    // console.log(a.permissionName, '开始遍历', sameNode, parent?.permissionId);
    if (sameNode) {
      console.log('相同节点' + a.permissionName);
      continue;
    } else {
      // 不同的节点 - 找到 是否有 名称、权限、链接地址 有一个相同的节点
      let diffOne = toChildren?.find(
        t =>
          a.permissionName === t.permissionName ||
          a.perms === t.perms ||
          a.path === t.path,
      );
      const parentId = parent?.permissionId;
      const newData = {
        parentId,
        type: a.type,
        permissionName: a.permissionName,
        perms: a.perms,
        path: a.path,
        component: a.component,
        icon: a.icon,
        isFrame: a.isFrame,
        status: a.status,
        orderNum: a.orderNum,
        remark: a.remark,
      };
      // 如果有部分相似的 - 修改
      if (diffOne) {
        await editAddPermission(
          {
            id: diffOne.id,
            ...newData,
          },
          to,
        )
          .then(r => {
            console.log(
              '==edit result==================================',
              a.permissionName,
            );
            console.log(r);
            console.log('====================================');
          })
          .catch(err => {
            console.log('--------Edit----error-----------');
            console.log(err);
            return JSON.stringify(err) + a.permissionName;
          });
        continue;
      } else if (parentId) {
        // 新增
        await apiAddPermission({ ...newData }, to)
          .then(r => {
            console.log(
              '==add result==================================',
              a.permissionName,
            );
            console.log(r);
            console.log('====================================');
          })
          .catch(err => {
            console.log('---------add---error-----------');
            console.log(err);
            return JSON.stringify(err) + a.permissionName;
          });
        continue;
      }
      // return Promise.resolve('节点异常， 无法匹配' + a.permissionName);
    }
  }
  // return;
  // 执行第二层
  if (fromTree.children.some(t => t.children.length)) {
    await getAuths(to).then(async toRes => {
      const toAuth = getAuthTree(toRes.data)?.children?.find(
        a => a.permissionName === to.productName,
      );
      for await (const a of fromTree.children) {
        if (a?.children?.length) {
          console.log(a.permissionName);
          await diffTree(a, toAuth, [...path, a.permissionName, 'children']);
        }
      }
    });
  }
};

const add = async () => {
  Promise.all([getAuths(from), getAuths(to)])
    .then(([fromRes, toRes]) => {
      console.log('==============get permission finish ======================');
      const fromAuth = getAuthTree(fromRes.data)?.children?.find(
        a => a.permissionName === from.productName,
      );
      const toAuth = getAuthTree(toRes.data)?.children?.find(
        a => a.permissionName === to.productName,
      );
      diffTree(fromAuth, toAuth, ['children']).then(res => {
        console.log(res, 'diff result');
      });
    })
    .catch(err => {
      console.log('==get permission==================================');
      console.log(err);
      console.log('====================================');
    });
};
add();
// 由于SaaS
// const del = async () => {
//   return getAuths(to).then(toRes => {
//     const toAuth = getAuthTree(toRes.data)?.children?.find(
//       a => a.permissionName === to.productName,
//     );
//     console.log(JSON.stringify(toAuth.children), toAuth.permissionId);
//     // console.log(toAuth, 'rm');
//     // toAuth.children.forEach(c => {
//     //   console.log('====================================', c.permissionId);
//     //   apiDeleteTreeById({ permissionId: c.permissionId }, to);
//     // });
//   });
// };
// del().then(() => {
//   console.log('====================================');
//   console.log('finish');
//   console.log('====================================');
// });
