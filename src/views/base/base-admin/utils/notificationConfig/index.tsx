import { ColumnType } from 'antd/es/table';
import {
  DatePicker,
  DatePickerProps,
  Input,
  Radio,
  RadioGroupProps,
  Select,
  SelectProps,
} from 'antd';
import moment, { Moment } from 'moment';

import { useEffect, useState } from 'react';
import classNames from 'classnames';
import { NotificationRow } from '@/api/saas/type';
import { SearchFormItem } from '@/views/components/SearchForm';
import { Dicts } from '@/views/emission/utils/index-type';
import { ConfigItemType } from '@/components/Form';
import { listALLByDictTypeBatch } from '@/api/api';
import { PublishTypeData } from '../type';
import style from './form.module.less';
import { EditorProps, MyEditor } from '@/components/RichEditor';
import dayjs from 'dayjs';

/**
 * 通知公告table 搜索区域
 */
export const notificatHearderSerachItem = (
  optionData: Dicts[],
): SearchFormItem[] => [
  {
    name: 'type',
    label: '通知类型',
    render: (
      <Select
        options={optionData}
        fieldNames={{
          label: 'dictLabel',
          value: 'dictValue',
        }}
      />
    ),
  },
];
/**
 *
 */
function disabledDate(current: Moment) {
  // Can not select days before today and today
  return current && current.diff(Date.now()) <= 0;
}

const pickerWrapperCol = { span: 10 };
type TimePickerProps = {
  disabled: boolean;
  className?: string;
};
export const time1 = ({ disabled, className }: TimePickerProps) => [
  {
    type: DatePicker,
    label: '',
    name: 'endTime',
    wrapperCol: pickerWrapperCol,
    className: style.pickerItem,
    rules: [
      {
        required: true,
        message: '必填',
      },
    ],
    customProps: {
      disabledDate,
      disabled,
      className,
      placeholder: '弹窗截止时间',
      showTime: true,
    } as DatePickerProps,
  },
];
export const time2 = ({ disabled, className }: TimePickerProps) => [
  {
    type: DatePicker.RangePicker,
    label: '',
    name: 'startTime',
    className: style.pickerItem,
    wrapperCol: pickerWrapperCol,
    rules: [
      {
        required: true,
        message: '必填',
      },
    ],
    customProps: {
      disabledDate,
      disabled,
      className,
      showTime: true,
    } as DatePickerProps,
  },
];
export const time3 = ({ disabled, className }: TimePickerProps) => [
  {
    type: DatePicker,
    label: '',
    name: 'pubTime',
    wrapperCol: pickerWrapperCol,
    className: style.pickerItem,
    rules: [
      {
        required: true,
        message: '必填',
      },
    ],
    customProps: {
      disabledDate,
      disabled,
      className,
      showTime: true,
    } as DatePickerProps,
  },
];
/** 展示类型 */
export const showTypeOptions = [
  { label: '普通通知', value: '1' },
  { label: '弹窗通知', value: '2' },
  { label: '滚动通知', value: '3' },
];

export const publishTypeOptions = [
  { label: '即时发布', value: '1' },
  { label: '定时发布', value: '2' },
];

/** 发布状态 1已发布、0未发布 */
export const publishStatus = {
  '1': '已发布',
  '0': '未发布',
};

/**
 * @description 通知公告table Cloumns
 */
export const notificatCloumns = (): ColumnType<NotificationRow>[] => [
  { title: '通知标题', dataIndex: 'title' },
  { title: '通知类型', dataIndex: 'type' },
  {
    title: '展示类型',
    dataIndex: 'showType',
    render: text => showTypeOptions?.find(t => t.value === text)?.label || text,
  },
  {
    title: '发布状态',
    dataIndex: 'publishStatus',
    render: text => publishStatus?.[text as keyof typeof publishStatus] || text,
  },
  { title: '发布时间', dataIndex: 'publishTime' },
  { title: '发布者', dataIndex: 'publish' },
  { title: '创建者', dataIndex: 'createBy' },
  { title: '创建时间', dataIndex: 'createTime' },
];

