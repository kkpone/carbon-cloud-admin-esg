/**
 * @description 生命周期数据库-新窗口首页
 */
import {
  DatabaseOutlined,
  DownloadOutlined,
  PlusOutlined,
} from '@ant-design/icons';
import {
  Button,
  Layout,
  Menu,
  Modal,
  Popover,
  Space,
  Tabs,
  Tooltip,
  message,
} from 'antd';
import './index.less';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Route, Switch, useHistory } from 'react-router-dom';

import { LifecycleDatabaseRouteMaps } from '@/router/routes/lifecycleDatabase/lifecycleDatabaseEnum';
import { RootState } from '@/store';
import { addTab, removeTab } from '@/store/module/lifeCycleDatabase';
import { toggleRefreshStatus } from '@/store/module/lifeCycleDatabase/refreshLeftMenu';

import AddDatabaseForm from './AddDatabaseForm';
import DownloadRecord from './DownloadRecord';
import ImportLifeCycleDBPage from './ImportLifeCycleDB';
import LifeCycleProTableInfo from './LifeCycleDataBaseTable';
import DataBaseMenuTabResultInfo from './LifeCycleDataBaseTable/DataBaseMenuTabResultInfo';
import { titleMapping } from './config';
import styles from './index.module.less';
import { deleteLifeCycleMenuApi, getLifeCycleMenuApi } from './service';
import { MenuData } from './type';

const { Header, Content, Sider } = Layout;
/** 下载管理菜单的key */
const DOWNLOAD = 'download';

