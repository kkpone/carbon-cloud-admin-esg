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
    // 背景信息 关联来源数据集，显示：来源简称；
    if (item.key === 'backgroundInfoList') {
      return (detailInfo?.backgroundInfoList || [])?.map?.(
        (linkItem: { id: string; name: string }) => (
          <DynamicLink
            path={LifecycleDatabaseRouteMaps.lifecycleDatabaseResult}
            params={{
              dbId: detailInfo?.db,
              id: linkItem?.id,
              dataSetType: MENU_ENUM.SOURCE,
            }}
          >
            {linkItem?.name || '-'}
          </DynamicLink>
        ),
      );
    }
    // 定量参考：根据定量参考类型，展示定量参考内容；
    // ——参考流：关联流数据集，显示：流名称；
    // ——功能单位、生产周期、其他参数：显示具体内容；
    if (item.key === 'quantitativeReferenceList') {
      if (item.quantitativeReferenceType_name === '参考流') {
        return (detailInfo?.[item.key] || [])?.map?.((linkItem: any) => (
          <DynamicLink
            path={LifecycleDatabaseRouteMaps.lifecycleDatabaseResult}
            params={{
              dbId: detailInfo?.db,
              id: linkItem?.id,
              dataSetType: MENU_ENUM.FLOW,
            }}
          >
            {linkItem?.name || '-'}
          </DynamicLink>
        ));
      }
      return detailInfo?.functionalUnitOrOther;
    }
    // 技术图谱：关联来源数据集，显示：来源简称；
    if (item.key === 'pictogramOfTechnology') {
      return (
        <DynamicLink
          path={LifecycleDatabaseRouteMaps.lifecycleDatabaseResult}
          params={{
            dbId: detailInfo?.db,
            id: detailInfo?.pictogramOfTechnologyId,
            dataSetType: MENU_ENUM.SOURCE,
          }}
        >
          {detailInfo?.pictogramOfTechnologyShortName || '-'}
        </DynamicLink>
      );
    }
    // 工艺流程图：关联来源数据集，显示：来源简称；
    if (item.key === 'flowDiagramOrPictureList') {
      return (detailInfo?.flowDiagramOrPictureList || [])?.map?.(
        (linkItem: { id: number; name: string }) => (
          <DynamicLink
            path={LifecycleDatabaseRouteMaps.lifecycleDatabaseResult}
            params={{
              dbId: detailInfo?.db,
              id: linkItem?.id,
              dataSetType: MENU_ENUM.SOURCE,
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
            id: detailInfo?.ownerId,
            dataSetType: `${MENU_ENUM.CONTACT}`,
          }}
        >
          {detailInfo?.ownerShortName || '-'}
        </DynamicLink>
      );
    }
    // 更新人
    if (item.key === 'updateUser') {
      return (
        <DynamicLink
          path={LifecycleDatabaseRouteMaps.lifecycleDatabaseResult}
          params={{
            dbId: detailInfo?.db,
            id: detailInfo?.dataEntryByDto?.id,
            dataSetType: `${MENU_ENUM.CONTACT}`,
          }}
        >
          {detailInfo?.dataEntryByDto?.name || '-'}
        </DynamicLink>
      );
    }
    // 时间周期：起始年-截止年
    if (item.key === 'qualitativeReferenceType') {
      return `${detailInfo?.referenceYear}-${detailInfo?.dataSetValidUntil}`;
    }

    /** 分类 */
    if (item.key === 'classificationList') {
      const sortedData = detailInfo?.classificationList?.sort(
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
    <Descriptions.Item label={item.label} key={item.key}>
      {renderContent()}
    </Descriptions.Item>
  );
};
