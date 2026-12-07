/**
 * @file modal 弹窗 基础状态
 */

import { Modal, ModalProps } from 'antd';
import { ReactNode } from 'react';
import styles from './index.module.less';

export type ModalBaseProps = {
  status?: string;
  content?: ReactNode;
} & ModalProps;
export const ModalBase = (props: ModalBaseProps) => {
  return (
    <Modal
      {...props}
      className={props.status === 'confim' ? styles.centerModal : styles.modal}
    >
      {props.content}
    </Modal>
  );
};
