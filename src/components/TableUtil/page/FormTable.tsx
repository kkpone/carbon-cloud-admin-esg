import { Table, TableProps } from 'antd';
import { ColumnsType } from 'antd/lib/table';
import { useEffect, useState } from 'react';
import { variableData } from '../config/variable';
import { changeTableColumsNoText, getIndexTableColums } from '../util';

/**
 * 表单中内嵌表格只需要展示即可
 * @returns
 */
const FormTable = <T extends Record<any, any>>(props: TableProps<T>) => {
  const { rowKey = 'id', dataSource = [], columns = [] } = props;
  const [newColumns, setNewColumns] = useState<ColumnsType<T>>(columns);
  /** 添加表头的所有序号，规定序号的key或者dataIndex必须得是index */
  const initColums = () => {
    const backColums = getIndexTableColums<T>(columns, 1, 100); // 先将下标统一处理带序号递增的
    const changeColums = changeTableColumsNoText(
      backColums,
      variableData.noText,
    ); // 处理表格数据未返回值，统一处理成 '-'
    setNewColumns(changeColums);
  };

  useEffect(() => {
    initColums();
  }, []);
  return (
    <div>
      <Table<T>
        scroll={{ x: 1100 }}
        columns={newColumns}
        rowKey={rowKey}
        dataSource={dataSource}
        pagination={false}
      />
    </div>
  );
};

export default FormTable;
