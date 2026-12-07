/*
 * @@description:关联词补充词库
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2022-11-22 19:01:08
 * @LastEditors: qifeng qifeng@carbonstop.net
 * @LastEditTime: 2022-12-22 15:13:18
 */
import { useRef, useState } from 'react';
import { useForm } from 'antd/es/form/Form';
import SearchForm from '@/components/SearchForm';
import { Table } from '@/components/Table';
import style from './index.module.less';
import { emissionFactorSearchKeyworldsColumns } from './utils';
import {
  formItemInitType,
  formItemInputSchema,
} from '@/components/FormUtil/util';
import { ModalBase } from '@/components/UI/Modal';
import FormItemUtil from '@/components/FormUtil/FormItemUtil';
import {
  addUsingPOST10CRelatedWordControllerApi,
  CRelatedWord,
  editUsingPOST7CRelatedWordControllerApi,
  listUsingGET12CRelatedWordControllerApi,
  TableDataInfo,
} from '@/sdks/java/v3';
import { Button } from '@/components/Button';
import { TableRef } from '@/components/TableUtil/types/common';
import { Toast } from '@/utils/verifty';
import { checkPermissions } from '@/utils';

const SearchKeyworlds = () => {
  const [form] = useForm();
  const [addForm] = useForm<CRelatedWord>();
  const tableRef = useRef<TableRef>();
  const [addFormData, setAddFormData] = useState<Partial<CRelatedWord> | null>(
    null,
  );
  const [searchParams, setSearchParams] = useState<Partial<CRelatedWord>>({
    word: '',
    relatedWord: '',
  });

  return (
    <div className={style.wrapper}>
      <SearchForm
        antdFormProps={{ className: style.searchForm, layout: 'inline', form }}
        formItems={[
          formItemInputSchema({ label: '主搜索词', name: 'word' }),
          formItemInputSchema({ label: '关联词', name: 'relatedWord' }),
        ]}
        resetBack={() => {
          setSearchParams({});
        }}
        searchSub={() => {
          setSearchParams({
            ...form.getFieldsValue(),
          });
        }}
      />
      <div className={style.topButtons}>
        {/* <Button type='link'>导入</Button> */}
        {checkPermissions(
          'system:relatedWord:add',
          <Button
            type='link'
            onClick={async () => {
              setAddFormData({});
            }}
          >
            新增词条
          </Button>,
        )}
      </div>
      <Table<CRelatedWord, any>
        cRef={tableRef}
        returnFetchApi={({ data }) => {
          const newData = data as TableDataInfo;
          return {
            count: newData.total || 0,
            data: (newData.rows || []) as unknown as CRelatedWord[],
          };
        }}
        fetchApi={params =>
          listUsingGET12CRelatedWordControllerApi(
            undefined,
            undefined,
            undefined,
            undefined,
            params.relatedWord,
            undefined,
            undefined,
            undefined,
            undefined,
            undefined,
            params.word,
            params.size,
            params.page,
          )
        }
        searchParams={searchParams}
        columns={[
          ...emissionFactorSearchKeyworldsColumns({
            onEdit: row => {
              addForm.setFieldsValue(row);
              setAddFormData(row);
            },
            // onDel: id => {
            //   console.log(id);
            // },
          }),
        ]}
        className={style.table}
      />
      <ModalBase
        title={`${addFormData?.id ? '编辑' : '新增'}词条`}
        open={!!addFormData}
        onOk={async () => {
          return addForm.validateFields().then(async values => {
            const newValues = {
              ...values,
            };
            if (addFormData?.id) {
              await editUsingPOST7CRelatedWordControllerApi({
                ...newValues,
                id: addFormData.id,
              }).then(() => {
                Toast('info', '编辑成功');
              });
            } else {
              await addUsingPOST10CRelatedWordControllerApi({
                ...newValues,
              }).then(() => {
                Toast('info', '创建成功');
              });
            }
            setAddFormData(null);
            addForm.resetFields();
            tableRef.current?.reload();
          });
        }}
        onCancel={() => {
          setAddFormData(null);
          addForm.resetFields();
        }}
        content={
          <div className={style.addModal}>
            <FormItemUtil
              antdFormProps={{ layout: 'horizontal', form: addForm }}
              formItems={[
                formItemInputSchema({
                  label: '搜索词',
                  name: 'word',
                  rules: true,
                  col: 24,
                  props: {
                    maxLength: 50,
                  },
                  rulesCustom: [{ required: true, message: '请填写搜索词' }],
                }),
                formItemInitType('textArea', '关联词', 'relatedWord', true, {
                  col: 24,
                  props: {
                    maxLength: 1000,
                  },
                  placeholder: '多个关联词请用英文逗号隔开',
                  rulesCustom: [{ required: true, message: '请填写关联词' }],
                }),
              ]}
            />
          </div>
        }
      />
    </div>
  );
};
export default SearchKeyworlds;
