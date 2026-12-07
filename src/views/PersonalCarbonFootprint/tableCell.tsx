import React, { useContext, useState, useEffect, useRef } from 'react';
import { Table, Input, Popconfirm, Form, Button } from 'antd';
import { FormInstance } from 'antd/lib/form';
import { AppContact } from './subject';
import VerifyUtils from '@/utils/verifty';

const EditableContext = React.createContext<FormInstance<any> | null>(null);

interface Item {
  key: string;
  name: string;
  age: string;
  address: string;
}

interface EditableRowProps {
  index: number;
}

const EditableRow: React.FC<EditableRowProps> = ({ index, ...props }) => {
  const [form] = Form.useForm();
  return (
    <Form form={form} component={false}>
      <EditableContext.Provider value={form}>
        <tr {...props} />
      </EditableContext.Provider>
    </Form>
  );
};

interface EditableCellProps {
  title: React.ReactNode;
  editable: boolean;
  children: React.ReactNode;
  dataIndex: keyof Item;
  record: Item;
  handleSave: (record: Item) => void;
}

const EditableCell: React.FC<EditableCellProps> = ({
  title,
  editable,
  children,
  dataIndex,
  record,
  handleSave,
  ...restProps
}) => {
  const [editing, setEditing] = useState(false);
  const inputRef = useRef<any>(null);
  const form = useContext(EditableContext)!;
  useEffect(() => {
    if (editing) {
      inputRef.current!.focus();
    }
  }, [editing]);
  const toggleEdit = () => {
    setEditing(!editing);
    form.setFieldsValue({ [dataIndex]: record[dataIndex] });
    console.log('error');
  };

  const save = async () => {
    try {
      const values = await form.validateFields();

      toggleEdit();
      handleSave({ ...record, ...values });
    } catch (errInfo) {
      console.log('Save failed:', errInfo);
    }
  };

  let childNode = children;
  if (editable) {
    childNode = editing ? (
      <Form.Item
        style={{ margin: 0 }}
        name={dataIndex}
        rules={[
          () => ({
            validator(rule, value) {
              if (title === '内容') {
                if (value.length > 5) {
                  return Promise.reject(new Error('最多可输入60个字符'));
                }
                if (value === '') {
                  return Promise.reject(new Error('内容不允许为空'));
                }
                return Promise.resolve();
              }
              const test = /^\d{1,12}$|^\d{1,12}[.]\d{1,10}$/;
              if (Number.isNaN(value)) {
                return Promise.reject(new Error('请输入数字'));
              }
              if (!test.test(value)) {
                return Promise.reject(
                  new Error('最大可输入999999999999.9999999999'),
                );
              }
              return Promise.resolve();
            },
          }),
        ]}
      >
        <Input ref={inputRef} onPressEnter={save} onBlur={save} />
      </Form.Item>
    ) : (
      <div
        className='editable-cell-value-wrap'
        style={{ paddingRight: 24 }}
        onClick={toggleEdit}
      >
        {children}
      </div>
    );
  }

  return <td {...restProps}>{childNode}</td>;
};

type EditableTableProps = Parameters<typeof Table>[0];

interface DataType {
  key: React.Key;
  name: string;
  age: string;
  address: string;
}

// interface EditableTableState {
//   dataSource: DataType[];
//   count: number;
// }

