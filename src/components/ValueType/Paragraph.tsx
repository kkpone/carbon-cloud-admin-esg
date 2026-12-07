import { Typography, Input } from 'antd';
import type { ProRenderFieldPropsType } from '@ant-design/pro-components';

const { Paragraph: AntdParagraph } = Typography;

export const Paragraph: ProRenderFieldPropsType = {
  render: (text, record) => {
    const { fieldProps } = record;
    return <AntdParagraph {...fieldProps}>{text}</AntdParagraph>;
  },
  renderFormItem: (_, { fieldProps }) => {
    return <Input {...fieldProps} />;
  },
};
