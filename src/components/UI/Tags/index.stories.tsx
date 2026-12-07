/*
 * @@description:
 * @Author: 李星辰 xingchen@carbonstop.net
 * @Date: 2022-08-14 18:12:34
 * @LastEditors: 李星辰 xingchen@carbonstop.net
 * @LastEditTime: 2023-02-06 18:22:10
 */
import { DiffOutlined } from '@ant-design/icons';
import { ComponentMeta, ComponentStory } from '@storybook/react';
import { BaseTagProps, Tags } from '.';

export default {
  title: '标签/标签',
  component: Tags,
} as ComponentMeta<typeof Tags>;

const Template: ComponentStory<typeof Tags> = args => <Tags {...args} />;
export const 基础标签 = Template.bind({});
基础标签.args = {
  color: 'red',
  tagText: '已驳回',
};
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const 图标文本标签: ComponentStory<typeof Tags> = args => (
  <>
    {(
      [
        {
          color: 'orange',
          kind: 'raduis',
          tagText: '进行中',
        },
        {
          color: 'blue',
          kind: 'raduis',
          tagText: '未开始',
        },
        {
          color: 'red',
          kind: 'raduis',
          tagText: '已驳回',
        },
        {
          color: 'default',
          kind: 'raduis',
          tagText: '已取消',
          icon: <DiffOutlined translate={undefined} />,
        },
        {
          color: 'green',
          kind: 'raduis',
          tagText: '已完成',
          icon: <DiffOutlined translate={undefined} />,
        },
      ] as BaseTagProps[]
    ).map(args => (
      <Tags {...args} />
    ))}
  </>
);

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const 特殊标签: ComponentStory<typeof Tags> = args => (
  <>
    {(
      [
        {
          color: 'blue',
          kind: 'badge',
          tagText: 'Bate',
        },
        {
          color: 'red',
          kind: 'badge',
          tagText: 'HOT',
        },
        {
          color: 'green',
          kind: 'badge',
          tagText: 'NEW',
        },
        {
          color: 'orange',
          kind: 'badge',
          tagText: '敬请期待',
        },
      ] as BaseTagProps[]
    ).map(args => (
      <Tags {...args} />
    ))}
  </>
);

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const 可删除标签: ComponentStory<typeof Tags> = args => (
  <>
    {(
      [
        {
          color: 'default',
          tagText: '删除文本',
          closable: true,
          kind: 'delete',
        },
        {
          color: 'default',
          closable: true,
          tagText: '删除文本可能文字有点儿长啊啊',
          kind: 'delete',
        },
      ] as BaseTagProps[]
    ).map(args => (
      <Tags {...args} />
    ))}
  </>
);

export const 自定义添加标签: ComponentStory<typeof Tags> = () => (
  <>
    {(
      [
        {
          color: 'default',
          tagText: '超长标签标签标签标签overlengt',
          closable: true,
          kind: 'overlength',
        },
      ] as BaseTagProps[]
    ).map(args => (
      <Tags {...args} />
    ))}
  </>
);
