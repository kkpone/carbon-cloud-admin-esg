/*
 * @@description: 排放因子搜索记录
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2022-11-18 16:26:33
 * @LastEditors: qifeng qifeng@carbonstop.net
 * @LastEditTime: 2022-12-29 16:15:11
 */
import { Modal, Form, Input, message } from 'antd';
import { ColumnsType } from 'antd/lib/table';
import { FC, useEffect, useState, useRef } from 'react';
import TableRender from 'table-render';

import { SysDictDataResult } from '@/api/industry/index-type';
import { getSearchParams, updateUrl } from '@/utils';
import { useIndexColumn } from '@/utils/columns';

import style from './index.module.less';
import { relatedWordAiGet, relatedWordAiEdit } from './service';
import { factorSearchHistoryColumns, factorSearchRecordSchema } from './utils';

type SearchProps = typeof Search extends (props: infer P) => any ? P : never;

type FieldType = {
  word?: string;
  relatedWord?: string;
  remember?: string;
};

const FactorSearchRecord: FC = () => {
  const [searchParams, setSearchParams] = useState<
    Record<string, string | number>
  >(getSearchParams()[0]);
  const tableRef = useRef();
  // 评价因子等级 弹窗显示
  const editId = new URLSearchParams(window.location.search).get('id') || '';
  const [open, setOpen] = useState(false);
  const indexColumn = useIndexColumn<SysDictDataResult>(
    (Number(searchParams?.current) - 1) * Number(searchParams?.pageSize),
  );
  useEffect(() => {
    tableRef.current.form.setValues(getSearchParams()[0]);
  }, []);
  useEffect(() => {
    updateUrl({ id: editId, ...searchParams });
  }, [searchParams]);
  // 用于修正第一次页码无法正常设置问题
  const isFirstLoad = useRef(true);
  const searchApi: SearchProps['api'] = ({ current, ...args }) => {
    const pageNum =
      (isFirstLoad.current ? searchParams.current : current) || current;

    setSearchParams({ ...args, current: pageNum });
    isFirstLoad.current = false;
    return relatedWordAiGet({
      ...args,
      pageNum: `${current}`,
    }).then(({ data }) => {
      return data;
    });
  };

  const id = useRef<string>();
  const [form] = Form.useForm<FieldType>();

  const edit = (record: {
    word?: string;
    relatedWord?: string;
    id?: string;
  }) => {
    setOpen(true);
    //
    // setEditData(record);
    form.setFieldsValue({
      word: record.word,
      relatedWord: record.relatedWord,
    });
    id.current = record.id;
  };

  const submit = async () => {
    await form.validateFields();
    await relatedWordAiEdit({ ...form.getFieldsValue(), id: id.current });
    message.success('编辑成功');
    setOpen(false);
    form.resetFields();
    tableRef.current?.refresh();
  };

  return (
    <div className={style.wrapper}>
      <TableRender
        ref={tableRef}
        search={{
          schema: factorSearchRecordSchema,
        }}
        request={searchApi}
        columns={
          [
            ...indexColumn,
            ...factorSearchHistoryColumns(edit),
          ] as ColumnsType<SysDictDataResult>
        }
        scroll={{ x: 1000 }}
        pagination={{
          pageSize: searchParams?.pageSize ? +searchParams.pageSize : undefined,
          current: searchParams?.current ? +searchParams.current : undefined,
          size: 'default',
        }}
        rowKey='id'
      />
      <Modal
        open={open}
        destroyOnClose
        onCancel={() => setOpen(false)}
        title='编辑关联词'
        onOk={submit}
      >
        <Form
          form={form}
          name='basic'
          labelCol={{ span: 6 }}
          wrapperCol={{ span: 16 }}
          // style={{ maxWidth: 600 }}
          // initialValues={{ word: editData?.word, relatedWord: editData?.relatedWord }}
          // onFinish={}
          onFinishFailed={() => {}}
          autoComplete='off'
        >
          <Form.Item<FieldType>
            label='词语'
            name='word'
            rules={[{ required: true, message: '请输入词语' }]}
          >
            <Input />
          </Form.Item>

          <Form.Item<FieldType>
            label='关联词'
            name='relatedWord'
            rules={[{ required: true, message: '请输入关联词' }]}
          >
            <Input />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default FactorSearchRecord;
