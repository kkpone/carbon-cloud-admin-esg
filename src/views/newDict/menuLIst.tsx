/**
 * @file 数据字典枚举值
 */

import { FC, useEffect, useState, useMemo } from 'react';
import { IconFont } from '@components/IconFont';
import { Form, Input, Modal, Select, InputNumber } from 'antd';
import { useHistory } from 'react-router-dom';
import SearchForm, { SearchFormItem } from '@views/components/SearchForm';
import style from './index.module.scss';
import { Button } from '@/components/Button';
import { Table } from '@/components/AutoHeightTable';
import { useDictMenuListColumn } from './utils/columns';
import VerifyUtils, { PersonKeys } from '@/utils/verifty';
import { dictMenuParams, SearchParams } from './utils';
import { clearObject } from '@/utils';
import useSyncCallback from '@/utils/useSyncCallback';
import {
  apiSystemTypeMenuList,
  apiSystemTypeMenuEdit,
  apiSystemTypeMenuAdd,
  MenuListTYpe,
  AddMenyType,
  SearchProps,
  apilistALLByDictType,
} from './service';
import { Dicts } from '../emission/utils/index-type';

const Dict: FC = () => {
  const history = useHistory();
  const [searchParams, setSearchParams] = useState<MenuListTYpe>({});
  const [form] = Form.useForm<SearchProps>();
  const [modalOkLoading, setModalOkLoading] = useState(false);
  const [pageNum, setPageNum] = useState<number>(1);
  const [pageSize] = useState<string | number>(10);
  const [pageCount, setPageCount] = useState<number>(10);
  const [dataSource, getDataSource] = useState([]);
  const [listALLByDictType, getListALLByDictType] = useState<Dicts[]>([]);
  const [modalFormVal, setModalFormVal] = useState<Partial<AddMenyType>>();

  const dictType = new URLSearchParams(history.location.search).get('id') || '';
  const apiListByDictTypeFn = async () => {
    await apiSystemTypeMenuList({
      dictType,
      pageNum,
      pageSize,
      ...searchParams,
    })
      .then(({ data }) => {
        // @ts-ignore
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
  const columns = useDictMenuListColumn<AddMenyType>({
    onEdit: record => {
      form.setFieldsValue({
        ...record,
      });
      setModalFormVal({ ...record });
    },
    history,
  });

  const createDictFields = dictMenuParams;
  const closeCreateDictModal = () => {
    setModalFormVal(undefined);
  };
  const formList = useMemo<SearchFormItem[]>(
    () => [
      {
        name: 'dictLabel',
        label: '枚举值',
        type: 'Input',
        placeholder: '请填写枚举值',
        rules: [
          {
            type: 'string',
            max: 50,
            message: '枚举值不能超过50个字符',
          },
        ],
      },
      {
        name: 'dictValue',
        label: '枚举值标识',
        type: 'Input',
        placeholder: '请填写枚举值标识',
        rules: [
          {
            type: 'string',
            max: 50,
            message: '枚举值标识不能超过50个字符',
          },
          {
            pattern: /^[a-zA-Z0-9_-]+$/,
            message: '标识符只能为大小写字母、数字和下划线',
          },
        ],
      },
      {
        name: 'sourceType',
        label: '所属分类',
        type: 'Select',
        placeholder: '请填写所属分类',
        searchOptionData: listALLByDictType,
        rules: [],
      },
    ],
    [listALLByDictType],
  );
  const onSearch = (params: SearchParams) => {
    setSearchParams(params);
    setPageNum(1);
    syncCallbackFn();
  };
  const updateDict = async (dict: AddMenyType & { id?: string | number }) => {
    await apiSystemTypeMenuEdit({ ...dict })
      .then(({ data }) => {
        if (data.code === 200) {
          VerifyUtils.ToastText(data.code as PersonKeys, data.msg);
          successFn();
        }
      })
      .catch(() => {});
  };
  const apilistALLByDictTypeFn = async () => {
    await apilistALLByDictType({
      dictType,
    })
      .then(({ data }) => {
        // const newArr = data.data.map(
        //   (item: { dictLabel: string; dictValue: string }) => {
        //     return {
        //       label: item.dictLabel,
        //       value: item.dictValue,
        //     };
        //   },
        // );
        getListALLByDictType([...data?.data]);
      })
      .catch(() => {});
  };

  useEffect(() => {
    syncCallbackFn();
    apilistALLByDictTypeFn();
  }, []);
  const returnType = (item: {
    itemType?: string;
    name: string;
    label: string;
  }) => {
    if (item.itemType && item.itemType === 'select') {
      return (
        <Select placeholder='请选择'>
          {listALLByDictType.map(it => {
            return (
              <Select.Option value={it.dictValue}>{it.dictLabel}</Select.Option>
            );
          })}
        </Select>
      );
    }
    if (item.label && item.label === '排序') {
      return (
        <>
          <InputNumber />
        </>
      );
    }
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
        <SearchForm
          formList={formList}
          onSearch={onSearch}
          onClick={() => {}}
        />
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
          新增枚举值
        </Button>
        <Table
          columns={columns}
          dataSource={dataSource}
          className={style.table}
          pagination={{
            pageSize: 10,
            total: pageCount || 0,
            current: pageNum || 1,
            onChange: pageNum => {
              setPageNum(pageNum);
              syncCallbackFn();
            },
          }}
        />
      </div>
      <Modal
        title={modalFormVal?.id ? '编辑枚举值' : '新增枚举值'}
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
                // return apiSystemTypeMenuEdit({
                //   ...fields,
                //   id: modalFormVal?.id,
                //   dictType,
                // });
                return updateDict({
                  ...fields,
                  id: modalFormVal.id,
                  dictType,
                });
              }
              // create;
              return apiSystemTypeMenuAdd({
                ...fields,
                id: modalFormVal?.id,
                dictType,
              })
                .then(({ data }) => {
                  VerifyUtils.ToastText(data.code as PersonKeys, data.msg);
                  // message.success('创建成功');
                  successFn();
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
        <Form form={form} labelCol={{ span: 6 }}>
          {createDictFields.map(item => FromItem(item))}
        </Form>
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
