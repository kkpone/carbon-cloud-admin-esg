import { useEffect, useState, useMemo } from 'react';
import { Form } from 'antd';
import ComStomFrom, { ListArrType } from '@views/carbonNeutral/component/From';
import { useHistory } from 'react-router-dom';
import './style.less';
import { AxiosResponse } from 'axios';
import {
  DetailImgs,
  goodsAdd,
  goodsEdit,
  goodsInfo,
  goodsList,
} from './service';
import { FormActions } from '@/components/FormActions';
import { apiGetAllCompanys } from '../base/service';
import { Dicts } from '../emission/utils/index-type';
import { apiMnumListALLByDictTypeBatch } from '../emission/service';
import { returnGoodsArr } from './returnArr/goodArr';
import { returnRecordArr } from './returnArr/recordArr';
import { useDictEnum } from '@/hooks/useQuery';

function AddOrEdit() {
  const [form] = Form.useForm();
  const history = useHistory();
  const [detailImgs, getDetailImgs] = useState<DetailImgs[]>([]); //  商品详情图
  const [imgPath, getIimgPath] = useState<DetailImgs[]>([]); // 商品缩率图
  const [voucherImg, setVoucherImg] = useState<string[]>([]);
  const [orgList, getOrgList] = useState<{ label: string; value: string }[]>(
    [],
  );
  const [canSubmit, setCanSubmit] = useState(false);
  const [goodsData, getGoodData] = useState<{ label: string; value: string }[]>(
    [],
  );
  const [usersData, getUsersData] = useState<
    { label: string; value: string }[]
  >([]);
  const [changeData, getChangeData] = useState<{ [key: string]: any }>({});
  const [changeType, getChangeType] = useState<{ [key: string]: any }>({});
  const [menuList, getMenuList] = useState<{ label: string; value: string }[]>(
    [],
  );

  const CarbonGoodsType =
    useDictEnum({
      dictType: 'carbon_goods_type',
    })?.map(de => ({
      value: de?.dictLabel || '',
      label: de?.dictLabel || '',
    })) || [];

  // 用于判断是否是 系统订单还是手动添加订单
  const [isOrderFrom, changeIsOrderFrom] = useState(true);
  /**
   * 判断 是否是详情 查看
   */
  const culIsShow = () => {
    return history.location.pathname.indexOf('show') >= 0;
  };
  const detailItems = [
    {
      label: '用户昵称',
      name: 'userNick',
      className: 'a1',
      baseType: 'Input',
      baseItem: {
        disabled: true,
        placeholder: !culIsShow() ? '请输入' : '',
      },
    },
    {
      label: '业务数据ID',
      name: 'thirdCode',
      className: 'a1',
      baseType: 'Input',
      baseItem: {
        disabled: true,
        placeholder: !culIsShow() ? '请输入' : '',
      },
    },
    {
      label: '碳排放量',
      name: 'buyAmount',
      className: 'a1',
      baseType: 'Input',
      baseItem: {
        disabled: true,
        placeholder: !culIsShow() ? '请输入' : '',
      },
    },
    {
      label: '凭证号',
      name: 'proofCode',
      className: 'a1',
      baseType: 'Input',
      baseItem: {
        disabled: true,
        placeholder: !culIsShow() ? '请输入' : '',
      },
    },
  ];
  /**获取添加商品的渲染表单 */
  const goodArr: ListArrType[] = useMemo(
    () =>
      returnGoodsArr(
        culIsShow,
        imgPath,
        getIimgPath,
        detailImgs,
        getDetailImgs,
        changeType,
        getChangeType,
        form,
        menuList,
        CarbonGoodsType,
      ),
    [changeType, imgPath, detailImgs, menuList, CarbonGoodsType],
  );
  /** 获取记录的渲染表单 */
  const recordArr: ListArrType[] = returnRecordArr(
    culIsShow,
    imgPath,
    getIimgPath,
    detailImgs,
    getDetailImgs,
    history,
    form,
    orgList,
    usersData,
    goodsData,
    menuList,
    getChangeData,
    getUsersData,
    changeData,
    isOrderFrom,
  );
  if (history.location.pathname.includes('show')) {
    // @ts-ignore
    recordArr.splice(1, 0, ...detailItems);
  }
  // recordArr.rea(detailItems);
  /**
   * 获取商品详情 接口
   * **/
  const goodsInfoFn = async () => {
    const goodsId =
      new URLSearchParams(history.location.search).get('goodsId') || '';
    const id = new URLSearchParams(history.location.search).get('id') || '';
    await goodsInfo(
      id
        ? {
            id,
          }
        : { goodsId },
      history.location.pathname,
    ).then(({ data }) => {
      changeIsOrderFrom(
        Number(data.data.orderFrom) === 0 &&
          history.location.pathname.indexOf('edit') >= 0,
      );
      // console.log(Number(data.data.orderFrom), 0);
      form.setFieldsValue({
        ...data.data,
        channel: data.data?.channel.split(','),
      });
      if (id) {
        data.data.proofImgs && getIimgPath(data.data.proofImgs);
        data.data.proofImgs && setVoucherImg(JSON.parse(data.data.proofImgs));
        data.data.payImgs && getDetailImgs(data.data.payImgs);
        return;
      }
      data.data.detailImgs && getDetailImgs(data.data.detailImgs);
      data.data.goodsImgs && getIimgPath(data.data.goodsImgs);
      // @ts-ignore
      getChangeData({
        ...data.data,
      });
    });
  };
  /**
   *获取组织列表方法
   *
   */
  const getOrgListFn = async () => {
    await apiGetAllCompanys({ page: 1, size: 10000 }).then(({ data }) => {
      if (data.code === 200) {
        const arr = data.data.rows.map(
          (item: {
            companyName: string;
            companyNum: string;
            companyId: string;
          }) => {
            return {
              label: item.companyName,
              value: item.companyId,
              companyId: item.companyId,
              companyNum: item.companyNum,
            };
          },
        );
        getOrgList(arr);
      }
    });
  };
  const goodsListFn = async () => {
    await goodsList({ page: 1, size: 100000, status: '1' }, '').then(
      ({ data }) => {
        if (data.code === 200) {
          const arr = data.data.rows.map(
            (item: { goodsId: string; goodsName: string }) => {
              return {
                label: item.goodsName,
                value: item.goodsId,
              };
            },
          );
          getGoodData([...arr]);
        }
      },
    );
  };
  useEffect(() => {
    if (history.location.pathname.indexOf('add') === -1) {
      goodsInfoFn();
    }
    // 判断是否是 订单相关接口
    if (history.location.pathname.indexOf('record') >= 0) {
      getOrgListFn();
      goodsListFn();
    }
  }, []);
  /**
   * returnPromis
   * **/
  const returnPromiseFn = async (fn: Promise<AxiosResponse<any>>) => {
    await fn
      .then(({ data }) => {
        if (data.code === 200) {
          history.go(-1);
        }
      })
      .catch(() => {
        setCanSubmit(false);
      });
  };
  const apiMnumListALLByDictTypeBatchFn = async () => {
    await apiMnumListALLByDictTypeBatch({
      dictTypes: `CarbonNeutralChannel,CarbonNeutralChannel`,
    }).then(({ data }) => {
      let arr = [];
      if (history.location.pathname.includes('goods')) {
        arr = data.data.CarbonNeutralChannel.map((item: Dicts) => {
          return {
            label: item.dictLabel,
            value: item.dictValue,
          };
        });
      } else {
        arr = data.data.CarbonNeutralChannel.map((item: Dicts) => {
          return {
            label: item.dictLabel,
            value: item.dictValue,
          };
        });
      }

      getMenuList([...arr]);
    });
  };
  useEffect(() => {
    apiMnumListALLByDictTypeBatchFn();
  }, []);

  return (
    <div>
      <ComStomFrom
        form={form}
        listArr={
          history.location.pathname.indexOf('goods') >= 0 ? goodArr : recordArr
        }
        fromClassName={
          history.location.pathname.indexOf('goods') >= 0
            ? 'comstomform'
            : 'otherComstomform'
        }
      />
      {history.location.pathname.includes('record/show') ? (
        <div>
          {/* <p>凭证ID:{form.getFieldValue('id')}</p> */}
          <p>凭证截图</p>
          {voucherImg.length ? (
            <div>
              {voucherImg.map((item: any) => {
                return (
                  <img
                    width={150}
                    src={item.url}
                    alt=''
                    style={{ marginRight: 20 }}
                  />
                );
              })}
            </div>
          ) : (
            '--'
          )}
        </div>
      ) : (
        ''
      )}
      <FormActions
        buttons={
          culIsShow()
            ? [
                {
                  title: '取消',
                  onClick: async () => {
                    history.go(-1);
                  },
                },
              ]
            : [
                {
                  type: 'primary',
                  title: '提交',
                  disabled: canSubmit,
                  onClick: async () => {
                    form.validateFields().then(async value => {
                      const goodsId =
                        new URLSearchParams(history.location.search).get(
                          'goodsId',
                        ) || '';
                      const id =
                        new URLSearchParams(history.location.search).get(
                          'id',
                        ) || '';
                      if (history.location.pathname.indexOf('edit') >= 0) {
                        const channel = Array.isArray(value.channel)
                          ? value.channel.join(',')
                          : value.channel;
                        const obj =
                          history.location.pathname.indexOf('record') >= 0
                            ? {
                                ...value,
                                payImgs: detailImgs,
                                goodsId: changeData.goodsId,
                                companyId: changeData.companyId,
                                channel,
                                id,
                              }
                            : {
                                ...value,
                                channel,
                                detailImgs,
                                goodsImgs: imgPath,
                                goodsId,
                              };
                        setCanSubmit(true);
                        returnPromiseFn(
                          goodsEdit(
                            {
                              ...obj,
                            },
                            history.location.pathname,
                          ),
                        );
                        setCanSubmit(false);
                        return;
                      }
                      const channel = Array.isArray(value.channel)
                        ? value.channel.join(',')
                        : value.channel;
                      const obj =
                        history.location.pathname.indexOf('record') >= 0
                          ? {
                              ...value,
                              payImgs: detailImgs,
                              goodsId: changeData.goodsId,
                              companyId: changeData.companyId,
                              channel,
                            }
                          : {
                              ...value,
                              channel,
                              detailImgs,
                              goodsImgs: imgPath,
                            };
                      setCanSubmit(true);
                      returnPromiseFn(
                        goodsAdd({ ...obj }, history.location.pathname),
                      );
                    });
                    setCanSubmit(false);
                  },
                },
                {
                  title: '取消',
                  onClick: async () => {
                    history.go(-1);
                  },
                },
              ]
        }
      />
    </div>
  );
}

export default AddOrEdit;
