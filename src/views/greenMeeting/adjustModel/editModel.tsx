import { ReactElement, useEffect, useMemo, useState } from 'react';
import {
  Button,
  Col,
  Form,
  Input,
  Modal,
  Radio,
  RadioChangeEvent,
  Row,
  Select,
  Tabs,
} from 'antd';
import { apiGetAllCompanys, CurrentType } from '@views/base/service';
import Table, { ColumnsType } from 'antd/lib/table';
import { useHistory } from 'react-router-dom';
import { PaginationProps } from 'antd/es/pagination';
import useSyncCallback from '@/utils/useSyncCallback';
import { SexObjType } from '@/views/base/base-admin/utils/columns';
import style from '../index.module.scss';
import { SearchParams } from '@/views/base/base-admin/utils';
import {
  apiTplModelInfo,
  apiTplModelAdd,
  apiTplModeleEdit,
  apiTplModeleClone,
  apiTplModelEmissionFactors,
} from '../service';
import { Toast } from '@/utils/verifty';
import { apiMnumListALLByDictTypeBatch } from '@/views/emission/service';
import { Dicts } from '@/views/emission/utils/index-type';
import { useIndexColumn } from '@/views/emission/utils/columns';
import SearchForm, { SearchFormItem } from '../../components/SearchForm';

