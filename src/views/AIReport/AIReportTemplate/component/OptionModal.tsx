import { Input, Modal } from 'antd';
import { FC, useEffect, useState } from 'react';
import { nanoid } from '../utils';

type OptionModalProps = {
  open: boolean;
  onConfirm: (
    options: { value: string; label: string; fill: boolean }[],
  ) => void;
  onCancel: () => void;
};
const OptionModal: FC<OptionModalProps> = ({ open, onConfirm, onCancel }) => {
  const [optionText, setOptionText] = useState('');

  const submit = () => {
    const optionList = optionText
      .split('\n')
      .filter(text => !!text.trim())
      .map(text => ({
        value: nanoid(),
        label: text,
        fill: false,
      }));
    onConfirm(optionList);
  };

  useEffect(() => {
    setOptionText('');
  }, [open]);

  return (
    <Modal
      title='添加选项'
      destroyOnClose
      open={open}
      onOk={submit}
      onCancel={onCancel}
    >
      <Input.TextArea
        value={optionText}
        placeholder='一个选项一行'
        onChange={e => setOptionText(e.target.value)}
      />
    </Modal>
  );
};

export default OptionModal;