const LifecycleDatabaseInfo: React.FC = () => {
  const history = useHistory();
  const dispatch = useDispatch();
  const selector = useSelector<RootState, RootState>(s => s);
  const { tabs } = selector.tabsInfo;
  const { isRefreshing } = selector.refreshInfo;

  const [menuData, setMenuData] = useState<MenuData[]>([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [modalType, setModalType] = useState<keyof typeof titleMapping>('add');
  const [currentMenuId, setCurrentMenuId] = useState<string | undefined>();

  /** 获取左侧数据库菜单数据 */
  const fetchMenuData = async () => {
    const { data } = await getLifeCycleMenuApi();
    const result = data?.data || [];
    /** 默认菜单 */
    const defaultMenuItem = {
      id: DOWNLOAD,
      name: '下载管理',
    };
    setMenuData([defaultMenuItem, ...(result as unknown as MenuData[])]);
    if (result.length) {
      const firstDatabaseInfo = result?.[1];
      setCurrentMenuId(String(firstDatabaseInfo?.id));
    }
  };

  /** 增加tab导航标签 */
  const addTabNavigation = (
    title: string,
    path: string,
    databaseId: string,
  ) => {
    dispatch(addTab({ title, path, databaseId }));
    history.push(path);
  };

  /** 删除导航标签 */
  const removeTabNavigation = (path: string) => {
    dispatch(removeTab(path));
  };
  useEffect(() => {
    if (tabs.length > 0) {
      history.push(tabs[tabs.length - 1].path);
    } else {
      history.push(LifecycleDatabaseRouteMaps.lifecycleDatabaseMenuIndex);
    }
  }, [tabs]);

  /** 新增数据库 */
  const showModal = (type: keyof typeof titleMapping, menuId?: string) => {
    setModalType(type);
    setCurrentMenuId(menuId);
    setIsModalVisible(true);
  };

  /** 编辑数据库 */
  const handleEditClick = (menuId: string) => {
    showModal('edit', menuId);
  };

  /** 删除数据库 */
  const handleDeleteClick = (menuId: string, menuName: string) => {
    Modal.confirm({
      title: '系统提示',
      content: `确认删除该数据库：${menuName}？`,
      async onOk() {
        await deleteLifeCycleMenuApi(menuId);
        message.success('删除成功！');
        // 根据databaseId移除相关tab
        const tabsToRemove = tabs.filter(
          tab => Number(tab.databaseId) === Number(menuId),
        );
        tabsToRemove.forEach(tab => dispatch(removeTab(tab.path)));
        // 刷新菜单数据
        fetchMenuData();
      },
    });
  };

  /** 导入 */
  const handleImportClick = (menuId: string) => {
    // 获取当前选中数据库的详细信息，假设可以通过menuId获取数据库名称
    const database = menuData.find(db => db.id === menuId);
    if (!database) {
      message.error('无法找到对应的数据库信息！');
      return;
    }

    // 创建新Tab的标题和路径
    const newTitle = `数据导入-${database.name}`;
    const newPath = `${LifecycleDatabaseRouteMaps.lifecycleDatabaseDataSetImport}?dbId=${menuId}`;

    // 添加新Tab
    addTabNavigation(newTitle, newPath, database.id);

    // 导航到新创建的Tab
    history.push(newPath);
  };

  /** 一级菜单对应展示的导入、编辑、删除操作 */
  const popoverMenuItems = (menuId: string, menuName: string) => [
    {
      key: '1',
      label: '导入',
      onClick: () => handleImportClick(menuId),
    },
    {
      key: '2',
      label: '编辑',
      onClick: () => handleEditClick(menuId),
    },
    {
      key: '3',
      label: '删除',
      onClick: () => handleDeleteClick(menuId, menuName),
    },
  ];
  /** menu菜单item项 */
  const items = menuData?.map?.(database => {
    const { id, name, dataSetList } = database || {};
    if (id === DOWNLOAD) {
      return {
        key: id,
        label: name,
        icon: <DownloadOutlined />,
      };
    }
    return {
      key: `${id}`,
      label: (
        <Space>
          <Popover
            placement='bottomRight'
            content={
              <div
                className={styles.popoverBox}
                onClick={e => e.stopPropagation()}
              >
                {popoverMenuItems(id, name)?.map?.(item => (
                  <div
                    className={styles.popoverBoxItem}
                    key={item.key}
                    onClick={item.onClick}
                  >
                    {item.label}
                  </div>
                ))}
              </div>
            }
          >
            <div onClick={e => e.stopPropagation()}>
              <DatabaseOutlined />
            </div>
          </Popover>
          <Tooltip title={name} placement='right'>
            <div className={styles.menuName}>{name}</div>
          </Tooltip>
        </Space>
      ),
      children: [
        ...(dataSetList?.map?.(item => {
          const { name: itemName, dataSetType } = item || {};
          const match = /\((\d+)\)/.exec(itemName);

          const key = match
            ? `/lifecycleDatabaseMenuIndex/${id}/${dataSetType}?total=${match[1]}&bdName=${name}`
            : `/lifecycleDatabaseMenuIndex/${id}/${dataSetType}`;
          return {
            key,
            label: itemName,
          };
        }) || []),
      ],
    };
  });

  const handleCancel = () => {
    setIsModalVisible(false);
  };

  /** 导入记录菜单点击 */
  const handleDownloadRecordClick = (menuId: string) => {
    const database = menuData.find(db => db.id === menuId);
    if (!database) {
      message.error('无法找到对应的数据库信息！');
      return;
    }
    // 创建新Tab的标题和路径
    const newTitle = database.name;
    const newPath = LifecycleDatabaseRouteMaps.lifecycleDatabaseDownloadRecord;

    // 添加新Tab
    addTabNavigation(newTitle, newPath, database.id);

    // 导航到新创建的Tab
    history.push(newPath);
  };

  const handleMenuClick = (e: { key: string }) => {
    const menuId = e.key;
    if (menuId === DOWNLOAD) {
      handleDownloadRecordClick(menuId);
      return;
    }
    const menuInfo = e.key?.split?.('/');
    const dbId = menuInfo?.[2];
    const dataSetTypeAndTotal = menuInfo?.[3]?.split?.('?');
    const dataSetType = dataSetTypeAndTotal?.[0];
    const database = menuData.find(db => Number(db.id) === Number(dbId));
    const dataSet = database?.dataSetList?.find(
      ds => Number(ds.dataSetType) === Number(dataSetType),
    );
    /** 去掉数据集名称括号的内容：例如：过程（12334）=> 过程 */
    const regex = /\([^()]*\)/g; // 正则表达式，匹配任何在圆括号内的内容，不包括嵌套的括号
    const dataBaseName = dataSet?.name.replace(regex, ''); // 使用replace方法替换匹配到的部分为空字符串
    const title = `${dataBaseName}-${database?.name}`;
    addTabNavigation(title, e.key, dbId);
    setCurrentMenuId(menuInfo?.[1]);
  };

  useEffect(() => {
    fetchMenuData();
  }, []);

  useEffect(() => {
    if (isRefreshing) {
      fetchMenuData().finally(() => {
        dispatch(toggleRefreshStatus());
      });
    }
  }, [isRefreshing]);
  const [currentTab, setCurrentTab] = useState(tabs[0]?.path);

  useEffect(() => {
    setCurrentTab(`${window.location.pathname}${window.location.search}`);
  }, [window.location.href]);
  return (
    <Modal
      className='LifeModal'
      destroyOnClose
      mask={false}
      open
      width='100%'
      title={undefined}
      footer={null}
      closable={false}
      transitionName=''
    >
      <Layout style={{ minHeight: '100vh' }}>
        <Sider reverseArrow={false}>
          <div className={styles.title}>生命周期数据库</div>
          <Menu
            className={styles.menuBox}
            getPopupContainer={node => node}
            theme='dark'
            mode='inline'
            items={items}
            onClick={handleMenuClick}
          />
          <div className={styles.addDbNameBox}>
            <Button
              className={styles.addDbName}
              type='primary'
              onClick={() => showModal('add')}
            >
              <PlusOutlined /> 新增数据库
            </Button>
          </div>
        </Sider>
        <Layout>
          <Header style={{ padding: 0 }}>
            {/* tabs导航区域，可关闭 */}
            <div className={styles.tagContainer}>
              <Tabs
                destroyInactiveTabPane
                hideAdd
                type='editable-card'
                onChange={activeKey => {
                  history.push(activeKey);
                  setCurrentTab(activeKey);
                }}
                onEdit={(targetKey, action) => {
                  if (action === 'remove') {
                    removeTabNavigation(targetKey as string);
                  }
                }}
                activeKey={currentTab}
              >
                {tabs.map(tab => (
                  <Tabs.TabPane tab={tab.title} key={tab.path} closable />
                ))}
              </Tabs>
            </div>
          </Header>
          <Content className={styles.lifeContent}>
            <Switch>
              <Route
                path={
                  LifecycleDatabaseRouteMaps.lifecycleDatabaseDownloadRecord
                }
                component={DownloadRecord}
              />
              <Route
                path={LifecycleDatabaseRouteMaps.lifecycleDatabaseDataSet}
                component={LifeCycleProTableInfo}
              />
              <Route
                path={LifecycleDatabaseRouteMaps.lifecycleDatabaseDataSetImport}
                component={ImportLifeCycleDBPage}
              />
              <Route
                path={LifecycleDatabaseRouteMaps.lifecycleDatabaseResult}
                component={DataBaseMenuTabResultInfo}
              />
            </Switch>
            <AddDatabaseForm
              visible={isModalVisible}
              modalType={modalType}
              currentMenuId={currentMenuId}
              onCreate={() => {
                setIsModalVisible(false);
                fetchMenuData();
              }}
              onCancel={handleCancel}
            />
          </Content>
        </Layout>
      </Layout>
    </Modal>
  );
};

export default LifecycleDatabaseInfo;
