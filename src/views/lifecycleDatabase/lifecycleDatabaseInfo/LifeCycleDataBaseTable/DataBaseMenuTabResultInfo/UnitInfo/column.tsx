import { Space, Tag } from 'antd';

export const unitColumns: any[] = [
  {
    title: '单位名称',
    dataIndex: 'name',
    ellipsis: true,
    render: (text: string, record: any) => (
      <Space>
        {text}
        {record?.isReference && <Tag color='green'>参考单位</Tag>}
      </Space>
    ),
  },
  { title: '单位转换值', ellipsis: true, dataIndex: 'meanValue' },
  { title: '公式', ellipsis: true, dataIndex: 'formula' },
  { title: '单位描述', ellipsis: true, dataIndex: 'generalComment' },
];
