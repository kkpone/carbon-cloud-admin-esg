/**
 * @file 添加、编辑 通知公告 表单
 */
import { FormInstance } from 'antd';

import { cloneDeep } from 'lodash-es';
import { ConfigItemType } from '@/components/Form';
import { time1, time2, time3 } from '.';
import { Dicts } from '@/views/emission/utils/index-type';
import { NotificationRow } from '@/api/saas/type';
import { PublishTypeData } from '../type';

export const NotificationCalculate = (
  form: FormInstance<NotificationRow>,
  initFormData: ConfigItemType[],
  noticeTypeData: Dicts[],
  publishTypeData?: PublishTypeData,
) => {
  const initData = cloneDeep(initFormData);
  /**
   * 展示类型
   */
  const isShowType = form.getFieldValue('showType');
  /**
   * 发布类型
   */
  const isPublishType = form.getFieldValue('publishType');

  let newFormData: ConfigItemType[] = [];

  initData?.forEach(item => {
    const newItem = item;
    newFormData.push(item);
    // 通知类型
    if (item.name === 'type') {
      (newItem.customProps as { options: Dicts[] }).options = noticeTypeData;
    }
    // 展示类型
    if (item.name === 'showType') {
      if (isShowType === '2') {
        newFormData = [
          ...newFormData,
          ...time1({
            disabled: item.customProps?.disabled,
            className: item.customProps?.className,
          }),
        ];
      }
      if (isShowType === '3') {
        newFormData = [
          ...newFormData,
          ...time2({
            disabled: item.customProps?.disabled,
            className: item.customProps?.className,
          }),
        ];
      }
    }
    // 发布类型
    if (item.name === 'publishType') {
      if (isPublishType === '2') {
        newFormData = [
          ...newFormData,
          ...time3({
            disabled: item.customProps?.disabled,
            className: item.customProps?.className,
          }),
        ];
      }
    }
    // 发布者
    if (item.name === 'publish' && newItem.customProps) {
      newItem.customProps.options = publishTypeData?.notice_publish;
    }
  });

  return newFormData;
};
