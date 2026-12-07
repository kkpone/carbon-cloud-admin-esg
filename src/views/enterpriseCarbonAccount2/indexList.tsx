/*
 * @@description:
 * @Author: 李星辰 xingchen@carbonstop.net
 * @Date: 2022-10-31 17:15:28
 * @LastEditors: 李星辰 xingchen@carbonstop.net
 * @LastEditTime: 2023-02-06 18:26:15
 */
/**
 * @file 企业碳核算外部列表页
 * @author lxc
 * */
import { Button, Form, FormProps, Modal } from 'antd';
import React, { FC, useEffect, useRef, useState } from 'react';
import SearchFormUtil from '@src/components/SearchForm';
import CommonTable from '@src/components/TableUtil/page/CommonTable';
import { TableRef } from '@src/components/TableUtil/types/common';
import { useHistory } from 'react-router-dom';
import { ColumnsType } from 'antd/es/table';
import FormItemUtil from '@src/components/FormUtil/FormItemUtil';
import { getTableColumns } from './listInfo/columns';
import { getFormList } from './listInfo/formInfo';
import './style.less';
import { GWPinfo } from './listInfo/util';
import { Toast } from '@/utils/verifty';
import { useIndexColumn } from '../emission/utils/columns';
import { formPropsInit } from '@/components/FormUtil/util';
import { RouteMaps } from '@/router';
import {
  apiModelDeleted,
  apiModelList,
  apiSourceDeleted,
  apiSourceList,
} from './service';
import { apiMnumListALLByDictTypeBatch } from '../emission/service';
import { Dicts } from '../emission/utils/index-type';
import Permission from '@/utils/permission';

