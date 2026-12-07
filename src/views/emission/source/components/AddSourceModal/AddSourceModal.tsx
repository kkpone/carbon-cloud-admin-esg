/*
 * @description: 新增发布机构弹窗
 */
import { Form, Input, Modal, Select } from 'antd';
import { useForm } from 'antd/es/form/Form';
import { omit } from 'lodash-es';
import { useEffect, useState } from 'react';

import { Toast } from '@/utils/verifty';

import styles from './index.module.scss';
import {
  AddFactorSourceMain,
  addFactorSourceMain,
  apiMnumListALLByDictTypeBatch,
  editFactorSourceMain,
  getFactorSourceQueryMain,
} from '../../../service';
import { EmissionFactorMenu } from '../../../utils/index-type';

interface AddSourceModalProps {
  visible: boolean;
  onCancel: () => void;
  onSuccess: () => void;
  institutionId?: string;
  readOnly: boolean;
}

const AddSourceModal: React.FC<AddSourceModalProps> = ({
  visible,
  onCancel,
  onSuccess,
  institutionId,
  readOnly,
}) => {
  const [form] = useForm<AddFactorSourceMain & { sourceId?: string }>();
  const [loading, setLoading] = useState(false);
  const [menuList, setMenuList] = useState<EmissionFactorMenu>({});

  const isEdit = !!institutionId;

  const getSourceInfo = async () => {
    const { data } = await getFactorSourceQueryMain({
      id: Number(institutionId),
    });
    if (data.data) {
      form.setFieldsValue({
        institution: data.data.institution,
        countries: data.data.countries,
        sourceId: data.data.sourceId,
      });
    } else {
      Toast('error', '获取发布机构信息失败');
    }
  };

  useEffect(() => {
    if (visible && isEdit && institutionId) {
      getSourceInfo();
    }
  }, [visible, isEdit, institutionId]);

  // 获取枚举值
  const fetchEnumList = async () => {
    try {
      const { data } = await apiMnumListALLByDictTypeBatch({
        dictTypes: `reportCountries,reportArea`,
      });
      setMenuList(data.data);
    } catch (error) {
      console.error('获取枚举值失败', error);
    }
  };

  useEffect(() => {
    if (visible) {
      fetchEnumList();
    } else {
      // 关闭时重置表单
      form.resetFields();
    }
  }, [visible, form]);

  const handleSubmit = async () => {
    if (readOnly) {
      Toast('error', '当前用户无权限操作');
      return;
    }
    try {
      const values = await form.validateFields();
      setLoading(true);
      if (isEdit) {
        const res = await editFactorSourceMain({
          ...omit(values, 'sourceId'),
          id: Number(institutionId),
        });
        if (res.data.code === 200) {
          Toast('success', '编辑成功');
          onSuccess();
        }
        return;
      }

      const res = await addFactorSourceMain(values);
      if (res.data.code === 200) {
        Toast('success', '创建成功');
        onSuccess();
      }
    } catch (error) {
      console.error('提交失败', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title={isEdit ? '编辑发布机构' : '新增发布机构'}
      open={visible}
      onCancel={onCancel}
      onOk={handleSubmit}
      okButtonProps={{ disabled: readOnly }}
      confirmLoading={loading}
      width={600}
      okText='确认'
      cancelText='取消'
      className={styles.addSourceModal}
    >
      <Form form={form} layout='vertical' disabled={readOnly}>
        <Form.Item
          name='institution'
          label='发布机构或出版者（全称）'
          rules={[
            { required: true, message: '请输入发布机构或出版者（全称）' },
          ]}
        >
          <Input placeholder='请输入' />
        </Form.Item>

        {isEdit && (
          <Form.Item name='sourceId' label='来源ID'>
            <Input placeholder='自动生成' disabled />
          </Form.Item>
        )}

        <Form.Item
          name='countries'
          label='发布机构地区'
          rules={[{ required: true, message: '请选择发布机构地区' }]}
        >
          <Select
            placeholder='请选择'
            options={menuList.reportCountries || []}
            fieldNames={{ label: 'dictLabel', value: 'dictValue' }}
            showSearch
            filterOption={(input, option) =>
              (option?.dictLabel ?? '')
                .toLowerCase()
                .includes(input.toLowerCase())
            }
          />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default AddSourceModal;
