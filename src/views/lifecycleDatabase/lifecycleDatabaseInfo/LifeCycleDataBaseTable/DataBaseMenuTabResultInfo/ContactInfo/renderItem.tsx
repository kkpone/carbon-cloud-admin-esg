import { Descriptions } from 'antd';

import { LifecycleDatabaseRouteMaps } from '@/router/routes/lifecycleDatabase/lifecycleDatabaseEnum';

import { MENU_ENUM } from '../../../config';
import DynamicLink from '../../components/DynamicLink/DynamicLink';

export const renderDescriptionItem = (item: any, detailInfo: any) => {
  const renderContent = () => {
    // 新增统一检查，如果detailInfo为空或即将访问的属性不存在，则直接返回 '-'
    if (!detailInfo || Object.keys(detailInfo).length === 0) {
      return '-';
    }

    // 版权归属
    if (item.key === 'ownerShortName') {
      return (
        <DynamicLink
          path={LifecycleDatabaseRouteMaps.lifecycleDatabaseResult}
          params={{
            dbId: detailInfo?.db,
            id: detailInfo?.ownerId,
            dataSetType: `${MENU_ENUM.CONTACT}`,
          }}
        >
          {detailInfo?.ownerShortName || '-'}
        </DynamicLink>
      );
    }

    // 联系人分类
    if (item.key === 'contactDataClassifications') {
      const sortedData = detailInfo?.contactDataClassifications?.sort(
        (a: any, b: any) => a.level - b.level,
      );

      // 过滤出 name 不为空的项
      const validNames = sortedData
        ?.filter((itm: any) => itm.value)
        ?.map((v: any) => v.value);

      // 组装分类路径，若全部为空则返回 ''
      return validNames?.length ? validNames.join('/') : '-';
    }

    return detailInfo?.[item.key] || '-';
  };

  return (
    <Descriptions.Item label={item?.label} key={item?.key}>
      {renderContent()}
    </Descriptions.Item>
  );
};
