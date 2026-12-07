import { FC, useEffect, useState } from 'react';
import { Modal, Form, Input, message } from 'antd';
import {
  getLifeCycleMenuDetailApi,
  postLifeCycleMenuApi,
  putLifeCycleMenuApi,
} from '../service';
import { titleMapping } from '../config';

const AddDatabaseForm: FC<{
  visible: boolean;
  onCreate: () => void;
  onCancel: () => void;
  modalType: keyof typeof titleMapping;
  currentMenuId?: string;
}> = ({ visible, onCreate, onCancel, modalType, currentMenuId }) => {
  const drawerTitle = titleMapping[modalType] || '标题';
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false); // 新增loading状态

  /** 表单确认提交 */
  const handleSubmit = async (values: { name: string }) => {
    try {
      setLoading(true); // 开始操作前设置loading为true
      if (modalType === 'add') {
        await postLifeCycleMenuApi(values);
      } else if (modalType === 'edit') {
        await putLifeCycleMenuApi({
          id: Number(currentMenuId),
          name: values.name,
        });
      }
      setLoading(false); // 操作结束后设置loading为false
      message.success('操作成功~');
      form.resetFields();
      onCreate();
    } catch (error) {
      setLoading(false); // 即使发生错误也确保loading状态恢复
      message.error('操作失败，请重试');
    }
  };

  useEffect(() => {
    if (visible && modalType === 'edit' && currentMenuId) {
      const fetchData = async () => {
        setLoading(true); // 请求开始时设置loading
        const { data } = await getLifeCycleMenuDetailApi(currentMenuId);
        form.setFieldsValue({ name: data?.data?.name });
        setLoading(false); // 请求结束时恢复loading
      };
      fetchData();
    }
  }, [visible, modalType, currentMenuId, form]);

  return (
    <Modal
      maskClosable={false}
      open={visible}
      title={drawerTitle}
      onCancel={() => {
        form.resetFields();
        onCancel();
      }}
      okButtonProps={{ loading }} // 直接在这里应用loading状态
      onOk={() => {
        form.validateFields().then(values => {
          handleSubmit(values);
        });
      }}
    >
      {/* 可选：在Modal中心显示加载指示器 */}
      <Form form={form} layout='vertical' name='form_in_modal'>
        <Form.Item
          name='name'
          label='数据库名称'
          rules={[{ required: true, message: '请输入数据库名称' }]}
        >
          <Input maxLength={50} />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default AddDatabaseForm;