export const TableContact: any = React.createContext({});
const EnterpriseCarbonAccountingList: FC = () => {
  // 当前标题
  const [currentName, setCurrentName] = useState('');
  const [saveModelisible, setSaveModelisible] = useState(false);
  const [businessList, setBusinessList] = useState<Dicts[]>([]);

  sessionStorage.removeItem('emssionInfo');
  sessionStorage.removeItem('factorId');
  // 搜索栏
  const [formLists, setFormLists] = useState<any>();
  const [picker] = useState<any>('year');
  const [pageType] = useState<string>('');
  const [deleteId, setDeleteId] = useState<number>(0);
  const [modelType] = useState<string>('');

  const [deleteVisible, setDeleteVisible] = useState<boolean>(false);

  const [searchSupplyForm] = Form.useForm();

  const searchFormProps: FormProps = {
    layout: 'inline',
    form: searchSupplyForm,
  };
  const history = useHistory();
  const path = history.location.pathname;

  const childRef = useRef<TableRef>();
  const [searchParamsData, setSearchParamsData] = useState<any>();
  const [page, setPage] = useState({
    current: 1,
    pageSize: 10,
  });
  const [btn, setBtn] = useState<any>([]);
  const searchSupplySub = () => {
    const res = searchSupplyForm.getFieldsValue();
    setSearchParamsData(res);
  };

  const returnFetchApi = (back: any) => {
    return {
      data: back.data.rows,
      count: back.data.total,
    };
  };
  const accountModeOpr = (type: string, record: any) => {
    if (type === 'delete') {
      const { customModelId } = record;
      setDeleteId(customModelId);
      setDeleteVisible(true);
    }
  };
  const emiisionDicOpr = (type: string, record: any) => {
    if (type === 'delete') {
      const { customSourceId } = record;
      setDeleteId(customSourceId);
      setDeleteVisible(true);
    }
  };
  const tableColumns: ColumnsType<any> = getTableColumns(
    history,
    accountModeOpr,
    emiisionDicOpr,
  );
  const deleteOpretion = (res: any) => {
    if (res.data.code === 200) {
      Toast('success', '删除成功');
      childRef.current?.reset();
      setDeleteVisible(false);
    } else {
      Toast('warn', '删除失败，请稍后再试');
    }
  };
  const indexColumn = useIndexColumn<any>((page.current - 1) * page.pageSize);
  // 生成报告弹窗
  // 删除弹窗
  const renderDeleteModal = () => {
    return (
      <Modal
        open={deleteVisible}
        title='删除'
        className='delete-modal'
        onCancel={() => {
          setDeleteVisible(false);
        }}
        onOk={() => {
          switch (path) {
            case RouteMaps.accountModelist:
              return apiModelDeleted(deleteId).then(res => {
                // console.log(res);
                deleteOpretion(res);
              });
            case RouteMaps.emiisionDicList:
              return apiSourceDeleted(deleteId).then(res => {
                // console.log(res);
                deleteOpretion(res);
              });
            default:
          }
        }}
      >
        <p>确认删除该{currentName}？</p>
      </Modal>
    );
  };
  const [modelForm] = Form.useForm();
  // 保存模型弹窗
  const ModelItemForm: any = [
    {
      label: '模型名称',
      name: 'name',
      type: 'input',
      rules: true,
      placeholder: '请输入',
      col: 12,
      props: {
        maxLength: 50,
      },
    },
    {
      label: '量化方法',
      name: 'quantization',
      type: 'checkbox',
      rules: true,
      placeholder: '请输入',
      col: 12,
      padding: '0',
      props: {
        options: [
          { value: '0', label: '排放因子法' },
          { value: '1', label: '物料平衡法' },
        ],
      },
    },
    {
      label: 'GWP信息',
      name: 'gwp',
      type: 'select',
      rules: true,
      placeholder: '请输入',
      col: 24,
      props: {
        options: GWPinfo,
      },
    },
    {
      label: '模型简介',
      name: 'description',
      type: 'textArea',
      rules: false,
      placeholder: '请输入',
      col: 24,
      props: {},
    },
  ];
  const renderSaveModel = () => {
    const modelFormProps: FormProps = {
      ...formPropsInit(),
      form: modelForm,
      layout: 'vertical',
      labelCol: { span: 24 },
      wrapperCol: { span: 24 },
    };
    let title;
    if (pageType === 'carbonDischarge') {
      title = '保存为';
    } else if (pageType === 'acountModel') {
      if (modelType === 'edit') {
        title = '编辑';
      } else if (modelType === 'copy') {
        title = '复制';
      } else if (modelType === 'add') {
        title = '新增';
      }
    }
    title += '核算模型';
    return (
      <Modal
        open={saveModelisible}
        title={title}
        onCancel={() => {
          setSaveModelisible(false);
        }}
        onOk={() => {
          modelForm.validateFields().then(() => {
            // const { name, gwp, description, quantization } = values;
            // if (pageType === 'carbonDischarge') {
            //   const computationId = modelForm.getFieldValue('computationId');
            // }
          });
        }}
      >
        <FormItemUtil
          antdFormProps={modelFormProps}
          formItems={ModelItemForm}
          paddRight={30}
        />
      </Modal>
    );
  };
  useEffect(() => {
    apiMnumListALLByDictTypeBatch({
      dictTypes: 'organizationIndustry',
    }).then(({ data }) => {
      setBusinessList(data.data.organizationIndustry);
    });
  }, []);
  useEffect(() => {
    const { titleName, formList, btnInfo } = getFormList(
      history,
      modelForm,
      businessList,
    );
    // gatTableDataApi();
    setFormLists(formList);
    setCurrentName(titleName);
    setBtn(btnInfo || []);
  }, [picker, businessList]);
  return (
    <div className='list-component'>
      <div style={{ background: '#fff', margin: '10px 0 16px 0' }}>
        {formLists?.length ? (
          <SearchFormUtil
            antdFormProps={searchFormProps}
            formItems={formLists}
            searchSub={searchSupplySub}
            resetBack={() => {
              setSearchParamsData(undefined);
            }}
          />
        ) : (
          ''
        )}
      </div>
      <div className='title-box'>
        {btn.length ? (
          <div>
            {btn.map((item: any) => {
              return (
                <Permission flag={item.flag}>
                  <Button
                    type='primary'
                    {...item}
                    style={{ width: 70, marginLeft: 10 }}
                  >
                    {item.btnName}
                  </Button>
                </Permission>
              );
            })}
          </div>
        ) : (
          ''
        )}
      </div>
      <CommonTable
        columns={[...indexColumn, ...tableColumns]}
        cRef={childRef}
        scroll={{ y: '67vh' }}
        pagination={false}
        // @ts-ignore
        fetchApi={async params => {
          setPage({ current: params.page, pageSize: params.size });

          if (path === RouteMaps.accountModelist) {
            return apiModelList({
              pageNum: params.page,
              pageSize: params.size,
              ...searchParamsData,
            });
          }
          if (path === RouteMaps.emiisionDicList) {
            return apiSourceList({
              pageNum: params.page,
              pageSize: params.size,
              ...searchParamsData,
            });
          }
          return new Promise(() => {});
        }}
        returnFetchApi={returnFetchApi}
        searchParams={searchParamsData}
        pagePosition
      />
      {renderDeleteModal()}
      {renderSaveModel()}
    </div>
  );
};

export default EnterpriseCarbonAccountingList;
