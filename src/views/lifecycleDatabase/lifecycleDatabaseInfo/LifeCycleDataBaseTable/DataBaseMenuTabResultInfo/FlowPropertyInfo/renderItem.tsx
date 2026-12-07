import { Descriptions } from 'antd';

import { LifecycleDatabaseRouteMaps } from '@/router/routes/lifecycleDatabase/lifecycleDatabaseEnum';

import { MENU_ENUM } from '../../../config';
import DynamicLink from '../../components/DynamicLink/DynamicLink';

export const renderDescriptionItem = (item: any, detailInfoValue: any) => {
  const detailInfo = detailInfoValue;
  const renderContent = () => {
    // 新增统一检查，如果detailInfo为空或即将访问的属性不存在，则直接返回 '-'
    if (!detailInfo || Object.keys(detailInfo).length === 0) {
      return '-';
    }
    // 如果是参考单位组，单位组名称-参考单位；
    if (item.key === 'referenceUnitGroup') {
      return (
        <DynamicLink
          path={LifecycleDatabaseRouteMaps.lifecycleDatabaseResult}
          params={{
            dbId: detailInfo?.db,
            dataSetType: MENU_ENUM.UNIT,
            id: detailInfo?.referenceUnitDto?.id,
          }}
        >
          {detailInfo?.referenceUnitDto?.name || '-'}
        </DynamicLink>
      );
    }

    // 数据来源：关联来源数据集，显示：来源名称，循环来源数据集
    if (item.key === 'dataSources') {
      return (detailInfo?.dataSourceDtoList || [])?.map?.(
        (linkItem: { id: number; name: string }) => (
          <DynamicLink
            path={LifecycleDatabaseRouteMaps.lifecycleDatabaseResult}
            params={{
              dbId: detailInfo?.db,
              dataSetType: MENU_ENUM.SOURCE,
              id: linkItem?.id,
            }}
          >
            {linkItem?.name || '-'}
          </DynamicLink>
        ),
      );
    }
    // 版权归属
    if (item.key === 'ownerShortName') {
      return (
        <DynamicLink
          path={LifecycleDatabaseRouteMaps.lifecycleDatabaseResult}
          params={{
            dbId: detailInfo?.db,
            dataSetType: `${MENU_ENUM.CONTACT}`,
            id: detailInfo?.ownerId,
          }}
        >
          {detailInfo?.ownerShortName || '-'}
        </DynamicLink>
      );
    }
    // 流特性分类
    if (item.key === 'flowPropertyDataClassifications') {
      const sortedData = detailInfo?.flowPropertyDataClassifications?.sort(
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
