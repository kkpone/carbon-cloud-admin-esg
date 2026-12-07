import {
  Cascader,
  Table,
  Button,
  Col,
  Form,
  Input,
  InputNumber,
  Modal,
  Row,
  Select,
} from 'antd';
import { PaginationProps } from 'antd/lib/pagination';
import { ColumnsType } from 'antd/lib/table';
import { ReactElement, useEffect, useState } from 'react';
import { useHistory } from 'react-router-dom';

import { listALLByDictTypeBatch, listALLByDictTypeData } from '@/api/api';
import { removeRepeat } from '@/utils';
import useSyncCallback from '@/utils/useSyncCallback';
import VerifyUtils, { Toast } from '@/utils/verifty';
import { apiListALLByDictTypeData } from '@/views/emission/service';
import { useIndexColumn } from '@/views/emission/utils/columns';

import SearchForm, { SearchFormItem } from '../../components/SearchForm';
import style from '../index.module.scss';
import {
  addEmissionType,
  apiTplModelEmissionEdit,
  apiTplModelEmissionAdd,
  apiTplModelEmissionInfo,
  EmissionFactor,
  apitplModelClassList,
  apiFactorDataByBusiness,
} from '../service';

function EditModel(): ReactElement {
  const [modalList, setModalList] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalSearchParams, setModalSearchParams] = useState({
    name: '',
  });
  const [objInfo, setObjInfo] = useState<any>();
  const [modalSize, setModalSize] = useState<number>(5);
  const [modalPage, setModalPage] = useState<number>(1);
  const [modalTotal, setModalTotal] = useState<number>(0);
  const [pageType, setPageType] = useState<string>('');
  const [addressList, setAddressList] =
    useState<{ label: any; value: any }[]>();
  const [allClassfiy, setAllClassfiy] = useState<any>();

  // eval use it
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [firstClassifyList, setFirstClassifyList] = useState([
    { value: '', label: 0, prop: 0 },
  ]);
  const [secondClassifyList, setSecondClassifyList] = useState([]);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [guideFirstList, setGuideFirstList] = useState([
    { value: '', label: 0, prop: '' },
  ]);
  const [guideSecondList, setGuideSecondList] = useState([
    { value: '', label: '', prop: '' },
  ]);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [unitList, setUnitList] = useState<any>();
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [scopeList, setScopeList] = useState([
    { value: '', label: 0, prop: '' },
  ]);
  const [reportCountriesList, setReportCountriesList] = useState([]);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [factorLocalList, setFactorLocalList] = useState<EmissionFactor[]>([]);

  const [factorList, setFactorList] = useState<EmissionFactor[]>([]);

  // 临时因子列表
  const [tmpFactortMap, setTmpFactortMap] = useState(new Map());
  // 记录选择位置
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);

  const history = useHistory();
  const [form] = Form.useForm();

  type FormList = {
    type?: 'Cascader' | SearchFormItem['type'];
  } & Omit<SearchFormItem, 'type'>;

  // Form表单数据列表
  const getFormList = (row: number): FormList[] | undefined => {
    switch (row) {
      case 1:
        return [
          {
            name: 'emissionName',
            placeholder: '排放源名称',
            label: '排放源名称：',
            type: 'Input',
            maxLength: 100,
            rules: [{ required: true, message: '请填写排放源名称' }],
          },
          {
            name: 'classOne',
            placeholder: '请选择',
            label: '核算一级分类：',
            type: 'Select',
            rules: [{ required: true, message: '请选择核算一级分类' }],
            selecData: 'firstClassifyList',
          },
          {
            name: 'classTwo',
            placeholder: '请选择',
            label: '核算二级分类：',
            type: 'Select',
            rules: [
              {
                required: !!secondClassifyList?.length,
                message: '请选择核算二级分类',
              },
            ],
            selecData: 'secondClassifyList',
          },
        ];
      case 2:
        return [
          {
            name: 'unit',
            placeholder: '请选择',
            label: '排放源单位：',
            type: 'Cascader',
            rules: [{ required: true, message: '请选择排放源单位' }],
            selecData: 'unitList',
          },
          {
            name: 'guideOne',
            placeholder: '请选择',
            label: '大型活动碳中和实施指南一级分类：',
            type: 'Select',
            rules: [
              {
                required: true,
                message: '请选择大型活动碳中和实施指南一级分类',
              },
            ],
            selecData: 'guideFirstList',
          },
          {
            name: 'guideTwo',
            placeholder: '请选择',
            label: '大型活动碳中和实施指南二级分类：',
            type: 'Select',
            rules: [
              {
                required: !!guideSecondList?.length,
                message: '请选择大型活动碳中和实施指南二级分类',
              },
            ],
            selecData: 'guideSecondList',
          },
        ];
      case 3:
        return [
          {
            name: 'scope',
            placeholder: '范围界定',
            label: '范围界定：',
            type: 'Select',
            rules: [
              {
                required: true,
                message: '请选择范围界定',
              },
            ],
            selecData: 'scopeList',
          },
        ];
      default:
    }
  };
  // 渲染表单
  const renderFrom = (item: FormList): ReactElement => {
    // 创建状态变量映射对象，替代 eval
    const selecDataMap: Record<string, any[]> = {
      firstClassifyList,
      secondClassifyList,
      guideFirstList,
      guideSecondList,
      scopeList,
      unitList,
    };

    if (item.type === 'Select') {
      return (
        <Select
          placeholder='请选择'
          onChange={(val, values: any) => {
            switch (item.selecData) {
              case 'firstClassifyList':
                form.setFieldsValue({
                  classOneDesc: values.children,
                  classTwo: '',
                  classTwoDesc: '',
                });

                // eslint-disable-next-line
                let secondClassify = allClassfiy.find(
                  (item: any) => item.classId === values.value,
                ).children;
                secondClassify = secondClassify.map((item: any) => {
                  return {
                    label: item.className,
                    value: item.classId,
                    prop: item.classId,
                  };
                });
                setSecondClassifyList(secondClassify);
                break;
              case 'guideFirstList':
                form.setFieldsValue({
                  guideOneDesc: values.children,
                  guideTwo: '',
                  guideTwoDesc: '',
                });
                listALLByDictTypeData({
                  dictType: 'carbonSecondClassify',
                  labelValue: values.key,
                }).then((res: any) => {
                  const list = res.data.data?.map((item: any) => {
                    return {
                      label: item.dictLabel,
                      value: item.dictValue,
                      prop: item.dictValue,
                    };
                  });
                  setGuideSecondList(list);
                });
                break;
              case 'guideSecondList':
                form.setFieldsValue({ guideTwoDesc: values.children });
                break;
              // case 'unitList':
              //   form.setFieldsValue({ unitDesc: values.children });
              //   break;
              case 'scopeList':
                form.setFieldsValue({ scopeDesc: values.children });
                break;
              case 'secondClassifyList':
                form.setFieldsValue({ classTwoDesc: values.children });
                break;
              default:
                break;
            }
          }}
        >
          {(selecDataMap[item.selecData || ''] || [])?.map(
            (ite: {
              value: React.Key | null | undefined;
              label:
                | boolean
                | React.ReactChild
                | React.ReactFragment
                | React.ReactPortal
                | null
                | undefined;
              prop: string;
            }) => (
              <Select.Option key={ite.prop} value={ite.value}>
                {ite.label}
              </Select.Option>
            ),
          )}
        </Select>
      );
    }
    if (item.type === 'Cascader') {
      return (
        <Cascader
          fieldNames={{
            label: 'dictLabel',
            value: 'dictValue',
            children: 'enumList',
          }}
          displayRender={label => label[label.length - 1]}
          options={unitList}
          onChange={(...e: any) => {
            const rows = e[1];

            form.setFieldsValue({ unitDesc: rows[1].dictLabel });
          }}
          placeholder={item.placeholder}
        />
      );
    }
    return <Input showCount maxLength={item.maxLength} />;
  };
  // 因子列表
  const factorColumns: ColumnsType<EmissionFactor> = [
    {
      title: '序号',
      render: (_, __, index: number) => {
        return index + 1;
      },
    },
    {
      title: '因子名称',
      dataIndex: 'name',
    },

    {
      title: '发布年份',
      dataIndex: 'year',
    },

    {
      title: '排放因子',
      dataIndex: 'cValue',
    },

    {
      title: '排放因子单位',
      dataIndex: 'unit',
    },

    {
      title: '发布机构',
      dataIndex: 'institution',
    },
    {
      title: '单位换算比例（排放源单位/排放因子分母单位）',
      dataIndex: 'rate',
      render: (text: string, record) => {
        return (
          <InputNumber
            value={record.rate}
            onChange={(val: string | null) => {
              const index = factorList.findIndex(
                item => item.factorId === record.factorId || 0,
              );
              factorList[index].rate = val || '0';
              setFactorList([...factorList]);
            }}
          />
        );
      },
    },
    {
      title: '适用地域',
      dataIndex: 'area',
      width: 200,
      render: (text: string, record) => {
        return (
          <Select
            style={{ width: 170 }}
            options={addressList}
            onChange={(_val: any, rows: any) => {
              const index = factorList.findIndex(
                item => item.factorId === record.factorId || 0,
              );
              factorList[index].area = rows.value;
              factorList[index].areaDesc = rows.label;
              setFactorList([...factorList]);
            }}
            value={record.area}
          />
        );
      },
    },
    {
      title: '操作',
      dataIndex: 'id',
      key: 'id',
      render: (_, record) => {
        return (
          <Button
            type='link'
            onClick={() => {
              const index = factorList.findIndex(
                item => item.factorId === record?.factorId || 0,
              );
              factorList.splice(index, 1);
              setFactorList([...factorList]);
            }}
          >
            删除
          </Button>
        );
      },
    },
  ];
  const getModalList = async () => {
    await apiFactorDataByBusiness({
      ...modalSearchParams,
      pageNum: modalPage,
      pageSize: modalSize,
    }).then(({ data }) => {
      setModalList(
        data.rows.map((item: any) => {
          return {
            ...item,
            factorId: item.id,
          };
        }),
      );
      const curKeys = tmpFactortMap.get(`key${modalPage}`);

      if (curKeys) {
        setSelectedRowKeys(Array.from(curKeys || []));
      } else {
        const factorIds = factorList.map(item => item.factorId);

        tmpFactortMap.set(
          `key${modalPage}`,
          factorIds.map(item => String(item)),
        );

        //   // 当前选中的
        const currentSelectId = tmpFactortMap.get(`key${modalPage}`);
        setSelectedRowKeys(Array.from(currentSelectId || []));
      }

      setModalTotal(data.total);
    });
  };
  const listToTree = (list: string | any[]) => {
    const map: any = {};
    let node;
    const tree = [];
    let i;
    // eslint-disable-next-line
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
        map[node.parentId].children.push(node);
      } else {
        tree.push(node);
      }
    }
    return tree;
  };
  const syncCallbackFn = useSyncCallback(getModalList);
  const initPage = () => {
    apitplModelClassList({
      modelId: new URLSearchParams(window.location.search).get('mId') || '',
      page: 1,
      size: 10000,
    }).then(res => {
      if (res.data.data) {
        const list = listToTree(res.data.data.rows);
        const checkFirstClassify = list?.map((item: any) => {
          return {
            label: item.className,
            value: item.classId,
            prop: item.classId,
          };
        });
        setAllClassfiy(list);
        const classOne = form.getFieldValue('classOne');
        const classTwo = form.getFieldValue('classTwo');
        if (classTwo) {
          let secondClass = list.find(
            (item: any) => item.classId === classOne,
          )?.children;

          secondClass = secondClass.map((item: any) => {
            return {
              label: item.className,
              value: item.classId,
              prop: item.classId,
            };
          });
          setSecondClassifyList(secondClass);
        }

        const guideOne = form.getFieldValue('guideOne');
        listALLByDictTypeData({
          dictType: 'carbonSecondClassify',
          labelValue: guideOne,
        }).then((res: any) => {
          const list = res.data.data?.map((item: any) => {
            return {
              label: item.dictLabel,
              value: item.dictValue,
              prop: item.dictValue,
            };
          });
          setGuideSecondList(list);
        });

        setFirstClassifyList(checkFirstClassify);
      }
    });
    apiListALLByDictTypeData({ dictType: 'factorUnitM' }).then(res => {
      setUnitList(res.data.data);
    });
    // 大型活动碳中和实施指南一级分类
    // 核算一级分类
    // 范围界定
    // 排放源单位
    void listALLByDictTypeBatch({
      dictTypes: 'scoping,carbonFirstClassify,reportCountries,province',
    }).then((res: any) => {
      if (res.data.data) {
        const scoping = res.data.data.scoping?.map((item: any) => {
          return {
            label: item.dictLabel,
            value: String(item.id),
            prop: item.dictValue,
          };
        });
        const province = res.data.data.province?.map((item: any) => {
          return {
            label: item.dictLabel,
            value: String(item.dictValue),
            prop: item.dictValue,
          };
        });

        const list = res.data.data.carbonFirstClassify?.map((item: any) => {
          return {
            label: item.dictLabel,
            value: String(item.dictValue),
            prop: item.dictValue,
          };
        });
        const reportCountries = res.data.data.reportCountries?.map(
          (item: any) => {
            return {
              label: item.dictLabel,
              value: String(item.dictValue),
              prop: item.dictValue,
            };
          },
        );
        setAddressList(province);

        setGuideFirstList(list);
        setScopeList(scoping);
        setReportCountriesList(reportCountries);
      }
    });
  };
  // 因子列表end
  useEffect(() => {
    const path = history.location.pathname;
    if (path.includes('addOringin')) {
      setPageType('add');
      // 添加
    } else if (path.includes('editOringin')) {
      setPageType('edit');
      // 编辑
      apiTplModelEmissionInfo({
        emissionId: new URLSearchParams(window.location.search).get('id') || '',
      }).then(res => {
        form.setFieldsValue({
          ...res.data.data.emission,
          unit: res.data.data.emission.unit.split(','),
        });
        const list = res.data.data.emission.emissionFactors.map((item: any) => {
          return {
            ...item,
            factorId: String(item.factorId),
          };
        });
        setFactorList(list);
        setFactorLocalList(list);
        setObjInfo(res.data.data.obj);
      });
    }
    setTimeout(() => {
      initPage();
    }, 300);
  }, []);

  const indexColumn = useIndexColumn<any>((modalPage - 1) * modalSize);
  const rendertModal = () => {
    const newColums = [
      ...indexColumn,
      {
        title: '因子名称',
        dataIndex: 'name',
        ellipsis: true,
      },
      {
        title: '规格/型号',
        dataIndex: 'specification',
        render: (t: string) => {
          return <>{t || '--'}</>;
        },
      },
      {
        title: '发布年份',
        dataIndex: 'year',
        ellipsis: true,
      },
      {
        title: '排放因子',
        dataIndex: 'cValue',
        render: (t: string) => {
          return <p title={t}>{t || '--'}</p>;
        },
      },
      {
        title: '排放因子单位',
        dataIndex: 'unit',
      },
      {
        title: '适用场景',
        dataIndex: 'description',
        ellipsis: true,
        render: (t: string) => {
          return <p>{t || '--'}</p>;
        },
      },
      {
        title: '发布机构',
        dataIndex: 'institution',
      },
      {
        title: '发布国家/组织',
        dataIndex: 'countries',
      },
    ];
    const onSearch = (params: any) => {
      setModalPage(1);
      setModalSearchParams(params);
      syncCallbackFn();
    };
    const modalFormList: SearchFormItem[] = [
      {
        name: 'name',
        placeholder: '因子名称',
        label: '因子名称',
        type: 'Input',
      },
      {
        name: 'countries',
        placeholder: '发布国家/组织',
        label: '发布国家/组织',
        type: 'Select',
        showSearch: true,
        searchOptionData: reportCountriesList,
      },
    ];
    return (
      <Modal
        title='选择因子'
        open={modalVisible}
        onOk={() => {
          setModalVisible(false);
          const tmpArr: any[] = [];

          tmpFactortMap.forEach((item: any, key) => {
            if (!Number.isNaN(Number(key))) {
              tmpArr.push(...item);
            }
          });
          const trasList = tmpArr.map(item => {
            return {
              factorId: item.factorId,
              name: item.name,
              year: item.year,
              unit: item.unit,
              institution: item.institution,
              countries: item.countries,
              area: item.area,
              cValue: item.cValue,
              rate: item?.rate,
              specification: item.id,
              description: item.id,
              areaDesc: item.areaDesc,
            };
          });
          const list: any = removeRepeat(
            // @ts-ignore
            [...trasList, ...factorList],
            'factorId',
          );

          setFactorList([...list]);
        }}
        onCancel={() => {
          setModalVisible(false);
          tmpFactortMap.clear();
          setTmpFactortMap(tmpFactortMap);
        }}
        width={1200}
      >
        <SearchForm
          formList={modalFormList}
          onSearch={onSearch}
          onClick={() => {}}
        />
        <Table
          columns={newColums}
          dataSource={modalList}
          rowKey={item => `${item.id}`}
          rowSelection={{
            type: 'checkbox',
            selectedRowKeys,
            onSelect: (row, isSelect) => {
              if (!isSelect) {
                const facIndex = factorList.findIndex(
                  (item: any) => String(item.factorId) === String(row.factorId),
                );
                facIndex >= 0 && factorList.splice(facIndex, 1);
              }
            },
            onChange: (selectedRowKeys: React.Key[], selectedRows: any) => {
              const factorIds = factorList.map(item => item.factorId);

              let setItem = [];
              // if (factorIds.length) {
              setItem = selectedRows.map((item: any) => {
                if (factorIds.includes(item.id)) {
                  const index = factorIds.findIndex(
                    id => String(id) === String(item.id),
                  );
                  return factorList[index];
                }
                return item;
              });

              tmpFactortMap.set(modalPage, setItem);
              tmpFactortMap.set(`key${modalPage}`, selectedRowKeys);

              setTmpFactortMap(tmpFactortMap);
              setSelectedRowKeys(selectedRowKeys);
            },
          }}
          onChange={(page: PaginationProps) => {
            setModalSize(page.pageSize || 10);
            setModalPage(page.current || 1);
            syncCallbackFn();
          }}
          pagination={{
            current: modalPage,
            pageSize: modalSize,
            total: modalTotal,
          }}
        />
      </Modal>
    );
  };
  return (
    <div style={{ background: '#fff', padding: '20px' }}>
      {objInfo?.modelName ? (
        <div className={style.topWord}>
          <p>模型名称：{objInfo?.modelName || '--'}</p>
          <p>模型类别：{objInfo?.modelType === '0' ? '通用' : '定制'}</p>
          <p>组织名称：{objInfo?.companyName || '--'}</p>
          <p>组织编号：{objInfo?.companyNum || '--'}</p>
        </div>
      ) : (
        ''
      )}
      <p>排放源信息</p>
      <Form form={form} layout='vertical'>
        <Row>
          {getFormList(1)?.map((item, index) => {
            return (
              <Col span={7} offset={index === 0 ? 0 : 1}>
                <Form.Item {...item} key={item.name}>
                  {renderFrom(item)}
                </Form.Item>
              </Col>
            );
          })}
        </Row>
        <Row>
          {getFormList(2)?.map((item, index) => {
            return (
              <Col span={7} offset={index === 0 ? 0 : 1}>
                <Form.Item {...item} key={item.name}>
                  {renderFrom(item)}
                </Form.Item>
              </Col>
            );
          })}
        </Row>
        <Row>
          {getFormList(3)?.map((item, index) => {
            return (
              <Col span={7} offset={index === 0 ? 0 : 1}>
                <Form.Item {...item} key={item.name}>
                  {renderFrom(item)}
                </Form.Item>
              </Col>
            );
          })}
        </Row>
        <Form.Item required label='选择排放因子'>
          <div className={style.emissionBtn}>
            <Button
              type='primary'
              onClick={() => {
                setModalVisible(true);
                syncCallbackFn();
              }}
            >
              选择排放因子
            </Button>
          </div>
          <Table
            columns={factorColumns}
            dataSource={factorList}
            pagination={false}
            bordered
          />
        </Form.Item>
      </Form>

      <div className={style.saveBtn}>
        <Button style={{ marginRight: '10px' }} onClick={() => history.go(-1)}>
          取消
        </Button>
        <Button
          type='primary'
          onClick={() => {
            form.validateFields().then(
              () => {
                const {
                  emissionName,
                  classOne,
                  classOneDesc,
                  classTwo,
                  guideOneDesc,
                  classTwoDesc,
                  unitDesc,
                  guideOne,
                  unit,
                  guideTwo,
                  guideTwoDesc,
                  scopeDesc,
                  scope,
                } = form.getFieldsValue(true);
                if (!factorList.length) {
                  Toast('warn', '请添加排放因子');
                  return;
                }

                // eslint-disable-next-line
                for (let i = 0; i < factorList.length; i++) {
                  const item = factorList[i];
                  if (!item.rate && item.area) {
                    Toast('warn', '请完善排放因子信息');
                    return;
                  }
                }
                const paramsData: addEmissionType = {
                  modelId:
                    new URLSearchParams(window.location.search).get('mId') ||
                    '',
                  emissionName,
                  classOne,
                  classOneDesc,
                  classTwo,
                  classTwoDesc,
                  unit: unit.join(','),
                  unitDesc,
                  guideOne,
                  guideOneDesc,
                  guideTwo,
                  guideTwoDesc,
                  scope,
                  scopeDesc,
                  emissionFactors: factorList,
                };
                let api;
                if (pageType === 'add') {
                  api = apiTplModelEmissionAdd;
                } else {
                  api = apiTplModelEmissionEdit;
                  paramsData.emissionId =
                    new URLSearchParams(window.location.search).get('id') || '';
                }

                api(paramsData).then(({ data }) => {
                  if (data.code === 200) {
                    VerifyUtils.Toast('success', '操作成功');
                    setTimeout(() => {
                      history.go(-1);
                    }, 500);
                  } else {
                    VerifyUtils.Toast('warn', '操作失败，请稍后重试');
                  }
                });
              },
              e => {
                // eslint-disable-next-line
                console.log(e);
              },
            );
          }}
        >
          保存
        </Button>
      </div>
      {rendertModal()}
    </div>
  );
}

export default EditModel;
