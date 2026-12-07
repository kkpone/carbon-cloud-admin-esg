/*
 * @@description:
 * @Author: 李星辰 xingchen@carbonstop.net
 * @Date: 2022-10-21 16:39:28
 * @LastEditors: 李星辰 xingchen@carbonstop.net
 * @LastEditTime: 2023-02-06 18:27:03
 */
/**
 * @file 碳排放核算-基本信息
 * @author lixingchen
 * */

import FormItemUtil from '@src/components/FormUtil/FormItemUtil';
import { formPropsInit } from '@src/components/FormUtil/util';
import { FormProps } from 'antd/lib/form';
import { useState, useEffect } from 'react';
import { Button, Form, Input, Modal } from 'antd';
import '../style.less';
import { FormActions } from '@src/components/FormActions';
import { useHistory } from 'react-router-dom';
import Table, { ColumnsType } from 'antd/lib/table';
import { RouteMaps } from '@/router';
import { Toast } from '@/utils/verifty';
import { GWPinfo } from '../listInfo/util';
import {
  apiModelInfo,
  apiModelAdd,
  apiModelEdit,
  apiModelCopy,
} from '../service';
import { apiMnumListALLByDictTypeBatch } from '@/views/emission/service';
import { useIndexColumn } from '@/utils/columns';
import useSyncCallback from '@/utils/useSyncCallback';
import { apiGetAllCompanys, CurrentType } from '@/views/base/service';
import { SearchParams } from '@/views/Dict/utils';
import { SexObjType } from '@/views/base/base-admin/utils/columns';
import SearchForm, { SearchFormItem } from '@/views/components/SearchForm';
import { Dicts } from '@/views/emission/utils/index-type';

