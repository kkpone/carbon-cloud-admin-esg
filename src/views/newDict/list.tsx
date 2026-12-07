/**
 * @file 字典分类
 */

import { FC, useEffect, useState } from 'react';
import { IconFont } from '@components/IconFont';
import { Form, Input, Modal, InputNumber } from 'antd';
import { useHistory } from 'react-router-dom';
import style from './index.module.scss';
import { Button } from '@/components/Button';
import { Table } from '@/components/AutoHeightTable';
import { useDictListColumn } from './utils/columns';
import useSyncCallback from '@/utils/useSyncCallback';

import { dictListParams } from './utils';
import { clearObject } from '@/utils';
import VerifyUtils, { PersonKeys } from '@/utils/verifty';
import {
  apiListByDictType,
  apiDataAdd,
  DataAddType,
  apiDataEdit,
} from './service';

const Dict: FC = () => {
  const history = useHistory();
  const [form] = Form.useForm<DataAddType>();
  const [modalOkLoading, setModalOkLoading] = useState(false);
  const [modalFormVal, setModalFormVal] = useState<Partial<DataAddType>>();
  const [pageNum, setPageNum] = useState<number>(1);
  const [pageSize] = useState<number>(10);
  const [pageCount, setPageCount] = useState<number>(10);
  const [dataSource, getDataSource] = useState([]);
  const dictType = new URLSearchParams(history.location.search).get('id') || '';
  const apiListByDictTypeFn = async () => {
    await apiListByDictType({
      dictType,
      pageNum,
      pageSize,
    })
      .then(({ data }) => {
        getDataSource(data.rows);
        setPageCount(data.total);
      })
      .catch(() => {});
  };
  const syncCallbackFn = useSyncCallback(apiListByDictTypeFn);

  const successFn = () => {
    setModalFormVal(undefined);
    syncCallbackFn();
  };
  useEffect(() => {
    syncCallbackFn();
  }, []);
  const updateDict = async (
    value: DataAddType & { id: string | number | null },
  ) => {
    await apiDataEdit({
      ...value,
    })
      .then(({ data }) => {
        if (data.code === 200) {
          successFn();
        }
        VerifyUtils.ToastText(data.code as PersonKeys, data.msg);
      })
      .catch(() => {});
  };
  const columns = useDictListColumn<DataAddType>({
    onEdit: record => {
      form.setFieldsValue({
        ...record,
      });
      setModalFormVal({ ...record });
    },
    history,
  });

  const createDictFields = dictListParams;
  const closeCreateDictModal = () => {
    setModalFormVal(undefined);
  };

  const returnType = (item: {
    itemType?: string;
    name: string;
    label: string;
  }) => {
    return (
      <Input
        placeholder='请输入'
        disabled={Number(modalFormVal?.id) ? item.name === 'dictValue' : false}
      />
    );
  };
  const FromItem = (item: {
    itemType?: string;
    name: string;
    label: string;
  }) => {
    if (item.label === '排序') {
      return (
        <Form.Item
          name='dictSort'
          label='排序'
          rules={[
            {
              required: true,
              message: '排序不能为空',
            },
            { type: 'number', min: 0, max: 99999 },
          ]}
        >
          <InputNumber style={{ width: '100%' }} placeholder='请输入排序' />
        </Form.Item>
      );
    }
    return <Form.Item {...item}>{returnType(item)}</Form.Item>;
  };
  return (
    <div className={style.dictWrapper} style={{ flex: '1' }}>
      <div className={style.header}>
        {/* <SearchForm
          formList={formList}
          onSearch={onSearch}
          onClick={() => {}}
        /> */}
      </div>
      <div className={style.tableWrapper}>
        <Button
          className={style.addDict}
          type='link'
          icon={<IconFont type='icon-icon-tianjia' />}
          onClick={async () => {
            const fieldsValues = form.getFieldsValue();
            clearObject(fieldsValues);
            form.setFieldsValue(fieldsValues);
            setModalFormVal({});
          }}
        >
          新增分类
        </Button>
        <Table
          columns={columns}
          dataSource={dataSource}
          className={style.table}
          pagination={{
            pageSize,
            total: pageCount || 0,
            current: pageNum,
            onChange: pageNum => {
              setPageNum(pageNum);
              syncCallbackFn();
            },
          }}
          onChange={e => {
            console.log(e, setPageNum);
          }}
        />
      </div>
      <Modal
        title={modalFormVal?.id ? '编辑分类' : '新增分类'}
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
                return updateDict({
                  ...fields,
                  dictType,
                  id: modalFormVal.id,
                });
              }
              // create;
              return apiDataAdd({
                ...modalFormVal,
                ...fields,
                dictType,
              })
                .then(({ data }) => {
                  if (data.code === 200) {
                    successFn();
                  }
                  VerifyUtils.ToastText(data.code as PersonKeys, data.msg);

                  // }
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
        <Form form={form}>{createDictFields.map(item => FromItem(item))}</Form>
      </Modal>
      <div className='Drawer-Btn_position'>
        <Button
          onClick={async () => {
            history.go(-1);
          }}
        >
          返回
        </Button>
      </div>
    </div>
  );
};

export default Dict;
