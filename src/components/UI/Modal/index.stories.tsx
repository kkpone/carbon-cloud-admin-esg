import { ComponentMeta } from '@storybook/react';
import { Button } from 'antd';
import { useState } from 'react';
import { ModalBase } from '.';

import modalLeftIcon from '../assets/modalLeft.png';

export default {
  title: '弹窗',
  component: ModalBase,
} as ComponentMeta<typeof ModalBase>;

// 基础弹窗
export const ModalBasic = () => {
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
      <h2>基础弹窗样式</h2>
      <Button type='primary' onClick={showModal}>
        Open Modal
      </Button>
      <ModalBase
        title='弹窗标题'
        width={460}
        visible={isModalVisible}
        onOk={handleOk}
        onCancel={handleCancel}
        cancelText='取消'
        okText='确认'
        content
      />
    </>
  );
};

// 表单弹窗
export const ModalBasicForm = () => {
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
      <h2>表单弹窗样式</h2>
      <Button type='primary' onClick={showModal}>
        Open Modal
      </Button>
      <ModalBase
        title={
          <>
            <img src={modalLeftIcon as string} alt='login' />
            <span>表单弹窗样式</span>
          </>
        }
        width={460}
        visible={isModalVisible}
        onOk={handleOk}
        onCancel={handleCancel}
        cancelText='取消'
        okText='确认'
        content
      />
    </>
  );
};
