/**
 * @file 基础产品配置
 */
import { Table } from '@components/Table';
import { useRef, useState } from 'react';
import { Button, Modal } from 'antd';
import { useForm } from 'antd/es/form/Form';
import {
  freeAddBatchUsingPOSTSaasControllerApi,
  freeRemoveUsingDELETESaasControllerApi,
  getAllFreeProductsUsingGETSaasControllerApi,
} from '@src/sdks/java/v3/api';
import { AxiosResponse } from 'axios';
import { compact } from 'lodash-es';
import { freeProductColumns, getFreeProducts } from '../utils';
import style from './index.module.less';
import { TableRef } from '@/components/TableUtil/types/common';
import { ModalBase } from '@/components/UI/Modal';
import SearchForm from '@/components/SearchForm';
import { FreeProductSearchParams, FreeProductType } from '../utils/type';
import { JavaPageResponseRowInData } from '@/api/index-types';
import { Toast } from '@/utils/verifty';
import Permission from '@/utils/permission';

const ActionsLog = () => {
  const table = useRef<TableRef>();
  const searchTable = useRef<TableRef>();
  const columns = freeProductColumns(async record => {
    Modal.confirm({
      title: `确认删除该基础产品（${record.productName}）？`,
      onOk: () => {
        freeRemoveUsingDELETESaasControllerApi(record.id).then(({ data }) => {
          // @ts-ignore
          if (data.code === 200) {
            table.current?.reset();
          }
        });
      },
    });
  });
  const [searchVal, setSearchVal] = useState<FreeProductSearchParams>({});
  const [form] = useForm<FreeProductSearchParams>();
  const [showModal, setShowModal] = useState(false);
  const [selectRows, setSelectRows] = useState<FreeProductType[]>([]);
  const onAddProduct = () => {
    setSearchVal({});
    searchTable.current?.reset({ page: 1 });
    setShowModal(true);
  };

  const onHideModal = async (cancel?: boolean) => {
    const successCb = () => {
      setSelectRows([]);
      form.resetFields();
      setShowModal(false);
      table.current?.reset();
    };
    if (cancel) {
      successCb();
      return;
    }
    if (!selectRows.length) return Toast('error', '请选择基础产品');

    return freeAddBatchUsingPOSTSaasControllerApi(selectRows).then(
      ({ data }) => {
        // @ts-ignore
        if (data?.code === 200) {
          Toast('success', '添加成功');
          successCb();
        }
      },
    );
  };

  return (
    <div className={style.wrapper}>
      <div className={style.tableTop}>
        <Permission flag='system:free:addBatch'>
          <Button type='primary' onClick={() => onAddProduct()}>
            新增
          </Button>
        </Permission>
      </div>
      <Table<FreeProductType, JavaPageResponseRowInData<FreeProductType>>
        cRef={table}
        columns={columns}
        bordered={false}
        returnFetchApi={({ data }) => {
          const r = data?.data;
          return {
            data: r?.rows,
            count: r.total || 0,
          };
        }}
        fetchApi={params => getFreeProducts(params)}
      />
      <ModalBase
        title='选择产品'
        width='80%'
        wrapClassName={style.modal}
        onCancel={() => onHideModal(true)}
        onOk={() => onHideModal()}
        visible={showModal}
        content={
          <div className={style.modalContent}>
            <SearchForm
              wrapperClassName={style.searchForm}
              antdFormProps={{ layout: 'inline', form }}
              resetBack={() => setSearchVal({})}
              useSearch={false}
              searchSub={() => {
                const formVal = form.getFieldsValue();
                setSearchVal({ ...formVal });
              }}
              formItems={[
                {
                  type: 'input',
                  label: '产品名称',
                  name: 'productName',
                  rules: false,
                  className: style.formItem,
                },
                {
                  type: 'input',
                  label: '产品ID',
                  name: 'productId',
                  rules: false,
                  className: style.formItem,
                },
              ]}
            />
            <Table<
              FreeProductType,
              JavaPageResponseRowInData<FreeProductType>,
              FreeProductSearchParams
            >
              cRef={searchTable}
              columns={freeProductColumns(undefined, true)}
              searchParams={searchVal}
              bordered={false}
              rowSelection={{
                fixed: 'left',
                hideSelectAll: true,
                preserveSelectedRowKeys: true,
                selectedRowKeys: compact(selectRows.map(r => r.id)),
                onChange(keys, rows) {
                  setSelectRows(rows);
                },
              }}
              rowKey='id'
              returnFetchApi={({ data }) => {
                const r = data?.data;
                return {
                  data: r?.rows,
                  count: r.total || 0,
                };
              }}
              fetchApi={params => {
                return getAllFreeProductsUsingGETSaasControllerApi(
                  undefined,
                  undefined,
                  undefined,
                  undefined,
                  undefined,
                  params.productId,
                  undefined,
                  undefined,
                  params.productName,
                  undefined,
                  undefined,
                  undefined,
                  params.size,
                  params.page,
                ) as unknown as Promise<
                  AxiosResponse<JavaPageResponseRowInData<FreeProductType>>
                >;
              }}
            />
          </div>
        }
      />
    </div>
  );
};

export default ActionsLog;
