import { Button, Form } from 'antd';
import { useContext, useEffect, useMemo, useState } from 'react';
import {
  listALLByDictType,
  listALLByDictTypeData,
  modelMaterialsqueryById,
} from '@/api/api';
import { ModelContact } from '../Content';
import { addLcaMsg, selectAdd } from '../indexJson';
import VerifyUtils from '@/utils/verifty';
import { IconFont } from '@/components/IconFont';

interface Props {
  name: '';
  closeModel: () => void;
}
function ConfigModal(Props: Props) {
  const [form] = Form.useForm();
  const { name, closeModel } = Props;
  const [weightList, setWeightList] = useState([]);
  const [UnitList, setUnitList] = useState([]);
  // @ts-ignore
  const { showModelList, setShowModelList, selectIndex, EditId } =
    useContext(ModelContact);
  // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
  const [list, setLists] = useState<any>([]);
  const [MmaterialsId, setMmaterialsId] = useState('');
  useEffect(() => {
    let check: any;
    if (name !== '') {
      if (name === '产率计算') {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        check = selectIndex;
      } else {
        check = name;
      }
    }
    listALLByDictType({ dictType: 'factorUnitM' }).then((unitItem: any) => {
      setWeightList(unitItem.data.data);
      if (sessionStorage.getItem('edit')) {
        modelMaterialsqueryById({
          id: sessionStorage.getItem('edit') as string,
        }).then((res: any) => {
          if (res.data.code && res.data.code !== 200)
            VerifyUtils.Toast('info', res.data.data);

          const checkweight = unitItem.data.data.filter(
            (item: any) => item.dictLabel === res.data.data.measurement,
          );
          form.setFieldsValue({
            ...res.data.data,
            measurement: checkweight[0].dictValue,
          });
          listALLByDictTypeData({
            dictType: 'factorUnitM',
            labelValue: checkweight[0].dictValue,
          })
            .then((resItem: any) => {
              setUnitList(resItem.data.data);
            })
            .catch(() => {});
          if (res.data.data.materialsId) {
            setMmaterialsId(res.data.data.materialsId);
          }
        });
      }

      setLists(selectAdd(check as never, UnitList, [], unitItem.data.data));
    });
  }, [name, showModelList]);
  const formList: any = useMemo(() => {
    let check: any;
    if (name !== '') {
      if (name === '产率计算') {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        check = selectIndex;
      } else {
        check = name;
      }
    }
    return selectAdd(check as never, UnitList, [], weightList);
  }, [UnitList, list, weightList]);
  return (
    <div
      className='ModelDetail'
      onClick={() => {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-call
        // setShowModelList(true);
      }}
    >
      <div className='content'>
        <div className='content_center'>
          <div className='title'>
            {EditId === '' ? '新增' : '编辑'}{' '}
            <IconFont
              type='icon-icon-guanbi-2'
              // eslint-disable-next-line
              onClick={() => setShowModelList(false)}
              className='title_icon'
            />
          </div>
          <Form
            labelCol={{ span: 6 }}
            form={form}
            onValuesChange={e => {
              if (Object.keys(e)[0] === 'measurement') {
                // eslint-disable-next-line
                listALLByDictTypeData({
                  dictType: 'factorUnitM',
                  labelValue: e.measurement,
                }).then((res: any) => {
                  if (res.data.code && res.data.code !== 200)
                    VerifyUtils.Toast('info', res.data.data);
                  else setUnitList(res.data.data);
                });
                form.setFieldsValue({
                  ...form.getFieldsValue(),
                  maMeasure: '',
                });
              }
            }}
            onFinish={() => {
              const checkWeight: any[] = weightList.filter(
                (item: any) =>
                  item.dictValue === form.getFieldsValue().measurement,
              );
              const subform = {
                ...form.getFieldsValue(),
                measurement: checkWeight[0].dictLabel,
              };
              if (!sessionStorage.getItem('edit')) {
                // eslint-disable-next-line
                addLcaMsg(name, selectIndex, subform, 'add').then(() => {
                  sessionStorage.removeItem('edit');
                  // eslint-disable-next-line
                  setShowModelList(false);
                });
              } else {
                // eslint-disable-next-line @typescript-eslint/no-floating-promises
                addLcaMsg(name, selectIndex, subform, 'edit', MmaterialsId)
                  .then(() => {
                    sessionStorage.removeItem('edit');
                    // eslint-disable-next-line
                    setShowModelList(false);
                  })
                  .catch(() => {});
              }
            }}
          >
            {formList?.length > 0
              ? // eslint-disable-next-line
                formList?.map((item: any, index: number) => {
                  // eslint-disable-next-line
                  return <span key={index}>{item.type}</span>;
                })
              : ''}
            <Form.Item className='ModelSave'>
              <Button className='btn' onClick={closeModel}>
                取消
              </Button>
              <Button className='btn save' htmlType='submit' type='primary'>
                保存
              </Button>
            </Form.Item>
          </Form>
        </div>
      </div>
    </div>
  );
}
export default ConfigModal;