const BaseInfo = () => {
  const [form] = Form.useForm();
  /** 基础信息表单 */
  const [modalList, setModalList] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalSearchParams, setModalSearchParams] = useState<SearchParams>({});
  const [modalSize] = useState<number>(5);
  const [modalPage, setModalPage] = useState<number>(1);
  const [canEdit, setCanEdit] = useState(false);
  const [modalTotal, setModalTotal] = useState<number>(0);
  const [modelType, setModelType] = useState(0); // 1通用 0定制
  const id = new URLSearchParams(location.search).get('customModelId') || '';
  const history = useHistory();
  const path = history.location.pathname;
  const basicsFormProps: FormProps = {
    ...formPropsInit(),
    form,
    layout: 'vertical',
    labelCol: { span: 24 },
    wrapperCol: { span: 24 },
  };
  const [pageType, setPageType] = useState<string>();
  const [businessList, setBusinessList] = useState<any>([]);

  const getDetail = (id: string) => {
    apiModelInfo(id).then((res: any) => {
      setModelType(res.data.data.customization);
      form.setFieldsValue({
        ...res.data.data,
        quantization: res.data.data.quantization?.split(','),
        business: res.data.data.business?.split(','),
      });
    });
  };
  useEffect(() => {
    setCanEdit(
      history.location.pathname !==
        RouteMaps.enterpriseCarbonAccountAccountModeDetail,
    );

    apiMnumListALLByDictTypeBatch({
      dictTypes: 'organizationIndustry',
    }).then(({ data }) => {
      setBusinessList(data.data.organizationIndustry);
    });
    if (path.includes('add')) {
      setPageType('add');
    } else if (path.includes('edit')) {
      setPageType('edit');
    } else if (path.includes('copy')) {
      setPageType('copy');
    } else if (path.includes('Detail')) {
      setPageType('detail');
    }
    if (id) {
      getDetail(id);
    } else {
      // todo
    }
  }, []);
  const formItem: any = [
    {
      label: '核算名称',
      name: 'name',
      type: 'input',
      rules: canEdit,
      placeholder: '请输入',
      col: 12,
      props: {
        disabled: !canEdit,
      },
    },
    {
      label: '核算类别',
      name: 'customization',
      placeholder: '请选择',
      type: 'select',
      rules: canEdit,
      col: 12,
      props: {
        disabled: !canEdit,
        options: [
          { label: '通用模型', value: 1 },
          { label: '定制模型', value: 0 },
        ],
        onChange(value: number) {
          setModelType(value);
        },
      },
    },
  ];
  const customItem = [
    {
      label: '组织名称',
      name: 'companyName',
      type: 'render',
      rules: true,
      placeholder: '',
      col: 12,
      render() {
        return (
          <div className='flex-a-c'>
            <Input value={form.getFieldValue('companyName')} disabled />
            {pageType === 'detail' ? (
              ''
            ) : (
              <Button
                type='primary'
                style={{ marginLeft: 20 }}
                onClick={() => {
                  setModalVisible(true);
                }}
              >
                选择组织
              </Button>
            )}
          </div>
        );
      },
    },
    {
      label: '组织编号',
      name: 'companyNumber',
      type: 'input',
      rules: true,
      placeholder: '',
      col: 12,
      props: {
        disabled: true,
      },
    },
  ];

  const selectModelForm = [
    {
      label: '量化方法',
      name: 'quantization',
      type: 'checkbox',
      rules: canEdit,
      placeholder: '请输入',
      col: 12,
      props: {
        disabled: !canEdit,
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
      rules: canEdit,
      placeholder: '请输入',
      col: 12,
      props: {
        disabled: !canEdit,
        options: GWPinfo,
      },
    },
    {
      label: '适用行业',
      name: 'business',
      type: 'select',
      rules: canEdit,
      placeholder: '请输入',
      col: 24,
      props: {
        disabled: !canEdit,
        style: { width: '100%' },
        mode: 'multiple',
        options: businessList.map((item: Dicts) => {
          return {
            value: item.dictValue,
            label: item.dictLabel,
          };
        }),
      },
    },
    {
      label: '模型简介',
      name: 'description',
      type: 'textArea',
      rules: canEdit,
      placeholder: '请输入',
      col: 24,
      props: {
        disabled: !canEdit,
        rows: 4,
      },
    },
  ];
  const formItems =
    modelType === 0
      ? [...formItem, ...customItem, ...selectModelForm]
      : [...formItem, ...selectModelForm];
  // useEffect(() => {
  //   setItemForm(
  //     modelType === 0
  //       ? [...formItem, ...customItem, ...selectModelForm]
  //       : [...formItem, ...selectModelForm],
  //   );
  // }, [modelType]);
  const getModalList = async () => {
    const { data } = await apiGetAllCompanys({
      ...modalSearchParams,
      page: modalPage,
      size: modalSize,
    });
    setModalList([...data.data.rows]);
    setModalTotal(data.data.total);
  };
  const syncCallbackFn = useSyncCallback(getModalList);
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
          return businessList?.find((d: Dicts) => +d.dictValue === +t)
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
                ...form.getFieldsValue(true),
                companyNumber: companyNum,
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
  return (
    <div>
      {formItems ? (
        <FormItemUtil
          antdFormProps={basicsFormProps}
          formItems={formItems}
          paddRight={30}
          style={{ display: 'block' }}
        />
      ) : (
        ''
      )}
      <FormActions
        buttons={[
          {
            type: 'primary',
            title: `保存`,
            onClick: async () => {
              form.validateFields().then(() => {
                let api: any;
                if (pageType === 'add') {
                  api = apiModelAdd;
                } else if (pageType === 'edit') {
                  api = apiModelEdit;
                } else if (pageType === 'copy') {
                  api = apiModelCopy;
                }

                const data = {
                  ...form.getFieldsValue(true),
                  quantization: form.getFieldValue('quantization')?.join(','),
                  business: form.getFieldValue('business')?.join(','),
                };

                api(data).then((res: any) => {
                  if (res.data.code === 200) {
                    Toast('success', '操作成功');
                    history.goBack();
                  }
                });
              });
            },
          },
          {
            type: 'default',
            title: '返回',
            onClick: async () => {
              history.goBack();
            },
          },
        ]}
      />
      {renderProductModal()}
    </div>
  );
};
export default BaseInfo;
