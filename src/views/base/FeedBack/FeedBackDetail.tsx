/**
 * @file 反馈详情
 */

import { List, Image } from 'antd';
import { useEffect, useState } from 'react';

import { getSuggestsDetail } from '@/api/saas';
import { Suggests } from '@/api/saas/type';

import style from './index.module.less';
import { useCarbonFootprintProductType } from './utils';

const FeedBackDetail = () => {
  const search = new URLSearchParams(window.location.search);
  const id = search.get('id');
  const [detail, setDetail] = useState<Suggests>();
  const [productType] = useCarbonFootprintProductType();
  useEffect(() => {
    if (id) {
      getSuggestsDetail({ id }).then(({ data }) => {
        setDetail(data?.data);
      });
    }
  }, [id]);
  if (!id) return <h1>数据异常：找不到数据id</h1>;
  return (
    <div className={style.detailWrapper}>
      <List
        header={<h3>反馈内容</h3>}
        footer={null}
        bordered
        dataSource={[{ ...detail, key: detail?.id }]}
        renderItem={item => (
          <>
            <List.Item className={style.line}>
              <div className={style.key}>组织ID:</div>
              <div className={style.value}>{item?.companyId}</div>
            </List.Item>
            <List.Item className={style.line}>
              <div className={style.key}>组织名称:</div>
              <div className={style.value}>{item?.companyName}</div>
            </List.Item>
            <List.Item className={style.line}>
              <div className={style.key}>提报人:</div>
              <div className={style.value}>{item?.createBy}</div>
            </List.Item>
            <List.Item className={style.line}>
              <div className={style.key}>公司/机构:</div>
              <div className={style.value}>{item?.orgName}</div>
            </List.Item>
            <List.Item className={style.line}>
              <div className={style.key}>联系人:</div>
              <div className={style.value}>{item?.clientName}</div>
            </List.Item>
            <List.Item className={style.line}>
              <div className={style.key}>联系电话:</div>
              <div className={style.value}>{item?.mobile}</div>
            </List.Item>
            <List.Item className={style.line}>
              <div className={style.key}>邮箱:</div>
              <div className={style.value}>{item?.email}</div>
            </List.Item>
            <List.Item className={style.line}>
              <div className={style.key}>反馈产品:</div>
              <div className={style.value}>
                {
                  productType?.find(p => p.dictValue === item.productType)
                    ?.dictLabel
                }
              </div>
            </List.Item>
            <List.Item className={style.line}>
              <div className={style.key}>反馈时间:</div>
              <div className={style.value}>{item?.createTime}</div>
            </List.Item>
            <List.Item className={style.line}>
              <div className={style.key}>反馈内容:</div>
              <div className={style.value}>{item?.content}</div>
            </List.Item>
            <List.Item className={style.line}>
              <div className={style.key}>反馈文件:</div>
              <Image.PreviewGroup>
                {item.suggestionFiles?.map(img => {
                  if (
                    ['jpg', 'png', 'gif', 'webp', 'jpeg'].some(end =>
                      img.url.endsWith(end),
                    )
                  ) {
                    return (
                      <Image
                        key={img.url}
                        wrapperClassName={style.fileItem}
                        width={100}
                        src={img.url}
                      />
                    );
                  }
                  return (
                    <a
                      href={img.url}
                      className={style.fileItem}
                      download={img.name}
                      key={img.name}
                      title={img.name}
                    >
                      {img.name}
                    </a>
                  );
                })}
              </Image.PreviewGroup>
            </List.Item>
          </>
        )}
      />
    </div>
  );
};

export default FeedBackDetail;
