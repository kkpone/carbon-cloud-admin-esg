/**
 * 排放源库
 * @returns
 */
import { LoadingOutlined, PlusOutlined } from '@ant-design/icons';
import { useMount } from 'ahooks';
import { Button, Form, FormProps, Menu, Modal } from 'antd';
import { ColumnsType } from 'antd/es/table';
import { ItemType } from 'antd/lib/menu/hooks/useItems';
import { AxiosResponse } from 'axios';
import classNames from 'classnames';
import { compact } from 'lodash-es';
import { FC, useRef, useState } from 'react';

import { formItemInitInput, formPropsInit } from '@/components/FormUtil/util';
import { IconAlibaba } from '@/components/IconFont';
import SearchFormUtil from '@/components/SearchForm';
import { TableActions } from '@/components/Table/TableActions';
import CommonTable from '@/components/TableUtil/page/CommonTable';
import { TableRef } from '@/components/TableUtil/types/common';
import { Dicts } from '@/hooks/useFieldUnitDictSource';
import { Toast } from '@/utils/verifty';
import ImportFileModal from '@/views/subModules/CarbonFootprintModel/components/ImportFileModal';

import { EmissionSourceLibDrawer } from './EmissionlibDrawer';
import { EmissionSoureLibTableCol } from './columns';
import style from './index.module.less';
import {
  getEmissionSoureLibraryMenus,
  getEmissionSoureLibraryTableData,
  getFileEmissionLibImportApi,
  getSysFileStatus,
  postEmissionSoureLibraryDelete,
  postFileImportAccountEmissionLibApi,
} from './service';
import {
  EmissionLibImportParams,
  EmissionLibImportTableList,
  EmissionSoureLibraryTableData,
  EmissionSoureLibraryTableParams,
} from './type';
import {
  FOOTPRINT3_IMPORT_MODAL_FILE_KEY,
  QUICK_ACCOUNT_EMISSION_ICONFONT_MAP,
} from '../constant';
import { listALLByDictTypeBatch } from '../service';
import { BackTableData } from '../type';

const { confirm } = Modal;