type ColumnTypes = Exclude<EditableTableProps['columns'], undefined>;
interface editTable {
  handleEdit: (e: any) => void;
}
export const EditableTable = (Props: editTable) => {
  const { tablelist, setTableList, codeindex } = useContext(AppContact);
  const handleDelete = (e: { key?: React.Key; optionsCode?: any }) => {
    setTableList((s: any) => {
      const list: any[] = [...s];
      list.forEach((item: any, index: number) => {
        if (item.optionsCode === e.optionsCode) {
          list.splice(index, 1);
        }
      });
      if (list.length > 0) {
        list.forEach((item: any, index: number) => {
          // eslint-disable-next-line
          item.optionsCode = codeindex[index];
        });
      }
      return list;
    });
    VerifyUtils.Toast('info', '删除成功');
  };

  const [columns] = useState([
    {
      title: '选项',
      dataIndex: 'optionsCode',
      width: '75px',
    },
    {
      title: '内容',
      dataIndex: 'content',
      width: 400,
      editable: false,
    },
    {
      title: '活动数据',
      dataIndex: 'activity',
      width: 300,
      editable: false,
    },
    {
      title: (
        <span>
          排放因子（kgCO<sub>2</sub>e/活动数据单位）
        </span>
      ),
      dataIndex: 'divisor',
      width: 300,
      editable: false,
    },
    {
      title: '操作',
      dataIndex: 'operation',
      width: 200,
      render: (_: any, record: { key: React.Key }, index: number) => {
        return (
          <>
            <Button type='link' onClick={() => Props.handleEdit(record)}>
              编辑
            </Button>
            {index < 2 ? (
              ''
            ) : (
              <Popconfirm
                title='删除后不可恢复，是否删除该选项？'
                okText='确认'
                cancelText='取消'
                onConfirm={() => handleDelete(record)}
              >
                <Button type='link' danger>
                  删除
                </Button>
              </Popconfirm>
            )}
          </>
        );
      },
    },
  ]);

  const components = {
    body: {
      row: EditableRow,
      cell: EditableCell,
    },
  };

  const handleSave = (row: DataType) => {
    const newData = [...tablelist];
    const index = newData.findIndex(item => row.key === item.key);
    const item = newData[index];
    newData.splice(index, 1, {
      ...item,
      ...row,
    });
    console.log('888', newData, item, '最新的===', row);
    setTableList(newData);
  };
  const realColumns = columns.map(col => {
    if (!col.editable) {
      return col;
    }
    return {
      ...col,
      onCell: (record: DataType) => ({
        record,
        editable: col.editable,
        dataIndex: col.dataIndex,
        title: col.title,
        handleSave,
      }),
    };
  });
  return (
    <div style={{ width: '100%', padding: '0 15px' }}>
      <Table
        components={components}
        rowClassName={() => 'editable-row'}
        bordered
        pagination={false}
        dataSource={tablelist}
        columns={realColumns as ColumnTypes}
      />
    </div>
  );
};

// class EditableTable extends React.Component<
//   EditableTableProps,
//   EditableTableState
// > {
//   columns: (ColumnTypes[number] & { editable?: boolean; dataIndex: string })[];

//   constructor(props: EditableTableProps) {
//     super(props);

//     this.columns = this.state = {
//       dataSource: [
//         {
//           key: '0',
//           name: 'Edward King 0',
//           age: '32',
//           address: 'London, Park Lane no. 0',
//         },
//         {
//           key: '1',
//           name: 'Edward King 1',
//           age: '32',
//           address: 'London, Park Lane no. 1',
//         },
//       ],
//       count: 2,
//     };
//   }

//   handleDelete = (key: React.Key) => {
//     const dataSource = [...this.state.dataSource];
//     this.setState({ dataSource: dataSource.filter(item => item.key !== key) });
//   };

//   handleAdd = () => {
//     const { count, dataSource } = this.state;
//     const newData: DataType = {
//       key: count,
//       name: `Edward King ${count}`,
//       age: '32',
//       address: `London, Park Lane no. ${count}`,
//     };
//     this.setState({
//       dataSource: [...dataSource, newData],
//       count: count + 1,
//     });
//   };

//   handleSave = (row: DataType) => {
//     const newData = [...this.state.dataSource];
//     const index = newData.findIndex(item => row.key === item.key);
//     const item = newData[index];
//     newData.splice(index, 1, {
//       ...item,
//       ...row,
//     });
//     this.setState({ dataSource: newData });
//   };

//   render() {
//     const { dataSource } = this.state;
//     const components = {
//       body: {
//         row: EditableRow,
//         cell: EditableCell,
//       },
//     };
//     const columns = this.columns.map(col => {
//       if (!col.editable) {
//         return col;
//       }
//       return {
//         ...col,
//         onCell: (record: DataType) => ({
//           record,
//           editable: col.editable,
//           dataIndex: col.dataIndex,
//           title: col.title,
//           handleSave: this.handleSave,
//         }),
//       };
//     });
//     return (
//       <div>
//         <Button
//           onClick={this.handleAdd}
//           type='primary'
//           style={{ marginBottom: 16 }}
//         >
//           Add a row
//         </Button>
//         <Table
//           components={components}
//           rowClassName={() => 'editable-row'}
//           bordered
//           dataSource={dataSource}
//           columns={columns as ColumnTypes}
//         />
//       </div>
//     );
//   }
// }

// ReactDOM.render(<EditableTable />, mountNode);
