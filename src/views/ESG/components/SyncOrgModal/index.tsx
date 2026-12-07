import { Modal, Select } from 'antd';
import { FC, useEffect, useState } from 'react';
import { getCompanies } from './service';

const SyncCompanyModal: FC<{
  open: boolean;
  onCancel: () => void;
  onConfirm: (val: number[]) => Promise<void> | void;
}> = ({ open, onCancel, onConfirm }) => {
  const [companies, setCompanies] = useState<Record<string, any>[]>([]);

  const [companyIds, setCompanyIds] = useState<number[]>([]);

  const [loading, setLoading] = useState(false);

  const submit = async () => {
    try {
      setLoading(true);
      await onConfirm(companyIds);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) {
      getCompanies({ page: 1, size: 10000, status: 0 }).then(({ data }) => {
        setCompanies(data.data.rows);
      });
    }
  }, [open]);

  return (
    <Modal
      title='同步组织'
      open={open}
      okButtonProps={{ loading }}
      onOk={submit}
      onClose={onCancel}
      onCancel={onCancel}
      afterClose={() => setCompanyIds([])}
    >
      <Select
        style={{ width: '100%', margin: '16px 0' }}
        value={companyIds}
        placeholder='选择组织'
        mode='multiple'
        fieldNames={{ value: 'companyId', label: 'companyName' }}
        options={companies}
        onChange={setCompanyIds}
        filterOption={(input: string, opt) => {
          return opt?.companyName.includes(input);
        }}
      />
    </Modal>
  );
};

export default SyncCompanyModal;