const CarbonFootprintEmissionLib: FC = () => {
  const childRef = useRef<TableRef>();

  const [searchForm] = Form.useForm();

  /** 搜索的form */
  const searchFormProps: FormProps = {
    ...formPropsInit(),
    layout: 'inline',
    form: searchForm,
  };

  /** 查询的条件 */
  const [searchParamsData, setSearchParamsData] =
    useState<EmissionSoureLibraryTableParams>();

  /** 选中的菜单 */
  const [activeMenu, setActiveMenu] = useState<number>(0);

  /** 排放源库 - 菜单接口返回值 */
  const [emissionMenu, setEmissionMenu] = useState<ItemType[]>([]);

  const [emissionId, setEmissionId] = useState<number>();

  const [emissionStatus, setEmissionStatus] = useState<string>('add');

  const [emissionSourceDrawerVisible, setEmissionSourceDrawerVisible] =
    useState(false);

  /** 下载模版 - 模版地址 */
  const [downLoadTemplateUrl, setDownLoadTemplateUrl] = useState<string>('');
  const [searchImportParams] = useState<EmissionLibImportParams>({
    pageNum: 1,
    pageSize: 10,
    type: 22,
  });

  /** 导入文件后返回的code - 用于判断是否异步导入完成 */
  const [importBackCode, setImportBackCode] = useState<number>();

  /** 导入弹框 */
  const [importVisible, setImportVisible] = useState(false);

  /** 搜索提交 */
  const searchSub = () => {
    const val: EmissionSoureLibraryTableParams = searchForm.getFieldsValue();
    setSearchParamsData({
      ...searchParamsData,
      ...val,
    });
  };

  /** 搜索重置 */
  const resetBack = () => {
    setSearchParamsData({
      ...searchParamsData,
      name: undefined,
    });
  };

  /**  表格数据格式  */
  const returnFetchApi = (
    back: AxiosResponse<
      AxiosResponse<BackTableData<EmissionSoureLibraryTableData>>
    >,
  ) => {
    return {
      data: back.data.data.rows,
      count: back.data.data.total,
    };
  };

  /**
   * 切换激活的菜单
   * @param key 当前选中的菜单
   */
  const changeMenu = async (key: string) => {
    setActiveMenu(Number(key));
    setSearchParamsData({
      ...searchParamsData,
      type: key === '0' ? undefined : Number(key),
    });
  };

  /**
   * 获取接口的菜单
   */
  const getMenus = async () => {
    const { data } = await getEmissionSoureLibraryMenus();

    const menuData: ItemType[] = data.data.data.map(menu => ({
      label: (
        <div className={style.menuItem}>
          <div className={style.menuImgAndName}>
            {menu.code && (
              <IconAlibaba
                type={QUICK_ACCOUNT_EMISSION_ICONFONT_MAP[menu.code].icon}
                size={20}
                style={{
                  color: QUICK_ACCOUNT_EMISSION_ICONFONT_MAP[menu.code].color,
                  marginRight: 4,
                }}
              />
            )}
            <span>{menu.name}</span>
          </div>

          <span className={style.menuItemCount}>{menu.count}</span>
        </div>
      ),
      // 因为全部没有code
      key: menu.code || 0,
    }));
    setEmissionMenu(menuData);
  };

  /**
   * 更新左侧菜单
   */
  const upadteMenus = async () => {
    await getMenus();
  };

  /**
   * @description: 删除列表数据
   * @param {EmissionSoureLibraryTableData} deleteItem 被删除的行数据信息
   */
  const deleteTable = async (deleteItem: EmissionSoureLibraryTableData) => {
    confirm({
      title: '提示',
      content: `确认删除该排放源：${deleteItem.name}？`,
      bodyStyle: {
        padding: '20px 24px',
      },
      okButtonProps: {
        danger: true,
      },
      icon: null,
      onOk: async () => {
        try {
          const back = await postEmissionSoureLibraryDelete({
            id: deleteItem.id,
          });
          if (back.data.code === 200) {
            await upadteMenus();
            childRef.current?.reset();
            Toast('success', '删除成功');
          }
        } catch {
          /* empty */
        }
      },
    });
  };

  /**
   * 获取排放源库详情
   */
  const getEmissionInfo = async (item: EmissionSoureLibraryTableData) => {
    setEmissionId(item.id);
    setEmissionStatus('edit');
    setEmissionSourceDrawerVisible(true);
  };

  /**
   * 复制排放源
   */
  const copyEmission = async (item: EmissionSoureLibraryTableData) => {
    setEmissionId(item.id);
    setEmissionStatus('copy');
    setEmissionSourceDrawerVisible(true);
  };

  const getColumnsByData = (): ColumnsType<EmissionSoureLibraryTableData> => [
    ...EmissionSoureLibTableCol(),
    {
      title: '操作',
      width: 260,
      fixed: 'right',
      dataIndex: 'set',
      render: (val, item) => (
        <TableActions
          menus={compact([
            {
              key: '1',
              label: '详情',
              onClick: async () => getEmissionInfo(item),
            },
            {
              key: '3',
              label: '复制',
              onClick: async () => {
                copyEmission(item);
              },
            },
            {
              key: '2',
              label: '删除',
              onClick: () => deleteTable(item),
            },
          ])}
        />
      ),
    },
  ];

  /**
   * @description: 导入文件后的回调方法
   */
  const importFileRequestBack = async (url: string, fileName?: string) => {
    const { data } = await postFileImportAccountEmissionLibApi({
      fileUrl: url,
      fileName,
    });
    await upadteMenus();
    return { code: data.code, data: data.data };
  };

  /**
   * 取消导入
   */
  const onCancelImport = () => {
    setImportVisible(false);
  };

  /** 异步导入文件成功回调 */
  const syncFileStatusSuccess = () => {
    setImportBackCode(undefined);
    Toast('success', '导入数据成功');
    childRef.current?.reload();
  };

  /**
   * 循环调用接口，判断是否导入异步文件完毕
   * @param id 查询的id
   */
  const getImportBackIdStatus = (id: number) => {
    const interval = setInterval(() => {
      getSysFileStatus({ id }).then(data => {
        if (data.data.data && data.data.data !== 0) {
          clearInterval(interval);
          syncFileStatusSuccess();
        }
      });
    }, 3000);
  };

  /**
   * 导入文件后的返回值
   * @param data 导入后的返回值,用于定时刷新
   */
  const onOkImportBack = (data?: number) => {
    if (data) {
      setImportBackCode(data);
      getSysFileStatus({ id: data })
        .then(fileStatus => {
          if (fileStatus.data.data && fileStatus.data.data !== 0) {
            syncFileStatusSuccess();
          } else {
            // 循环调用导入状态判断 - 每3s执行一次
            getImportBackIdStatus(data);
          }
        })
        .catch(() => {
          setImportBackCode(undefined);
        });
    }
  };

  /**
   * 关闭排放源抽屉
   */
  const closeEmissionSourceDrawer = () => {
    setEmissionSourceDrawerVisible(false);
    setEmissionId(undefined);
    setEmissionStatus('add');
  };

  /**
   * 点击新增按钮
   */
  const addEmissionSource = () => {
    setEmissionId(undefined);
    setEmissionStatus('add');
    setEmissionSourceDrawerVisible(true);
  };

  /**
   * 提交的回调
   */
  const successEmissionSourceDrawer = async () => {
    await upadteMenus();
    childRef.current?.reload();
    closeEmissionSourceDrawer();
  };

  const init = async () => {
    await getMenus();
    const dic = await listALLByDictTypeBatch<{
      factorUnitM: Dicts[];
      footprint3_export_template: Dicts[];
    }>({
      dictTypes: 'factorUnitM,footprint3_export_template',
    });

    const { footprint3_export_template } = dic.data.data;

    footprint3_export_template.forEach(templ => {
      if (
        templ.dictValue === FOOTPRINT3_IMPORT_MODAL_FILE_KEY.LIB_EMISSION &&
        templ.relatedValue
      ) {
        setDownLoadTemplateUrl(templ.relatedValue);
      }
    });
  };

  useMount(init);

  return (
    <div
      className={classNames(style.emissionSoureLibrary)}
      style={{ paddingBottom: 0 }}
    >
      <div className={classNames(style.content)}>
        <div className={style.mainHeader}>
          <div className={style.productTitle}>排放源库</div>
          <div className={style.setBtn}>
            <Button
              icon={<PlusOutlined />}
              onClick={addEmissionSource}
              className={`${style.btn}`}
              type='primary'
            >
              新增
            </Button>
            <Button
              disabled={!!importBackCode}
              className={`${style.btn}`}
              style={{ marginLeft: 16 }}
              onClick={() => {
                setImportVisible(true);
              }}
            >
              {importBackCode ? (
                <>
                  正在导入中
                  <LoadingOutlined className='m-l-6' />
                </>
              ) : (
                '导入'
              )}
            </Button>
          </div>
        </div>
        <div style={{ marginTop: 16 }}>
          <SearchFormUtil
            antdFormProps={searchFormProps}
            searchSub={searchSub}
            resetBack={resetBack}
            formItems={[
              {
                ...formItemInitInput('', 'name', false),
                props: {
                  placeholder: '排放源名称',
                  style: { width: '200px' },
                },
              },
            ]}
          />
        </div>
        <div className={style.main}>
          <div className={style.menuMain}>
            <Menu
              activeKey={String(activeMenu)}
              items={emissionMenu}
              onSelect={item => {
                changeMenu(item.key);
              }}
            />
          </div>
          <div className={style.tableMain}>
            <CommonTable<
              EmissionSoureLibraryTableData,
              any,
              EmissionSoureLibraryTableParams
            >
              bordered={false}
              searchParams={searchParamsData}
              cRef={childRef}
              pageSize={10}
              scroll={{ x: 1200 }}
              fetchApi={params =>
                getEmissionSoureLibraryTableData({
                  ...params,
                  pageNum: params.page,
                  pageSize: params.size,
                })
              }
              returnFetchApi={returnFetchApi}
              columns={getColumnsByData()}
              rowKey='id'
              pagePosition
            />
          </div>
        </div>

        {emissionSourceDrawerVisible && (
          <EmissionSourceLibDrawer
            initValues={{
              type: activeMenu || undefined,
            }}
            emissionId={emissionId}
            status={emissionStatus}
            visible={emissionSourceDrawerVisible}
            onClose={closeEmissionSourceDrawer}
            onSub={successEmissionSourceDrawer}
          />
        )}

        {importVisible && (
          <ImportFileModal<EmissionLibImportTableList, EmissionLibImportParams>
            title='导入排放源'
            visible={importVisible}
            onCancelBack={onCancelImport}
            onOkImport={onOkImportBack}
            downLoadTemplateUrl={downLoadTemplateUrl}
            importFileRequestBack={importFileRequestBack}
            searchParamsData={searchImportParams}
            getFileListRequest={getFileEmissionLibImportApi}
          />
        )}
      </div>
    </div>
  );
};

export default CarbonFootprintEmissionLib;
