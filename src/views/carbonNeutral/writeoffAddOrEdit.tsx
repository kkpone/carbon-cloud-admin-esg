import { useEffect, useState } from 'react';
import { Form, Modal, Table } from 'antd';
import ComStomFrom, { ListArrType } from '@views/carbonNeutral/component/From';
import { useHistory } from 'react-router-dom';
import './style.less';
import {
  apiProofEdit,
  apiProofAdd,
  apiProofInfo,
  goodsList,
  DetailImgs,
} from './service';
import { FormActions } from '@/components/FormActions';
import { Dicts } from '../emission/utils/index-type';
import { apiMnumListALLByDictTypeBatch } from '../emission/service';
import { returnWriteoffArr } from './returnArr/writeoffArr';
import SearchForm, { SearchFormItem } from '../components/SearchForm';
import { useIndexColumn } from '@/utils/columns';
import { removeRepeat } from '@/utils';
import useSyncCallback from '@/utils/useSyncCallback';
import { Toast } from '@/utils/verifty';

function AddOrEdit() {
  const [form] = Form.useForm();
  const history = useHistory();
  const [imgPath, getIimgPath] = useState<DetailImgs[]>([]); // 商品缩率图
  const [menuList, getMenuList] = useState<{ label: string; value: string }[]>(
    [],
  );
  const [canSubmit, setCanSubmit] = useState(false);
  const [amountBind, setAmountBind] = useState(0);
  const [currentAmount, setCurrentAmount] = useState(0);

  /**
   * 判断 是否是详情 查看
   */
  // 关联订单参数
  const [id, setId] = useState('');
  const [visible, setVisible] = useState<boolean>(false);
  const culIsShow = () => {
    const flag =
      history.location.pathname.includes('detail') ||
      history.location.pathname.includes('edit');
    return flag;
  };
  const relevanceFactor = () => {
    if (
      Number(form.getFieldValue('amount')) > 0 &&
      !history.location.pathname.includes('detail')
    ) {
      setVisible(true);
    } else if (!Number(form.getFieldValue('amount'))) {
      Toast('error', '请输入注销数量');
    }
  };
  const writeoffArr: ListArrType[] = returnWriteoffArr(
    culIsShow,
    imgPath,
    getIimgPath,
    form,
    menuList,
    relevanceFactor,
  );

  /**
   * 获取商品详情 接口
   * **/
  const prodofInfoFn = async (id: string) => {
    await apiProofInfo({ id }).then(({ data }) => {
      form.setFieldsValue(data.data);
      getIimgPath(JSON.parse(data.data.proofImgs));
      setAmountBind(data.data.amountBind);
    });
  };
  const apiMnumListALLByDictTypeBatchFn = async () => {
    await apiMnumListALLByDictTypeBatch({
      dictTypes: `Carbon_Neutral_Commodity_Category`,
    }).then(({ data }) => {
      const arr = data.data.Carbon_Neutral_Commodity_Category.map(
        (item: Dicts) => {
          return {
            label: item.dictLabel,
            value: item.dictValue,
          };
        },
      );

      getMenuList([...arr]);
    });
  };
  useEffect(() => {
    const id = new URLSearchParams(history.location.search).get('id') || '';
    apiMnumListALLByDictTypeBatchFn();
    if (id) {
      setId(id);
      prodofInfoFn(id);
    }
  }, []);
  // 关联订单弹窗
  const [page, setPage] = useState(1);
  const [orderList, setOrderList] = useState([]);
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [outList, setOutList] = useState<{ orderId: string }[]>([]);
  const [tmpFactortMap, setTmpFactortMap] = useState(new Map());
  const [total, setTotal] = useState(0);
  const [orderParmas, setOrderParmas] = useState({});
  const indexColumn = useIndexColumn<any>((page - 1) * 5);

  const goodsListFn = async (pages = 1) => {
    setPage(pages);
    await goodsList(
      {
        page: pages,
        size: 5,
        proofFlag: '0',
        status: '1',
        ...orderParmas,
      },
      history.location.pathname,
    ).then(({ data }) => {
      setOrderList(data.data.rows);
      setTotal(data.data.total);
      const currentSelectId = tmpFactortMap.get(`key${pages}`);
      setSelectedRowKeys(Array.from(currentSelectId || []));
    });
  };
  const asyncGoodsListFn = useSyncCallback(goodsListFn);
  const onChange = (pages: any) => {
    goodsListFn(pages.current);
  };
  const renderRelevanceFactor = () => {
    const formList: SearchFormItem[] = [
      {
        name: 'userNick',
        placeholder: '请输入',
        label: '用户名',
        type: 'Input',
      },
      {
        name: 'thirdCode',
        placeholder: '请输入',
        label: '航班号',
        type: 'Input',
      },
      {
        name: 'orderId',
        placeholder: '请输入',
        label: '订单号',
        type: 'Input',
      },
    ];
    const onSearch = (params: any) => {
      setOrderParmas({ ...params });
      setPage(1);
      asyncGoodsListFn();
    };
    const columsList = [
      ...indexColumn,
      {
        title: '用户名',
        dataIndex: 'userNick',
        ellipsis: true,
      },
      {
        title: '航班号',
        dataIndex: 'thirdCode',
        ellipsis: true,
      },
      {
        title: '订单号',
        dataIndex: 'orderId',
        ellipsis: true,
      },
      {
        title: '碳排放量（tCO₂e）',
        dataIndex: 'buyAmount',
        ellipsis: true,
      },
      {
        title: '订单总价/元',
        dataIndex: 'payMoney',
        ellipsis: true,
      },
    ];
    return (
      <Modal
        open={visible}
        title='选择关联订单'
        width={1020}
        onOk={() => {
          const tmpArr: any[] = [];
          tmpFactortMap.forEach((item: any, key) => {
            if (!Number.isNaN(Number(key))) {
              tmpArr.push(...item);
            }
          });
          const list: any = removeRepeat(
            // @ts-ignore
            [...tmpArr, ...outList],
            'orderId',
          );
          setOutList([...list]);
          if (list.length) {
            form.setFieldsValue({
              ...form.getFieldsValue(true),
              proofOrders: 1,
            });
          }
          setVisible(false);
        }}
        onCancel={() => setVisible(false)}
      >
        <SearchForm formList={formList} onSearch={params => onSearch(params)} />
        <Table
          columns={columsList}
          dataSource={orderList}
          rowKey={item => `${item.orderId}`}
          rowSelection={{
            type: 'checkbox',
            selectedRowKeys,
            onSelect: (row, isSelect) => {
              if (!isSelect) {
                const facIndex = outList.findIndex(
                  (item: any) => String(item.orderId) === String(row.orderId),
                );
                facIndex >= 0 && outList.splice(facIndex, 1);
              }
            },
            onChange: (selectedRowKeyList: React.Key[], selectedRows: any) => {
              const orderIds = outList.map(item => item.orderId);

              let setItem = [];
              setItem = selectedRows.map((item: any) => {
                if (orderIds.includes(item.orderId)) {
                  const index = orderIds.findIndex(
                    id => String(id) === String(item.orderId),
                  );
                  return outList[index];
                }
                return item;
              });
              tmpFactortMap.set(page, setItem);
              setTmpFactortMap(tmpFactortMap);
              let allSelects: any[] = [];
              tmpFactortMap.forEach((item, key) => {
                if (!Number.isNaN(Number(key))) {
                  allSelects.push(...item);
                }
              });

              if (setItem.length) {
                const list: any = removeRepeat(
                  // @ts-ignore
                  [...allSelects, ...setItem],
                  'orderId',
                );
                // console.log('allSelects', allSelects);
                // console.log('setItem', setItem);

                allSelects = list.map((item: any) => item.buyAmount);

                const totalAmount = allSelects.reduce((pre, cur) => pre + cur);
                // console.log('totalAmount', totalAmount);

                // console.log(
                //   'num',
                //   Number(form.getFieldValue('amount')) -
                //     amountBind -
                //     totalAmount,
                // );

                if (
                  Number(form.getFieldValue('amount')) -
                    amountBind -
                    totalAmount <
                  0
                ) {
                  // console.log(setItem);

                  setItem.length -= 1;
                  tmpFactortMap.set(page, setItem);
                  setSelectedRowKeys([...selectedRowKeys]);
                  Toast('error', '预计余量不可小于零');
                  return;
                }
                setCurrentAmount(totalAmount || 0);
              } else {
                setCurrentAmount(0);
              }
              tmpFactortMap.set(`key${page}`, selectedRowKeyList);
              setSelectedRowKeys(selectedRowKeyList);
            },
          }}
          onChange={onChange}
          pagination={{
            current: page,
            pageSize: 5,
            total,
          }}
        />
        <div className='releInfo'>
          <div>
            该凭证可关联碳排放量（吨）：
            {Number(form.getFieldValue('amount')).toFixed(5)}
          </div>
          <div>已关联订单碳排放量（吨）：{amountBind.toFixed(5)}</div>
          <div>当前选中订单碳排放量（吨）：{currentAmount.toFixed(5)}</div>
          <div>
            预计余量（吨）：
            {(
              Number(form.getFieldValue('amount')) -
              amountBind -
              currentAmount
            ).toFixed(5)}
          </div>
        </div>
      </Modal>
    );
  };

  // useEffect(() => {
  // }, []);
  /**
   * returnPromis
   * **/

  return (
    <div style={{ paddingBottom: 50 }}>
      <div className='flexBox'>
        <ComStomFrom
          form={form}
          listArr={writeoffArr}
          labelCol={{ span: 5 }}
          layout='horizontal'
          fromClassName='writeoffBox'
        />
        <p>最多上传3张（单张大小不超过10M），支持PNG、JPG格式</p>
      </div>
      {/* {JSON.stringify(outList)} */}
      <FormActions
        buttons={
          history.location.pathname.includes('detail')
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
                  title: '保存',
                  disabled: canSubmit,
                  onClick: async () => {
                    form.validateFields().then(async value => {
                      // const imgArr = imgPath.map(item => item.url);
                      // if (!/^(\d|[a-zA-Z])+$/.test(value.proofCode)) {
                      //   Toast('error', '因子ID只能为字母和数字');
                      //   return;
                      // }
                      if (!outList.length) {
                        Toast('error', '关联订单后再保存');
                        return;
                      }
                      const data = {
                        ...value,
                        proofImgs: JSON.stringify(imgPath),
                        proofOrders: outList.map(item => {
                          return { orderId: item.orderId };
                        }),
                        id,
                      };

                      const api = id ? apiProofEdit : apiProofAdd;
                      setCanSubmit(true);
                      api(data)
                        .then(res => {
                          if (res.data.code === 200) {
                            Toast('success', '操作成功');
                            history.go(-1);
                          }
                        })
                        .catch(() => {
                          setCanSubmit(false);
                        });
                    });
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
      {renderRelevanceFactor()}
    </div>
  );
}

export default AddOrEdit;
