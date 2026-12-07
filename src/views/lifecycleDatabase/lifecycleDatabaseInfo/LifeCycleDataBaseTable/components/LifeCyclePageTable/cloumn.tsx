/*
 * @@description: 配置不同数据集列表的表头信息
 */
import { ProColumnType } from '@ant-design/pro-components';
import { Typography } from 'antd';

import { LifecycleDatabaseRouteMaps } from '@/router/routes/lifecycleDatabase/lifecycleDatabaseEnum';

import style from './index.module.less';
import { SelectUtils } from './utils';
import { MENU_ENUM } from '../../../config';
import DynamicLink from '../DynamicLink/DynamicLink';

const { Text } = Typography;
interface TextProps {
  props: { children: string };
}
const toLinkTabMenu = (
  onTabClick: (title: string, path: string) => void,
  text: TextProps,
  type: number,
  record: any,
) => {
  return (
    <Text
      className={style.linkText}
      onClick={() => {
        const title = text?.props?.children;
        const path = `${LifecycleDatabaseRouteMaps.lifecycleDatabaseResult}?dbId=${record?.db}&dataSetType=${type}&id=${record?.id}`;
        onTabClick(title, path);
      }}
      type='success'
    >
      {text || '-'}
    </Text>
  );
};

/** 配置数据集列表生成函数 */
export const generateConfig = (
  /** 数据集类型 */
  category: number,
  /** columns点击的回调 */
  onTabClick: (title: string, path: string) => void,
) => {
  let columns: ProColumnType<{
    id: number;
    referenceUnitDto: { name: string; id: string; referenceUnitName: string };
    db: number;
  }>[] = [];
  switch (category) {
    case MENU_ENUM.PROCESS:
      columns = [
        {
          title: '过程名称',
          dataIndex: 'baseName',
          ellipsis: true,
          fieldProps: {
            placeholder: '过程名称/过程UUID',
            style: {
              width: 240,
              fontSize: 13,
            },
          },
          formItemProps: {
            label: false,
            name: 'likeName',
          },
          render: (text, record) =>
            toLinkTabMenu(
              onTabClick,
              text as TextProps,
              MENU_ENUM.PROCESS,
              record,
            ),
        },
        {
          title: '过程类型',
          dataIndex: 'dataSetType',
          valueType: 'select',
          fieldProps: {
            placeholder: '过程类型',
            style: {
              width: 240,
              fontSize: 13,
            },
            ...SelectUtils,
          },
          formItemProps: {
            label: false,
          },
          valueEnum: {
            'Unit process, single operation': '单元过程，单一工序',
            'Unit process, black box': '单元过程，黑匣子',
            'LCI result': 'LCI结果',
            'Partly terminated system': '废弃处置系统',
            'Avoided product system': '避免产品系统',
          },
          ellipsis: true,
        },
        {
          title: '过程UUID',
          dataIndex: 'uuid',
          hideInSearch: true,
          ellipsis: true,
        },
      ];
      break;

    case MENU_ENUM.FLOW:
      columns = [
        {
          title: '流名称',
          dataIndex: 'baseName',
          ellipsis: true,
          fieldProps: {
            placeholder: '流名称/流UUID',
            style: {
              width: 240,
              fontSize: 13,
            },
          },
          formItemProps: {
            label: false,
            name: 'likeName',
          },
          render: (text, record) =>
            toLinkTabMenu(
              onTabClick,
              text as TextProps,
              MENU_ENUM.FLOW,
              record,
            ),
        },
        {
          title: '流类型',
          dataIndex: 'typeOfDataSet_name',
          valueType: 'select',
          ellipsis: true,
          formItemProps: {
            label: false,
            name: 'typeOfDataSet',
          },
          fieldProps: {
            placeholder: '流类型',
            style: {
              width: 240,
              fontSize: 13,
            },
            ...SelectUtils,
          },
          valueEnum: {
            'Elementary flow': { text: '基本流' },
            'Product flow': { text: '产品流' },
            'Waste flow': { text: '废物流' },
            'Other flow': { text: '其他流' },
          },
        },
        {
          title: '流UUID',
          dataIndex: 'uuid',
          hideInSearch: true,
          ellipsis: true,
        },
      ];
      break;

    case MENU_ENUM.FLOW_PROPERTY:
      columns = [
        {
          title: '流特性名称',
          dataIndex: 'name',
          ellipsis: true,
          fieldProps: {
            placeholder: '流特性名称/流特性UUID',
            style: {
              width: 240,
              fontSize: 13,
            },
          },
          formItemProps: {
            label: false,
            name: 'likeName',
          },
          render: (text, record) =>
            toLinkTabMenu(
              onTabClick,
              text as TextProps,
              MENU_ENUM.FLOW_PROPERTY,
              record,
            ),
        },
        {
          title: '参考单位组',
          dataIndex: 'referenceUnit',
          hideInSearch: true,
          ellipsis: true,
          render: (_, record) => {
            const { name, referenceUnitName, id } =
              record?.referenceUnitDto || {};

            const text =
              name && referenceUnitName
                ? `${name}-${referenceUnitName}`
                : name || referenceUnitName || '-';
            return (
              <DynamicLink
                path={LifecycleDatabaseRouteMaps.lifecycleDatabaseResult}
                params={{
                  id,
                  dataSetType: MENU_ENUM.UNIT,
                  db: record?.db,
                }}
              >
                {text}
              </DynamicLink>
            );
          },
        },
        {
          title: '流特性UUID',
          dataIndex: 'uuid',
          hideInSearch: true,
          ellipsis: true,
        },
      ];
      break;

    case MENU_ENUM.LCIA:
      columns = [
        {
          title: 'LCIA方法名称',
          dataIndex: 'name',
          ellipsis: true,
          fieldProps: {
            placeholder: 'LCIA方法名称/LCIA方法UUID',
            style: {
              width: 240,
              fontSize: 13,
            },
          },
          formItemProps: {
            label: false,
            name: 'likeName',
          },
          render: (text, record) =>
            toLinkTabMenu(
              onTabClick,
              text as TextProps,
              MENU_ENUM.LCIA,
              record,
            ),
        },
        {
          title: 'LCIA方法描述',
          dataIndex: 'generalComment',
          hideInSearch: true,
          ellipsis: true,
        },
        {
          title: 'LCIA方法UUID',
          dataIndex: 'uuid',
          ellipsis: true,
          hideInSearch: true,
        },
      ];
      break;

    case MENU_ENUM.UNIT:
      columns = [
        {
          title: '单位组名称',
          dataIndex: 'name',
          ellipsis: true,
          formItemProps: {
            label: false,
            name: 'likeName',
          },
          fieldProps: {
            placeholder: '单位组名称/单位组UUID',
            style: {
              width: 240,
              fontSize: 13,
            },
          },
          render: (text, record) =>
            toLinkTabMenu(
              onTabClick,
              text as TextProps,
              MENU_ENUM.UNIT,
              record,
            ),
        },
        {
          title: '参考单位',
          dataIndex: 'referenceUnitName',
          hideInSearch: true,
          ellipsis: true,
        },
        {
          title: '单位组UUID',
          dataIndex: 'uuid',
          ellipsis: true,
          hideInSearch: true,
        },
      ];
      break;

    case MENU_ENUM.CONTACT:
      columns = [
        {
          title: '联系人简称',
          dataIndex: 'shortName',
          ellipsis: true,
          fieldProps: {
            placeholder: '联系人简称/联系人名称/联系人UUID',
            style: {
              width: 260,
              fontSize: 13,
            },
          },
          formItemProps: {
            label: false,
            name: 'likeName',
          },
          render: (text, record) =>
            toLinkTabMenu(
              onTabClick,
              text as TextProps,
              MENU_ENUM.CONTACT,
              record,
            ),
        },
        {
          title: '联系人名称',
          ellipsis: true,
          dataIndex: 'name',
          hideInSearch: true,
        },
        {
          title: '联系人UUID',
          ellipsis: true,
          dataIndex: 'uuid',
          hideInSearch: true,
        },
      ];
      break;

    case MENU_ENUM.SOURCE:
      columns = [
        {
          title: '来源简称',
          dataIndex: 'shortName',
          ellipsis: true,
          formItemProps: {
            label: false,
            name: 'likeName',
          },
          fieldProps: {
            placeholder: '来源简称/来源UUID',
            style: {
              width: 240,
              fontSize: 13,
            },
          },
          render: (text, record) =>
            toLinkTabMenu(
              onTabClick,
              text as TextProps,
              MENU_ENUM.SOURCE,
              record,
            ),
        },
        {
          title: '出版类型',
          dataIndex: 'publicationType_name',
          ellipsis: true,
          hideInSearch: true,
        },
        {
          title: '来源UUID',
          ellipsis: true,
          dataIndex: 'uuid',
          hideInSearch: true,
        },
      ];
      break;
    default:
      break;
  }
  return { columns };
};
