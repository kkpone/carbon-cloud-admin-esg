import { ModalProps } from 'antd';
import { ModalBase } from '..';
import successImg from '../../assets/icon-success.png';
import errorImg from '../../assets/icon-error.png';
import deleteImg from '../../assets/icon-delete.png';

export type ModalConfirmProps = {
  confirmStatus: 'success' | 'error' | 'delete';
  confirmText?: string;
} & ModalProps;
// confim 代表是否是确认弹窗

export const ModalConfirm = (props: ModalConfirmProps) => {
  return (
    <>
      <ModalBase
        {...props}
        status='confim'
        cancelText='取消'
        okText='确认'
        width={460}
        content={
          <>
            <img
              src={
                // eslint-disable-next-line no-nested-ternary
                props?.confirmStatus === 'success'
                  ? (successImg as string)
                  : // eslint-disable-next-line no-nested-ternary
                  props?.confirmStatus === 'error'
                  ? (errorImg as string)
                  : props?.confirmStatus === 'delete'
                  ? (deleteImg as string)
                  : (successImg as string)
              }
              alt='login'
            />
            <div>{props?.confirmText}</div>
          </>
        }
      />
    </>
  );
};
