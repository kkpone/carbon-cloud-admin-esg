/**
 * @file 添加、编辑、详情 通知公告 表单
 */
import { Form } from 'antd';
import moment from 'dayjs';
import { compact } from 'lodash-es';
import { useEffect, useMemo, useState } from 'react';
import { useHistory } from 'react-router-dom';

import {
  AddType,
  apiAddNotificationList,
  apiAddNotificationEdit,
  apiAddNotificationDetail,
} from '@/api/saas';
import ResizeForm, { ConfigItemType } from '@/components/Form';
import { FormActions } from '@/components/FormActions';
import { RouteMaps } from '@/router';
import { Toast } from '@/utils/verifty';

import {
  formDefaultLabelCol,
  notificatFormItemConfig,
  useGetMessagePublish,
  useGetNotification,
} from '../../utils/notificationConfig';
import style from '../../utils/notificationConfig/form.module.less';
import { NotificationCalculate } from '../../utils/notificationConfig/notificationForm';

const AddNotificationPage = () => {
  const [notificatForm] = Form.useForm();
  const [newFormData, setNewFormData] = useState<ConfigItemType[]>([]);
  const { noticeTypeData } = useGetNotification();
  const { publishTypeData } = useGetMessagePublish();
  const [publishStatus, setPublishStatus] = useState(0);
  const history = useHistory();

  const isReadOnly = history.location.pathname.includes(
    RouteMaps.notificationDetail,
  );
  const isDisable = useMemo(
    () =>
      history.location.pathname.includes(RouteMaps.notificationEdit) &&
      publishStatus === 1,
    [publishStatus],
  );
  // 初始通知公告form数据
  const initFormData = notificatFormItemConfig({ isReadOnly, isDisable });

  const id = new URLSearchParams(window.location.search).get('id') || '';
  /**
   * 渲染form
   */
  const getRenderInitForm = () => {
    setNewFormData([
      ...NotificationCalculate(
        notificatForm,
        initFormData,
        noticeTypeData || [],
        publishTypeData,
      ),
    ]);
  };
  useEffect(() => {
    if (id) {
      apiAddNotificationDetail({ id }).then(res => {
        const data = res?.data?.data;
        if (data) {
          notificatForm.setFieldsValue({
            ...data,
            startTime: data.startTime && [
              moment(data.startTime),
              moment(data.endTime),
            ],
            endTime: data.endTime && moment(data.endTime),
            pubTime: data.pubTime && moment(data.pubTime),
          });
          setPublishStatus(+data?.publishStatus || 0);
        }
      });
    }
  }, []);
  useEffect(() => {
    getRenderInitForm();
  }, [noticeTypeData, publishTypeData]);
  return (
    <div className={style.wrapper}>
      <Form
        className={style.form}
        labelCol={formDefaultLabelCol}
        form={notificatForm}
        onFieldsChange={changedFields => {
          const changeNamepath = changedFields[0].name;
          if (
            ['publishType', 'showType'].some(
              name =>
                typeof changeNamepath === 'object' &&
                changeNamepath.includes(name),
            )
          ) {
            getRenderInitForm();
          }
        }}
      >
        <ResizeForm config={newFormData} value={notificatForm} />

        <FormActions
          className={style.actions}
          buttons={compact([
            !isReadOnly && {
              title: '保存',
              type: 'primary',
              onClick: async () => {
                notificatForm
                  .validateFields()
                  .then((valid: AddType) => {
                    let startTime = '';
                    let endTime = '';
                    if (valid.startTime?.length) {
                      startTime = moment(valid.startTime[0]).format(
                        'YYYY-MM-DD HH:mm:ss',
                      );
                      endTime = moment(valid.startTime[1]).format(
                        'YYYY-MM-DD HH:mm:ss',
                      );
                    } else {
                      endTime = moment(valid.endTime).format(
                        'YYYY-MM-DD HH:mm:ss',
                      );
                    }
                    const api = id
                      ? apiAddNotificationEdit
                      : apiAddNotificationList;
                    api({
                      ...valid,
                      endTime,
                      startTime,
                      pubTime:
                        valid.pubTime &&
                        moment(valid.pubTime).format('YYYY-MM-DD HH:mm:ss'),
                      id,
                    }).then(({ data }) => {
                      if (data.code === 200) {
                        Toast('success', '操作成功');
                        history.go(-1);
                      }
                    });
                  })
                  .catch(err => {
                    console.warn(err);
                  });
              },
            },
            { title: '取消', onClick: async () => history.goBack() },
          ])}
        />
      </Form>
    </div>
  );
};
export default AddNotificationPage;
