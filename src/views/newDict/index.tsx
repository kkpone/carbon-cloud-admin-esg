/**
 * @file 数据字典配置
 */

import { FC, useState, useMemo, useRef } from 'react';
import { IconFont } from '@components/IconFont';
import { Form, Input, Modal } from 'antd';
import { useHistory } from 'react-router-dom';
import { SearchFormItem } from '@views/components/SearchForm';
import style from './index.module.scss';
import { Button } from '@/components/Button';
import { useDictColumn } from './utils/columns';
import VerifyUtils, { PersonKeys } from '@/utils/verifty';
import Permission from '@/utils/permission';

import { dictParams } from './utils';
import { clearObject } from '@/utils';
import {
  apiSystemTypeList,
  SearchProps,
  apiSystemTypeEdit,
  apiSystemTypeAdd,
} from './service';
import { SearchTable, SearchTableRef } from '@/components/SearchTable';

const Dict: FC = () => {
  const history = useHistory();
  const tableRef = useRef<SearchTableRef<any>>();
  const [form] = Form.useForm<SearchProps>();
  const [modalOkLoading, setModalOkLoading] = useState(false);
  const [modalFormVal, setModalFormVal] = useState<
    SearchProps & { id?: string | number | null }
  >();

  const successFn = () => {
    setModalFormVal(undefined);
    tableRef.current?.reload();
  };
  const updateDict = async (
    dict: SearchProps & { id?: string | number | null },
  ) => {
    await apiSystemTypeEdit(dict)
      .then(({ data }) => {
        if (data.code === 200) {
          successFn();
        }
        VerifyUtils.ToastText(data.code as PersonKeys, data.msg);
      })
      .catch(() => {});
  };
  const columns = useDictColumn<SearchProps>({
    onEdit: record => {
      form.setFieldsValue({
        ...record,
      });
      setModalFormVal({ ...record });
    },
    updateStatus: () => {},
    history,
  });

  const createDictFields = dictParams;
  const closeCreateDictModal = () => {
    setModalFormVal(undefined);
  };
  const formList = useMemo<SearchFormItem[]>(
    () => [
      {
        name: 'dictName',
        label: '字典名称',
        type: 'Input',
        placeholder: '请填写',
        rules: [],
      },
      {
        name: 'dictType',
        label: '字典标识',
        type: 'Input',
        placeholder: '请填写',
        rules: [],
      },
    ],
    [],
  );

  return (
    <div className={style.dictWrapper} style={{ flex: '1' }}>
      <SearchTable
        ref={tableRef}
        search={{
          formList,
        }}
        tableTopNode={
          <Permission flag='system:type:list'>
            <div className={style.addDict}>
              <Button
                type='link'
                icon={<IconFont type='icon-icon-tianjia' />}
                onClick={async () => {
                  const fieldsValues = form.getFieldsValue();
                  clearObject(fieldsValues);
                  form.setFieldsValue(fieldsValues);
                  setModalFormVal({
                    id: null,
                    dictType: null,
                    dictName: null,
                  });
                }}
              >
                新增分类字典
              </Button>
            </div>
          </Permission>
        }
        tableProps={{
          isUseIndex: true,
          // @ts-ignore
          columns,
          getDateSource: async ({ page, search, setDataSource, setTotal }) => {
            return apiSystemTypeList({
              ...(search as SearchProps),
              pageNum: page.current,
              pageSize: page.pageSize,
            }).then(({ data }) => {
              setDataSource(data?.rows);
              setTotal(data?.total || 0);
            });
          },
          pagination: {},
        }}
      />
      <Modal
        title={modalFormVal?.id ? '编辑字典' : '新增字典'}
        open={!!modalFormVal}
        onCancel={() => closeCreateDictModal()}
        maskClosable={false}
        width={400}
        className={style.dictModal}
        onOk={async () => {
          setModalOkLoading(true);

          await form
            .validateFields()
            .then(fields => {
              // edit
              if (modalFormVal?.id) {
                return updateDict({ ...modalFormVal, ...fields });
              }
              // create;
              return apiSystemTypeAdd({ ...modalFormVal, ...fields })
                .then(({ data }) => {
                  if (data.code === 200) {
                    successFn();
                  }
                  VerifyUtils.ToastText(data.code as PersonKeys, data.msg);
                })
                .catch(() => {});
            })
            .finally(() => {
              setModalOkLoading(false);
            });
        }}
        okButtonProps={{
          loading: modalOkLoading,
        }}
      >
        <Form form={form}>
          {createDictFields.map(item => {
            return (
              <Form.Item key={item.label} {...item}>
                <Input
                  placeholder='请输入'
                  disabled={
                    Number(modalFormVal?.id) ? item.name === 'dictType' : false
                  }
                />
              </Form.Item>
            );
          })}
        </Form>
      </Modal>
    </div>
  );
};

export default Dict;
