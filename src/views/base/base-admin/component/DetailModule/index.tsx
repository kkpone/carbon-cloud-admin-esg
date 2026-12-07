/**
 * @file 组织、员工 modal
 */

import { Modal, ModalProps, Table } from 'antd';
import { FC, useEffect, useMemo, useState } from 'react';
import { getUserCompanys, queryCompanyUsers } from '@/api/saas';
import { CompanyUsers, UserCompanysRow } from '@/api/saas/type';
import { useIndexColumn } from '@/views/emission/utils/columns';
import { organizationColumn, userColumns } from './utils/columns';

export type ModalDetailProps = {
  type: 'user' | 'organization';
  /**
   * 组织id 或者 用户id
   */
  searchId: string | number;
} & ModalProps;

type Page = {
  current: number;
  pageSize: number;
  total: number;
};

export const DetailModal: FC<ModalDetailProps> = ({
  type,
  searchId,
  ...modalProps
}) => {
  const [page, setPage] = useState<Page>({
    current: 1,
    pageSize: 10,
    total: 0,
  });
  const indexColumn = useIndexColumn<any>((page.current - 1) * page.pageSize);

  const column = useMemo(() => {
    if (type === 'organization') {
      return userColumns<any>();
    }
    return organizationColumn<any>();
  }, [type]);

  const [dataSource, setDataSource] = useState<
    (UserCompanysRow | CompanyUsers)[]
  >([]);

  const getDataSource = ({ current, pageSize }: Omit<Page, 'total'>) => {
    if (type === 'user') {
      getUserCompanys({ userId: searchId, page: current, size: pageSize }).then(
        ({ data }) => {
          const rows = data?.data?.rows || [];
          setDataSource(rows);
          setPage({ ...page, total: data?.data?.total || 0 });
        },
      );
    } else {
      queryCompanyUsers({
        page: current,
        size: pageSize,
        companyId: `${searchId}`,
      }).then(({ data }) => {
        const rows = data?.data?.rows || [];
        setDataSource(rows);
        setPage({ ...page, total: data?.data?.total || 0 });
      });
    }
  };

  useEffect(() => {
    getDataSource(page);
  }, [type, page.current, page.pageSize]);
  return (
    <Modal {...modalProps} footer={null} width={800}>
      <Table
        columns={[...indexColumn, ...column]}
        dataSource={dataSource}
        pagination={{
          ...page,
          onChange(current, pageSize) {
            setPage({ ...page, current, pageSize });
          },
        }}
      />
    </Modal>
  );
};
