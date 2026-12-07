import { Button, Modal } from 'antd';
import { FC } from 'react';
import styles from './index.module.less';

export interface CompletenessPromptModalProps {
  open: boolean;
  /** 已由逗号拆分后的待补全项，逐行展示 */
  items: string[];
  onOk: () => void;
}

export const CompletenessPromptModal: FC<CompletenessPromptModalProps> = ({
  open,
  items,
  onOk,
}) => {
  return (
    <Modal
      className={styles.modal}
      title={<span className={styles.title}>提示</span>}
      open={open}
      onCancel={onOk}
      footer={null}
      width={480}
      destroyOnClose
      centered
      maskClosable={false}
    >
      <p className={styles.subtitle}>请完成以下信息填写</p>
      <div className={styles.listBox}>
        {items.map((line, index) => (
          <div key={`${index}-${line}`} className={styles.listItem}>
            {line}
          </div>
        ))}
      </div>
      <div className={styles.footer}>
        <Button
          className={styles.okBtn}
          type='primary'
          size='large'
          onClick={onOk}
        >
          确定
        </Button>
      </div>
    </Modal>
  );
};

export default CompletenessPromptModal;
