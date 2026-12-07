import { useHistory } from 'react-router-dom';
import { Button, Col, Form, Input, Row } from 'antd';
import { useEffect, useMemo, useState } from 'react';
import { selectAdd, selectAddSearch } from '../indexJson';
import '../../index.scss';
import { IconFont } from '@/components/IconFont';
import { User } from '@/views/auth/user/service';
import BaseTable from '@/components/BaseTable';
import {
  factorlist,
  listALLByDictType,
  listALLByDictTypeBatch,
  listALLByDictTypeData,
  measureDicjudgeUnit,
  modelMaterialsadd,
  modelMaterialsEdit,
  modelMaterialsqueryById,
  selectMaterialsByParentId,
} from '@/api/api';
import VerifyUtils from '@/utils/verifty';
import { addEllipsisToColumn } from '@/utils/columns';

function ConfigTable() {
  const history = useHistory();
  const [form] = Form.useForm();
  const [showLoad, setShowLoad] = useState(false);
  const [weightName, setWeight] = useState('');
  const [tatal, setTatal] = useState({
    total: 0,
  });
  const dateId = sessionStorage.getItem('foreignId') || '';
  const [stateId] = useState([dateId]);
  const [list, setList] = useState([]);
  const [filterLists, setFilterList] = useState({
    institutionShort: [],
    country: [],
    year: [],
  });
  const [unitList, setUnitList] = useState<any>([]);
  const [filterForm, setFilterForm] = useState<{
    name: string | number;
    countries: string | number;
    year: string | number;
  }>({
    name: '',
    countries: '',
    year: '',
  });
  const [golang, setGolang] = useState(false);
  const [weightList, setWeightList] = useState([]);
  const [RadiList, setRadio] = useState<any>({ id: '' });
  const [name, setName] = useState('');
  // 表格数据和分页
  const [userData, setUserData] = useState<{
    list: User[];
    page: {
      page: string | number | null | undefined;
      size: string | number | null | undefined;
      dataTotal: string | number | null | undefined;
      pageTotal: string | number | null | undefined;
    };
  }>({
    list: [],
    page: {
      page: 1,
      size: 10,
      dataTotal: 0,
      pageTotal: 0,
    },
  });
  const initpageList = () => {
    setShowLoad(true);
    let select: any = filterForm;
    select = { ...select, type: '' };
    let index = 0;
    Object.keys(select).forEach(function (key) {
      // eslint-disable-next-line
      select[key] === '' ? index++ : '';
    });
    if (index === 5) {
      setShowLoad(false);
    } else {
      factorlist({
        ...filterForm,
        pageNum: userData.page.page,
        pageSize: userData.page.size,
      })
        .then((res: any) => {
          if (res.data.code && res.data.code !== 200)
            VerifyUtils.Toast('info', res.data.data);
          else {
            setUserData({ ...userData, list: res.data.rows });
            setTatal({ ...tatal, total: res.data.total });
            setShowLoad(false);
          }
        })
        .catch(() => {
          setShowLoad(false);
        });
    }
  };

  const getFilterList = () => {
    listALLByDictTypeBatch({ dictTypes: 'reportCountries' }).then(Res => {
      const date: any = new Date();
      const yearLists: any = [
        {
          val: '',
          text: '全部',
        },
      ];
      // eslint-disable-next-line no-plusplus
      for (let i = date.getFullYear(); i >= 2008; i--) {
        yearLists.push({
          val: i,
          text: i,
        });
      }
      const country: any = [
        {
          dictLabel: '全部',
          dictValue: '',
        },
        ...Res.data.data.reportCountries,
      ];
      setFilterList({
        institutionShort: [],
        country,
        year: yearLists,
      });
    });
  };
  const filterListsSelect = (e: string, b: string) => {
    setGolang(true);
    setUserData({ ...userData, page: { ...userData.page, size: 10, page: 1 } });
    setFilterForm({ ...filterForm, [b]: e });
  };
  useEffect(() => {
    if (golang) {
      initpageList();
    }
  }, [filterForm, userData.page.page, userData.page.size]);

  const getalllist = () => {
    listALLByDictType({ dictType: 'factorUnitM' }).then((unitItem: any) => {
      if (
        history.location.pathname ===
        '/product/index/ProcessFlowConfiguration/Edit/Editlist'
      ) {
        modelMaterialsqueryById({
          id: sessionStorage.getItem('edit') as string,
        }).then((res: any) => {
          if (res.data.code && res.data.code !== 200)
            VerifyUtils.Toast('info', res.data.data);

          const result: any = res.data.data.cCarbonFactor;
          const cCarbonFactorlist = {
            ...result,
            cValue: result.cValue || result.divisor,
          };

          setUserData({ ...userData, list: [cCarbonFactorlist] });
          const checkweight = unitItem.data.data.filter(
            (item: any) => item.dictLabel === res.data.data.measurement,
          );
          form.setFieldsValue({
            ...res.data.data,
            measurement: checkweight[0].dictValue,
          });
          setWeight(checkweight[0].dictLabel);

          listALLByDictTypeData({
            dictType: 'factorUnitM',
            labelValue: checkweight[0].dictValue,
          }).then((resItem: any) => {
            if (resItem.data.code && resItem.data.code !== 200)
              VerifyUtils.Toast('info', resItem.data.data);
            else setUnitList(resItem.data.data);
          });

          let list: any = res.data.data.cCarbonFactor;
          // eslint-disable-next-line
          list = { ...list, cValue: list.cvalue };
          setRadio(list);
        });
      }
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      const check = JSON.parse(
        sessionStorage.getItem('recordSelect') as string,
      ).modelName;
      if (check === '运输' || check === '储存') {
        selectMaterialsByParentId({
          industryId: JSON.parse(sessionStorage.getItem('record') as string)
            .industryId,
          classifyId: JSON.parse(sessionStorage.getItem('record') as string)
            .classifyId,
          cmcId: null,
          parentId: JSON.parse(sessionStorage.getItem('recordSelect') as string)
            .parentId,
          moduleId: JSON.parse(
            sessionStorage.getItem('hasModuleIds') as string,
          )[0],
        }).then((res: any) => {
          // @ts-ignore
          setList(res.data.data);
          getFilterList();
        });
      } else {
        getFilterList();
      }
      setWeightList(unitItem.data.data);
    });
  };
  const getAddList: any = useMemo(() => {
    const check = JSON.parse(
      sessionStorage.getItem('recordSelect') as string,
    )?.modelName;
    return selectAdd(check as never, unitList, list, weightList);
  }, [unitList, list, weightList]);
  useEffect(() => {
    getalllist();
  }, []);
  return (
    <div className='AddConfig'>
      <Form
        form={form}
        name='menu'
        onValuesChange={e => {
          if (Object.keys(e)[0] === 'measurement') {
            const checkWeight: any[] = weightList.filter(
              (item: any) => item.dictValue === e.measurement,
            );
            setWeight(checkWeight[0].dictLabel);
            listALLByDictTypeData({
              dictType: 'factorUnitM',
              labelValue: e.measurement,
            }).then((res: any) => {
              if (res.data.code && res.data.code !== 200)
                VerifyUtils.Toast('info', res.data.data);
              else setUnitList(res.data.data);
            });
            form.setFieldsValue({
              ...form.getFieldsValue(),
              maMeasure: '',
            });
          }
        }}
      >
        <Row className='AddConfig_Form'>
          {getAddList.length > 0 && getAddList
            ? getAddList.map((item: any) => {
                return (
                  <div className='addList' key={item.name}>
                    <div className='addList_Input'>
                      <div className='addList_require'>
                        <span className='addList_require_red'>*</span>
                        {item.label}
                      </div>
                      {item.type}
                    </div>
                  </div>
                );
              })
            : ''}
        </Row>
        {/* 搜索框筛选区域 */}
        <Row>
          <Col span={12}>
            <div className='addList_require addList_bottom_8'>排放因子</div>
            <div className='SearchIpt'>
              <Input
                placeholder='请输入'
                className='ipt'
                minLength={0}
                maxLength={50}
                onInput={(e: any) => {
                  setName(e.target.value);
                }}
                suffix={
                  <IconFont
                    style={{
                      color: '#999999',
                      fontSize: '15px',
                      cursor: 'pointer',
                    }}
                    onClick={() => {
                      setGolang(true);
                      setUserData({
                        ...userData,
                        page: { ...userData.page, page: 1, size: 10 },
                      });
                      setFilterForm({ ...filterForm, name });
                    }}
                    type='icon-icon-xiaosuo'
                  />
                }
              />
            </div>
          </Col>
        </Row>

        <Row>
          {selectAddSearch(filterLists, filterListsSelect).map((item: any) => {
            return (
              <div className='searchSelect_list'>
                <div className='addList_Input search_bottom_20 '>
                  <div className='addList_require addList_bottom_8'>
                    {/* <span className='addList_require_red'>*</span> */}
                    {item.name}
                  </div>
                </div>
                <div style={{ width: '100%' }}>{item.type}</div>
              </div>
            );
          })}
        </Row>
        <Row className='search_bottom_20'>
          <Col span={24}>
            <BaseTable
              rowClassName={() => {
                return 'table_bg';
              }}
              loading={showLoad}
              rowSelection={{
                defaultSelectedRowKeys: stateId,
                type: 'radio',
                onChange: (e, b) => {
                  let list: any = b[0];
                  // eslint-disable-next-line
                  list = { ...list, cvalue: list.cValue };
                  setRadio(list);
                },
              }}
              className='table_bg'
              data={{
                ...userData,
                page: {
                  pageTotal: tatal.total,
                  dataTotal: tatal.total,
                  // @ts-ignore
                  page: userData.page.page,
                  // @ts-ignore
                  size: userData.page.size,
                },
              }}
              bordered={false}
              onChange={e => {
                if (userData.page.size !== e.pageSize) {
                  setUserData({
                    ...userData,
                    page: { ...userData.page, page: 1, size: e.pageSize },
                  });
                } else {
                  setUserData({
                    ...userData,
                    page: {
                      ...userData.page,
                      page: e.current,
                      size: e.pageSize,
                    },
                  });
                }
              }}
              columns={addEllipsisToColumn<any>([
                {
                  title: '序号',
                  dataIndex: 'id',
                  render: (t, r, index) =>
                    (Number(userData.page.page) - 1) * 10 + index + 1,
                },
                {
                  title: '因子名称',
                  dataIndex: 'name',
                },
                {
                  title: '年份',
                  dataIndex: 'year',
                },
                {
                  title: '排放因子',
                  dataIndex: 'divisor',
                  render(v, record: any) {
                    return record?.cValue || record?.divisor;
                  },
                },
                {
                  title: '单位',
                  dataIndex: 'unit',
                },
                {
                  title: '发布机构',
                  dataIndex: 'institution',
                },
                {
                  title: '国家',
                  dataIndex: 'countries',
                },
                {
                  title: '场景描述',
                  dataIndex: 'description',
                },
              ])}
            />
          </Col>
        </Row>
        <Row className='addmsg_submit'>
          <Button
            className='button'
            onClick={() =>
              history.push('/product/index/ProcessFlowConfiguration/Edit')
            }
          >
            取消
          </Button>
          <Button
            type='primary'
            className='button addmsg_submit_primary'
            onClick={() => {
              // eslint-disable-next-line
              form.validateFields().then(e => {
                if (RadiList.id === '')
                  VerifyUtils.Toast('info', '请选择一条排放因子');
                else {
                  // eslint-disable-next-line

                  let unit = '';
                  if (form.getFieldsValue().distance) {
                    // eslint-disable-next-line
                    unit = `${form.getFieldsValue().maMeasure}km`;
                  } else {
                    // eslint-disable-next-line @typescript-eslint/no-unused-vars
                    unit = form.getFieldsValue().maMeasure;
                  }
                  // eslint-disable-next-line @typescript-eslint/no-floating-promises
                  measureDicjudgeUnit({
                    measureName: weightName,
                    unit,
                    // eslint-disable-next-line
                    judge: RadiList.unit.split('/')[1],
                  }).then((ress: any) => {
                    if (ress.data.code && ress.data.code !== 200)
                      VerifyUtils.Toast('info', ress.data.data);
                    else if (
                      history.location.pathname ===
                      '/product/index/ProcessFlowConfiguration/Edit/Editlist'
                    ) {
                      modelMaterialsEdit({
                        ...form.getFieldsValue(),
                        type: 0,
                        measurement: weightName,
                        cCarbonFactor: RadiList,
                        diMeasure: RadiList.unit,
                        industryId: JSON.parse(
                          sessionStorage.getItem('record') as string,
                        ).industryId,
                        classifyId: JSON.parse(
                          sessionStorage.getItem('record') as string,
                        ).classifyId,
                        processId: JSON.parse(
                          sessionStorage.getItem('recordSelect') as string,
                        ).modelId,
                        parentId: JSON.parse(
                          sessionStorage.getItem('recordSelect') as string,
                        ).parentId,
                        grandpaId: JSON.parse(
                          sessionStorage.getItem('recordSelect') as string,
                        ).grandpaId,
                        moduleIds: JSON.parse(
                          sessionStorage.getItem('hasModuleIds') as string,
                        ),
                        id: sessionStorage.getItem('edit'),
                        divisor: RadiList.cvalue,
                      }).then((res: any) => {
                        if (res.data.code && res.data.code !== 200)
                          VerifyUtils.Toast('info', res.data.data);
                        else {
                          VerifyUtils.Toast('success', res.data.msg);
                          history.push(
                            '/product/index/ProcessFlowConfiguration/Edit',
                          );
                        }
                      });
                    } else {
                      modelMaterialsadd({
                        ...form.getFieldsValue(),
                        type: 0,
                        cCarbonFactor: RadiList,
                        measurement: weightName,
                        diMeasure: RadiList.unit,
                        industryId: JSON.parse(
                          sessionStorage.getItem('record') as string,
                        ).industryId,
                        classifyId: JSON.parse(
                          sessionStorage.getItem('record') as string,
                        ).classifyId,
                        processId: JSON.parse(
                          sessionStorage.getItem('recordSelect') as string,
                        ).modelId,
                        parentId: JSON.parse(
                          sessionStorage.getItem('recordSelect') as string,
                        ).parentId,
                        grandpaId: JSON.parse(
                          sessionStorage.getItem('recordSelect') as string,
                        ).grandpaId,
                        moduleIds: JSON.parse(
                          sessionStorage.getItem('hasModuleIds') as string,
                        ),
                        divisor: RadiList.cvalue,
                      }).then((res: any) => {
                        if (res.data.code && res.data.code !== 200)
                          VerifyUtils.Toast('info', res.data.data);
                        else {
                          VerifyUtils.Toast('success', res.data.msg);

                          history.push(
                            '/product/index/ProcessFlowConfiguration/Edit',
                          );
                        }
                      });
                    }
                  });
                }
              });
            }}
          >
            保存
          </Button>
        </Row>
      </Form>
    </div>
  );
}
export default ConfigTable;
