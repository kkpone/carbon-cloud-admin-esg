/**
 * 场景管理 --- 编辑和查看
 * @returns
 */
import { Button, Form, FormProps, message } from 'antd';
import { useEffect, useState } from 'react';
import { useHistory, useLocation } from 'react-router-dom';
import FormItemUtil from '@/components/FormUtil/FormItemUtil';
import { formPropsInit } from '@/components/FormUtil/util';
import { SceneManagementFormItem } from './formModel';
import {
  sceneManagementDetailLoaction,
  SceneManagementItemSub,
  sceneManagementTableItem,
} from './type';
import {
  ApiSceneManagementdListGetInfo,
  ApiSceneManagementdListPostForm,
} from './service';
import '../index.less';

const SceneManagementDetail = () => {
  const location = useLocation<sceneManagementDetailLoaction>();
  /**是否查看 */
  const [isFind] = useState(location.state.status === 'detail');
  const [isEdit] = useState(location.state.status === 'edit');
  const [listInfo, setListInfo] = useState<sceneManagementTableItem>();
  const [SceneManagementDetailForm] = Form.useForm();
  const history = useHistory<sceneManagementDetailLoaction>();
  const formProps: FormProps = {
    ...formPropsInit(),
    form: SceneManagementDetailForm,
    layout: 'vertical',
    labelCol: { span: 24 },
    wrapperCol: { span: 24 },
  };
  /** 提交表单 */
  const subSceneForm = () => {
    if (!listInfo) return;
    SceneManagementDetailForm.validateFields().then(async () => {
      const formData: SceneManagementItemSub =
        SceneManagementDetailForm.getFieldsValue();
      formData.id = listInfo.id;
      formData.sceneType = listInfo.sceneType;
      delete formData.sceneTypeName;
      const res = await ApiSceneManagementdListPostForm(formData);
      if (res.data.code === 200) {
        message.success('编辑成功');
        history.goBack();
      } else {
        message.error(res.data.msg);
      }
    });
  };
  /** 初始化 */
  const init = async () => {
    const res = await ApiSceneManagementdListGetInfo({ id: location.state.id });
    res.data.data && setListInfo(res.data.data);
    const resData = res.data.data;
    const name = ['默认', '小任务', '自定义'];
    SceneManagementDetailForm.setFieldsValue({
      sceneTypeName: name[resData.sceneType],
      sceneType: resData.sceneType,
      sceneName: resData.sceneName,
      rate: resData.rate,
    });
  };
  useEffect(() => {
    init();
  }, []);
  return (
    <div className='bossCarbonAccount'>
      <FormItemUtil
        antdFormProps={formProps}
        formItems={SceneManagementFormItem(isEdit)}
      />
      <div className='footerbtn'>
        <Button
          style={{ marginRight: 20 }}
          onClick={() => {
            history.go(-1);
          }}
        >
          返回
        </Button>
        {!isFind && (
          <Button type='primary' onClick={subSceneForm}>
            提交
          </Button>
        )}
      </div>
    </div>
  );
};

export default SceneManagementDetail;
