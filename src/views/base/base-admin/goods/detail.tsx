/**
 * @file 商品详情页
 */
import { FC, useEffect, useState } from 'react';
import { Button, Table } from 'antd';

import { useHistory } from 'react-router-dom';
import style from '../index.module.scss';
import { apiGoodsInfo } from '../../service';
import { combineClassName } from '@/utils';
import { useProductColumn } from './formColumn';
import { apiMnumListALLByDictTypeBatch } from '../../../emission/service';
import { BILLING_MODE } from './constant';

interface BaseDataProps {
  goodsName: string;
  goodsId: string;
  status: string;
  goodsAttribute: string;
  type: number | string;
  goodsInfo: string;
  mode?: number | string;
  skuList?: Record<string, any>[];
  online?: number | string;
}
interface GoodsProps {
  goodsId: string;
  id: number | string;
  priceType: string;
  realPrice: number | string;
  standPrice: number | string;
  value: number | string;
}
const GoodsDetail: FC = () => {
  const [orderList, setOrderList] = useState([]);
  const [lables, setLables] = useState<string[]>([]);
  const [baseData, setBaseData] = useState<BaseDataProps>();
  const [goodsList, setGoodsList] = useState<GoodsProps[]>();

  const history = useHistory();

  // 获取商品详情
  const getDetail = async (goodsId: string) => {
    try {
      const dics = await apiMnumListALLByDictTypeBatch({
        dictTypes: 'goods_type,goods_attribute',
      });

      const { data } = await apiGoodsInfo({ goodsId });
      const { goods_attribute, goods_type } = dics?.data?.data || {};
      const goodsAttribute =
        goods_attribute?.find(
          (item: any) => item.dictValue === data.data.goodsAttribute,
        )?.dictLabel || '';
      const type =
        goods_type?.find(
          (item: any) => item.dictValue === String(data.data.type),
        )?.dictLabel || '';
      setOrderList(data.data.productList);
      data.data.labels && setLables(data.data.labels.split(','));
      setGoodsList(data.data.priceList);
      setBaseData({
        ...data.data,
        goodsName: data.data.goodsName,
        goodsId: data.data.goodsId,
        status: data.data.status,
        goodsAttribute,
        type,
        goodsInfo: data.data.goodsInfo,
      });
      // eslint-disable-next-line no-empty
    } finally {
    }
  };
  // 基本信息
  const renderBaseForm = () => {
    return (
      <div>
        <div className={combineClassName(style.titleBox)}>
          <p>基本信息</p>
        </div>
        <div className={combineClassName(style.formBox)}>
          <div>
            <span>商品名称：</span>
            <span>{baseData?.goodsName}</span>
          </div>
          <div>
            <span>商品编码：</span>
            <span>{baseData?.goodsId}</span>
          </div>
          <div>
            <span>商品状态：</span>
            {/* 0 启用 1 禁用 */}
            <span>{baseData?.status === '0' ? '启用' : '禁用'}</span>
          </div>
          <div>
            <span>商品属性：</span>
            <span>{baseData?.goodsAttribute}</span>
          </div>
          <div>
            <span>商品类型：</span>
            <span>{baseData?.type}</span>
          </div>
          <div>
            <span>是否可在线购买：</span>
            <span>{Number(baseData?.online) === 1 ? '是' : '否'}</span>
          </div>
          <div>
            <span>商品简介：</span>
            <span>{baseData?.goodsInfo}</span>
          </div>
          <div style={{ display: 'flex' }}>
            <span style={{ width: '80px' }}>商品标签：</span>
            {lables.length ? (
              <ul
                className={combineClassName(
                  `${style.targetFlex} ${style.labels}`,
                )}
              >
                {lables.map(ite => {
                  return <li key={ite}>{ite}</li>;
                })}
              </ul>
            ) : (
              <div style={{ marginBottom: '50px' }}>--</div>
            )}
          </div>
        </div>
      </div>
    );
  };
  const orderColumn = useProductColumn<any>();
  // 订购信息
  const renderOrderInfo = () => {
    return (
      <div>
        <div
          style={{ margin: '0' }}
          className={combineClassName(style.titleBox)}
        >
          <p>订购信息</p>
        </div>
        {baseData?.mode === BILLING_MODE.TIME ? (
          <Table
            bordered
            columns={orderColumn}
            dataSource={orderList || []}
            className={style.table}
            pagination={false}
          />
        ) : (
          <div className={style.formBox}>
            {(baseData?.skuList || []).map(sku => {
              return (
                <div key={sku.skuType}>
                  <span>{sku.skuLabel}：</span>
                  <span>{sku.skuLimit ? '不限' : Number(sku.skuCount)}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  // 商品定价
  const renderGoodsPrice = () => {
    const goodsColumn = [
      {
        dataIndex: 'value',
        title: baseData?.mode === BILLING_MODE.TIME ? '有效期' : '份数',
        render: (text: any, record: GoodsProps) => {
          return <span>{text + record.priceType}</span>;
        },
      },
      {
        dataIndex: 'realPrice',
        title: '现价',
        render: (text: any) => {
          return <span>{text}元</span>;
        },
      },
      {
        dataIndex: 'standPrice',
        title: '标准价',
        render: (text: any) => {
          return <span>{text}元</span>;
        },
      },
    ];
    return (
      <div>
        <div className={combineClassName(style.titleBox)}>
          <p>商品定价</p>
        </div>
        <div style={{ marginBottom: '14px' }}>
          定价模式：按{baseData?.mode === BILLING_MODE.TIME ? '时间' : '数量'}
          收费
        </div>
        <Table
          bordered
          columns={goodsColumn}
          dataSource={goodsList}
          className={style.table}
          pagination={false}
        />
      </div>
    );
  };
  const id = new URLSearchParams(history.location.search).get('id');
  useEffect(() => {
    if (id) getDetail(id);
  }, []);

  return (
    <div>
      {renderBaseForm()}
      {renderOrderInfo()}
      {renderGoodsPrice()}
      <div className='Drawer-Btn' style={{ paddingBottom: '0' }}>
        <Button onClick={() => history.go(-1)}>返回</Button>
      </div>
    </div>
  );
};

export default GoodsDetail;
