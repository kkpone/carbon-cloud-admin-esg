import { ComponentMeta } from '@storybook/react';
import { Button } from 'antd';
import { useState } from 'react';
import { ModalConfirm } from '.';

export default {
  title: '弹窗/确认弹窗',
  component: ModalConfirm,
} as ComponentMeta<typeof ModalConfirm>;

export const ModalConfirmSuccess = () => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const showModal = () => {
    setIsModalVisible(true);
  };
  const handleOk = () => {
    setIsModalVisible(false);
  };
  const handleCancel = () => {
    setIsModalVisible(false);
  };
  return (
    <>
      <h2>成功弹窗</h2>
      <Button type='primary' onClick={showModal}>
        Open Modal
      </Button>
      <ModalConfirm
        title='提示'
        visible={isModalVisible}
        onOk={handleOk}
        onCancel={handleCancel}
        confirmStatus='success'
        confirmText='呵呵呵呵呵成功了'
      />
    </>
  );
};

export const ModalConfirmError = () => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const showModal = () => {
    setIsModalVisible(true);
  };
  const handleOk = () => {
    setIsModalVisible(false);
  };
  const handleCancel = () => {
    setIsModalVisible(false);
  };
  return (
    <>
      <h2>失败弹窗</h2>
      <Button type='primary' onClick={showModal}>
        Open Modal
      </Button>
      <ModalConfirm
        title='提示'
        visible={isModalVisible}
        onOk={handleOk}
        onCancel={handleCancel}
        confirmStatus='error'
        confirmText='呵呵呵呵呵失败了了'
      />
    </>
  );
};

export const ModalConfirmDelete = () => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const showModal = () => {
    setIsModalVisible(true);
  };
  const handleOk = () => {
    setIsModalVisible(false);
  };
  const handleCancel = () => {
    setIsModalVisible(false);
  };
  return (
    <>
      <h2>删除弹窗</h2>
      <Button type='primary' onClick={showModal}>
        Open Modal
      </Button>
      <ModalConfirm
        title='提示'
        visible={isModalVisible}
        onOk={handleOk}
        onCancel={handleCancel}
        confirmStatus='delete'
        confirmText='呵呵呵呵呵我要删除了了了'
      />
    </>
  );
};
