import { Form, InputNumber, Modal, Select, Input, Button } from 'antd';
import { isNil } from 'lodash-es';
import { FC, useEffect, useState } from 'react';
import {
  addSupplier,
  deleteSupplier,
  getGreenElectricityPriceInfo,
  getSupplierList,
} from '../service';
import styles from './index.module.less';
import { CloseOutlined } from '@ant-design/icons';
const ElectricityPriceModal: FC<{
  open: boolean;
  provinceList: Record<string, any>[];
  id?: number;
  onCancel: () => void;
  onConfirm: (val: Record<string, any>) => Promise<void> | void;
}> = ({ open, provinceList, id, onCancel, onConfirm }) => {
  const [form] = Form.useForm();

  const [supplierList, setSupplierList] = useState<Record<string, any>[]>([]);

  const [addSupplierName, setAddSupplierName] = useState('');

  const [addSupplierLoading, setAddSupplierLoading] = useState(false);

  const [loading, setLoading] = useState(false);

  const onSupplierAdd = async () => {
    try {
      setAddSupplierLoading(true);
      await addSupplier({ supplyName: addSupplierName });
      setAddSupplierName('');
      getSupplierList().then(({ data }) => {
        setSupplierList(data.data);
      });
    } finally {
      setAddSupplierLoading(false);
    }
  };

  const submit = async () => {
    try {
      setLoading(true);
      const values = await form.validateFields();
      await onConfirm({
        ...values,
        id,
        supplyId: values.supplyId?.join(','),
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) {
      getSupplierList().then(({ data }) => {
        setSupplierList(data.data);
      });

      if (!isNil(id)) {
        getGreenElectricityPriceInfo({ id }).then(({ data }) => {
          form.setFieldsValue({
            ...data.data,
            supplyId: data.data.supplyId?.split(',').map(Number),
          });
        });
      }
    }
  }, [open, id]);

  return (
    <Modal
      title={isNil(id) ? '新增绿电价格' : '编辑绿电价格'}
      open={open}
      onCancel={onCancel}
      onOk={submit}
      okButtonProps={{ loading }}
      afterClose={() => {
        form.resetFields();
        setAddSupplierName('');
      }}
    >
      <Form form={form} layout='vertical'>
        <Form.Item
          label='省份'
          name='areaCode'
          rules={[{ required: true, message: '请选择省份' }]}
        >
          <Select
            placeholder='请选择省份'
            options={provinceList.map(item => ({
              label: item.name,
              value: item.code.toString(),
            }))}
          />
        </Form.Item>
        <Form.Item
          label='绿电价格'
          name='price'
          rules={[{ required: true, message: '请输入绿电价格' }]}
        >
          <InputNumber
            min={0}
            precision={2}
            placeholder='请输入绿电价格'
            style={{ width: '100%' }}
          />
        </Form.Item>
        <Form.Item
          label='供应商'
          name='supplyId'
          rules={[{ required: true, message: '请选择供应商' }]}
        >
          <Select
            options={supplierList}
            fieldNames={{ label: 'supplyName', value: 'id' }}
            placeholder='请选择供应商'
            mode='multiple'
            optionRender={option => {
              return (
                <div className={styles.option}>
                  <div
                    className={styles.optionLabel}
                    title={option.label as string}
                  >
                    {option.label}
                  </div>
                  <CloseOutlined
                    onClick={async () => {
                      const deletedId = option.value as number;
                      await deleteSupplier(deletedId);
                      getSupplierList().then(({ data }) => {
                        setSupplierList(data.data);
                      });
                      form.setFieldsValue({
                        supplyId: form
                          .getFieldValue('supplyId')
                          ?.filter((item: number) => item !== deletedId),
                      });
                    }}
                  />
                </div>
              );
            }}
            popupRender={menu => (
              <div>
                {menu}
                <div className={styles.addRow}>
                  <Input
                    placeholder='请输入供应商名称'
                    value={addSupplierName}
                    onChange={e => setAddSupplierName(e.target.value)}
                  />
                  <Button loading={addSupplierLoading} onClick={onSupplierAdd}>
                    添加
                  </Button>
                </div>
              </div>
            )}
          />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default ElectricityPriceModal;