export const formDefaultLabelCol = {
  md: { span: 4 },
  lg: { span: 3 },
  xl: { span: 2 },
};
const inputAndSelectCol = { span: 10 };
const radioCol = {
  wrapperCol: { span: 14 },
  labelCol: Object.fromEntries(
    Object.entries(formDefaultLabelCol).map(([k, v]) => [
      k,
      { span: v.span * 2 },
    ]),
  ),
};
/**
 * 通知公告form表单
 */
export const notificatFormItemConfig = ({
  isReadOnly,
  isDisable,
}: Record<'isReadOnly' | 'isDisable', boolean>): ConfigItemType[] => {
  const editDisableType = ['showType', 'publishType'];
  const moreProps = (type: string) => ({
    className: classNames({ [style.readOnly]: isReadOnly }),
    disabled: isReadOnly || (isDisable && editDisableType.includes(type)),
    'aria-label': type,
  });
  return [
    {
      type: Select,
      label: '通知类型',
      name: 'type',
      wrapperCol: inputAndSelectCol,
      rules: [
        {
          required: true,
          message: '必填',
        },
      ],
      customProps: {
        fieldNames: {
          label: 'dictLabel',
          value: 'dictValue',
        },
        placeholder: '通知类型',
        ...moreProps('type'),
      } as SelectProps,
    },
    {
      type: Input,
      label: '标题',
      name: 'title',
      wrapperCol: inputAndSelectCol,
      rules: [
        {
          required: true,
          message: '必填',
        },
      ],
      customProps: {
        allowClear: true,
        maxlength: 40,
        placeholder: '标题',
        ...moreProps('title'),
      },
    },
    {
      type: Radio.Group,
      label: '展示类型',
      className: style.radioItem,
      name: 'showType',
      ...radioCol,
      rules: [
        {
          required: true,
          message: '必填',
        },
      ],
      customProps: {
        options: showTypeOptions,
        defaultValue: '1',
        ...moreProps('showType'),
      } as RadioGroupProps,
    },
    {
      type: Radio.Group,
      label: '发布类型',
      name: 'publishType',
      className: style.radioItem,
      ...radioCol,
      rules: [
        {
          required: true,
          message: '必填',
        },
      ],
      customProps: {
        options: publishTypeOptions,
        defaultValue: '1',
        ...moreProps('publishType'),
      } as RadioGroupProps,
    },
    {
      type: Select,
      label: '发布者',
      name: 'publish',
      wrapperCol: inputAndSelectCol,
      rules: [
        {
          required: true,
          message: '必填',
        },
      ],
      customProps: {
        fieldNames: {
          label: 'dictLabel',
          value: 'dictValue',
        },
        ...moreProps('publish'),
        placeholder: '发布者',
      } as SelectProps,
    },
    {
      type: MyEditor,
      label: '通知内容',
      name: 'content',
      colSize: 24,
      rules: [
        {
          required: true,
          message: '必填',
        },
      ],
      showValue: true,
      customProps: {
        ...moreProps('content'),
        wrapperClass: style.editor,
        readOnly: moreProps('content').disabled,
      } as EditorProps,
    },
  ];
};

/**
 * 获取通知类型枚举值类型
 */
export const useGetNotification = () => {
  const [noticeTypeData, setNoticeTypeData] = useState<Dicts[]>();
  const getNotificationSelectType = async () => {
    const res = await listALLByDictTypeBatch({ dictTypes: 'notice_type' });
    setNoticeTypeData(res?.data?.data?.notice_type);
  };
  useEffect(() => {
    getNotificationSelectType();
  }, []);
  return { noticeTypeData };
};

/**
 * 获取发布者枚举值类型
 */
export const useGetMessagePublish = () => {
  const [publishTypeData, setPublishTypeData] = useState<PublishTypeData>();
  const getMessagePublishSelectType = async () => {
    const res = await listALLByDictTypeBatch<PublishTypeData>({
      dictTypes: 'notice_publish',
    });
    setPublishTypeData(res?.data?.data);
  };
  useEffect(() => {
    getMessagePublishSelectType();
  }, []);
  return { publishTypeData };
};