function EditModel(): ReactElement {
  const [modalList, setModalList] = useState([]);
  const [bottomTableList, setBottomTableList] = useState<any[]>([]);
  const [radioValue, setRadioValue] = useState();
  const [modalVisible, setModalVisible] = useState(false);
  const [modalSearchParams, setModalSearchParams] = useState<SearchParams>({});
  const [modalSize] = useState<number>(10);
  const [modalPage, setModalPage] = useState<number>(1);
  const [modalTotal, setModalTotal] = useState<number>(0);
  const [showBottmForm, setShowBottmForm] = useState<string>('1');
  const [pageType, setPageType] = useState<string>('');
  const [firstTab, setFirstTab] = useState<any[]>([]);
  const [allBottomTable, setAllBottomTable] = useState<any[]>([]);
  const [canSub, setCanSub] = useState(false);

  const [emissionId, setEmissionId] = useState(0);
  const [emissionList, setEmissionList] = useState([]);
  const [emissionVisbi, setEmissionVisbi] = useState(false);
  const [emissionTotal, setEmissionTotal] = useState(0);
  const [emissionPage, setEmissionPage] = useState(1);
  const [checkObj, setCheckObj] = useState({ name: '', key: '' });
  // 行业字典
  type OrganizationIndustryDicts = { organizationIndustry: Dicts[] };
  const [dicts, setDicts] = useState<OrganizationIndustryDicts>();
  useEffect(() => {
    apiMnumListALLByDictTypeBatch({
      dictTypes: 'organizationIndustry',
    }).then(({ data }) => {
      setDicts(data?.data as OrganizationIndustryDicts);
    });
  }, []);
  const history = useHistory();
  const [form] = Form.useForm();
  // Form表单数据列表
  const formList = useMemo<SearchFormItem[]>(() => {
    return [
      {
        name: 'modelName',
        placeholder: '模型名称',
        label: '模型名称：',
        type: 'Input',
        maxLength: 50,
        rules: [{ required: true, message: '请填写模型名称' }],
      },
      {
        name: 'modelType',
        placeholder: '模型类别',
        label: '模型类别：',
        type: 'Select',
        searchOptionData: [
          { label: '定制', value: '1' },
          { label: '通用', value: '0' },
        ],
        rules: [{ required: true, message: '请选择模型类别' }],
      },
    ];
  }, []);

  const indexColumn = useIndexColumn<any>((emissionPage - 1) * 10);
  const renderEmission = useMemo(() => {
    const onOk = () => {
      setEmissionList([]);
      setEmissionVisbi(false);
    };
    const modalColumns = [
      ...indexColumn,
      {
        title: '因子名称',
        dataIndex: 'name',
        render: (text: string) => {
          return <div>{text || '--'}</div>;
        },
      },

      {
        title: '发布年份',
        dataIndex: 'year',
        render: (text: string) => {
          return <div>{text || '--'}</div>;
        },
      },
      {
        title: '排放因子',
        dataIndex: 'cValue',
        render: (text: string) => {
          return <div>{text || '--'}</div>;
        },
      },
      {
        title: '排放因子单位',
        dataIndex: 'unit',
        render: (text: string) => {
          return <div>{text || '--'}</div>;
        },
      },
      {
        title: '单位换算比例（排放源单位/排放因子分母单位）',
        dataIndex: 'rate',
        render: (text: string) => {
          return <div>{text || '--'}</div>;
        },
      },
      {
        title: '发布机构',
        dataIndex: 'institution',
        render: (text: string) => {
          return <div>{text || '--'}</div>;
        },
      },
      {
        title: '适用地域',
        dataIndex: 'areaDesc',
        // width: '200px',
        render: (text: string) => {
          return <div>{text || '--'}</div>;
        },
      },
    ];
    const emissionChangePage = (page: PaginationProps) => {
      setEmissionPage(page.current || 1);
      syncGetEmissiont();
    };

    return (
      <Modal
        maskClosable={false}
        open={emissionVisbi}
        key={emissionId}
        title='排放因子'
        onCancel={() => {
          setEmissionList([]);
          setEmissionVisbi(false);
        }}
        onOk={onOk}
        width={1200}
      >
        <div className={style.topWord}>
          <p>排放源名称：{checkObj.name}</p>
          <p>排放源单位：{checkObj.key}</p>
        </div>
        <Table
          scroll={{ x: '100px' }}
          columns={modalColumns}
          dataSource={emissionList}
          pagination={{
            total: emissionTotal,
            current: emissionPage,
            pageSize: 10,
          }}
          onChange={emissionChangePage}
        />
      </Modal>
    );
  }, [emissionList]);
  const renderFrom = (item: SearchFormItem): ReactElement => {
    if (item.type === 'Select') {
      return (
        <Select
          disabled={pageType === 'detail'}
          placeholder='请选择'
          onChange={() => {
            const val = form.getFieldValue('modelType');
            setShowBottmForm(val);
            if (val === '0') {
              form.setFieldsValue({
                companyName: '',
                companyNum: '',
              });
            }
          }}
        >
          {item?.searchOptionData &&
            item.searchOptionData?.map(it => (
              <Select.Option key={it.value} value={it.value}>
                {it.label}
              </Select.Option>
            ))}
        </Select>
      );
    }
    return (
      <Input
        disabled={pageType === 'detail'}
        showCount
        maxLength={item.maxLength}
      />
    );
  };
  const getModalList = async () => {
    const { data } = await apiGetAllCompanys({
      ...modalSearchParams,
      page: modalPage,
      size: modalSize,
    });
    setModalList([...data.data.rows]);
    setModalTotal(data.data.total);
  };
  const listToTree = (list: string | any[]) => {
    const map: any = {};
    let node;
    const tree = [];
    let i;
    // eslint-disable-next-line no-plusplus
    for (i = 0; i < list.length; i++) {
      // eslint-disable-next-line
      list[i].children = [];
      // eslint-disable-next-line
      list[i].key = i;
      map[list[i].classId] = list[i];
    }
    for (i = 0; i < list.length; i += 1) {
      // eslint-disable-next-line
      list[i].key = 1000 + i;
      node = list[i];
      if (node.parentId !== 0) {
        map[node.parentId].children?.push(node);
      } else {
        tree.push(node);
      }
    }
    return tree;
  };
  const getDetailData = () => {
    apiTplModelInfo({
      modelId: new URLSearchParams(window.location.search).get('id') || '',
    }).then((res: any) => {
      if (res.data.data) {
        let {
          // eslint-disable-next-line prefer-const
          modelId,
          // eslint-disable-next-line prefer-const
          modelType,
          // eslint-disable-next-line prefer-const
          modelName,
          // eslint-disable-next-line prefer-const
          companyNum,
          companyId,
          // eslint-disable-next-line prefer-const
          companyName,
        } = res.data.data;
        if (modelType === '0') {
          companyId = '';
          companyNum = '';
        }
        form.setFieldsValue({
          modelId,
          modelType,
          modelName,
          companyNum,
          companyId,
          companyName,
        });
        setShowBottmForm(modelType);
        const bottomList = listToTree(res.data.data.tplModelClasses);
        const bottomTable = res.data.data.tplModelEmissions;
        setFirstTab(bottomList);
        setAllBottomTable(bottomTable);

        if (bottomList.length) {
          const classOne = bottomList[0].classId;
          const classTwo = bottomList[0].children.length
            ? bottomList[0].children[0].classId
            : null;
          let classTwoTable;
          if (classTwo) {
            const classOneTable = bottomTable.filter(
              (item: any) => item.classOne === classOne,
            );
            classTwoTable = classOneTable.filter(
              (item: any) => item.classTwo === classTwo,
            );
            setRadioValue(classTwo);
          } else {
            classTwoTable = bottomTable.filter(
              (item: any) => item.classOne === classOne,
            );
          }
          setBottomTableList(classTwoTable);
        }
      }
    });
  };
  // 排放因子数据
  const getEmissionModalList = async () => {
    const { data } = await apiTplModelEmissionFactors({
      emissionId,
      page: emissionPage,
      size: 10,
    });
    setEmissionTotal(data.data.total);
    setEmissionList(data.data.rows);
  };

  const syncGetEmissiont = useSyncCallback(getEmissionModalList);
  const syncCallbackFn = useSyncCallback(getModalList);
  useEffect(() => {
    const path = history.location.pathname;
    if (path.includes('addModel')) {
      setPageType('add');
      form.setFieldsValue({ modelType: '1' });
      // 添加
    } else if (path.includes('copyModel')) {
      setPageType('copy');
      getDetailData();
      // 复制
    } else if (path.includes('editModel')) {
      setPageType('edit');
      getDetailData();
      // 编辑
    } else if (path.includes('detailModel')) {
      setPageType('detail');
      getDetailData();
      // 编辑
    }

    syncCallbackFn();
  }, []);
  const addEidtModel = () => {
    form
      .validateFields()
      .then(() => {
        let api: any;
        if (pageType === 'add') {
          api = apiTplModelAdd;
        } else if (pageType === 'copy') {
          api = apiTplModeleClone;
        } else if (pageType === 'edit') {
          api = apiTplModeleEdit;
        }
        api(form.getFieldsValue(true)).then((res: any) => {
          if (res.data.code === 200) {
            setCanSub(true);
            Toast('success', '操作成功');
            setTimeout(() => {
              history.go(-1);
            }, 800);
          } else {
            setCanSub(false);
          }
        });
      })
      .catch(e => {
        console.log(e);
      });
  };
  const organizationIndexColumn = useIndexColumn<CurrentType>(
    (modalPage - 1) * 10,
  );
  const renderProductModal = () => {
    const newColums: ColumnsType<CurrentType> = [
      ...organizationIndexColumn,
      {
        title: '组织名称',
        dataIndex: 'companyName',
        key: 'companyName',
      },
      {
        title: '组织编号',
        dataIndex: 'companyNum',
        key: 'companyNum',
      },
      {
        title: '负责人账号',
        dataIndex: 'masterName',
        key: 'masterName',
        ellipsis: true,
      },
      {
        title: '所属行业',
        dataIndex: 'industry',
        key: 'industry',
        render: (t: keyof SexObjType) => {
          return dicts?.organizationIndustry?.find(d => +d.dictValue === +t)
            ?.dictLabel;
        },
      },
      {
        title: '联系人姓名',
        dataIndex: 'linkmanName',
        key: 'linkmanName',
        render: (t: string) => {
          return t || '--';
        },
      },
      {
        title: '联系人手机号',
        dataIndex: 'linkmanPhone',
        key: 'linkmanPhone',
        render: t => {
          return t || '--';
        },
      },
    ];
    const onSearch = (params: SearchParams) => {
      setModalPage(1);
      setModalSearchParams(params);
      syncCallbackFn();
    };
    const modalFormList: SearchFormItem[] = [
      {
        name: 'companyName',
        placeholder: '组织名称',
        label: '组织名称',
        type: 'Input',
      },
      {
        name: 'companyNum',
        placeholder: '组织编号',
        label: '组织编号',
        type: 'Input',
      },
      {
        name: 'masterName',
        placeholder: '负责人账号',
        label: '负责人账号',
        type: 'Input',
      },
    ];
    return (
      <Modal
        title='选择组织'
        open={modalVisible}
        onOk={() => {
          setModalVisible(false);
        }}
        onCancel={() => setModalVisible(false)}
        width={1000}
      >
        <SearchForm
          formList={modalFormList}
          onSearch={onSearch}
          onClick={() => {}}
        />
        <Table
          columns={newColums}
          dataSource={modalList}
          pagination={{
            pageSize: modalSize,
            total: modalTotal,
            current: modalPage,
            showSizeChanger: false,
            onChange: pageNum => {
              setModalPage(pageNum);
              syncCallbackFn();
            },
          }}
          rowKey={item => `${item.companyNum}`}
          rowSelection={{
            onChange: (selectedRowKeys: React.Key[], selectedRows: any) => {
              const { companyNum, companyName, companyId } = selectedRows[0];
              form.setFieldsValue({
                companyNum,
                companyName,
                companyId,
              });
              // form.setFieldsValue({ companyNum, companyName });
            },
            type: 'radio',
          }}
        />
      </Modal>
    );
  };
  const renderBottomModal = () => {
    const bottomColums: ColumnsType<CurrentType> = [
      {
        title: '序号',
        dataIndex: 'id',
        key: 'id',
        ellipsis: true,
        render: (_, __, index: number) => {
          return index + 1;
        },
      },
      {
        title: '排放源名称',
        dataIndex: 'emissionName',
      },
      {
        title: '大型活动碳中和实施指南分类',
        dataIndex: 'guideOneDesc',
        render: (t: string, record: any) => {
          return (
            <>
              {t}
              {record.guideTwoDesc ? `-${record.guideTwoDesc}` : ''}
            </>
          );
        },
      },
      {
        title: '范围界定',
        dataIndex: 'scopeDesc',
        ellipsis: true,
      },
      {
        title: '排放因子',
        dataIndex: 'industry',
        key: 'industry',
        render: (t: string, record: any) => {
          return (
            <Button
              type='link'
              onClick={() => {
                setCheckObj({
                  name: record.emissionName,
                  key: record.unitDesc,
                });
                setEmissionId(record.emissionId);
                setEmissionPage(1);
                setEmissionVisbi(true);
                syncGetEmissiont();
              }}
            >
              查看
            </Button>
          );
        },
      },
    ];
    const tabsCallback = (val: string) => {
      const curTab = firstTab.find(
        item => String(item.classId) === String(val),
      );
      let bottomTable;
      if (curTab.children.length) {
        const firstTable = allBottomTable.filter(
          item => item.classOne === curTab.classId,
        );
        bottomTable = firstTable.filter(
          item => item.classTwo === curTab.children[0].classId,
        );
        setRadioValue(curTab.children[0].classId);
      } else {
        bottomTable = allBottomTable.filter(
          item => item.classOne === curTab.classId,
        );
      }

      setBottomTableList(bottomTable);
    };
    const secondeOnChange = async (e: RadioChangeEvent) => {
      const { value } = e.target;
      setRadioValue(value);
      const bottomtable = allBottomTable.filter(
        item => item.classTwo === value,
      );

      setBottomTableList(bottomtable);
    };
    const changePage = () => {};
    return (
      <>
        {/* {JSON.stringify(bottomTableList)} */}
        <Tabs onChange={tabsCallback}>
          {firstTab?.map(item => {
            return (
              <Tabs.TabPane tab={item.className} key={item.classId}>
                {item.children.length ? (
                  <Radio.Group
                    onChange={secondeOnChange}
                    style={{ marginBottom: 16 }}
                    value={radioValue}
                  >
                    {item.children?.map((ite: any) => {
                      return (
                        <Radio.Button value={ite.classId} key={ite.classId}>
                          {ite.className}
                        </Radio.Button>
                      );
                    })}
                  </Radio.Group>
                ) : (
                  ''
                )}
                <Table
                  scroll={{ x: '100px' }}
                  columns={bottomColums}
                  loading={false}
                  dataSource={bottomTableList}
                  rowKey='operTime'
                  onChange={changePage}
                />
              </Tabs.TabPane>
            );
          })}
        </Tabs>
      </>
    );
  };
  return (
    <div className={style.outterBox}>
      <Form form={form} layout='vertical'>
        <Row>
          {formList.map((item, index) => {
            return (
              <Col span={10} offset={index === 1 ? 2 : 0}>
                <Form.Item {...item} key={item.name}>
                  {renderFrom(item)}
                </Form.Item>
              </Col>
            );
          })}
        </Row>
        {showBottmForm === '1' ? (
          <Row>
            <Col span={7}>
              <Form.Item
                name='companyName'
                label='组织名称：'
                rules={[{ required: true, message: '请选择组织名称' }]}
              >
                <Input disabled />
              </Form.Item>
            </Col>
            <Col
              span={3}
              style={{
                alignItems: 'center',
                display: 'flex',
                position: 'relative',
                justifyContent: 'flex-end',
                top: '3px',
              }}
            >
              <Button
                type='primary'
                disabled={pageType === 'detail'}
                onClick={() => {
                  setModalVisible(true);
                }}
              >
                选择组织
              </Button>
            </Col>
            <Col span={10} offset={2}>
              <Form.Item name='companyNum' label='组织编号：'>
                <Input disabled />
              </Form.Item>
            </Col>
          </Row>
        ) : (
          ''
        )}
      </Form>
      {/* {JSON.stringify(emissionList)} */}
      {pageType === 'detail' ? renderBottomModal() : ''}
      <div className={style.saveBtn}>
        <Button style={{ marginRight: '10px' }} onClick={() => history.go(-1)}>
          返回
        </Button>
        {pageType === 'detail' ? (
          ''
        ) : (
          <Button
            type='primary'
            disabled={canSub}
            onClick={() => {
              addEidtModel();
            }}
          >
            保存
          </Button>
        )}
      </div>
      {renderEmission}
      {renderProductModal()}
    </div>
  );
}

export default EditModel;
