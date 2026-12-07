/**
 * @file 再生塑料 模型管理 新建模型 编辑
 */
import { useEffect, useState } from 'react';
import { Button, Form } from 'antd';
import { useForm } from 'antd/es/form/Form';
import { useHistory } from 'react-router-dom';
import { generatorTreeKey, MsgList, treeDataSplit } from './indexJson';
import './index.scss';
import {
  classifyModelProcessadd,
  classifyModelProcessqueryByTreeLca,
  classifyqueryByPageindustryId,
  queryByPage,
} from '@/api/api';
import VerifyUtils from '@/utils/verifty';
import {
  DefaultModule,
  DefaultProcessModel,
  IndustryQueryByPage,
} from '@/api/saas/plastic/type';

function ProductAddEdit() {
  const [showlist, setShowList] = useState(false);
  const [form] = useForm();
  const history = useHistory();
  const [Industry, setIndustry] = useState<IndustryQueryByPage[]>([]);
  const [hasProcesseslist, sethasProcesseslist] = useState<any[]>([]);
  // 分类名称显示及列表
  const [selectDetails, setSelectDetail] = useState({
    show: true,
    list: [],
  });
  // 适用模块显示及列表以及lca相关
  const [selectModel, setSelectModel] = useState<{
    show: boolean;
    list: DefaultModule[];
    treeData: DefaultProcessModel[];
    treeDatas: any[];
  }>({
    show: true,
    list: [],
    treeDatas: [],
    treeData: [],
  });
  const unique = (arr: any) => {
    const res = new Map();
    // eslint-disable-next-line
    return arr.filter(
      // eslint-disable-next-line
      (arr: { modelId: string | number }) =>
        !res.has(arr.modelId) && res.set(arr.modelId, 1),
    );
  };
  const initpagelist = () => {
    queryByPage({ page: 1, size: 10 }).then(res => {
      if (res.data?.code && res.data?.code !== 200)
        VerifyUtils.Toast('info', res.data.msg);
      else {
        setIndustry(res.data.data);
        setShowList(true);
      }
    });
  };
  const selectDeatil = (type: string, val: string, val1: string | number) => {
    if (type === 'industryId') {
      classifyqueryByPageindustryId({
        // eslint-disable-next-line
        industryId: val,
        page: 1,
        size: 100,
      }).then(res => {
        // @ts-ignore
        if (res.data.code && res.data.code !== 200) {
          // @ts-ignore
          VerifyUtils.Toast('info', res.data.data);
        } else {
          setSelectDetail({
            ...selectDetails,
            show: false,
            // @ts-ignore
            list: res.data.data,
          });
        }
      });
    } else {
      let hisList = '';
      if (history.location.pathname !== '/product/index/addModel') {
        hisList = JSON.parse(sessionStorage.getItem('record') as string).id;
      } else {
        hisList = '';
      }
      classifyModelProcessqueryByTreeLca({
        industryId: val,
        id: hisList,
        classifyId: val1,
      }).then(res => {
        if (res.data.code !== 200 && res.data.code) {
          // @ts-ignore
          VerifyUtils.Toast('info', res.data.data);
        } else {
          const { defaultModules, defaultProcessModels } = res.data.data;
          const defaultProcessModelsList: DefaultProcessModel[] = [];
          if (history.location.pathname === '/product/index/addModel') {
            defaultProcessModels.forEach(element => {
              if (element.delflag !== 1) defaultProcessModelsList.push(element);
            });
          } else {
            defaultProcessModels.forEach(element => {
              if (element.status === 1 || element.delflag !== 1) {
                defaultProcessModelsList.push(element);
              }
            });
          }
          setSelectModel({
            ...selectModel,
            show: false,
            list: defaultModules,
            // @ts-ignore
            treeDatas: treeDataSplit(defaultProcessModelsList, 'del'),
            treeData: defaultProcessModelsList,
          });
        }
      });
    }
  };

  /** 编辑时，获取之前的数据 */
  const getlist = () => {
    const list = JSON.parse(sessionStorage.getItem('record') as string);
    classifyModelProcessqueryByTreeLca({
      industryId: list.industryId,
      // @ts-ignore
      id: list.id,
      classifyId: list.classifyId,
    }).then(res => {
      if (res.data.code && res.data.code !== 200)
        VerifyUtils.Toast('info', res.data.msg);
      else {
        initpagelist();
        selectDeatil('industryId', res.data.data.industryId, '');
        selectDeatil(
          'classifyId',
          res.data.data.industryId,
          res.data.data.classifyId,
        );

        const list = res.data.data.dischargeModels[0].processId.split(
          ',',
        ) as string[];
        const { defaultProcessModels } = res?.data?.data;

        const defaultProcessModelsList: any = [];
        if (history.location.pathname === '/product/index/addModel') {
          defaultProcessModels.forEach(element => {
            if (element.delflag !== 1) defaultProcessModelsList.push(element);
          });
        } else {
          defaultProcessModels.forEach(element => {
            if (element.status === 1 || element.delflag !== 1) {
              defaultProcessModelsList.push(element);
            }
          });
        }
        // 选中的阶段
        const hasProcessesValues = defaultProcessModels
          ?.filter(m => list.includes(`${m.modelId}`))
          ?.map(m => generatorTreeKey(m));
        sethasProcesseslist(hasProcessesValues);

        form.setFieldsValue({
          ...res.data.data,
          hasProcesses: hasProcessesValues,
        });
        setShowList(true);
      }
    });
  };

  const checkTree = (e: any) => {
    const val = form.getFieldsValue();
    form.setFieldsValue({ ...val, hasProcesses: e });
  };
  useEffect(() => {
    if (history.location.pathname === '/product/index/editModel') {
      getlist();
    } else {
      initpagelist();
    }
  }, []);
  return (
    <div style={{ width: '100%' }} className='addProduct'>
      <div>基本信息</div>
      {showlist ? (
        <Form
          labelCol={{ span: 2 }}
          form={form}
          onFieldsChange={e => {
            // @ts-ignore
            if (e[0].name[0] === 'industryId') {
              // eslint-disable-next-line
              selectDeatil('industryId', e[0].value, '');
              // @ts-ignore
            } else if (e[0].name[0] === 'classifyId') {
              const val = form.getFieldsValue();
              selectDeatil('classifyId', val.industryId, val.classifyId);
            }
          }}
          onFinish={
            () => {
              const val = form.getFieldsValue();
              const arr: DefaultProcessModel[] = [];
              const resarr: any[] = [];
              // eslint-disable-next-line
              val.hasProcesses.forEach((tem: string | number) => {
                selectModel.treeData.forEach(item => {
                  if (generatorTreeKey(item) === tem) {
                    arr.push(item);
                  }
                });
              });
              arr.forEach(tem => {
                selectModel.treeData.forEach(item => {
                  if (
                    tem.parentId === item.modelId ||
                    tem.grandpaId === item.modelId
                  ) {
                    resarr.push(item);
                  }
                });
              });
              const industringName = Industry.filter(
                item => item.industryId === form.getFieldsValue().industryId,
              );
              const classifyName: any = selectDetails.list.filter(
                (item: { classifyId: string | number }) =>
                  item.classifyId === form.getFieldsValue().classifyId,
              );
              const moduleName: any[] = [];
              form
                .getFieldsValue()
                .hasModuleIds.forEach((atem: number | string) => {
                  selectModel.list.forEach(
                    (item: {
                      moduleId: string | number;
                      moduleName: number | string;
                    }) => {
                      if (atem === item.moduleId)
                        moduleName.push(item.moduleName);
                    },
                  );
                });
              const historypath = history.location.pathname;
              const editid = JSON.parse(
                sessionStorage.getItem('record') as string,
              )?.id;
              // eslint-disable-next-line
              const arrlist: any = {
                industryId: form.getFieldsValue().industryId,
                industryName: industringName[0]?.industryName,
                classifyId: form.getFieldsValue().classifyId,
                classifyName: classifyName[0].classifyName,
                hasModuleIds: form.getFieldsValue().hasModuleIds,
                hasProcesses: unique(arr.concat(resarr)),
                moduleName: moduleName.join(','),
                feignId:
                  historypath === '/product/index/editModel' ? editid : null,
              };

              classifyModelProcessadd({ ...arrlist }).then((res: any) => {
                if (res.data.code && res.data.code !== 200)
                  VerifyUtils.Toast('info', res.data.data);
                else {
                  VerifyUtils.Toast('success', res.data.msg);
                  if (arrlist.feignId === null) {
                    sessionStorage.setItem(
                      'record',
                      JSON.stringify(res.data.data),
                    );
                    history.push(
                      '/product/index/ProcessFlowConfiguration/Edit',
                    );
                  } else {
                    history.push('/product/index');
                  }
                }
              });
            }
            //
          }
        >
          {MsgList(
            Industry,
            selectDetails,
            selectModel,
            checkTree,
            hasProcesseslist,
          ).map(item => {
            return (
              <Form.Item rules={item.rules} label={item.name} name={item.label}>
                {item.renders}
              </Form.Item>
            );
          })}
          <Form.Item className='saveBtn'>
            <Button className='saveButton' htmlType='submit' type='primary'>
              {history.location.pathname === '/product/index/editModel'
                ? '保存'
                : '下一步'}
            </Button>
          </Form.Item>
        </Form>
      ) : (
        ''
      )}
    </div>
  );
}
export default ProductAddEdit;
